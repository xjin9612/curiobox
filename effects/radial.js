// <curio-radial radius="92" arc="180">  扇形選單；事件 select，detail.name；el.items = [[名稱, 圖示], …]；plain 拿掉示範背景
(() => {
  const { Effect, define } = Curio;
  const ITEMS = [['拍照', 'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z'], ['畫筆', 'M4 20l1-5L16 4l4 4L9 19z'], ['文字', 'M5 6h14M12 6v13M9 19h6'], ['錄音', 'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3'], ['連結', 'M9 15l6-6M10 7l2-2a4 4 0 0 1 6 6l-2 2M14 17l-2 2a4 4 0 0 1-6-6l2-2']];
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${Curio.path(d)}"/></svg>`;
  define('curio-radial', class extends Effect {
    static observedAttributes = ['radius', 'arc'];
    static html = el => `<style>
:host{color-scheme:var(--curio-scheme,dark);display:grid;place-items:end center;height:100%;min-height:200px;background:light-dark(#e6ebf7,#0c0d10);color:light-dark(#161c2e,#f3f7fd);-webkit-tap-highlight-color:transparent}
:host([plain]){height:auto;min-height:0;padding-top:152px;background:none}.m{position:relative;width:68px;height:68px;margin-bottom:32px}button{position:absolute;display:grid;place-items:center;padding:0;border:0;border-radius:50%;color:inherit;cursor:pointer}button:focus-visible{outline:3px solid light-dark(#22304f,#fff);outline-offset:3px}
.go{inset:0;z-index:1;background:linear-gradient(180deg,#fff,#d3d9e6);color:#0b0d12;box-shadow:inset 0 1px 0 #fff,0 12px 28px rgb(0 0 0/.45),0 0 34px rgb(200 215 255/.28)}.go svg{width:30px;transition:rotate .35s cubic-bezier(.2,.8,.3,1.3)}.go[aria-expanded=true] svg{rotate:135deg}
.i{left:9px;top:9px;width:50px;height:50px;background:linear-gradient(155deg,rgb(255 255 255/.24),rgb(255 255 255/.07)),rgb(24 25 31/.55);-webkit-backdrop-filter:blur(22px) saturate(170%);backdrop-filter:blur(22px) saturate(170%);color:#f3f7fd;border:1px solid rgb(255 255 255/.26);box-shadow:inset 0 1px 0 rgb(255 255 255/.45),0 1px 2px rgb(0 0 0/.34),0 4px 8px rgb(0 0 0/.22),0 12px 24px -2px rgb(0 0 0/.28),0 28px 56px -8px rgb(0 0 0/.4);opacity:0;visibility:hidden;scale:.3;transition:translate .38s cubic-bezier(.2,.8,.3,1.25),scale .3s,opacity .2s,visibility .38s;transition-delay:var(--d)}.i svg{width:23px}.i:hover{background:#fff;color:#0b0d12}
.on .i{opacity:1;visibility:visible;scale:1;translate:var(--x) var(--y)}svg{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
p{position:absolute;margin:0;left:50%;bottom:-28px;translate:-50% 0;font:600 15px/1.4 system-ui,"Noto Sans TC",sans-serif;white-space:nowrap}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style><div class="m"><button class="go" type="button" aria-expanded="false" aria-label="新增">${svg('M12 5v14M5 12h14')}</button>${(el.items || ITEMS).map(([n, d]) => `<button class="i" type="button" aria-label="${Curio.esc(n)}" title="${Curio.esc(n)}">${svg(d)}</button>`).join('')}<p aria-live="polite"></p></div>`;
    mount() {
      const m = this.root.querySelector('.m'), go = this.root.querySelector('.go'), say = this.root.querySelector('p'); this.btns = [...this.root.querySelectorAll('.i')]; this.update();
      const set = on => { m.classList.toggle('on', on); go.setAttribute('aria-expanded', on); };
      go.onclick = () => { set(go.getAttribute('aria-expanded') !== 'true'); say.textContent = ''; };
      this.btns.forEach((b, i) => { b.onclick = () => { set(false); go.focus(); say.textContent = b.title; this.emit('select', { name: b.title, index: i }); }; });
      m.onkeydown = e => { if (e.key === 'Escape') { set(false); go.focus(); } };
    }
    // 沿著圓弧平均排開
    update() { this.btns?.forEach((b, i) => { const arc = this.num('arc', 180), a = (-90 - arc / 2 + (this.btns.length > 1 ? arc * i / (this.btns.length - 1) : arc / 2)) * Math.PI / 180, r = this.num('radius', 92); b.style.setProperty('--x', Math.cos(a) * r + 'px'); b.style.setProperty('--y', Math.sin(a) * r + 'px'); b.style.setProperty('--d', i * 30 + 'ms'); }); }
  });
})();
