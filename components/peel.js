// <curio-peel heading="撕開看折扣碼" code="CURIO-20">  貼紙撕起；抓住右下角往左上撕，紙背會翻過來，掀得夠開就整張掉下；事件 peel；內容放插槽 front、under
Curio.ui('peel', {
  props: { heading: '撕開看折扣碼', note: '從右下角開始撕', code: 'CURIO-20' },
  css: `:host{--w:340px}.o{position:relative;height:178px;border-radius:12px}.u,.f{position:absolute;inset:0;border-radius:12px;display:grid;place-content:center;text-align:center;overflow:hidden}
.u{background:color-mix(in srgb,var(--well) 36%,transparent);box-shadow:inset 0 3px 12px rgb(0 0 0/.55),0 1px 0 rgb(255 255 255/.16)}.u b{font-size:30px;letter-spacing:.06em;font-variant-numeric:tabular-nums}
.f{color:#2b1233;background:radial-gradient(120% 130% at 12% 0,#ffe3c2,transparent 58%),radial-gradient(120% 130% at 100% 100%,#b9a4ff,transparent 62%),#ff9fc4;user-select:none;-webkit-user-select:none}.f b{font-size:23px}.f small{color:#4b2752}
.h{position:absolute;inset:0;pointer-events:none;filter:drop-shadow(-2px -2px 5px rgb(20 6 30/.42))}.w{position:absolute;inset:-300px -4px -4px -300px}
.k{position:absolute;left:0;top:0;width:76px;height:76px;margin:-38px 0 0 -38px;border:0;border-radius:50%;background:none;cursor:grab;touch-action:none}.k:active{cursor:grabbing}.done .f,.done .h,.done .k{visibility:hidden}.m{display:flex;justify-content:space-between;align-items:center;min-height:44px;margin-top:8px}.m .b{visibility:hidden}.done+.m .b{visibility:visible}`,
  html: `<div class="o"><div class="u"><slot name="under"><small>折扣碼</small><b></b></slot></div><div class="f"><slot name="front"><b></b><small></small></slot></div><div class="h" aria-hidden="true"><div class="w"></div></div><button class="k" type="button"></button></div><div class="m"><small role="status"></small><button class="b q" type="button">貼回去</button></div>`,
  mount() {
    const o = this.$('.o'), front = this.$('.f'), flap = this.$('.w'), k = this.$('.k'), say = this.$('.m small'), PAD = 300, EDGE = 4; let W = 1, H = 1, gone = false, share = 0, taps = 0;
    const px = q => `polygon(${q.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join()})`;
    // 紙背只會翻向左上，右邊與下面不留空間，才不會撐出捲軸
    // 摺線是角落與手指連線的中垂線：一側留在原位，另一側對摺線鏡射成翻起的紙背
    const paint = () => {
      const x = px1.x, y = py1.x, dx = x - W, dy = y - H, d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d, mx = (x + W) / 2, my = (y + H) / 2, side = q => (q[0] - mx) * nx + (q[1] - my) * ny;
      const box = [[0, 0], [W, 0], [W, H], [0, H]], stay = [], lift = [];
      box.forEach((a, i) => { const b = box[(i + 1) % 4], s = side(a), t = side(b); (s >= 0 ? stay : lift).push(a); if (s >= 0 !== t >= 0) { const f = s / (s - t), c = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; stay.push(c); lift.push(c); } });
      const area = q => Math.abs(q.reduce((n, a, i) => { const b = q[(i + 1) % q.length]; return n + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2; share = lift.length > 2 ? area(lift) / (W * H) : 0;
      front.style.clipPath = stay.length > 2 ? px(stay) : 'inset(50%)';
      flap.style.clipPath = lift.length > 2 ? px(lift.map(q => { const s = side(q) * 2; return [q[0] - s * nx + PAD, q[1] - s * ny + PAD]; })) : 'inset(50%)';
      const BW = W + PAD + EDGE, BH = H + PAD + EDGE, at = (mx + PAD - BW / 2) * nx + (my + PAD - BH / 2) * ny + (Math.abs(BW * nx) + Math.abs(BH * ny)) / 2;
      flap.style.background = `linear-gradient(${Math.atan2(nx, -ny)}rad,#8d7f98 ${at}px,#fff ${at + 9}px,#efe7f2 ${at + 26}px,#cfc3d6 ${at + d / 2}px)`;
      k.style.transform = `translate(${Curio.clamp(x, 0, W)}px,${Curio.clamp(y, 0, H)}px)`;
    };
    const px1 = Curio.spring(this, paint0, { k: 210, c: 22, rest: .1 }), py1 = Curio.spring(this, paint0, { k: 210, c: 22, rest: .1 });
    function paint0() { if (W > 1) paint(); }
    const rest = go => { px1[go](W - 34); py1[go](H - 28); };
    const off = () => { if (gone) return; gone = true; const had = this.root.activeElement === k; k.disabled = true; px1.to(W - W * 2.1); py1.to(H - H * 2.2); const end = () => { o.classList.add('done'); say.textContent = '已撕開'; if (had) this.$('.m .b').focus({ preventScroll: true }); this.emit('peel', {}); }; Curio.move(this.$('.h'), [{ opacity: 1 }, { opacity: 1, offset: .55 }, { opacity: 0 }], { duration: 420, easing: 'linear', fill: 'forwards' }).onfinish = end; };
    let x0 = 0, y0 = 0, moved = false;
    Curio.drag(k, { start: () => { x0 = px1.x; y0 = py1.x; px1.set(x0); py1.set(y0); moved = false; }, move: (e, dx, dy) => { if (Math.hypot(dx, dy) > 3) { moved = true; taps = 0; } px1.set(Math.min(W - 6, x0 + dx)); py1.set(Math.min(H - 6, y0 + dy)); }, end: e => { if (e.type === 'pointerup' && share > .22) off(); else rest('to'); } });
    // 鍵盤直接撕開；輕點先掀一下示範，再點一次才整張撕掉
    k.onclick = e => { if (!e.detail) return off(); if (moved) return; if (++taps > 1) return off(); px1.to(px1.goal, -1300); py1.to(py1.goal, -900); };
    this.$('.m .b').onclick = () => { gone = false; k.disabled = false; taps = 0; o.classList.remove('done'); this.$('.h').getAnimations().forEach(a => a.cancel()); px1.set(-W); py1.set(-H); rest('to'); say.textContent = ''; k.focus({ preventScroll: true }); };
    const ro = new ResizeObserver(() => { W = o.clientWidth || 1; H = o.clientHeight || 1; if (!gone) rest('set'); }); ro.observe(o); this.ends.push(() => ro.disconnect());
  },
  update() { this.$('.u b').textContent = this.p('code'); this.$('.f b').textContent = this.p('heading'); this.$('.f small').textContent = this.p('note'); this.$('.k').setAttribute('aria-label', this.p('heading')); }
});
