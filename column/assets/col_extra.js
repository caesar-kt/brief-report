// 「ちょっと寄り道」記事のページの共通の欄 候補 r2 2026-12-14（r2：送信の結果を読んで正しい案内を出す＝拒否を「受け付けた」と出さない）（column/assets/col_extra.js・全記事で1つ）
//   感想（GPちゃんの感想・掲載の物だけ）・感想を書く（読者・確認の後に表示）・関連記事（検索の索引の分類とキーワードから）
//   表示は textContent だけ（HTML として扱わない）。外へ送るのは感想の書き込みだけ。読み込みの失敗は欄を出さないだけ（記事は読める）
(function () {
  'use strict';
  var APP = 'https://script.google.com/macros/s/AKfycbwStT5UigPvt8U91zyhm8hcTV9defpA0BShBaqWohlY2f8f-Rij4xgZAjp0GJTYJF36/exec';   // 「第2研究所_読者の感想」GAS の Web アプリ（初回の設定で決まる）
  var root = document.getElementById('col-extra');
  if (!root) return;
  var id = root.getAttribute('data-id') || '';
  if (!/^walk:\d{4}-\d{2}-\d{2}:(noon|night|late)$/.test(id)) return;
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  var MSG = { ok: '受け付けました。確認の後に表示します。', content: '個人の情報・連絡先・URL・不適切な言葉が含まれているため、受け付けられませんでした。',
    length: '10〜400字で書いてください（ニックネームは20字まで）。', dup: '同じ感想は送れません。', busy: 'ただいま混み合っています。時間をおいてください。',
    token: 'ページを開き直してから、もう一度送ってください。', closed: 'この記事では、いま感想を受け付けていません。', bad: '受け付けられませんでした。' };
  var get = function (u) { return fetch(u, { credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); };
  // 感想と読者の書き込み（確認の後に表示する物だけが返る）
  get(APP + '?mode=list&id=' + encodeURIComponent(id)).then(function (j) {
    if (!j || j.stopped) return;
    var k = document.getElementById('ex-kansou');
    var b = k.querySelector('.ex-b');
    if (j.impression) { j.impression.split(/\n{2,}/).forEach(function (p) { b.appendChild(el('p', '', p)); }); k.hidden = false; }
    var w = document.querySelector('#ex-kaku .ex-b');
    (j.comments || []).forEach(function (c) {
      var d = el('div', 'ex-c');
      d.appendChild(el('p', 'ex-t', c.text));
      d.appendChild(el('p', 'ex-n', (c.nick || '読者') + '・' + (c.at || '').slice(0, 10)));
      w.appendChild(d);
    });
  }).catch(function () {});
  // 感想を書く（ログイン不要・確認の後に表示）
  (function () {
    var w = document.querySelector('#ex-kaku .ex-b');
    var f = el('form', 'ex-f');
    var nick = el('input'); nick.maxLength = 20; nick.placeholder = 'ニックネーム（任意・20字まで）';
    var txt = el('textarea'); txt.maxLength = 400; txt.rows = 4; txt.placeholder = '感想（10〜400字。URL・連絡先・個人の情報は書かないでください）';
    var hp = el('input'); hp.name = 'website'; hp.tabIndex = -1; hp.autocomplete = 'off'; hp.style.position = 'absolute'; hp.style.left = '-9999px';
    var btn = el('button', '', '送る'); btn.type = 'submit';
    var msg = el('p', 'ex-m');
    var tok = null;
    get(APP + '?mode=token').then(function (j) { tok = j; }).catch(function () {});
    f.appendChild(nick); f.appendChild(txt); f.appendChild(hp); f.appendChild(btn); f.appendChild(msg);
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = txt.value.trim();
      if (v.length < 10) { msg.textContent = '10字以上で書いてください。'; return; }
      if (!tok) { msg.textContent = 'いまは受け付けられません。時間をおいてください。'; return; }
      btn.disabled = true;
      // r2：結果を読む（text/plain の単純な POST＝事前の問い合わせなし・CORS で返事を読める）。通信が終わっただけでは「受け付けた」と出さない
      fetch(APP, { method: 'POST', credentials: 'omit', body: JSON.stringify({ id: id, nick: nick.value.trim(), text: v, t: tok.t, s: tok.s, hp: hp.value }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          msg.textContent = MSG[j && j.code] || MSG.bad;
          if (j && j.ok) { txt.value = ''; } else { btn.disabled = false; }
        })
        .catch(function () { msg.textContent = '送れませんでした。時間をおいてください。'; btn.disabled = false; });
    });
    w.appendChild(f);
  })();
  // 関連記事（同じキーワード2点・同じ分類1点・自分を除く・上位5本）
  var me = location.pathname.split('/').pop();
  var y = id.split(':')[1].slice(0, 4);
  get('search/' + y + '.json').then(function (rs) {
    var s = rs.filter(function (r) { return r.u === me; })[0];
    if (!s) return;
    var sc = rs.filter(function (r) { return r.u !== me; }).map(function (r) {
      var p = 0;
      (r.g || []).forEach(function (x) { if ((s.g || []).indexOf(x) >= 0) p += 2; });
      (r.c || []).forEach(function (x) { if ((s.c || []).indexOf(x) >= 0) p += 1; });
      return { r: r, p: p };
    }).filter(function (x) { return x.p > 0; }).sort(function (a, b) { return b.p - a.p || (a.r.u < b.r.u ? 1 : -1); }).slice(0, 5);
    if (!sc.length) return;
    var ul = document.querySelector('#ex-kanren .ex-b');
    sc.forEach(function (x) { var li = el('li'); var a = el('a', '', x.r.t); a.href = x.r.u; li.appendChild(a); ul.appendChild(li); });
    document.getElementById('ex-kanren').hidden = false;
  }).catch(function () {});
})();
