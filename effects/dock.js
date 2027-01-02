// <curio-dock size="44" zoom="1.7" blur="18">  玻璃 Dock；事件 select，detail.name；el.items = [[名稱, 圖示], …]；plain 拿掉示範背景
(() => {
  const { Effect, loop, define } = Curio;
  const ICONS = [['首頁', 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6'], ['搜尋', 'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM20 20l-4.7-4.7'], ['相簿', 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9h.01'], ['音樂', 'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z'], ['信件', 'M4 6h16v12H4zM4 7l8 6 8-6'], ['設定', 'M5 8h14M5 16h14M9 5v6M15 13v6']];
  define('curio-dock', class extends Effect {
    static observedAttributes = ['size', 'zoom', 'blur'];
    static html = el => `<style>
:host{display:block;height:100%;min-height:200px;color:#fff;background:radial-gradient(circle at 18% 24%,#ff8f6b 0 12%,transparent 13%),radial-gradient(circle at 78% 70%,#ffd166 0 17%,transparent 18%),radial-gradient(circle at 47% 92%,#ef476f 0 24%,transparent 25%),radial-gradient(circle at 60% 10%,#118ab2 0 20%,transparent 21%),#073b4c}
:host([plain]){height:auto;min-height:0;background:none}:host([plain]) .box{padding:44px 8px 8px}.box{height:100%;min-height:inherit;display:grid;place-items:end center;padding:0 8px 36px;box-sizing:border-box}
.bar{display:flex;align-items:flex-end;gap:8px;padding:12px;border-radius:25px;background:rgb(8 28 38/.5);border:1px solid rgb(255 255 255/.3);box-shadow:inset 0 1px 0 rgb(255 255 255/.4),0 16px 34px rgb(0 0 0/.35);touch-action:pan-y}
button{flex:none;display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:28%;background:rgb(255 255 255/.2);color:inherit;cursor:pointer}button:hover{background:rgb(255 255 255/.32)}button:focus-visible{outline:3px solid #fff;outline-offset:2px}
svg{width:52%;height:52%;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
</style><div class="box"><div class="bar" role="toolbar" aria-label="Dock">${(el.items || ICONS).map(([n, d]) => `<button type="button" aria-label="${Curio.esc(n)}" title="${Curio.esc(n)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${Curio.path(d)}"/></svg></button>`).join('')}</div></div>`;
    mount() {
      const bar = this.root.querySelector('.bar'), items = [...bar.children], now = items.map(() => 0); let px = null;
      bar.onpointermove = bar.onpointerdown = e => { px = e.clientX; this.anim.wake(); }; bar.onpointerleave = bar.onpointercancel = () => { px = null; this.anim.wake(); };
      items.forEach((b, i) => { b.onclick = () => { b.animate?.([{ translate: '0 0' }, { translate: '0 -16px' }, { translate: '0 0' }, { translate: '0 -5px' }, { translate: '0 0' }], Curio.calm.matches ? 1 : { duration: 560, easing: 'ease-out' }); this.emit('select', { name: b.title, index: i }); }; });
      this.anim = loop(this, () => {
        // 尺寸依游標距離套高斯曲線，太窄時整排等比縮小
        const room = this.clientWidth - 16 - 22 - 8 * (items.length - 1), base = Math.min(this.num('size', 44), room / (items.length + 1)), gain = this.num('zoom', 1.7) - 1, blur = `blur(${this.num('blur', 18)}px) saturate(1.5)`;
        if (bar.style.backdropFilter !== blur) bar.style.backdropFilter = bar.style.webkitBackdropFilter = blur;
        const mid = items.map(b => { const r = b.getBoundingClientRect(); return r.left + r.width / 2; });
        let move = 0; items.forEach((b, i) => { const to = px === null ? 0 : Math.exp(-(((px - mid[i]) / (base * 1.25)) ** 2)); move += Math.abs(to - now[i]); now[i] += (to - now[i]) * .22; const s = base * (1 + gain * now[i]); b.style.width = b.style.height = s + 'px'; }); return move > .002;
      });
    }
    update() { this.anim?.wake(); }
  });
})();
