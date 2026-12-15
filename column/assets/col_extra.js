// 「ちょっと寄り道」記事のページの共通の欄 候補 r5 2026-12-15（column/assets/col_extra.js・全記事で1つ）
//   r5（高田代表・GP 12/15「最後の仕上げ・読者向けの表現」）：表示の文だけを変える。仕組み・送り先・通信・欄の動きは r4 のまま
//     ① 記事の末尾の内部の制作の説明（「執筆：…。原稿は Drive の自動受領の写し…」の段落）を「執筆：クロちゃん」だけにする
//        （本文の後ろの出典の段落・事実と創作の枠・フッターの注記は変えない。HTML と制作の記録は変えない＝画面の表示だけ）
//     ② GPちゃんの感想の見出し：「クロちゃんの仲間から」＋小見出し「GPちゃんからの感想」（感想の本文は短くしない・全文を出す）
//     ④ 読者の感想欄の見出し：「読者のみなさんからの感想」＋案内「みなさんは、どう感じましたか？ ぜひ、感想をお聞かせください。」
//   r4（代表 12/15「読者向けの時刻表記」）：記事の上の「筆者：…・予定の時刻 YYYY-MM-DD HH:MM（日本時間）」を、読者向けに
//     「昼のさんぽ｜2026年12月15日 13:31 公開｜筆者：クロちゃん」と出す。公開の時刻は、この記事のページの HTTP の Last-Modified
//     （サーバーに置いた時刻＝自動公開の placement）を同じサイトから読む（外への通信なし）。読めないときは時刻を出さない（予定の時刻は出さない）。
//     予定の時刻は内部管理（固定 ID・URL・台帳）にだけ使う。HTML・固定 ID・固定 URL は変えない。r3 の見た目と欄の動きはそのまま
//   r3（高田代表の画面デザインの修正指示 12/15・既存仕様の UI 改善）：
//     ① 欄（感想・感想を書く・関連記事）を本文と同じ中央の表示領域（.wrap の中・フッターの直前）へ移す（公開済みの記事の HTML は変えない）
//     ② 感想を書く：ニックネーム・感想・送るを縦に並べ、見出しの付いた入力欄に。余白・文字の大きさ・配色は本文の変数（--ink・--line・--card・--acc）に合わせる
//     ③ 関連記事：本文と同じ横幅のカード（日付・時間帯・題材の小さな行＋題名）。スマートフォンは1列・640px 以上は2列
//     ④ フッターを最後に置く（①の移動で、欄はフッターより前になる）
//   r2 と同じ所：送り先・送る中身・案内の文・表示は textContent だけ・外へ送るのは感想の書き込みだけ・読み込みの失敗は欄を出さないだけ
//   感想と読者の書き込み（GPちゃんの感想・掲載の物だけ）・感想を書く（読者・確認の後に表示）・関連記事（検索の索引の分類とキーワードから）
(function () {
  'use strict';
  var APP = 'https://script.google.com/macros/s/AKfycbwStT5UigPvt8U91zyhm8hcTV9defpA0BShBaqWohlY2f8f-Rij4xgZAjp0GJTYJF36/exec';   // 「第2研究所_読者の感想」GAS の Web アプリ（初回の設定で決まる）
  var root = document.getElementById('col-extra');
  if (!root) return;
  var id = root.getAttribute('data-id') || '';
  if (!/^walk:\d{4}-\d{2}-\d{2}:(noon|night|late)$/.test(id)) return;
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  var SLOT = { noon: '昼のさんぽ', night: '夜のさんぽ', late: '深夜のさんぽ' };
  // r4：読者向けの時刻の行（時間帯・実際の公開の年月日と時刻・筆者）
  (function () {
    var w = document.querySelector('header.mast .when');
    if (!w) return;
    var m = /筆者：([^・（(｜]+)/.exec(w.textContent || '');
    var author = m ? m[1].trim() : '';
    var show = function (when) { w.textContent = SLOT[id.split(':')[2]] + (when ? '｜' + when + ' 公開' : '') + (author ? '｜筆者：' + author : ''); };
    show('');
    fetch(location.pathname, { method: 'HEAD', credentials: 'omit', cache: 'no-store' }).then(function (r) {
      var lm = r.ok ? r.headers.get('Last-Modified') : null, t = lm ? Date.parse(lm) : NaN;
      if (!(t > 0)) return;
      var j = new Date(t + 9 * 3600e3);   // 日本時間
      var p = function (n) { return (n < 10 ? '0' : '') + n; };
      show(j.getUTCFullYear() + '年' + (j.getUTCMonth() + 1) + '月' + j.getUTCDate() + '日 ' + p(j.getUTCHours()) + ':' + p(j.getUTCMinutes()));
    }).catch(function () {});
  })();
  // r5 ①②④：読者向けの表現（表示の文だけ。欄の中身・数・動きは変えない）
  (function () {
    // ① 本文（article#c）のすぐ後ろの「執筆：…。原稿は Drive …」の段落だけを「執筆：<筆者>」に。本文の中の出典の段落は article の中なので対象外
    var a = document.getElementById('c');
    var n = a ? a.nextElementSibling : null;
    if (n && n.tagName === 'P' && n.className === 'src') {
      var m = /^執筆：([^。]+)。/.exec(n.textContent || '');
      if (m) n.textContent = '執筆：' + m[1].trim();
    }
    // ② GPちゃんの感想の見出し
    var k = document.querySelector('#ex-kansou > h2');
    if (k) { k.textContent = 'クロちゃんの仲間から'; k.parentNode.insertBefore(el('h3', 'ex-sub', 'GPちゃんからの感想'), k.nextSibling); }
    // ④ 読者の感想欄の見出しと案内
    var w = document.querySelector('#ex-kaku > h2');
    if (w) { w.textContent = '読者のみなさんからの感想'; w.parentNode.insertBefore(el('p', 'ex-lead', 'みなさんは、どう感じましたか？ ぜひ、感想をお聞かせください。'), w.nextSibling); }
  })();
  // r3 ③④：見た目（この欄の中だけに効く。本文の色の変数をそのまま使う＝ダーク表示も本文と同じに切り替わる）
  if (!document.getElementById('ex-css')) {
    var css = el('style');
    css.id = 'ex-css';
    css.textContent = [
      '#col-extra{margin:48px 0 0}',
      '#col-extra .ex{margin:0 0 40px;padding-top:24px;border-top:1px solid var(--line)}',
      '#col-extra .ex h2{font-size:20px;line-height:1.5;margin:0 0 .8em;padding-left:10px;border-left:4px solid var(--acc)}',
      '#col-extra .ex h3.ex-sub{font-size:16.5px;line-height:1.6;margin:0 0 .8em;color:var(--acc)}',
      '#col-extra .ex-lead{margin:0 0 1.1em;overflow-wrap:anywhere}',
      '#col-extra .ex-b p{margin:0 0 1.1em;overflow-wrap:anywhere}',
      '#col-extra .ex-cs:empty{display:none}',
      '#col-extra .ex-cs{margin:0 0 20px}',
      '#col-extra .ex-c{margin:0 0 12px;padding:14px 16px;background:var(--card);border:1px solid var(--line);border-radius:6px}',
      '#col-extra .ex-c .ex-t{margin:0 0 .4em;white-space:pre-wrap;overflow-wrap:anywhere}',
      '#col-extra .ex-c .ex-n{margin:0;font:12.5px/1.6 system-ui,sans-serif;color:var(--sub)}',
      '#col-extra .ex-f{position:relative;display:flex;flex-direction:column;gap:16px;margin:0;padding:18px 18px 16px;background:var(--card);border:1px solid var(--line);border-radius:6px}',
      '#col-extra .ex-f label{display:flex;flex-direction:column;gap:6px;font:700 14px/1.5 system-ui,sans-serif;color:var(--ink)}',
      '#col-extra .ex-f label small{font-weight:400;font-size:12.5px;color:var(--sub)}',
      '#col-extra .ex-f input,#col-extra .ex-f textarea{display:block;width:100%;margin:0;padding:10px 12px;font:16px/1.8 "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:4px}',
      '#col-extra .ex-f textarea{min-height:9em;resize:vertical}',
      '#col-extra .ex-f input:focus,#col-extra .ex-f textarea:focus{outline:2px solid var(--acc2);outline-offset:1px}',
      '#col-extra .ex-f button{align-self:flex-start;min-width:10em;padding:10px 28px;font:700 15px/1.4 system-ui,sans-serif;color:var(--bg);background:var(--acc);border:0;border-radius:4px;cursor:pointer}',
      '#col-extra .ex-f button:focus-visible{outline:2px solid var(--acc2);outline-offset:2px}',
      '#col-extra .ex-f button:disabled{opacity:.55;cursor:default}',
      '#col-extra .ex-m{margin:0;font:14px/1.7 system-ui,sans-serif;color:var(--sub)}',
      '#col-extra .ex-m:empty{display:none}',
      '#col-extra ul.ex-cards{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr;gap:12px}',
      '@media (min-width:640px){#col-extra ul.ex-cards{grid-template-columns:1fr 1fr}}',
      '#col-extra .ex-cards li{margin:0;min-width:0}',
      '#col-extra .ex-cards a{display:block;height:100%;padding:14px 16px;background:var(--card);border:1px solid var(--line);border-radius:6px;color:var(--ink);text-decoration:none}',
      '#col-extra .ex-cards a:hover,#col-extra .ex-cards a:focus-visible{border-color:var(--acc)}',
      '#col-extra .ex-cards .ex-k{display:block;margin:0 0 4px;font:12px/1.6 system-ui,sans-serif;letter-spacing:.04em;color:var(--acc)}',
      '#col-extra .ex-cards .ex-ti{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font-size:15.5px;line-height:1.7;font-weight:700;overflow-wrap:anywhere}'
    ].join('\n');
    document.head.appendChild(css);
  }
  // r3 ①④：欄を本文と同じ .wrap の中の、フッターの直前へ移す（既にそこにあれば動かさない）
  (function () {
    var wrap = document.querySelector('body > .wrap');
    if (!wrap) return;
    var ft = null;
    for (var i = 0; i < wrap.children.length; i++) { if (wrap.children[i].tagName === 'FOOTER') { ft = wrap.children[i]; break; } }
    if (ft) { if (root.nextElementSibling !== ft) wrap.insertBefore(root, ft); }
    else if (root.parentNode !== wrap) wrap.appendChild(root);
  })();
  var MSG = { ok: '受け付けました。確認の後に表示します。', content: '個人の情報・連絡先・URL・不適切な言葉が含まれているため、受け付けられませんでした。',
    length: '10〜400字で書いてください（ニックネームは20字まで）。', dup: '同じ感想は送れません。', busy: 'ただいま混み合っています。時間をおいてください。',
    token: 'ページを開き直してから、もう一度送ってください。', closed: 'この記事では、いま感想を受け付けていません。', bad: '受け付けられませんでした。' };
  var get = function (u) { return fetch(u, { credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); };
  var kw = document.querySelector('#ex-kaku .ex-b');
  var cs = el('div', 'ex-cs');   // r3：読者の書き込みは入力欄の上にまとめる（読み込みが後でも順番が変わらない）
  kw.appendChild(cs);
  // 感想と読者の書き込み（確認の後に表示する物だけが返る）
  get(APP + '?mode=list&id=' + encodeURIComponent(id)).then(function (j) {
    if (!j || j.stopped) return;
    var k = document.getElementById('ex-kansou');
    var b = k.querySelector('.ex-b');
    if (j.impression) { j.impression.split(/\n{2,}/).forEach(function (p) { b.appendChild(el('p', '', p)); }); k.hidden = false; }
    (j.comments || []).forEach(function (c) {
      var d = el('div', 'ex-c');
      d.appendChild(el('p', 'ex-t', c.text));
      d.appendChild(el('p', 'ex-n', (c.nick || '読者') + '・' + (c.at || '').slice(0, 10)));
      cs.appendChild(d);
    });
  }).catch(function () {});
  // 感想を書く（ログイン不要・確認の後に表示）
  (function () {
    var f = el('form', 'ex-f');
    var field = function (name, note, input) { var l = el('label'); var s = el('span', '', name); if (note) { s.appendChild(document.createTextNode(' ')); s.appendChild(el('small', '', note)); } l.appendChild(s); l.appendChild(input); return l; };
    var nick = el('input'); nick.maxLength = 20; nick.placeholder = 'ニックネーム（任意・20字まで）';
    var txt = el('textarea'); txt.maxLength = 400; txt.rows = 5; txt.placeholder = '感想（10〜400字。URL・連絡先・個人の情報は書かないでください）';
    var hp = el('input'); hp.name = 'website'; hp.tabIndex = -1; hp.autocomplete = 'off'; hp.setAttribute('aria-hidden', 'true'); hp.style.position = 'absolute'; hp.style.left = '-9999px'; hp.style.width = '1px';
    var btn = el('button', '', '送る'); btn.type = 'submit';
    var msg = el('p', 'ex-m'); msg.setAttribute('role', 'status');
    var tok = null;
    get(APP + '?mode=token').then(function (j) { tok = j; }).catch(function () {});
    f.appendChild(field('ニックネーム', '任意・20字まで', nick)); f.appendChild(field('感想', '10〜400字・確認の後に表示します', txt)); f.appendChild(hp); f.appendChild(btn); f.appendChild(msg);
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
    kw.appendChild(f);
  })();
  // 関連記事（同じキーワード2点・同じ分類1点・自分を除く・上位5本）。r3：カードに日付・時間帯・題材の小さな行を付ける
  var CAT = { history: '歴史・文明', world: '世界・地理', science: '科学・技術', ai: 'AI・未来', nature: '自然・生き物', space: '宇宙・天文',
    economy: '経済・社会', mind: '心理・哲学', art: '芸術・文化', music: '音楽・娯楽', life: '生活・食文化', trivia: '雑学・不思議' };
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
    ul.className = 'ex-b ex-cards';
    sc.forEach(function (x) {
      var li = el('li'); var a = el('a'); a.href = x.r.u;
      var d = /^(\d{4})-(\d{2})-(\d{2})-/.exec(x.r.u || '');
      var meta = [];
      if (d) meta.push(+d[2] + '月' + (+d[3]) + '日');
      if (SLOT[x.r.w]) meta.push(SLOT[x.r.w]);
      if (x.r.c && CAT[x.r.c[0]]) meta.push(CAT[x.r.c[0]]);
      if (meta.length) a.appendChild(el('span', 'ex-k', meta.join('・')));
      a.appendChild(el('span', 'ex-ti', x.r.t));
      li.appendChild(a); ul.appendChild(li);
    });
    document.getElementById('ex-kanren').hidden = false;
  }).catch(function () {});
})();
