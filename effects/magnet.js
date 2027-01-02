// <curio-magnet gap="34" color="#ff5a36" pull="1">  磁吸標記；放手後吸到最近的格點，事件 snap
(() => {
  const { Effect, loop, clamp, define, calm } = Curio;
  define('curio-magnet', class extends Effect {
    static observedAttributes = ['gap', 'color', 'pull'];
    static html = `<style>
:host{color-scheme:var(--curio-scheme,dark);display:block;height:100%;min-height:200px;color:light-dark(#5b76b8,#cfdcff);background:light-dark(#e6ebf7,#0c0d10)}
button{display:block;width:100%;height:100%;padding:0;border:0;border-radius:inherit;background:none;color:inherit;cursor:grab;touch-action:pan-y;overflow:hidden}button:active{cursor:grabbing}
button:focus-visible{outline:3px solid currentColor;outline-offset:-5px}canvas{display:block;width:100%;height:100%}
</style><button type="button" aria-label="磁吸標記，可拖動，也可用方向鍵一次移一格"><canvas></canvas></button>`;
    mount() {
      const btn = this.root.querySelector('button'), cv = btn.firstElementChild, x = cv.getContext('2d');
      let W = 0, H = 0, X = 0, Y = 0, tx = null, ty = 0, vx = 0, vy = 0, drag = false;
      const grid = () => { const g = clamp(this.num('gap', 34), 18, 80), nx = Math.max(1, Math.floor(W / g)), ny = Math.max(1, Math.floor(H / g)); return { g, nx, ny, ox: (W - (nx - 1) * g) / 2, oy: (H - (ny - 1) * g) / 2 }; };
      const snap = (a, b) => { const k = grid(), i = clamp(Math.round((a - k.ox) / k.g), 0, k.nx - 1), j = clamp(Math.round((b - k.oy) / k.g), 0, k.ny - 1); return [k.ox + i * k.g, k.oy + j * k.g, i, j]; };
      this.anim = loop(this, () => {
        const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || !h) return false;
        if (w !== W || h !== H || cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) {
          const fx = tx === null ? .6 : tx / W, fy = tx === null ? .45 : ty / H; W = w; H = h; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
          [tx, ty] = snap(fx * W, fy * H); X = tx; Y = ty; vx = vy = 0;
        }
        if (calm.matches) { X = tx; Y = ty; } else { vx = (vx + (tx - X) * .2) * .72; vy = (vy + (ty - Y) * .2) * .72; X += vx; Y += vy; }
        x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); x.lineCap = 'round';
        const ink = getComputedStyle(btn).color, k = grid(), pull = this.num('pull', 1);
        x.strokeStyle = ink;
        // 每根指針轉向標記，越近越長、越粗
        for (let j = 0; j < k.ny; j++) for (let i = 0; i < k.nx; i++) {
          const px = k.ox + i * k.g, py = k.oy + j * k.g, dx = X - px, dy = Y - py, r = Math.hypot(dx, dy), near = Math.exp(-r / (k.g * 3.2 * Math.max(.2, pull)));
          if (r < 17) continue;
          const len = k.g * (.1 + .28 * near), ux = dx / r, uy = dy / r, s = Math.min(r - 17, k.g * .25 * near);
          x.globalAlpha = .28 + .72 * near; x.lineWidth = 2 + 2.6 * near; x.beginPath(); x.moveTo(px - ux * len + ux * s, py - uy * len + uy * s); x.lineTo(px + ux * len + ux * s, py + uy * len + uy * s); x.stroke();
        }
        x.globalAlpha = 1; const v = Math.min(.45, Math.hypot(vx, vy) / 60);
        x.save(); x.translate(X, Y); x.rotate(Math.atan2(vy, vx)); x.scale(1 + v, 1 - v * .6); x.fillStyle = this.str('color', '#ff5a36'); x.beginPath(); x.arc(0, 0, drag ? 17 : 14, 0, 7); x.fill(); x.restore();
        x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, 4.5, 0, 7); x.fill();
        return drag || Math.abs(tx - X) + Math.abs(ty - Y) + Math.abs(vx) + Math.abs(vy) > .05;
      });
      const to = e => { const b = btn.getBoundingClientRect(); tx = clamp(e.clientX - b.left, 0, W); ty = clamp(e.clientY - b.top, 0, H); this.anim.wake(); };
      const settle = () => { const s = snap(tx, ty); [tx, ty] = s; this.anim.wake(); this.emit('snap', { column: s[2], row: s[3] }); };
      // 手指要按在標記附近才拖動，按在其他地方照常捲動頁面
      const hit = p => { const b = btn.getBoundingClientRect(); return Math.hypot(p.clientX - b.left - X, p.clientY - b.top - Y) < 44; };
      btn.addEventListener('touchstart', e => { if (hit(e.touches[0])) e.preventDefault(); }, { passive: false });
      btn.onpointerdown = e => { if (e.pointerType === 'touch' && !hit(e)) return; drag = true; btn.setPointerCapture(e.pointerId); Curio.grip(btn, e.pointerId, () => { drag = false; [tx, ty] = snap(tx, ty); this.anim.wake(); }); to(e); };
      btn.onpointermove = e => { if (drag) to(e); };
      btn.onpointerup = btn.onpointercancel = () => { if (drag) { drag = false; settle(); } };
      btn.onkeydown = e => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (m) { e.preventDefault(); const g = grid().g; tx += m[0] * g; ty += m[1] * g; settle(); } };
    }
    update() { this.anim?.wake(); }
  });
})();
