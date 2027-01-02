// <curio-locate>  晃滑鼠找游標；左右快速來回三次，游標就放大給大家看，停下來半秒內縮回；加 page 改成整個頁面都有效、不佔位置；單獨按一下 Ctrl 也會標出位置；size 是放大到幾 px，color 是箭頭的顏色
(() => {
  const { Effect, define, clamp, calm } = Curio;
  define('curio-locate', class extends Effect {
    static observedAttributes = ['size', 'color', 'page'];
    static html = `<style>
:host{display:block;height:100%;min-height:240px;color-scheme:var(--curio-scheme,dark)}:host([page]){display:contents}
.o{position:relative;height:100%;min-height:inherit;border-radius:inherit;overflow:hidden;background:light-dark(#eceef4,#14161c);color:light-dark(#1b2233,#eef1f7);font:15px/1.5 system-ui,"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif}:host([page]) .o{display:none}
.o p{position:absolute;left:20px;bottom:16px;margin:0;color:light-dark(#4d566b,#b4bac6)}.g{position:absolute;inset:0;width:100%;height:100%}.g path{fill:none;stroke:light-dark(rgb(27 34 51/.2),rgb(238 241 247/.2));stroke-width:2;stroke-linecap:round}.g .c{fill:light-dark(#fff,#232732);stroke:light-dark(#1b2233,#eef1f7);stroke-width:1.6;stroke-linejoin:round}
.big{position:fixed;left:0;top:0;z-index:2147483000;width:0;height:0;pointer-events:none;visibility:hidden}.big svg{position:absolute;left:0;top:0;overflow:visible;transform-origin:0 0;filter:drop-shadow(0 6px 14px rgb(0 0 0/.34))}.big path{stroke:#fff;stroke-width:1.4;stroke-linejoin:round;paint-order:stroke}
</style><div class="o"><svg class="g" viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M84 92q-20 18 0 36M66 80q-32 30 0 60M236 92q20 18 0 36M254 80q32 30 0 60"/><path class="c" transform="translate(134 70) scale(4.2)" d="M0 0v17l4.2-3.9 2.9 6.5 3-1.3-2.9-6.400H13z"/></svg><p>左右快速晃動滑鼠</p></div><div class="big" aria-hidden="true"><svg width="13" height="20" viewBox="0 0 13 20"><path d="M0 0v17l4.2-3.9 2.9 6.5 3-1.3-2.9-6.400H13z"/></svg></div>`;
    mount() {
      const big = this.root.querySelector('.big'), arrow = big.firstElementChild, ac = new AbortController(), o = { signal: ac.signal, passive: true, capture: true }; this.ac = ac; this.tip = big.querySelector('path');
      let x = 0, y = 0, seen = false, way = 0, turns = [], far = 0, t0 = 0, k = 0, v = 0, goal = 0, off = 0;
      // 彈簧放大，縮回比較快；減少動態時直接出現。沒在動就不畫
      const paint = dt => {
        if (goal && performance.now() > off) goal = 0; if (calm.matches) k = goal; else for (let i = 0; i < 6; i++) { const h = dt / 6; v += ((goal - k) * (goal ? 320 : 900) - v * (goal ? 26 : 60)) * h; k += v * h; }
        const on = goal > 0 || k > .02; big.style.visibility = on ? 'visible' : 'hidden'; arrow.style.transform = `translate(${x}px,${y}px) scale(${Math.max(0, k) * this.num('size', 96) / 20})`; arrow.style.opacity = clamp(k * 3); if (!on) k = v = 0; return on;
      };
      const wake = () => { if (this.raf) return; let was = performance.now(); const step = now => { const dt = clamp((now - was) / 1000, 0, .05); was = now; this.raf = this.isConnected && paint(dt) ? requestAnimationFrame(step) : 0; }; this.raf = requestAnimationFrame(step); };
      const show = ms => { off = performance.now() + ms; if (!goal) { goal = 1; this.dispatchEvent(new CustomEvent('found', { bubbles: true, detail: { x, y } })); } wake(); };
      const inside = e => this.hasAttribute('page') || e.composedPath().includes(this);
      addEventListener('pointermove', e => {
        if (e.pointerType === 'touch') return; const dx = e.clientX - x, now = e.timeStamp; x = e.clientX; y = e.clientY; if (!seen) { seen = true; return; } if (k > .02 || goal) wake();
        // 按著拖曳、慢慢移動、短短抖動都不算；每一趟至少 50px，而且夠快
        if (e.buttons || !inside(e)) { turns = []; way = 0; return; } const d = Math.sign(dx); if (!d) return;
        if (d !== way) { if (way && far >= 50 && far / Math.max(1, now - t0) > .55) turns.push(now); else turns = []; way = d; far = 0; t0 = now; } far += Math.abs(dx); turns = turns.filter(t => now - t < 1100); if (turns.length >= 5) show(320); else if (goal && Math.abs(dx) > 14) off = performance.now() + 320;
      }, o);
      // 單獨按放 Ctrl 才算，組合鍵不算
      let solo = false; addEventListener('keydown', e => { solo = e.key === 'Control' && !e.repeat ? true : e.key === 'Control' && solo; }, o); addEventListener('keyup', e => { if (e.key === 'Control' && solo && seen) show(900); solo = false; }, o); addEventListener('pointerdown', () => { solo = false; turns = []; }, o);
      this.update();
    }
    update() { if (this.tip) this.tip.style.fill = Curio.tone(this.str('color', ''), '#14171f'); }
    clean() { this.ac?.abort(); cancelAnimationFrame(this.raf); this.raf = 0; super.clean(); }
  });
})();
