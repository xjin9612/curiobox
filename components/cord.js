// <curio-cord checked label="檯燈">  拉繩開關；繩子會甩，往下拉到底才切換；事件 change，detail.checked
Curio.ui('cord', {
  form: el => el.p('checked') ? el.getAttribute('value') ?? 'on' : null,
  props: { checked: false, label: '檯燈' },
  css: `:host{--w:300px;display:flex;flex-direction:column;text-align:center}.o{position:relative;flex:1 0 206px;border-radius:12px;overflow:hidden;background:#0a0b10;box-shadow:inset 0 2px 10px rgb(0 0 0/.6),0 1px 0 rgb(255 255 255/.16)}.o::before{content:"";position:absolute;inset:0;opacity:0;background:radial-gradient(150px 170px at 50% 74px,rgb(255 214 140/.95),rgb(255 160 80/.38) 45%,transparent 78%);transition:opacity .28s}.on::before{opacity:1}
svg.a{position:absolute;left:0;top:0;width:100%;height:206px;overflow:visible}.s{fill:#30333f;stroke:color-mix(in srgb,var(--tint) 28%,transparent);transition:fill .28s}.on .s{fill:#c98a4b}.u{fill:#4b4f5d;transition:fill .2s}.on .u{fill:#fff4d6}.w{stroke:#5b6070;stroke-width:3}.c{fill:none;stroke:#d9dfeb;stroke-width:2.4;stroke-linecap:round}
.k{position:absolute;left:0;top:0;width:48px;height:48px;margin:-24px 0 0 -24px;padding:0;border:0;border-radius:50%;background:none;cursor:grab;touch-action:none}.k:active{cursor:grabbing}.k::before{content:"";position:absolute;left:15px;top:13px;width:18px;height:24px;border-radius:9px 9px 11px 11px;background:linear-gradient(100deg,#fff,#aab2c4);box-shadow:var(--lift)}.k:focus-visible{outline-offset:-4px}.p{display:block;margin-top:12px}`,
  html: `<div class="o"><svg class="a" viewBox="0 0 264 206" preserveAspectRatio="xMidYMin meet" aria-hidden="true"><path class="w" d="M132 0v26"/><path class="s" d="M108 26h48l34 52H74z"/><path class="u" d="M112 78h40a20 20 0 0 1-40 0z"/><path class="c"/></svg><button class="k" type="button" role="switch"></button></div><small class="p" role="status"></small>`,
  mount() {
    this.fill = v => this.toggleAttribute('checked', v === true || !!v && v !== 'off' && v !== 'false');
    const o = this.$('.o'), k = this.$('.k'), rope = this.$('.c'), N = 9, SEG = 7.5, TOP = [168, 78], REST = TOP[1] + SEG * (N - 1), LIMIT = 30;
    const P = Array.from({ length: N }, (_, i) => ({ x: TOP[0], y: TOP[1] + i * SEG, a: TOP[0], b: TOP[1] + i * SEG })), tip = P[N - 1];
    let seg = SEG, held = null, raf = 0, last = 0, calmFor = 0, fired = false;
    const shift = () => (o.clientWidth - 264) / 2;
    const draw = () => { let d = `M${P[0].x} ${P[0].y}`; for (let i = 1; i < N - 1; i++) d += `Q${P[i].x.toFixed(1)} ${P[i].y.toFixed(1)} ${((P[i].x + P[i + 1].x) / 2).toFixed(1)} ${((P[i].y + P[i + 1].y) / 2).toFixed(1)}`; rope.setAttribute('d', `${d}L${tip.x.toFixed(1)} ${tip.y.toFixed(1)}`); k.style.transform = `translate(${tip.x + shift()}px,${tip.y + 8}px)`; };
    const solve = () => {
      // 拉長的繩節在放手後逐漸縮回；瞬間縮回會把繩子彈到燈罩上
      seg += ((held ? Math.max(SEG, Math.hypot(held.x - TOP[0], held.y - TOP[1]) / (N - 1)) : SEG) - seg) * (held ? 1 : .05);
      for (const p of P.slice(1)) { const vx = (p.x - p.a) * .988, vy = (p.y - p.b) * .988; p.a = p.x; p.b = p.y; p.x += vx; p.y += vy + .11; }
      for (let n = 0; n < 14; n++) { P[0].x = TOP[0]; P[0].y = TOP[1]; if (held) { tip.x = held.x; tip.y = held.y; } for (let i = 1; i < N; i++) { const p = P[i - 1], q = P[i], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, m = (d - seg) / d / 2; p.x += dx * m; p.y += dy * m; q.x -= dx * m; q.y -= dy * m; } }
      P[0].x = TOP[0]; P[0].y = TOP[1];
    };
    let debt = 0;
    const tick = now => {
      debt = Math.min(.05, debt + (now - last) / 1000); last = now; while (debt > 1 / 240) { solve(); debt -= 1 / 240; } draw();
      calmFor = !held && Math.max(...P.map(p => Math.hypot(p.x - p.a, p.y - p.b))) < .012 ? calmFor + 1 : 0; raf = calmFor > 24 ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => { calmFor = 0; if (!raf && !Curio.calm.matches) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const straight = q => { P.forEach((p, i) => { const f = i / (N - 1); p.x = p.a = TOP[0] + (q.x - TOP[0]) * f; p.y = p.b = TOP[1] + (q.y - TOP[1]) * f; }); draw(); };
    const flip = () => { this.toggleAttribute('checked'); navigator.vibrate?.(12); this.emit('change', { checked: this.hasAttribute('checked') }); };
    const hold = (x, y) => { const dx = x - TOP[0], dy = Math.max(6, y - TOP[1]), d = Math.hypot(dx, dy), full = REST - TOP[1], m = d > full ? (full + (LIMIT + 10) * (1 - 1 / ((d - full) / 34 + 1))) / d : 1; held = { x: Curio.clamp(TOP[0] + dx * m, 22 - shift(), 242 + shift()), y: TOP[1] + dy * m }; if (!fired && dy - full > LIMIT) { fired = true; flip(); } if (Curio.calm.matches) straight(held); else wake(); };
    let x0 = 0, y0 = 0, moved = false, skip = false;
    Curio.drag(k, { start: () => { x0 = tip.x; y0 = tip.y; fired = moved = false; }, move: (e, dx, dy) => { if (Math.hypot(dx, dy) > 4) moved = true; if (moved) hold(x0 + dx, y0 + dy); }, end: () => { held = null; skip = moved; if (Curio.calm.matches) straight({ x: TOP[0], y: REST }); else wake(); } });
    // 點一下或用鍵盤：自動拉一次；拖曳結束後瀏覽器補送的 click 不算
    k.onclick = () => { if (skip) { skip = false; return; } if (Curio.calm.matches) return flip(); fired = true; const t0 = performance.now(), down = () => { const p = Math.min(1, (performance.now() - t0) / 110); held = { x: TOP[0] + p, y: REST + 24 * p * (2 - p) }; wake(); if (p < 1) requestAnimationFrame(down); else this.later(() => { flip(); held = null; }, 30); }; down(); };
    k.onkeydown = () => { skip = false; };
    const ro = new ResizeObserver(draw); ro.observe(o); this.ends.push(() => { cancelAnimationFrame(raf); ro.disconnect(); }); draw();
  },
  update() { const on = this.p('checked'), k = this.$('.k'); this.$('.o').classList.toggle('on', on); k.setAttribute('aria-checked', on); k.setAttribute('aria-label', this.p('label')); this.$('.p').textContent = `${this.p('label')}${on ? '亮著' : '關著'}，往下拉繩子`; }
});
