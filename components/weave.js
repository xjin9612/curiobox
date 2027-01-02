// <curio-weave gap="24" color-a color-b>  織線；經緯線交織成布，撥過會像琴弦震動
(() => {
  const { Effect, loop, define, clamp } = Curio;
  define('curio-weave', class extends Effect {
    static observedAttributes = ['gap', 'tension', 'color-a', 'color-b'];
    static html = `<style>:host{display:block;height:100%;min-height:200px;background:#1c2f4a;touch-action:pan-y}canvas{display:block;width:100%;height:100%;border-radius:inherit}</style><canvas aria-hidden="true"></canvas>`;
    mount() {
      const cv = this.root.querySelector('canvas'), x = cv.getContext('2d'); let W = 0, H = 0, G = 0, X = [], Y = [], last = null, idle = 0;
      const pluck = (a, b) => {
        // 游標路徑跨過哪條線，就依速度撥動那條線
        const hit = (list, p, q, along) => list.forEach(s => { if ((p - s.at) * (q - s.at) <= 0 && p !== q) { s.v += clamp((q - p) * .5, -9, 9); s.c = along; } });
        hit(X, a[0], b[0], b[1] / H); hit(Y, a[1], b[1], b[0] / W);
      };
      this.onpointermove = e => { const r = this.getBoundingClientRect(), p = [e.clientX - r.left, e.clientY - r.top]; if (last) pluck(last, p); last = p; idle = 0; }; this.onpointerleave = this.onpointercancel = () => { last = null; };
      this.anim = loop(this, (t, dt) => {
        const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1), g = clamp(this.num('gap', 24), 9, 40); if (!w || !h) return;
        if (w !== W || h !== H || g !== G || cv.width !== Math.round(w * d)) { W = w; H = h; G = g; cv.width = Math.round(w * d); cv.height = Math.round(h * d); const mk = L => Array.from({ length: Math.ceil(L / g) + 1 }, (_, i) => ({ at: i * g + (L % g) / 2, y: 0, v: 0, c: .5 })); X = mk(w); Y = mk(h); }
        // 一陣子沒人碰，就自己輕輕掃過一次
        idle += dt; if (idle > 3) { idle = 0; X.forEach((s, i) => setTimeout(() => { s.v += 2.4; s.c = .5; }, i * 16)); }
        const k = clamp(this.num('tension', .3), .05, .8); [...X, ...Y].forEach(s => { s.v = (s.v - s.y * k) * .955; s.y = clamp(s.y + s.v, -g * 1.1, g * 1.1); });
        // 被撥的位置振幅最大，往兩端遞減
        const bend = (s, u) => s.y * (u < s.c ? Math.sin(u / Math.max(.05, s.c) * Math.PI / 2) : Math.sin((1 - u) / Math.max(.05, 1 - s.c) * Math.PI / 2));
        const pt = (i, j) => { const a = X[i], b = Y[j]; return [a.at + bend(a, clamp(b.at / h)), b.at + bend(b, clamp(a.at / w))]; };
        x.setTransform(d, 0, 0, d, 0, 0); x.fillStyle = '#1c2f4a'; x.fillRect(0, 0, w, h); x.lineCap = 'round'; const A = this.str('color-a', '#f0b95b'), B = this.str('color-b', '#e6e9ef');
        const seg = (p, q, c, lw) => { x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.strokeStyle = 'rgb(8 16 30/.55)'; x.lineWidth = lw + 3; x.stroke(); x.strokeStyle = c; x.lineWidth = lw; x.stroke(); };
        const lw = g * .42, half = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        // 先畫壓在下面的線段，再畫浮在上面的，交錯就會出現編織感
        for (const over of [0, 1]) for (let i = 0; i < X.length; i++) for (let j = 0; j < Y.length; j++) {
          const p = pt(i, j), up = (i + j) % 2;
          if (up === over) { const a = j ? half(pt(i, j - 1), p) : [p[0], p[1] - g], b = j < Y.length - 1 ? half(p, pt(i, j + 1)) : [p[0], p[1] + g]; seg(a, p, A, lw); seg(p, b, A, lw); }
          else { const a = i ? half(pt(i - 1, j), p) : [p[0] - g, p[1]], b = i < X.length - 1 ? half(p, pt(i + 1, j)) : [p[0] + g, p[1]]; seg(a, p, B, lw); seg(p, b, B, lw); }
        }
      });
    }
    update() { this.anim?.wake(); }
  });
})();
