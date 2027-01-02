// <curio-inkdrop color-a color-b>  滴墨；按住越久墨越多，顏色會在水裡散開、互相推擠
(() => {
  const { Effect, loop, define, clamp, calm } = Curio;
  define('curio-inkdrop', class extends Effect {
    static observedAttributes = ['color-a', 'color-b'];
    static html = `<style>:host{display:block;height:100%;min-height:200px;background:#eef0f4;touch-action:pan-y;cursor:crosshair}canvas{display:block;width:100%;height:100%;border-radius:inherit}</style><canvas aria-hidden="true"></canvas>`;
    mount() {
      const cv = this.root.querySelector('canvas'), x = cv.getContext('2d'); let D = [], hold = null, W = 0, H = 0, n = 0, auto = 1.2;
      // 每一滴是一圈點；新的墨會依面積守恆把舊的往外推（大理石紋的作法）
      const drop = (cx, cy, r, c) => { for (const d of D) for (const p of d.p) { const dx = p[0] - cx, dy = p[1] - cy, q = dx * dx + dy * dy || .01, k = Math.sqrt(1 + r * r / q); p[0] = cx + dx * k; p[1] = cy + dy * k; } D.push({ c, p: Array.from({ length: 220 }, (_, i) => { const a = i / 220 * 6.2832; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }) }); if (D.length > 34) D.shift(); };
      const comb = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 1) return; const f = Math.min(l, 24); for (const d of D) for (const p of d.p) { const q = Math.hypot(p[0] - b[0], p[1] - b[1]), k = f * Math.exp(-q / 26); p[0] += dx / l * k; p[1] += dy / l * k; } };
      const color = () => { const k = n++ % 4; return [this.str('color-a', '#1b2350'), '#eef0f4', this.str('color-b', '#e2574c'), '#c9d2ea'][k]; }, at = e => { const r = this.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; let last;
      this.onpointerdown = e => { hold = { p: at(e), c: color(), t: 0 }; auto = 6; Curio.grip(this, e.pointerId, up); }; this.onpointermove = e => { const p = at(e); if (last && !hold) { comb(last, p); auto = 6; } else if (hold && Math.hypot(p[0] - hold.p[0], p[1] - hold.p[1]) > 8) { const s = hold.p; hold.p = p; comb(s, p); } last = p; }; this.onpointerleave = () => { last = null; }; const up = () => { hold = null; }; addEventListener('pointerup', up); addEventListener('pointercancel', up); this.off = () => { removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
      this.anim = loop(this, (t, dt) => { const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w) return; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); if (!W) { W = w; H = h; const S = Math.sqrt(w * h); for (let i = 0; i < 26; i++) drop(w * [.24, .5, .78, .38, .66][i % 5] + i * 5 % 13, h * [.4, .62, .36, .8, .15][i % 5] + i * 7 % 11, S * (.085 + (i * 7 % 10) / 190), color()); for (let i = 1; i < 14; i++) for (let j = 0; j < 22; j++) { const y = i % 2 ? j : 22 - j, s = i % 2 ? 1 : -1; comb([w * i / 14, h * y / 22], [w * i / 14, h * (y + s) / 22]); } } W = w; H = h; } if (hold) { hold.t += dt; if (hold.t > .03) { drop(hold.p[0] + Math.random(), hold.p[1], 7 + Math.random() * 5, hold.c); hold.t = 0; } } else if (!calm.matches && (auto -= dt) < 0) { auto = 2.6; drop(W * (.15 + Math.random() * .7), H * (.15 + Math.random() * .7), 16 + Math.random() * 22, color()); }
        x.setTransform(d, 0, 0, d, 0, 0); x.fillStyle = '#eef0f4'; x.fillRect(0, 0, w, h); x.lineJoin = 'round'; for (const o of D) { for (const p of o.p) { p[0] += Math.sin(p[1] * .021 + t * .5) * dt * 3; p[1] += Math.cos(p[0] * .018 + t * .4) * dt * 3; } x.beginPath(); o.p.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fillStyle = o.c; x.fill(); } });
    }
    clean() { this.off?.(); super.clean(); }
    update() { this.anim?.wake(); }
  });
})();
