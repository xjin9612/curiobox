// <curio-knob kind="glass" label="柔光">  材質開關；kind 是 glass 玻璃球、drop 水滴、fur 毛絨，跟 jelly 是同一組；可以按，也可以把球撥過去；事件 change，detail.checked
(() => {
  const { Effect, loop, define, calm, clamp } = Curio, W = 164, H = 84, R = 32, A = 42, B = W - 42;
  define('curio-knob', class extends Effect {
    static form = el => el.hasAttribute('checked') ? el.str('value', 'on') : null;
    static observedAttributes = ['checked', 'label', 'kind'];
    static html = `<style>
:host{color-scheme:var(--curio-scheme,dark);display:inline-block;-webkit-tap-highlight-color:transparent}
button{position:relative;display:block;width:${W}px;height:${H}px;padding:0;border:0;border-radius:${H / 2}px;background:light-dark(#d5dcea,#23262f);cursor:pointer;touch-action:pan-y;box-shadow:inset 0 4px 10px light-dark(rgb(18 28 56/.24),rgb(0 0 0/.5)),inset 0 -1px 1px rgb(255 255 255/.4),0 0 0 1px light-dark(rgb(18 28 56/.08),rgb(255 255 255/.12));transition:background-color .16s}button[aria-checked=true]{background:light-dark(#9db7f0,#4a68c8)}button:focus-visible{outline:3px solid light-dark(#22304f,#fff);outline-offset:4px}canvas{display:block;width:100%;height:100%;border-radius:inherit}
</style><button type="button" role="switch"><canvas aria-hidden="true"></canvas></button>`;
    fill(v) { this.toggleAttribute('checked', v === true || !!v && v !== 'off' && v !== 'false'); }
    mount() {
      const b = this.root.querySelector('button'), cv = b.firstElementChild, x = cv.getContext('2d'), on = () => this.hasAttribute('checked'); this.btn = b;
      let p = on() ? B : A, v = 0, held = null, moved = false, ink = null, lean = 0, tail = p, tv = 0;
      const rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(97), HAIR = Array.from({ length: 1500 }, () => { const r = Math.sqrt(rnd()), a = rnd() * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r, .72 + rnd() * .56, rnd()]; }).sort((a, b) => a[1] - b[1]);
      const glass = () => {
        // 球底下的直條透過玻璃會放大並上下顛倒
        x.save(); x.beginPath(); x.arc(p, H / 2, R, 0, 7); x.clip(); x.fillStyle = on() ? '#86a5f2' : '#aab4c8'; x.fillRect(p - R, 0, R * 2, H); x.strokeStyle = 'rgb(255 255 255/.5)'; x.lineWidth = 3; for (let i = -6; i < 24; i++) { const d = (i * 11 - p) / R; if (Math.abs(d) > 2.2) continue; const u = -Math.sin(clamp(d * .72, -1.5, 1.5)) * R; x.beginPath(); x.moveTo(p + u, H / 2 - Math.sqrt(Math.max(0, R * R - u * u))); x.quadraticCurveTo(p + u * 1.24, H / 2, p + u, H / 2 + Math.sqrt(Math.max(0, R * R - u * u))); x.stroke(); }
        let g = x.createRadialGradient(p, H / 2, R * .5, p, H / 2, R); g.addColorStop(0, 'rgb(255 255 255/0)'); g.addColorStop(.72, 'rgb(20 34 80/.16)'); g.addColorStop(.95, 'rgb(12 20 52/.6)'); g.addColorStop(1, 'rgb(255 255 255/.7)'); x.fillStyle = g; x.fillRect(p - R, 0, R * 2, H); g = x.createRadialGradient(p + 6, H / 2 + 15, 1, p + 6, H / 2 + 15, 20); g.addColorStop(0, 'rgb(255 255 255/.85)'); g.addColorStop(1, 'rgb(255 255 255/0)'); x.fillStyle = g; x.fillRect(p - R, 0, R * 2, H);
        x.translate(p - 11, H / 2 - 15); x.rotate(-.6); x.fillStyle = 'rgb(255 255 255/.94)'; x.beginPath(); x.ellipse(0, 0, 11, 5.5, 0, 0, 7); x.fill(); x.restore();
      };
      const drop = () => {
        // 尾巴慢一點跟上，兩個圓之間用頸部連起來
        const d = p - tail, far = Math.min(1, Math.abs(d) / 70), r1 = R - far * 4, r2 = R * (.62 - far * .36), y = H / 2; x.beginPath(); x.arc(p, y, r1, 0, 7); if (Math.abs(d) > 5) { const s = Math.sign(d); x.moveTo(p, y - r1); x.quadraticCurveTo(p - s * r1 * .8, y - r2 * .7, tail, y - r2); x.arc(tail, y, Math.max(1, r2), -Math.PI / 2, Math.PI / 2, s > 0); x.quadraticCurveTo(p - s * r1 * .8, y + r2 * .7, p, y + r1); }
        const g = x.createLinearGradient(0, y - R, 0, y + R); g.addColorStop(0, 'rgb(255 255 255/.36)'); g.addColorStop(.55, 'rgb(190 220 255/.16)'); g.addColorStop(1, 'rgb(255 255 255/.82)'); x.save(); x.shadowColor = 'rgb(8 20 60/.42)'; x.shadowBlur = 14; x.shadowOffsetY = 7; x.fillStyle = on() ? 'rgb(206 224 255/.62)' : 'rgb(226 234 246/.6)'; x.fill(); x.restore(); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgb(255 255 255/.78)'; x.lineWidth = 1.3; x.stroke();
        x.fillStyle = '#fff'; x.beginPath(); x.ellipse(p - 11, y - 15, 8, 4.6, -.6, 0, 7); x.fill(); x.beginPath(); x.arc(p + 1, y - 21, 2, 0, 7); x.fill();
      };
      const fur = () => {
        // 毛被風壓向反方向，停下來才慢慢站回去
        x.save(); x.shadowColor = 'rgb(20 14 10/.5)'; x.shadowBlur = 12; x.shadowOffsetY = 7; x.fillStyle = on() ? '#c98a5a' : '#a59d97'; x.beginPath(); x.arc(p, H / 2, R * .84, 0, 7); x.fill(); x.restore(); x.lineCap = 'round'; const base = on() ? [228, 158, 104] : [206, 199, 192];
        for (const [a, c, l, s] of HAIR) { const X = p + a * R * .84, Y = H / 2 + c * R * .84, L = 7.5 * l, u = .74 + s * .22 - c * .24 - a * .1, dx = a * L * .8 - lean * L * 1.1, dy = c * L * .66 + 1.6 - Math.abs(lean) * 1.4; x.strokeStyle = `rgb(${base.map(n => Math.round(Math.min(255, n * u + 18))).join(' ')})`; x.lineWidth = 1.05; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + dx * .4 + a * 2, Y + dy * .3, X + dx, Y + dy); x.stroke(); }
      };
      this.anim = loop(this, (t, dt) => {
        const d = Math.min(2, devicePixelRatio || 1); if (cv.width !== W * d) { cv.width = W * d; cv.height = H * d; } const to = held !== null ? held : on() ? B : A;
        if (calm.matches) { p = tail = to; v = tv = lean = 0; } else for (let i = 0; i < 4; i++) { const h = dt / 4; v += ((to - p) * (held !== null ? 700 : 210) - v * (held !== null ? 46 : 19)) * h; p += v * h; tv += ((p - tail) * 150 - tv * 17) * h; tail += tv * h; lean += (clamp(v / 420, -1, 1) - lean) * Math.min(1, h * (Math.abs(v) > 60 ? 18 : 4)); }
        x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); ({ drop, fur }[this.str('kind', 'glass')] || glass)(); return held !== null || Math.abs(to - p) + Math.abs(v) + Math.abs(p - tail) + Math.abs(lean) * 9 > .12;
      });
      const set = c => { if (c !== on()) { this.toggleAttribute('checked', c); navigator.vibrate?.(6); this.emit('change', { checked: c }); } this.anim.wake(); };
      // 撥過一半就算；只點一下就切換
      let x0 = 0, p0 = 0; b.onpointerdown = e => { if (e.button) return; b.setPointerCapture(e.pointerId); Curio.grip(b, e.pointerId); x0 = e.clientX; p0 = p; moved = false; ink = e.pointerId; }; b.onpointermove = e => { if (ink !== e.pointerId) return; if (!moved && Math.abs(e.clientX - x0) < 5) return; moved = true; held = clamp(p0 + e.clientX - x0, A - 6, B + 6); this.anim.wake(); };
      b.onpointerup = b.onpointercancel = e => { if (ink === null) return; ink = null; if (moved) { const c = e.type === 'pointerup' ? held > W / 2 : on(); held = null; set(c); } if (e.type === 'pointercancel') moved = false; }; b.onclick = () => { if (moved) { moved = false; return; } set(!on()); }; this.update();
    }
    update() { if (!this.btn) return; this.btn.setAttribute('aria-checked', this.hasAttribute('checked')); this.btn.setAttribute('aria-label', this.str('label', '柔光')); this.anim?.wake(); }
  });
})();
