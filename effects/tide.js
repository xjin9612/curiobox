// <curio-tide value="58" color="#1677ff" wave="1" label="水位">  潮汐滑桿；事件 change，detail.value
(() => {
  const { Effect, loop, clamp, define } = Curio;
  define('curio-tide', class extends Effect {
    static form = el => el.num('value', 58);
    static observedAttributes = ['value', 'color', 'wave', 'label'];
    static html = `<style>
:host{color-scheme:var(--curio-scheme,dark);display:grid;place-items:center;height:100%;min-height:200px;background:light-dark(#e6ebf7,#0c0d10);color:light-dark(#161c2e,#f3f7fd)}
.w{position:relative;width:min(300px,84%);height:92px;border-radius:30px;overflow:hidden;background:linear-gradient(155deg,light-dark(rgb(255 255 255/.8),rgb(255 255 255/.24)),light-dark(rgb(255 255 255/.3),rgb(255 255 255/.07))),light-dark(rgb(236 240 249/.7),rgb(24 25 31/.55));-webkit-backdrop-filter:blur(22px);backdrop-filter:blur(22px);box-shadow:inset 0 1px 0 light-dark(#fff,rgb(255 255 255/.45)),0 1px 2px light-dark(rgb(18 28 56/.14),rgb(0 0 0/.34)),0 4px 8px light-dark(rgb(18 28 56/.08),rgb(0 0 0/.22)),0 12px 24px -2px light-dark(rgb(18 28 56/.1),rgb(0 0 0/.28)),0 28px 56px -8px light-dark(rgb(18 28 56/.14),rgb(0 0 0/.4))}.w:focus-within{outline:3px solid light-dark(#161c2e,#f3f7fd);outline-offset:4px}
canvas{position:absolute;inset:0;width:100%;height:100%}input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize;touch-action:pan-y}
</style><div class="w"><canvas aria-hidden="true"></canvas><input type="range" min="0" max="100"></div>`;
    mount() {
      const cv = this.root.querySelector('canvas'), x = cv.getContext('2d'), input = this.root.querySelector('input'); this.input = input; this.update();
      let v = this.num('value', 58), sp = 0, slosh = .3;
      input.oninput = () => { this.setAttribute('value', input.value); this.emit('change', { value: +input.value }); };
      this.anim = loop(this, t => {
        const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w) return;
        if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
        // 水面用彈簧追上數值，移動越快浪越大
        const to = clamp(this.num('value', 58), 0, 100); if (Curio.calm.matches) v = to; else { sp = (sp + (to - v) * .09) * .84; v += sp; }
        slosh += (Math.min(1.6, .28 + Math.abs(sp) * .5) - slosh) * .1;
        const amp = 8 * slosh * this.num('wave', 1), edge = v / 100 * w, path = (k, off) => { x.beginPath(); x.moveTo(-20, 0); for (let y = 0; y <= h; y += 4) x.lineTo(edge + off + (Math.sin(y * .055 + t * k) + .5 * Math.sin(y * .11 - t * k * .7)) * amp * Math.min(1, v / 6, (100 - v) / 6 + .15), y); x.lineTo(-20, h); x.closePath(); };
        const color = this.str('color', '#1677ff'), txt = Math.round(to) + '%';
        x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.font = '700 34px system-ui,sans-serif'; x.textBaseline = 'middle'; x.fillStyle = getComputedStyle(this).color; x.fillText(txt, 24, h / 2 + 2);
        x.globalAlpha = .3; x.fillStyle = color; path(2.1, 9); x.fill(); x.globalAlpha = 1; path(2.7, 0); x.fill();
        // 浸在水裡的字反白
        x.save(); path(2.7, 0); x.clip(); x.fillStyle = '#fff'; x.fillText(txt, 24, h / 2 + 2); x.restore();
      });
    }
    update() { if (this.input) { this.input.value = this.num('value', 58); this.input.setAttribute('aria-label', this.str('label', '水位')); } this.anim?.wake(); }
  });
})();
