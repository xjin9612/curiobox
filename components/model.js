// <curio-model value="標準" depth="40">  模型與思考深度；選模型，拉滑桿調要想多深，旁邊寫出大概多久、用多少；inline 直接攤開，不收進按鈕；el.items = [[名稱, 說明, 基本秒數, 基本點數], …]
// 想用自己的算法：el.guess = (模型名稱, 深度 0～100) => ({ ms, cost })；事件 change，detail 有 value、depth、ms、cost
Curio.ui('model', {
  form: el => ({ model: el.p('value'), depth: el.p('value') ? Math.round(el.p('depth')) : '' }),
  solid: true,
  props: { value: '標準', depth: 40, inline: false, unit: '點', disabled: false },
  css: `:host{--w:340px}:host(:not([inline])){width:auto;display:inline-block}.k{max-width:100%;padding:0 12px 0 16px;font-weight:600}.k small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.m{width:min(340px,calc(100vw - 16px));max-height:none;padding:15px;border-radius:28px;text-align:start}.card{padding:15px}
.g{display:grid;gap:4px}.r{display:grid;grid-template-columns:20px minmax(0,1fr);gap:0 12px;align-items:start;align-content:center;width:100%;min-height:56px;padding:8px 12px;border:0;border-radius:12px;background:none;text-align:start;transition:background-color .16s}.r:hover{background:var(--sf)}.r[aria-checked=true]{background:var(--sf2)}.r:focus-visible{outline-offset:-3px}.r b,.r small{display:block}.r i{width:20px;height:20px;margin-top:calc((1lh - 20px)/2);border:2px solid var(--ed);border-radius:50%;transition:border-width .16s,border-color .16s}.r[aria-checked=true] i{border-width:6px;border-color:var(--ac)}
.d{margin-top:12px;padding:12px 12px 0;border-top:1px solid var(--ln)}.d label{display:flex;justify-content:space-between;gap:12px;font-weight:600}.w{position:relative;height:56px;margin-block:12px}.w svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.w rect{fill:color-mix(in srgb,var(--tint) 20%,transparent)}.w .on{fill:var(--ac)}.w input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:ew-resize;touch-action:pan-y}.w:has(:focus-visible){outline:2px solid var(--ac);outline-offset:4px;border-radius:4px}
.e{display:flex;justify-content:space-between;gap:12px;font-size:14px;color:var(--mu)}.t{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.t div{padding:8px 12px;border-radius:12px;background:var(--sf)}.t small,.t b{display:block}.t b{font-size:18px}`,
  html: el => {
    const box = `<div class="g" role="radiogroup" aria-label="模型"></div><div class="d"><label for="d"><span>想多深</span><span class="n"></span></label><div class="w"><svg aria-hidden="true"></svg><input id="d" type="range" min="0" max="100" step="1"></div><div class="e" aria-hidden="true"><span>先回答</span><span>想清楚</span></div></div><div class="t"><div><small>大概要等</small><b class="ms"></b></div><div><small>這次用量</small><b class="co"></b></div></div>`;
    return el.p('inline') ? `<div class="card">${box}</div>` : `<button class="b q k" type="button" aria-haspopup="dialog" aria-expanded="false"><span class="v"></span><small></small>${Curio.icon('m6 9 6 6 6-6')}</button><div class="m" popover role="dialog" aria-label="模型與思考深度">${box}</div>`;
  },
  mount() {
    const g = this.$('.g'), d = this.$('input'), k = this.$('.k'), m = this.$('.m'), svg = this.$('.w svg'), N = 24;
    const L = (this.items || [['快速', '改字、翻譯、簡單問題', 2, 1], ['標準', '大部分的工作', 5, 3], ['深入', '推理、寫程式、長文件', 12, 10]]).map(x => [x].flat());
    g.innerHTML = L.map(([n, note]) => `<button class="r" type="button" role="radio" data-v="${Curio.esc(n)}"><i aria-hidden="true"></i><span><b class="cut">${Curio.esc(n)}</b><small>${Curio.esc(note || '')}</small></span></button>`).join('');
    // 每一條代表多想一層：越右邊越高，拉到哪裡就亮到哪裡，手邊那幾條微微隆起
    svg.innerHTML = '<rect/>'.repeat(N); const R = [...svg.children];
    const s = this.s = Curio.spring(this, x => {
      const w = (svg.clientWidth || 280) / N; R.forEach((r, i) => { const h = 8 + 36 * (i / (N - 1)) ** 1.4 + Curio.clamp(1 - Math.abs(i + .5 - x * N) / 2.5, 0, 1) * 8; for (const [k, v] of Object.entries({ x: i * w + w * .2, width: w * .6, rx: Math.min(3, w * .3), y: 52 - h, height: h })) r.setAttribute(k, v.toFixed(2)); r.classList.toggle('on', (i + .5) / N <= x + .001); });
    }, { k: 520, c: 40, rest: .001 });
    const ro = new ResizeObserver(() => s.set(s.goal)); ro.observe(svg); this.ends.push(() => ro.disconnect());
    // 想得越深，等待與用量加得越快
    this.est = () => { const depth = Curio.clamp(this.p('depth'), 0, 100), x = L.find(l => String(l[0]) === this.p('value')) || L[0] || [], own = this.guess?.(this.p('value'), depth); return { ms: own?.ms ?? (+x[2] || 5) * 1000 * (1 + 9 * (depth / 100) ** 1.6), cost: own?.cost ?? (+x[3] || 1) * (1 + 5 * (depth / 100) ** 1.4) }; };
    const tell = () => { const { ms, cost } = this.est(); this.emit('change', { value: this.p('value'), depth: Math.round(this.p('depth')), ms: Math.round(ms), cost: +cost.toFixed(1) }); }, choose = n => { if (this.p('value') === n) return; this.setAttribute('value', n); tell(); };
    this.fill = v => { if (v && typeof v === 'object') { if (v.model !== undefined) this.setAttribute('value', v.model); if (v.depth !== undefined) this.setAttribute('depth', v.depth); } else this.setAttribute('value', v ?? ''); };
    g.onclick = e => { const b = e.target.closest('.r'); if (b) choose(b.dataset.v); };
    g.onkeydown = e => { const B = this.$$('.r'), n = Curio.step(e, B.indexOf(e.target), B.length); if (n !== undefined) { choose(B[n].dataset.v); B[n].focus(); } };
    d.oninput = () => { this.setAttribute('depth', d.value); tell(); }; if (!k) return;
    // 瀏覽器會在按下時先關掉浮層，所以記住按下那一刻是不是開著
    let was = false; k.onpointerdown = () => { was = m.matches(':popover-open'); };
    k.onclick = e => { const had = e.detail && was; was = false; if (m.matches(':popover-open')) return m.hidePopover(); if (had) return; Curio.place(k, m); s.set(s.goal); this.$('.r[aria-checked=true]')?.focus({ preventScroll: true }); };
    m.addEventListener('toggle', e => k.setAttribute('aria-expanded', e.newState === 'open'));
  },
  update() {
    if (this.p('inline') === !!this.$('.k')) return this.redraw();
    const depth = Math.round(Curio.clamp(this.p('depth'), 0, 100)), v = this.p('value'), d = this.$('input'), k = this.$('.k'), { ms, cost } = this.est(), B = this.$$('.r'), off = this.p('disabled'), on = B.find(b => b.dataset.v === v) || B[0];
    const name = depth < 20 ? '直接回答' : depth < 45 ? '想一下' : depth < 75 ? '多想幾步' : '仔細推敲', used = `${cost < 10 ? +cost.toFixed(1) : Curio.num(Math.round(cost))}${Curio.unit(this.p('unit'))}`;
    B.forEach(b => { b.setAttribute('aria-checked', b.dataset.v === v); b.disabled = off; b.tabIndex = b === on ? 0 : -1; });
    if (+d.value !== depth) d.value = depth; d.disabled = off; d.setAttribute('aria-valuetext', `${name}，大概 ${Curio.lasted(ms)}，用 ${used}`); this.$('.n').textContent = name; this.$('.ms').textContent = Curio.lasted(ms); this.$('.co').textContent = used; this.s.to(depth / 100);
    if (k) { k.disabled = off; k.querySelector('.v').textContent = v || '選模型'; k.querySelector('small').textContent = `${name}・約 ${Curio.lasted(ms)}`; }
  }
});
