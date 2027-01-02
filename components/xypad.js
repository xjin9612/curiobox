// <curio-xypad x="62" y="38">  雙軸面板；一次調兩個數值，圓點推開周圍的點陣；事件 change，detail.x、detail.y 都是 0～100；el.labels = [左, 右, 下, 上]
Curio.ui('xypad', {
  form: el => ({ x: el.p('x'), y: el.p('y') }),
  props: { x: 62, y: 38 },
  css: `:host{--w:320px}.o{position:relative;height:210px;border-radius:12px;overflow:hidden;cursor:crosshair;touch-action:none;user-select:none;-webkit-user-select:none;background:radial-gradient(130px circle at var(--x,50%) var(--y,50%),rgb(140 170 255/.32),transparent),color-mix(in srgb,var(--well) 36%,transparent);box-shadow:inset 0 2px 8px light-dark(rgb(18 28 56/.23),rgb(0 0 0/.5)),0 1px 0 rgb(255 255 255/.16)}.o:has(input:nth-of-type(1):focus-visible) .a:nth-of-type(n+3),.o:has(input:nth-of-type(2):focus-visible) .a:nth-of-type(-n+2){opacity:.35}.o:has(:focus-visible){outline:2px solid var(--ac);outline-offset:3px}canvas{position:absolute;inset:0;width:100%;height:100%}
.k{position:absolute;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:radial-gradient(circle at 34% 28%,#fff,#c8d2ea 60%,#93a2c8);box-shadow:var(--lift),0 0 26px rgb(150 180 255/.6);pointer-events:none}.a{position:absolute;max-width:40%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;color:light-dark(var(--mu),#d3d9e6);pointer-events:none}.a:nth-of-type(1){left:12px;top:50%;translate:0 -50%}.a:nth-of-type(2){right:12px;top:50%;translate:0 -50%}.a:nth-of-type(3){bottom:8px;left:50%;translate:-50%}.a:nth-of-type(4){top:8px;left:50%;translate:-50%}.v{display:flex;gap:12px;justify-content:space-between;margin-top:12px;font-variant-numeric:tabular-nums}`,
  html: `<div class="o"><canvas aria-hidden="true"></canvas><span class="a"></span><span class="a"></span><span class="a"></span><span class="a"></span><i class="k" aria-hidden="true"></i><input class="sr" type="range" min="0" max="100"><input class="sr" type="range" min="0" max="100"></div><div class="v"><small></small><small></small></div>`,
  mount() {
    this.fill = v => { const [x, y] = !v ? [50, 50] : typeof v === 'string' ? v.split(',').map(Number) : [v.x, v.y]; this.setAttribute('x', x); this.setAttribute('y', y); };
    const o = this.$('.o'), cv = this.$('canvas'), g = cv.getContext('2d'), k = this.$('.k'), [ix, iy] = this.$$('input'), L = this.names = [...(this.labels || ['冷靜', '熱情', '簡單', '豐富'])].concat(['', '', '', '']).slice(0, 4), PAD = 22; let W = 0, H = 0;
    this.$$('.a').forEach((a, i) => { a.textContent = L[i]; }); ix.setAttribute('aria-label', `${L[0]}到${L[1]}`); iy.setAttribute('aria-label', `${L[2]}到${L[3]}`);
    const paint = () => {
      if (!W) return; const x = sx.x, y = sy.x, d = Math.min(2, devicePixelRatio || 1); k.style.transform = `translate(${x}px,${y}px)`; o.style.setProperty('--x', x + 'px'); o.style.setProperty('--y', y + 'px');
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); const P = Curio.light(this) ? ['#2f5fd0', '#5b6680'] : ['#bcd0ff', '#e8ecf6'];
      for (let a = (W % 18) / 2; a < W; a += 18) for (let b = (H % 18) / 2; b < H; b += 18) { const dx = a - x, dy = b - y, r = Math.hypot(dx, dy) || 1, f = Math.exp(-((r / 62) ** 2)); g.globalAlpha = .22 + f * .78; g.fillStyle = f > .12 ? P[0] : P[1]; g.beginPath(); g.arc(a + dx / r * f * 13, b + dy / r * f * 13, 1.1 + f * 1.7, 0, 7); g.fill(); }
    };
    // 兩軸同時在動時由縱軸負責重畫，一幀只畫一次
    let hush = false; const sx = Curio.spring(this, () => { if (!hush && !sy.busy) paint(); }, { k: 520, c: 30, rest: .05 }), sy = Curio.spring(this, () => paint(), { k: 520, c: 30, rest: .05 });
    this.hue = paint; this.put = go => { if (!W) return; hush = true; sx[go](PAD + Curio.clamp(this.p('x'), 0, 100) / 100 * (W - PAD * 2)); hush = false; sy[go](H - PAD - Curio.clamp(this.p('y'), 0, 100) / 100 * (H - PAD * 2)); };
    const set = (x, y, go) => { x = Math.round(Curio.clamp(x, 0, 100)); y = Math.round(Curio.clamp(y, 0, 100)); if (x === this.p('x') && y === this.p('y')) return; this.go = go; this.setAttribute('x', x); this.setAttribute('y', y); this.go = 'to'; this.emit('change', { x, y }); };
    // 點下去用彈簧跳過去；追上手指後直接跟手
    const at = (e, go) => { const r = o.getBoundingClientRect(); set((e.clientX - r.left - PAD) / (W - PAD * 2) * 100, (r.bottom - PAD - e.clientY) / (H - PAD * 2) * 100, go); };
    let was = []; Curio.drag(o, { cancel: () => set(...was, 'to'), lock: () => {}, start: e => { was = [this.p('x'), this.p('y')]; ix.focus({ preventScroll: true }); at(e, 'to'); }, move: e => at(e, Math.hypot(sx.goal - sx.x, sy.goal - sy.x) > 8 ? 'to' : 'set') });
    ix.oninput = () => set(+ix.value, this.p('y'), 'set'); iy.oninput = () => set(this.p('x'), +iy.value, 'set');
    const ro = new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio || 1); W = o.clientWidth; H = o.clientHeight; cv.width = W * d; cv.height = H * d; this.put('set'); }); ro.observe(o); this.ends.push(() => ro.disconnect());
  },
  update() { const [ix, iy] = this.$$('input'), [a, b] = this.$$('.v small'), x = this.p('x'), y = this.p('y'), L = this.names; ix.value = x; iy.value = y; a.textContent = `${L[1]} ${x}`; b.textContent = `${L[3]} ${y}`; this.put(this.go || 'to'); }
});
