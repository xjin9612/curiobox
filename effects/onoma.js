// <curio-onoma>按鈕…</curio-onoma>  擬聲字回饋；包住按鈕，按下時旁邊跳出一個自己畫的中文擬聲字，一秒內消失；在按鈕加 data-onoma="叮"，可用 叮、咚、啪、唰、咻、噗
// 程式裡也能直接叫：Curio.onoma(元素, '叮')
(() => {
  const { Effect, define, calm } = Curio;
  // 字形自己畫：每一筆是一串點，單位是 100 見方；收筆比起筆細
  const KOU = ['6 36 8 62', '6 36 26 33 25 60', '8 61 26 59'];
  const G = {
    '叮': [...KOU, '38 30 94 24', '68 26 69 80 58 90 48 80'],
    '咚': [...KOU, '58 10 48 28 34 42', '50 22 82 20 66 42 36 62', '50 32 70 48 96 60', '60 60 74 70', '50 76 78 92'],
    '啪': ['4 38 6 62', '4 38 20 35 19 60', '6 61 20 59', '26 36 48 32', '38 14 40 82 30 76', '26 66 50 54', '72 12 64 26', '58 28 60 88', '58 28 90 24 89 86', '60 56 88 54', '60 86 90 84'],
    '唰': ['4 40 6 62', '4 40 20 37 19 60', '6 61 20 59', '28 18 62 14 61 30', '30 32 61 30', '30 18 28 60 20 86', '36 46 35 74', '36 46 60 43 59 72', '47 34 48 92', '74 24 75 66', '90 12 92 84 80 80'],
    '咻': [...KOU, '46 12 32 44', '42 32 42 90', '52 36 96 30', '74 12 75 92', '72 38 52 74', '76 38 98 70'],
    '噗': ['4 40 6 62', '4 40 20 37 19 60', '6 61 20 59', '48 10 49 28', '64 9 64 27', '34 18 40 28', '80 14 73 27', '28 31 92 28', '46 36 50 44', '72 34 67 43', '34 47 86 45', '38 58 82 56', '28 70 94 67', '61 46 60 68 32 92', '62 70 92 90']
  }, SAY = Object.keys(G);
  // 一筆畫成有粗細的面：起筆粗、收筆細，邊緣微微不平
  const stroke = (s, n) => { const P = s.split(' ').map(Number), Q = []; for (let i = 0; i < P.length; i += 2) Q.push([P[i], P[i + 1]]); const L = Q.length - 1, up = [], dn = []; Q.forEach(([x, y], i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(L, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = 7.6 - 3.6 * (i / L) + ((n * 7 + i * 5) % 3) * .5, nx = -(b[1] - a[1]) / d * w, ny = (b[0] - a[0]) / d * w; up.push([x + nx, y + ny]); dn.unshift([x - nx, y - ny]); }); const f = R => R.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L'); return `M${f(up)}L${f(dn)}Z`; };
  const art = {}, glyph = c => art[c] ??= G[c].map(stroke).join('');
  let sheet = null; const CSS = `.curio-onoma{position:fixed;z-index:2147483000;width:76px;height:76px;margin:-38px 0 0 -38px;pointer-events:none;overflow:visible;filter:drop-shadow(0 3px 6px rgb(0 0 0/.28))}.curio-onoma path{stroke-linejoin:round}`;
  // 跳出來就走，不擋住任何東西；減少動態時只淡入淡出
  Curio.onoma = (el, word = '叮') => {
    if (!G[word]) word = '叮'; if (!sheet) { sheet = new CSSStyleSheet(); sheet.replaceSync(CSS); } if (!document.adoptedStyleSheets.includes(sheet)) document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    for (const o of document.querySelectorAll('.curio-onoma')) if (o.from === el) o.remove(); const r = el.getBoundingClientRect(), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), light = Curio.light(el); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('class', 'curio-onoma'); s.setAttribute('aria-hidden', 'true'); s.from = el;
    s.innerHTML = `<path d="${glyph(word)}" fill="none" stroke="${light ? '#fff' : '#14161d'}" stroke-width="13"/><path d="${glyph(word)}" fill="${light ? '#1f2c55' : '#ffe2ad'}"/>`; const x = Math.min(innerWidth - 44, r.right - 4), y = Math.max(44, r.top - 6); s.style.left = x + 'px'; s.style.top = y + 'px'; document.body.append(s);
    const a = s.animate(calm.matches ? [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .75 }, { opacity: 0 }] : [{ transform: 'translate(-18px,20px) rotate(-22deg) scale(.3)', opacity: 0 }, { transform: 'translate(3px,-4px) rotate(9deg) scale(1.14)', opacity: 1, offset: .22 }, { transform: 'rotate(5deg) scale(1)', opacity: 1, offset: .36 }, { transform: 'translate(3px,-6px) rotate(7deg) scale(1)', opacity: 1, offset: .72 }, { transform: 'translate(8px,-22px) rotate(10deg) scale(.94)', opacity: 0 }], { duration: 820, easing: 'cubic-bezier(.2,.8,.3,1)' }); a.onfinish = () => s.remove(); return s;
  };
  Curio.onoma.words = SAY;
  define('curio-onoma', class extends Effect {
    static html = `<style>
:host{color-scheme:var(--curio-scheme,dark);display:block}.d{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}.d button{min-width:88px;min-height:48px;padding:0 16px;border:1px solid light-dark(rgb(18 28 56/.18),rgb(255 255 255/.24));border-radius:12px;background:light-dark(#fff,#2a2d38);color:light-dark(#161c2e,#f3f7fd);font:650 16px/1.3 system-ui,-apple-system,"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif;cursor:pointer;touch-action:manipulation;transition:scale .12s}.d button:active{scale:.95}.d button:focus-visible{outline:3px solid light-dark(#22304f,#fff);outline-offset:3px}
</style><slot><div class="d">${[['完成', '叮'], ['放下', '咚'], ['蓋章', '啪'], ['清空', '唰'], ['送出', '咻'], ['收回', '噗']].map(([t, w]) => `<button type="button" data-onoma="${w}">${t}</button>`).join('')}</div></slot>`;
    mount() { this.root.addEventListener('click', this.pop = e => { const b = e.composedPath().find(n => n.dataset?.onoma); if (b) { Curio.onoma(b, b.dataset.onoma); this.emit('pop', { word: b.dataset.onoma }); } }); }
    clean() { this.root.removeEventListener('click', this.pop); super.clean(); }
  });
})();
