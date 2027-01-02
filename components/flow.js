// <curio-flow label="誰能碰到什麼">  節點關係圖；左邊連到右邊，只有有問題的路徑上色；點一個節點就只看跟它有關的線；窄的時候改成由上往下
// el.items = [[編號, 名稱, 圖示, 說明], …]；el.data = [[從, 到, 有問題的原因], …]，沒問題的不寫第三格；層級照連線自己排；事件 select，detail.id，再點一次取消是 null
Curio.ui('flow', {
  props: { label: '誰能碰到什麼' },
  css: `:host{--w:720px;container-type:inline-size}.g{position:relative}svg.l{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}.l path{fill:none;stroke:color-mix(in srgb,var(--tint) 26%,transparent);stroke-width:1.6;transition:stroke-opacity .2s,stroke-width .2s}.l .bad{stroke:var(--bad);stroke-width:2.4}.l .hot{stroke:var(--ink);stroke-width:2.4}.l .bad.hot{stroke:var(--bad);stroke-width:3.2}.l .dim{stroke-opacity:.22}.l .run{stroke:var(--bad);stroke-width:5;stroke-linecap:round;stroke-dasharray:0 1;stroke-opacity:0}.l .run.go{animation:run 1.6s ease-in-out 2;animation-delay:.4s}@keyframes run{0%{stroke-dashoffset:0;stroke-opacity:0}15%,85%{stroke-opacity:1}100%{stroke-dashoffset:-1;stroke-opacity:0}}
.n{position:absolute;left:0;top:0;display:flex;align-items:center;gap:8px;width:var(--nw);min-height:48px;padding:4px 12px 4px 8px;border:1px solid var(--ln);border-radius:12px;background:linear-gradient(180deg,color-mix(in srgb,var(--tint) 10%,transparent),color-mix(in srgb,var(--tint) 4%,transparent)),var(--tip);box-shadow:var(--rim),var(--lift);text-align:start;font-size:15px;line-height:1.3;transition:opacity .16s,border-color .16s,box-shadow .16s}.n>svg,.n>i{width:32px;height:32px;flex:none;padding:7px;border-radius:8px;background:var(--sf2)}.n span{min-width:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}.n.bad{border-color:color-mix(in srgb,var(--bad) 65%,transparent)}.n.bad>svg{background:color-mix(in srgb,var(--bad) 26%,transparent);color:var(--bad)}.n.dim{opacity:.36}.n[aria-pressed=true]{border-color:var(--ink);box-shadow:0 0 0 1px var(--ink),var(--lift)}@media(hover:hover){.n:hover{border-color:var(--ed)}}
.t{min-height:44px;margin-top:16px;padding:12px 16px;border-radius:12px;background:var(--sf)}.t b{display:block}.t p{color:var(--mu);font-size:14px}.t.bad{background:color-mix(in srgb,var(--bad) 12%,transparent)}.t.bad b{color:var(--bad)}`,
  html: `<div class="g" role="group"></div><div class="t" role="status"><b></b><p></p></div>`,
  mount() {
    const g = this.$('.g'), t = this.$('.t'), esc = Curio.esc, demo = !this.items;
    const N = (this.items || [['staff', '內部員工', 'user'], ['agency', '外包帳號', 'user', '合約三月到期'], ['bot', '排程機器人', 'settings'], ['admin', '後台', 'grid'], ['api', '內部介面', 'link'], ['order', '訂單', 'cart'], ['client', '客戶資料', 'mail', '姓名、電話、地址'], ['file', '備份檔', 'folder']]).map((x, i) => ({ id: String([x].flat()[0] ?? i), name: String([x].flat()[1] ?? [x].flat()[0] ?? ''), icon: [x].flat()[2] || 'dot', note: String([x].flat()[3] ?? '') })), at = new Map(N.map(n => [n.id, n]));
    const E = (this.data || (demo ? [['staff', 'admin'], ['agency', 'admin'], ['agency', 'api', '合約到期了還沒停用'], ['bot', 'api'], ['admin', 'order'], ['api', 'order'], ['api', 'client', '沒有限制能讀哪些欄位'], ['bot', 'file']] : [])).map(e => ({ a: at.get(String(e[0])), b: at.get(String(e[1])), why: e[2] ? String(e[2]) : '' })).filter(e => e.a && e.b && e.a !== e.b);
    if (!N.length) { g.innerHTML = '<small>目前沒有節點</small>'; t.hidden = true; return; }
    // 層級：比所有連到它的節點再往後一層；有循環時最多推到節點數
    N.forEach(n => { n.l = 0; }); for (let k = 0, moved = true; moved && k < N.length; k++) { moved = false; for (const { a, b } of E) if (b.l < a.l + 1 && a.l + 1 < N.length) { b.l = a.l + 1; moved = true; } }
    const used = [...new Set(N.map(n => n.l))].sort((a, b) => a - b), col = used.map(l => N.filter(n => n.l === l)); N.forEach(n => { n.l = used.indexOf(n.l); });
    // 同一層照上一層的位置排，線才不會交叉太多
    col.forEach((c, l) => { if (l) c.sort((x, y) => mid(x) - mid(y)); c.forEach((n, i) => { n.i = i - (c.length - 1) / 2; }); }); function mid(n) { const f = E.filter(e => e.b === n).map(e => e.a.i ?? 0); return f.length ? f.reduce((s, x) => s + x, 0) / f.length : 0; }
    const walk = (n, way) => { const seen = new Set([n]), out = new Set(); for (const q = [n]; q.length;) { const x = q.pop(); for (const e of E) { const [p, r] = way ? [e.a, e.b] : [e.b, e.a]; if (p === x) { out.add(e); if (!seen.has(r)) { seen.add(r); q.push(r); } } } } return [seen, out]; };
    const badN = new Set(E.filter(e => e.why).flatMap(e => [e.a, e.b])), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'l'); svg.setAttribute('aria-hidden', 'true'); g.append(svg); g.setAttribute('aria-label', this.p('label'));
    const B = [...N].sort((a, b) => a.l - b.l || a.i - b.i).map(n => { const b = document.createElement('button'); b.type = 'button'; b.className = 'n'; b.setAttribute('aria-pressed', 'false'); b.innerHTML = `${Curio.icon(n.icon)}<span>${esc(n.name)}</span>`; b.title = n.name; n.el = b; b.onclick = () => pick(now === n ? null : n); g.append(b); return b; });
    let now = null, wide = null;
    const draw = () => {
      const W = g.clientWidth; if (!W) return; const deep = col.length, tall = W < Math.max(440, deep * 168), most = Math.max(...col.map(c => c.length)); wide = !tall;
      // 直式一排放不下就換行，每排最多兩個
      if (tall) { const per = W < 260 ? 1 : 2, w = (W - 12 * (per - 1)) / per; g.style.setProperty('--nw', w + 'px'); let y = 0; col.forEach(c => { for (let k = 0; k < c.length; k += per) { const row = c.slice(k, k + per), h = Math.max(...row.map(n => n.el.offsetHeight)); row.forEach((n, i) => { const x = (W - row.length * w - (row.length - 1) * 12) / 2 + i * (w + 12); Object.assign(n, { x, y, w, h: n.el.offsetHeight }); }); y += h + (k + per < c.length ? 12 : 44); } }); g.style.height = y - 44 + 'px'; }
      else { const w = Math.min(176, (W - (deep - 1) * 56) / deep), step = Math.max(60, ...N.map(n => n.el.offsetHeight + 12)), gap = deep > 1 ? (W - w * deep) / (deep - 1) : 0; g.style.setProperty('--nw', w + 'px'); const H = most * step - 12; g.style.height = H + 'px'; col.forEach((c, l) => c.forEach((n, i) => { const h = n.el.offsetHeight; Object.assign(n, { x: deep > 1 ? l * (w + gap) : (W - w) / 2, y: H / 2 + (i - (c.length - 1) / 2) * step - h / 2, w, h }); })); }
      N.forEach(n => { n.el.style.transform = `translate(${n.x}px,${n.y}px)`; });
      // 同一個節點有好幾條線時，接點錯開
      const port = (n, e, out) => { const L = E.filter(x => (out ? x.a : x.b) === n), k = L.indexOf(e), s = (k - (L.length - 1) / 2) * Math.min(12, (tall ? n.w : n.h) / (L.length + 1)); return tall ? [n.x + n.w / 2 + s, out ? n.y + n.h : n.y] : [out ? n.x + n.w : n.x, n.y + n.h / 2 + s]; };
      svg.innerHTML = [...E].sort((a, b) => !!a.why - !!b.why).map(e => { const [x, y] = port(e.a, e, true), [u, v] = port(e.b, e, false), k = tall ? Math.max(24, Math.abs(v - y) / 2) : Math.max(28, Math.abs(u - x) / 2), d = tall ? `M${x} ${y}C${x} ${y + k} ${u} ${v - k} ${u} ${v}` : `M${x} ${y}C${x + k} ${y} ${u - k} ${v} ${u} ${v}`; return `<path data-e="${E.indexOf(e)}" class="${e.why ? 'bad' : ''}" d="${d}"/>${e.why ? `<path class="run" pathLength="1" d="${d}" style="stroke-dasharray:.08 1"/>` : ''}`; }).join(''); paint(); if (live) run();
    };
    // 有問題的路徑，光點沿線走兩趟就停
    let live = false; const run = () => svg.querySelectorAll('.run').forEach(p => p.classList.add('go'));
    const paint = () => {
      const [up, a] = now ? walk(now, false) : [[], []], [down, b] = now ? walk(now, true) : [[], []], near = now && new Set([...up, ...down]), on = now && new Set([...a, ...b]);
      N.forEach(n => { n.el.className = `n${badN.has(n) ? ' bad' : ''}${near && !near.has(n) ? ' dim' : ''}`; n.el.setAttribute('aria-pressed', n === now); }); svg.querySelectorAll('[data-e]').forEach(p => { const e = E[+p.dataset.e]; p.setAttribute('class', `${e.why ? 'bad' : ''}${on ? on.has(e) ? ' hot' : ' dim' : ''}`); });
      const head = t.querySelector('b'), p = t.querySelector('p'), bad = tell(now, p); t.classList.toggle('bad', bad.length > 0);
      head.textContent = now ? now.name : bad.length ? `${bad.length} 條有問題` : '沒有發現問題';
    };
    const names = s => [...s].map(n => n.name).join('、'), tell = (n, p) => {
      const [up, a] = n ? walk(n, false) : [[], []], [down, b] = n ? walk(n, true) : [[], []], bad = (n ? [...new Set([...a, ...b])] : E).filter(e => e.why);
      if (n) { down.delete(n); up.delete(n); p.textContent = [n.note, down.size ? `碰得到：${names(down)}` : up.size ? `誰碰得到：${names(up)}` : '沒有連到任何東西', ...bad.map(e => `${e.a.name}到${e.b.name}：${e.why}`)].filter(Boolean).join('。'); }
      else { p.textContent = bad.length ? bad.map(e => `${e.a.name}到${e.b.name}：${e.why}`).join('。') : '點一個節點，看它碰得到什麼'; }
      return bad;
    };
    Curio.room(this, t.querySelector('p'), ...[null, ...N].map(n => g => tell(n, g)));
    const pick = n => { now = n; paint(); this.emit('select', { id: n?.id ?? null }); }; g.onclick = e => { if (e.target === g && now) pick(null); };
    g.onkeydown = e => { if (e.key === 'Escape' && now) { e.stopPropagation(); return pick(null); } const i = B.indexOf(this.root.activeElement); if (i < 0) return; const n = N.find(x => x.el === B[i]), [fwd, back, next, prev] = wide ? ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'] : ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'], to = { [fwd]: E.find(x => x.a === n)?.b, [back]: E.find(x => x.b === n)?.a, [next]: col[n.l][col[n.l].indexOf(n) + 1], [prev]: col[n.l][col[n.l].indexOf(n) - 1] }[e.key]; if (to) { e.preventDefault(); to.el.focus(); } };
    const ro = new ResizeObserver(draw); ro.observe(g); const io = new IntersectionObserver(e => { if (e.at(-1).isIntersecting) { io.disconnect(); live = true; run(); } }, { threshold: .3 }); io.observe(g); this.ends.push(() => { ro.disconnect(); io.disconnect(); }); draw();
  }
});
