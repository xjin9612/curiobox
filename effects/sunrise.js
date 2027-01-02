// <curio-sunrise value="06:40" rise="06:00" set="18:10" label="開燈時間">  日出弧線；沿著弧線拖太陽設時間，天色、星星與水面的倒影跟著變；rise 與 set 是日出日落；事件 change，detail.value 是 06:40 這種寫法
(() => {
  const { Effect, loop, define, calm, clamp } = Curio, DAY = 1440, read = (s, or) => { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ''); return m ? Math.min(1439, +m[1] * 60 + +m[2]) : or; }, two = n => String(n).padStart(2, '0'), text = m => `${two(Math.floor(m / 60))}:${two(m % 60)}`;
  // 太陽高度由低到高對應的天色：上、下
  const TONE = [[-1, [10, 13, 34], [24, 30, 66]], [-.34, [22, 28, 68], [58, 52, 104]], [-.1, [52, 56, 118], [214, 116, 104]], [.04, [104, 122, 186], [255, 176, 112]], [.26, [98, 160, 220], [226, 222, 206]], [1, [66, 142, 216], [178, 218, 240]]];
  const sky = h => { let i = 0; while (i < TONE.length - 2 && h > TONE[i + 1][0]) i++; const [a, t0, b0] = TONE[i], [b, t1, b1] = TONE[i + 1], k = clamp((h - a) / (b - a)), m = (p, q) => p.map((v, j) => Math.round(v + (q[j] - v) * k)); return [m(t0, t1), m(b0, b1)]; }, css = c => `rgb(${c.join(' ')})`;
  define('curio-sunrise', class extends Effect {
    static form = el => text(read(el.str('value', ''), 400));
    static observedAttributes = ['value', 'rise', 'set', 'label'];
    static html = `<style>
:host{display:block;width:100%;max-width:380px;color:#fff;font:16px/1.4 system-ui,-apple-system,"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif;-webkit-tap-highlight-color:transparent}
.o{position:relative;aspect-ratio:1.45;border-radius:24px;overflow:hidden;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none;box-shadow:0 10px 24px -8px rgb(0 0 0/.45)}.o:active{cursor:grabbing}canvas{display:block;width:100%;height:100%}.o:focus-visible{outline:3px solid #fff;outline-offset:-5px;box-shadow:inset 0 0 0 6px rgb(0 0 0/.45)}
.t{position:absolute;left:20px;top:16px;pointer-events:none;text-shadow:0 1px 6px rgb(0 0 0/.5)}.t b{display:block;font-size:40px;font-weight:600;line-height:1.1;font-variant-numeric:tabular-nums}.t span{font-size:15px}
</style><div class="o" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="1439"><canvas></canvas><div class="t" aria-hidden="true"><b></b><span></span></div></div>`;
    mount() {
      const o = this.root.querySelector('.o'), cv = o.firstElementChild, x = cv.getContext('2d'), big = this.root.querySelector('b'), sub = this.root.querySelector('.t span'), rise = () => read(this.str('rise', ''), 360), set = () => Math.max(rise() + 60, read(this.str('set', ''), 1090)), now = () => read(this.str('value', ''), 400); this.o = o; let m = now(), W = 0, H = 0, held = null;
      // 高度：日出日落時是 0，正午是 1，半夜是 -1
      const high = v => { const a = rise(), b = set(); return v >= a && v <= b ? Math.sin((v - a) / (b - a) * Math.PI) : -Math.sin(((v - b + DAY) % DAY) / (DAY - b + a) * Math.PI); }, at = v => [W * (.06 + .88 * v / DAY), H * (.7 - Math.abs(high(v)) * (high(v) > 0 ? .4 : .3))];
      const word = v => { const h = high(v), up = v < (rise() + set()) / 2; return h < -.42 ? '深夜' : h < -.12 ? up ? '天快亮了' : '入夜' : h < .08 ? up ? '日出' : '日落' : h < .42 ? up ? '早晨' : '傍晚' : '白天'; };
      const paint = () => {
        const [a, b] = sky(high(m)), h = high(m), [sx, sy] = at(m), Y = H * .7, night = clamp(-h * 2.2); let g = x.createLinearGradient(0, 0, 0, Y); g.addColorStop(0, css(a)); g.addColorStop(1, css(b)); x.fillStyle = g; x.fillRect(0, 0, W, Y);
        if (night > 0) for (let i = 0; i < 46; i++) { x.globalAlpha = night * (.3 + (i % 5) * .15); x.fillStyle = '#fff'; x.beginPath(); x.arc(i * 97 % 100 / 100 * W, i * 61 % 100 / 100 * Y * .86, .6 + (i % 3) * .4, 0, 7); x.fill(); } x.globalAlpha = 1;
        const warm = clamp(1 - Math.abs(h - .02) * 2.4), sun = [255, Math.round(236 - warm * 66), Math.round(196 - warm * 110)]; g = x.createRadialGradient(sx, sy, 2, sx, sy, W * (.2 + warm * .24)); g.addColorStop(0, `rgb(${sun.join(' ')}/.78)`); g.addColorStop(1, `rgb(${sun.join(' ')}/0)`); x.fillStyle = g; x.globalAlpha = clamp(h * 4 + 1.1); x.fillRect(0, 0, W, Y); x.globalAlpha = 1;
        // 弧線：走過的亮，還沒到的淡
        for (const [from, to, op] of [[0, m, .82], [m, DAY - 1, .3]]) { x.beginPath(); for (let v = from; v <= to; v += 8) { const [p, q] = at(v); v === from ? x.moveTo(p, q) : x.lineTo(p, q); } x.strokeStyle = `rgb(255 255 255/${op})`; x.lineWidth = 2; x.setLineDash(op > .5 ? [] : [2, 6]); x.lineCap = 'round'; x.stroke(); } x.setLineDash([]);
        x.save(); x.beginPath(); x.rect(0, 0, W, Y); x.clip(); if (h > -.2) { x.fillStyle = css(sun); x.beginPath(); x.arc(sx, sy, W * .044, 0, 7); x.fill(); } x.restore();
        // 水面與倒影
        g = x.createLinearGradient(0, Y, 0, H); g.addColorStop(0, css(b.map(v => Math.round(v * .82)))); g.addColorStop(1, css(a.map(v => Math.round(v * .5)))); x.fillStyle = g; x.fillRect(0, Y, W, H - Y); if (h > -.16) { x.fillStyle = css(sun); for (let i = 0; i < 9; i++) { x.globalAlpha = clamp(.7 - i * .065) * clamp(h * 3 + .7); const w = W * (.05 + i * .012 + ((i * 7) % 4) * .01) * (1 + warm * .6); x.beginPath(); x.roundRect(sx - w / 2 + Math.sin(i * 2.3 + m * .05) * 5, Y + 5 + i * (H - Y) / 10, w, 2.5, 2); x.fill(); } x.globalAlpha = 1; }
        x.fillStyle = css(a.map(v => Math.round(v * .34))); x.beginPath(); x.moveTo(0, Y + 1); for (let i = 0; i <= 40; i++) { const p = i / 40; x.lineTo(p * W, Y - H * (.03 + .055 * Math.abs(Math.sin(p * 7.3 + 1)) * (1 - p * .5) + .02 * Math.sin(p * 23))); } x.lineTo(W, Y + 1); x.fill();
        // 把手：晚上看不到太陽時，畫一顆月亮讓人抓得到
        x.fillStyle = h > -.2 ? '#fff' : '#e8edff'; x.strokeStyle = 'rgb(0 0 0/.28)'; x.lineWidth = 1; x.beginPath(); x.arc(sx, sy, h > -.2 ? W * .026 : W * .036, 0, 7); x.fill(); x.stroke(); if (h <= -.2) { x.fillStyle = css(a); x.beginPath(); x.arc(sx + W * .014, sy - W * .008, W * .028, 0, 7); x.fill(); }
      };
      this.anim = loop(this, () => { const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; if (!W) return false; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } x.setTransform(d, 0, 0, d, 0, 0); const to = now(); m += (to - m) * (calm.matches || held !== null ? 1 : .22); if (Math.abs(to - m) < .5) m = to; paint(); return m !== to; });
      const put = v => { v = clamp(Math.round(v / 5) * 5, 0, 1435); if (v === now()) return; this.setAttribute('value', text(v)); this.emit('change', { value: text(v) }); };
      this.tell = () => { const v = now(); big.textContent = text(v); sub.textContent = word(v); o.setAttribute('aria-valuenow', v); o.setAttribute('aria-valuetext', `${text(v)}，${word(v)}`); o.setAttribute('aria-label', this.str('label', '時間')); this.anim.wake(); };
      let x0 = 0, v0 = 0, moved = false; const from = e => { const r = o.getBoundingClientRect(); return ((e.clientX - r.left) / r.width - .06) / .88 * DAY; };
      o.onpointerdown = e => { if (e.button) return; o.setPointerCapture(e.pointerId); Curio.grip(o, e.pointerId, () => { held = null; this.anim.wake(); }); held = e.pointerId; x0 = e.clientX; v0 = now(); moved = false; }; o.onpointermove = e => { if (held !== e.pointerId) return; const d = e.clientX - x0; if (!moved && Math.abs(d) < 4) return; moved = true; put(v0 + d / (o.clientWidth * .88) * DAY); }; o.onpointerup = o.onpointercancel = e => { if (held === null) return; held = null; if (!moved && e.type === 'pointerup') put(from(e)); if (moved && e.type === 'pointercancel') put(v0); this.anim.wake(); };
      o.onkeydown = e => { const v = now(), n = { ArrowRight: v + 5, ArrowUp: v + 5, ArrowLeft: v - 5, ArrowDown: v - 5, PageUp: v + 60, PageDown: v - 60, Home: rise(), End: set() }[e.key]; if (n !== undefined) { e.preventDefault(); put(n); } }; this.tell();
    }
    update() { this.tell?.(); }
  });
})();
