// <curio-town label="夜間模式">  小世界開關；按鈕裡是一座像素小鎮，切換時太陽下山、月亮上來，窗戶一盞一盞亮；事件 change，detail.checked
(() => {
  const { Effect, loop, define, calm, clamp } = Curio, W = 88, H = 38;
  const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(' ')})`, SKY = [[[92, 170, 224], [184, 222, 238]], [[240, 138, 96], [250, 204, 140]], [[18, 22, 58], [58, 60, 112]]];
  // [左, 寬, 高, 牆色, 屋頂色, 屋頂樣式]；窗戶的位置由寬高推算
  const HOUSE = [[3, 11, 9, [222, 206, 180], [176, 84, 62], 1], [15, 9, 15, [196, 176, 158], [94, 92, 108], 0], [26, 13, 8, [236, 224, 200], [70, 118, 128], 1], [48, 10, 12, [214, 190, 168], [160, 92, 70], 1], [59, 9, 18, [178, 166, 172], [82, 84, 104], 0], [69, 14, 9, [232, 214, 188], [188, 104, 74], 1]];
  define('curio-town', class extends Effect {
    static form = el => el.hasAttribute('checked') ? el.str('value', 'on') : null;
    static observedAttributes = ['checked', 'label'];
    static html = `<style>
:host{color-scheme:var(--curio-scheme,dark);display:inline-block;-webkit-tap-highlight-color:transparent}
button{position:relative;display:block;width:220px;height:95px;padding:0;border:0;border-radius:24px;overflow:hidden;background:#20284a;cursor:pointer;touch-action:manipulation;box-shadow:0 0 0 4px light-dark(#fff,#2a2d38),0 0 0 5px light-dark(#c9d1e2,#4a4e5e),0 12px 24px -6px rgb(0 0 0/.45);transition:scale .16s}button:active{scale:.97}button:focus-visible{outline:3px solid light-dark(#22304f,#fff);outline-offset:8px}canvas{display:block;width:100%;height:100%;image-rendering:pixelated}
</style><button type="button" role="switch"><canvas width="${W}" height="${H}" aria-hidden="true"></canvas></button>`;
    fill(v) { this.toggleAttribute('checked', v === true || !!v && v !== 'off' && v !== 'false'); }
    mount() {
      const b = this.root.querySelector('button'), x = b.firstElementChild.getContext('2d'); this.btn = b; b.onclick = () => { this.toggleAttribute('checked'); this.emit('change', { checked: this.hasAttribute('checked') }); };
      let k = this.hasAttribute('checked') ? 1 : 0, near = false, rest = 0, drift = 8; const px = (c, a, b, w = 1, h = 1) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h); };
      const paint = () => {
        // 0～.5 是白天到黃昏，.5～1 是黃昏到夜裡
        const [A, B, u] = k < .5 ? [0, 1, k * 2] : [1, 2, k * 2 - 1], night = clamp((k - .45) / .55), dim = c => mix(c, [26, 30, 58], night * .68);
        for (let y = 0; y < H; y++) { const v = Math.floor(y / 4) * 4 / H; px(mix(SKY[A][0].map((n, i) => n + (SKY[A][1][i] - n) * v), SKY[B][0].map((n, i) => n + (SKY[B][1][i] - n) * v), u), 0, y, W); }
        for (let i = 0; i < 22; i++) { const a = clamp(night * 1.6 - (i % 5) * .12); if (a <= 0) continue; x.globalAlpha = a * (.55 + .45 * Math.sin(drift * 2 + i * 2.4)); px('#fff', i * 37 % W, i * 17 % 19); x.globalAlpha = 1; }
        // 太陽往右下落，月亮從左邊升上來
        const disc = (cx, cy, r, c, bite) => { for (let y = -r; y <= r; y++) for (let a = -r; a <= r; a++) if (a * a + y * y <= r * r + 1 && !(bite && (a - 3) ** 2 + (y + 1) ** 2 < r * r)) px(c, cx + a, cy + y); }, s = k * 1.5, m = clamp((k - .35) / .65);
        disc(Math.round(56 + s * 16), Math.round(9 + s * s * 26), 5, k < .3 ? '#fff0b0' : '#ffd07a'); if (m > 0) disc(Math.round(14 + m * 8), Math.round(34 - m * 25), 5, '#f6efcf', true);
        x.globalAlpha = .82 - night * .62; for (const [a, y, w] of [[drift % 110 - 14, 7, 13], [(drift * .7 + 52) % 118 - 16, 13, 10]]) { px('#fff', a, y, w, 2); px('#fff', a + 3, y - 2, w - 7, 2); } x.globalAlpha = 1;
        px(dim([110, 150, 118]), 0, 25, W, 13); for (let i = 0; i < W; i++) { const h = Math.round(2.4 + Math.sin(i * .16) * 1.8 + Math.sin(i * .05 + 2) * 2); px(dim([128, 168, 132]), i, 25 - h, 1, h); }
        HOUSE.forEach(([a, w, h, wall, roof, peak], n) => {
          const y = 33 - h; px(dim(wall), a, y, w, h); px(dim(wall.map(v => v * .82)), a + w - 2, y, 2, h); if (peak) for (let i = 0; i < Math.ceil(w / 2); i++) px(dim(roof), a + i - 1, y - 1 - i * .7, w - i * 2 + 2); else px(dim(roof), a - 1, y - 1, w + 2, 2);
          for (let r = y + 2; r < 31; r += 4) for (let c = a + 2; c < a + w - 2; c += 4) { const on = night * 1.35 > ((n * 7 + r * 3 + c * 5) % 11) / 11 + .15; px(on ? '#ffdf8e' : dim([88, 112, 138]), c, r, 2, 2); if (on) { x.globalAlpha = .18; px('#ffdf8e', c - 1, r - 1, 4, 4); x.globalAlpha = 1; } }
        });
        px(dim([92, 92, 104]), 0, 33, W, 5); for (let i = 0; i < W; i += 8) px(dim([206, 200, 176]), (i + 2) % W, 35, 4);
        for (const a of [42, 85]) { px(dim([92, 70, 56]), a, 29, 1, 4); px(dim([74, 124, 86]), a - 2, 24, 5, 5); px(dim([98, 148, 104]), a - 1, 23, 3, 3); } px(dim([60, 62, 74]), 24, 26, 1, 7); px(night > .3 ? '#ffe7a6' : dim([170, 170, 180]), 23, 25, 3); if (night > .3) { x.globalAlpha = .22 * night; for (let i = 0; i < 7; i++) px('#ffe7a6', 24 - i * .6, 26 + i, 1 + Math.round(i * 1.2)); x.globalAlpha = 1; }
        const car = (drift * 5) % 130 - 16; px(dim([200, 72, 64]), car, 33, 8, 2); px(dim([224, 108, 92]), car + 2, 32, 4); px('#20242e', car + 1, 35); px('#20242e', car + 6, 35); if (night > .4) { x.globalAlpha = .5; px('#fff3c0', car + 8, 33, 5); x.globalAlpha = 1; }
      };
      // 指到或正在切換時雲和車才會動，其餘時間停住
      this.anim = loop(this, (t, dt) => { const to = this.hasAttribute('checked') ? 1 : 0; if (calm.matches || !this.mounted) k = to; else k += Math.sign(to - k) * Math.min(Math.abs(to - k), dt / 1.1); drift += dt; paint(); rest = k !== to || near ? 0 : rest + dt; return rest < .3; });
      const wake = () => { rest = 0; this.anim.wake(); }; for (const [e, on] of [['pointerenter', true], ['pointerleave', false], ['focus', true], ['blur', false]]) b.addEventListener(e, () => { near = on; wake(); }); this.stir = wake; this.update();
    }
    update() { if (!this.btn) return; this.btn.setAttribute('aria-checked', this.hasAttribute('checked')); this.btn.setAttribute('aria-label', this.str('label', '夜間模式')); this.stir?.(); }
  });
})();
