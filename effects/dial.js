// <curio-dial value="42" min="0" max="100" color="#ff5a1f" label="音量">  精密旋鈕；事件 change，detail.value
// <curio-dial kind="temp" value="24">  溫度外觀：一格 0.5 度，預設 16～30，刻度由冷到暖，背景跟著變色
(() => {
  const { Effect, loop, clamp, define, calm } = Curio;
  define('curio-dial', class extends Effect {
    static form = el => el.read();
    static observedAttributes = ['value', 'color', 'label', 'min', 'max', 'kind'];
    static html = `<style>
:host{color-scheme:var(--curio-scheme,dark);display:grid;place-items:center;height:100%;min-height:200px;background:light-dark(#e6ebf7,#0c0d10);color:light-dark(#161c2e,#f3f7fd)}

.g{position:absolute;inset:0;z-index:-1;width:auto;height:auto;border-radius:inherit;pointer-events:none;background:radial-gradient(75% 85% at 50% 50%,color-mix(in oklab,var(--t,transparent) 46%,transparent),transparent 78%);opacity:0}:host{position:relative;isolation:isolate}:host([kind=temp]) .g{opacity:1}div{width:206px;height:206px;border-radius:50%;cursor:grab;touch-action:pan-y}div:active{cursor:grabbing}div:focus-visible{outline:3px solid currentColor;outline-offset:2px}canvas{display:block;width:100%;height:100%}
</style><div class="g" aria-hidden="true"></div><div role="slider" tabindex="0" ><canvas></canvas></div>`;
    mount() {
      const el = this.root.querySelector('[role=slider]'), cv = el.firstElementChild, x = cv.getContext('2d'); this.el = el; this.update();
      let s = this.at(), last = null, from = 0, far = 0; const span = () => this.hi - this.lo, digits = () => this.step < 1 ? 1 : 0;
      const set = v => { v = clamp(v, this.lo, this.hi); this.raw = v; const n = +(Math.round(v / this.step) * this.step).toFixed(1); if (n !== this.read()) { this.setAttribute('value', n); this.emit('change', { value: n }); } };
      const angle = e => { const r = el.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
      el.addEventListener('touchstart', e => { const r = el.getBoundingClientRect(), p = e.touches[0]; if (Math.hypot(p.clientX - r.left - 103, p.clientY - r.top - 103) < 74) e.preventDefault(); }, { passive: false });
      // 用角度差累加，轉過頭也不會跳回另一端
      el.onpointerdown = e => { el.focus({ preventScroll: true }); el.setPointerCapture(e.pointerId); Curio.grip(el, e.pointerId, () => { last = null; }); last = angle(e); far = 0; this.raw = from = this.read(); };
      el.onpointermove = e => { if (last === null) return; const a = angle(e); let d = a - last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; last = a; far += Math.abs(d); set(this.raw + d / (Math.PI * 1.5) * span()); };
      // 沒有轉動就放開：直接轉到點的那一格，點在下面的缺口就到比較近的那一頭
      el.onpointerup = el.onpointercancel = e => { if (last !== null && e.type === 'pointercancel') set(from); else if (last !== null && far < .04) { const p = ((angle(e) - Math.PI * .75) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) / (Math.PI * 1.5); set(this.lo + (p > 1.17 ? 0 : Math.min(1, p)) * span()); } last = null; };
      el.onkeydown = e => { const v = this.read(), S = this.step, B = span() / 10, n = { ArrowUp: v + S, ArrowRight: v + S, ArrowDown: v - S, ArrowLeft: v - S, PageUp: v + B, PageDown: v - B, Home: this.lo, End: this.hi }[e.key]; if (n !== undefined) { e.preventDefault(); set(n); } };
      this.anim = loop(this, () => {
        const d = Math.min(2, devicePixelRatio || 1), W = Math.round(206 * d); if (cv.width !== W) cv.width = cv.height = W;
        const v = this.at(); s = Math.abs(v - s) < .05 ? v : s + (v - s) * (calm.matches ? 1 : .2); const hot = this.temp, tone = p => { const S = [[70, 140, 255], [96, 190, 230], [246, 214, 150], [255, 150, 70], [240, 84, 48]], u = clamp(p, 0, 1) * 4, i = Math.min(3, Math.floor(u)); return `rgb(${S[i].map((n, k) => Math.round(n + (S[i + 1][k] - n) * (u - i))).join(' ')})`; }, c = hot ? tone(s / 100) : this.str('color', '#ff5a1f'), dark = !Curio.light(this); if (hot) this.root.querySelector('.g').style.setProperty('--t', c); const at = p => Math.PI * (.75 + 1.5 * p);
        x.setTransform(d, 0, 0, d, 103 * d, 103 * d); x.clearRect(-103, -103, 206, 206); x.lineCap = 'round';
        for (let i = 0; i <= 60; i++) { const p = i / 60, a = at(p), on = p * 100 <= s, big = i % 10 === 0; x.strokeStyle = hot ? tone(p) : on ? c : dark ? '#ffffff' : '#25304f'; x.globalAlpha = on ? 1 : .3; x.lineWidth = big ? 3 : 2; x.beginPath(); x.moveTo(Math.cos(a) * 97, Math.sin(a) * 97); x.lineTo(Math.cos(a) * (big ? 83 : 88), Math.sin(a) * (big ? 83 : 88)); x.stroke(); }
        x.globalAlpha = 1; let g = x.createLinearGradient(0, -72, 0, 72); g.addColorStop(0, '#8a8f9e'); g.addColorStop(1, '#15161b'); x.shadowColor = 'rgb(0 0 0/.6)'; x.shadowBlur = 16 * d; x.shadowOffsetY = 9 * d; x.fillStyle = g; x.beginPath(); x.arc(0, 0, 70, 0, 7); x.fill(); x.shadowColor = 'transparent';
        g = x.createLinearGradient(0, -60, 0, 60); g.addColorStop(0, '#1d1f26'); g.addColorStop(1, '#434754'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 61, 0, 7); x.fill();
        const a = at(s / 100); x.strokeStyle = c; x.lineWidth = 6; x.beginPath(); x.moveTo(Math.cos(a) * (hot ? 49 : 42), Math.sin(a) * (hot ? 49 : 42)); x.lineTo(Math.cos(a) * 53, Math.sin(a) * 53); x.stroke();
        x.fillStyle = '#f3f7fd'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${hot ? 28 : 34}px system-ui,sans-serif`; x.fillText(hot ? this.read().toFixed(digits()) + '°' : this.read(), hot ? 5 : 0, hot ? -5 : 2); if (hot) { x.fillStyle = '#c5ccda'; x.font = '500 13px system-ui,"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif'; x.fillText(this.feel(), 0, 22); }
        return s !== v;
      });
    }
    get temp() { return this.getAttribute('kind') === 'temp'; }
    get lo() { return this.num('min', this.temp ? 16 : 0); } get hi() { return Math.max(this.lo + 1, this.num('max', this.temp ? 30 : 100)); } get step() { return this.temp ? .5 : 1; }
    read() { return +(Math.round(clamp(this.num('value', this.temp ? 24 : 42), this.lo, this.hi) / this.step) * this.step).toFixed(1); }
    at() { return (this.read() - this.lo) / (this.hi - this.lo) * 100; }
    feel() { const v = this.read(); return v < 20 ? '冷' : v < 23 ? '偏涼' : v <= 26 ? '舒適' : v <= 28 ? '偏暖' : '熱'; }
    update() { if (this.el) { const set = (k, v) => this.el.setAttribute('aria-' + k, v); set('valuemin', this.lo); set('valuemax', this.hi); set('valuenow', this.read()); set('valuetext', this.temp ? `${this.read()} 度，${this.feel()}` : String(this.read())); set('label', this.str('label', this.temp ? '溫度' : '音量')); } this.anim?.wake(); }
  });
})();
