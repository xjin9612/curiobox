// <curio-dissolve src="photo.jpg" heading="河口的傍晚" note="二月，退潮前一小時">  照片融成漸層；照片下半部化開成自己的顏色，標題放在上面，字色與底色保證讀得清楚；ratio 是整張的寬高比，at 是從哪裡開始化開（0～1）
// 顏色從照片自己取：最亮、暖、冷、最暗各一個，左右放冷暖，往下沉到最暗；灰階照片不會長出顏色。別的網域的圖讀不到像素時，用屬性 tones="亮,暖,冷,暗" 給的四個色；算好後事件 tones，detail.colors
(() => {
const { lum, hex, mix, read, scene } = Curio.photo;
Curio.ui('dissolve', {
  solid: true,
  props: { src: '', heading: '河口的傍晚', note: '二月，退潮前一小時', tones: '', at: .46, ratio: .8, alt: '' },
  css: `:host{--w:420px;container-type:inline-size}.o{position:relative;aspect-ratio:var(--r,.8);border-radius:28px;overflow:hidden;background:var(--dk,#1c2230);color:#fff;isolation:isolate;box-shadow:var(--drop)}.pic{position:absolute;inset:0 0 auto;height:var(--ph,74%);-webkit-mask:var(--m);mask:var(--m)}.pic :is(img,canvas){outline:0;display:block;width:100%;height:100%;object-fit:cover}
/* 冷暖各佔一邊，往下沉到最暗；四層疊在照片後面，照片慢慢變透明時露出來 */
.g{position:absolute;inset:0;z-index:-1;opacity:var(--on,0);transition:opacity .4s;background:radial-gradient(75% 46% at 12% 58%,color-mix(in srgb,var(--cd) 90%,transparent),transparent 100%),radial-gradient(75% 46% at 90% 54%,color-mix(in srgb,var(--wm) 90%,transparent),transparent 100%),radial-gradient(60% 24% at 52% 48%,color-mix(in srgb,var(--lt) 55%,transparent),transparent 100%),linear-gradient(180deg,var(--md) 30%,var(--dk) 88%)}
/* 細雜訊：八位元的漸層會看到一階一階的色帶，加一點顆粒就看不出來 */
.o::after{content:"";position:absolute;inset:0;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .9 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E");opacity:.09;mix-blend-mode:overlay}
.t{position:absolute;left:0;right:0;bottom:0;z-index:1;padding:20px 24px 24px;color:var(--tx,#fff)}h3{font-size:clamp(24px,8.4cqi,38px);line-height:1.2;font-weight:700;letter-spacing:.01em;overflow-wrap:anywhere}p{margin-top:8px;font-size:16px;line-height:1.5}slot{display:block}`,
  html: `<div class="o"><div class="pic"></div><div class="g" aria-hidden="true"></div><div class="t"><h3></h3><p></p><slot></slot></div></div>`,
  mount() {
    const o = this.$('.o'), pic = this.$('.pic'), t = this.$('.t'); let raw = null, turn = 0;
    // 標題開始之前照片就要化完，標題越高化得越早；遮罩用很多段的緩降，直線下降的頭尾會看到一條橫線
    const veil = () => { const end = Curio.clamp((1 - (t.offsetHeight + 8) / Math.max(1, o.offsetHeight)) / .74, .3, 1) * 100, a = Math.min(Curio.clamp(this.p('at'), .1, .9) * 100 / .74, end - 24), S = Array.from({ length: 13 }, (_, i) => { const k = i / 12; return `rgb(0 0 0/${(1 - k * k * k * (k * (k * 6 - 15) + 10)).toFixed(3)}) ${(a + (end - a) * k).toFixed(1)}%`; }); o.style.setProperty('--m', `linear-gradient(180deg,#000 ${Math.min(a, 100).toFixed(1)}%,${S.join(',')})`); };
    // 標題底下最亮的地方也要有 4.5:1；不夠就把底色再壓暗，字色用照片最亮的那個，太暗就用白
    const settle = () => {
      veil(); if (!raw) return; let [lt, wm, cd, dk] = raw; const spread = c => mix(c, dk, .25); let k = 0; while (lum(dk) > .055 && k++ < 12) dk = mix(dk, [0, 0, 0], .16); const base = [dk, mix(mix(cd, wm, .5), dk, .55)], text = mix(lt, [1, 1, 1], .55), good = c => (lum(text) + .05) / (lum(c) + .05) >= 4.5;
      // 標題越高，底下壓到的顏色越多，所以照標題實際的高度檢查
      const top = 1 - (t.offsetHeight + 12) / Math.max(1, o.offsetHeight), at = y => mix(base[1], dk, Curio.clamp((y - .3) / .58)); let md = base[1], n = 0; const worst = () => { const c = mix(md, dk, Curio.clamp((top - .3) / .58)), glow = (e, y0) => Math.max(0, 1 - Math.abs(top - y0) / .46) * .9; return [mix(c, cd, glow(cd, .58) * .8), mix(c, wm, glow(wm, .54) * .8)]; }; while (n++ < 24 && !worst().every(good)) { cd = mix(cd, dk, .14); wm = mix(wm, dk, .14); md = mix(md, dk, .14); if (n > 12) dk = mix(dk, [0, 0, 0], .1); }
      const put = { lt, wm: spread(wm), cd: spread(cd), dk, md }; for (const [key, v] of Object.entries(put)) o.style.setProperty('--' + key, hex(v)); o.style.setProperty('--tx', hex(good([.5, .5, .5]) ? text : lum(text) > .75 ? text : [1, 1, 1])); o.style.setProperty('--on', 1); this.colors = raw.map(hex);
    };
    this.settle = settle;
    // 縮成 48 格再讀，一張大圖也只要幾毫秒；圖片先出現，算顏色排在後面
    const take = (img, mine) => { const run = () => { if (mine !== turn || !this.isConnected) return; let C = null; const own = this.p('tones').split(',').map(s => Curio.tone(s.trim(), '')).filter(Boolean); if (own.length === 4) C = own.map(Curio.rgb); else try { const c = Object.assign(document.createElement('canvas'), { width: 48, height: 48 }), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, 48, 48); C = read(x.getImageData(0, 0, 48, 48).data); } catch {} raw = C || ['#e8e6e1', '#a89f94', '#6f7680', '#1c2230'].map(Curio.rgb); settle(); this.emit('tones', { colors: this.colors }); }; (window.requestIdleCallback || (f => setTimeout(f, 30)))(run, { timeout: 200 }); };
    this.load = () => {
      const mine = ++turn, src = this.p('src'); o.style.setProperty('--r', Math.max(.4, this.p('ratio'))); veil(); if (!src) { const c = scene(); c.setAttribute('role', 'img'); c.setAttribute('aria-label', this.p('alt') || '示範畫面：傍晚的河口'); pic.replaceChildren(c); return take(c, mine); }
      pic.innerHTML = Curio.pic(src, this.p('alt') || this.p('heading'), ''); const img = pic.querySelector('img'); img.loading = 'eager'; if (new URL(src, location.href).origin !== location.origin && !this.p('tones')) img.crossOrigin = 'anonymous'; if (this.p('tones')) take(img, mine);
      // 對方不允許讀像素時，退回一般載入，至少照片看得到
      img.addEventListener('load', () => take(img, mine), { once: true }); img.addEventListener('error', e => { if (img.crossOrigin) { e.stopImmediatePropagation(); img.removeAttribute('crossorigin'); img.src = src; } }, { capture: true, once: true });
    };
    let w = 0; const ro = new ResizeObserver(() => { if (o.clientWidth !== w) { w = o.clientWidth; settle(); } }); ro.observe(o); this.ends.push(() => ro.disconnect());
  },
  update() { this.$('h3').textContent = this.p('heading'); this.$('p').textContent = this.p('note'); this.$('p').hidden = !this.p('note'); const key = ['src', 'tones', 'at', 'ratio', 'alt'].map(k => this.p(k)).join('|'); if (key !== this.key || !this.$('.pic').firstChild) { this.key = key; this.load(); } else this.settle(); }
});
})();
