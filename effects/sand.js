// <curio-sand gap="9" hold="7" color="#d8ccb6">  枯山水；游標像耙子一樣在沙上耙出紋路，過一會被風撫平
(() => {
  const { Effect, loop, define, calm } = Curio;
  const TEETH = 5, STONES = [[.24, .4, 30], [.3, .62, 17], [.74, .58, 38]];
  define('curio-sand', class extends Effect {
    static observedAttributes = ['gap', 'hold', 'color'];
    static html = `<style>:host{display:block;height:100%;min-height:200px;background:#d8ccb6;touch-action:pan-y}canvas{display:block;width:100%;height:100%;border-radius:inherit}</style><canvas aria-hidden="true"></canvas>`;
    mount() {
      const cv = this.root.querySelector('canvas'), x = cv.getContext('2d'), base = document.createElement('canvas'), b = base.getContext('2d'); let W = 0, H = 0, D = 1, clock = 0, dirty = true, trail = [], key = '';
      // 一條溝＝一道暗線加上旁邊一道亮線，光從左上來
      const groove = (g, draw, a = 1) => { g.globalAlpha = a; g.lineWidth = 1.6; g.strokeStyle = 'rgb(70 52 30/.42)'; g.beginPath(); draw(0); g.stroke(); g.strokeStyle = 'rgb(255 252 242/.75)'; g.beginPath(); draw(1.7); g.stroke(); g.globalAlpha = 1; };
      const garden = () => {
        const gap = Math.max(5, this.num('gap', 9)), sand = this.str('color', '#d8ccb6'), k = Math.min(1.25, H / 260); base.width = cv.width; base.height = cv.height; b.setTransform(D, 0, 0, D, 0, 0); b.fillStyle = sand; b.fillRect(0, 0, W, H);
        for (let i = 0; i < W * H / 26; i++) { b.fillStyle = i % 2 ? 'rgb(255 255 255/.16)' : 'rgb(80 60 35/.12)'; b.fillRect(Math.random() * W, Math.random() * H, 1.2, 1.2); }
        for (let y = gap / 2; y < H; y += gap) groove(b, o => { b.moveTo(0, y + o); b.lineTo(W, y + o); });
        // 石頭周圍改耙成同心圓，再放上石頭
        for (const [u, v, s] of STONES) { const cx = u * W, cy = v * H, r = s * k, rings = 3; b.save(); b.beginPath(); b.arc(cx, cy, r + gap * (rings + .5), 0, 7); b.fillStyle = sand; b.fill(); b.clip(); for (let i = 0; i <= rings; i++) groove(b, o => b.arc(cx + o * .7, cy + o, r + gap * (i + .35), 0, 7)); b.restore(); }
        for (const [u, v, s] of STONES) { const cx = u * W, cy = v * H, r = s * k, g = b.createRadialGradient(cx - r * .4, cy - r * .5, r * .1, cx, cy, r * 1.15); g.addColorStop(0, '#8d918f'); g.addColorStop(.55, '#565b5c'); g.addColorStop(1, '#2d3133'); b.save(); b.shadowColor = 'rgb(50 36 18/.55)'; b.shadowBlur = 12 * D; b.shadowOffsetX = 4 * D; b.shadowOffsetY = 7 * D; b.fillStyle = g; b.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, q = r * (.86 + .09 * Math.sin(a * 2 + s) + .05 * Math.sin(a * 3 + s * 2)); b.lineTo(cx + Math.cos(a) * q * 1.1, cy + Math.sin(a) * q * .84); } b.fill(); b.restore(); }
      };
      const pass = P => {
        const gap = Math.max(5, this.num('gap', 9)), wide = gap * TEETH; if (P.length < 3) return;
        const N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], c = P[Math.min(P.length - 1, i + 1)], dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 1; return [-dy / d, dx / d]; });
        const run = (from, to, a) => { if (to - from < 1) return; const line = off => o => { for (let i = from; i <= to; i++) { const px = P[i].x + N[i][0] * off, py = P[i].y + N[i][1] * off + o; if (i === from) x.moveTo(px, py); else x.lineTo(px, py); } }; x.globalAlpha = a; x.strokeStyle = this.str('color', '#d8ccb6'); x.lineWidth = wide; x.lineJoin = 'round'; x.lineCap = 'butt'; x.beginPath(); line(0)(0); x.stroke(); for (let t = 0; t < TEETH; t++) groove(x, line((t - (TEETH - 1) / 2) * gap), a); };
        // 最舊的一段逐漸變淡，像被風填平
        const soft = Math.min(P.length - 1, 14); for (let i = 0; i < soft; i++) run(i, i + 1, i / soft); run(soft, P.length - 1, 1);
      };
      this.onpointermove = e => { if (calm.matches) return; const r = this.getBoundingClientRect(), p = { x: e.clientX - r.left, y: e.clientY - r.top, t: clock }, last = trail.at(-1); if (!last || last.cut || Math.hypot(p.x - last.x, p.y - last.y) > 5) { trail.push(p); if (trail.length > 420) trail.shift(); dirty = true; this.anim.wake(); } };
      this.onpointerleave = this.onpointercancel = () => { if (trail.length) trail.at(-1).cut = true; };
      this.anim = loop(this, (_, dt) => {
        const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w) return false; clock += dt; const now = [w, h, d, this.num('gap', 9), this.str('color', '')].join();
        if (now !== key) { key = now; W = w; H = h; D = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); garden(); dirty = true; }
        const old = clock - Math.max(1, this.num('hold', 7)), n = trail.findIndex(p => p.t > old), drop = n < 0 ? trail.length : n; if (drop) { trail.splice(0, drop); dirty = true; }
        if (!dirty) return trail.length > 0; dirty = trail.length > 0 && trail.length < 15; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(base, 0, 0); x.setTransform(d, 0, 0, d, 0, 0);
        let from = 0; trail.forEach((p, i) => { if (p.cut || i === trail.length - 1) { pass(trail.slice(from, i + 1)); from = i + 1; } });
        // 石頭永遠在最上面
        for (const [u, v, s] of STONES) { const r = s * Math.min(1.25, h / 260) * 1.02; x.save(); x.beginPath(); x.ellipse(u * w, v * h, r * 1.06, r * .84, 0, 0, 7); x.clip(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(base, 0, 0); x.restore(); }
        return trail.length > 0;
      });
    }
    update() { this.anim?.wake(); }
  });
})();
