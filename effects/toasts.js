// <curio-toasts gap="58">  層疊通知；按按鈕新增，點通知堆展開；el.push([標題, 說明, 顏色]) 新增一則，el.items = [[標題, 說明, 顏色], …] 設定一開始的內容，空陣列就是沒有通知；plain 拿掉示範背景，fixed 固定在螢幕最上面
(() => {
  const { Effect, define } = Curio;
  const MSG = [['部署完成', '正式環境已更新', '#2a9d8f'], ['有新留言', '小安回覆了你的討論', '#5a67d8'], ['備份完成', '花了 3 分 12 秒', '#e09f3e'], ['連線中斷', '正在重新連線', '#d1495b']];
  define('curio-toasts', class extends Effect {
    static observedAttributes = ['gap'];
    static html = `<style>
:host{color-scheme:var(--curio-scheme,dark);display:block;height:100%;min-height:200px;background:light-dark(#e6ebf7,#0c0d10);color:light-dark(#161c2e,#f3f7fd);font-family:system-ui,"Noto Sans TC",sans-serif}
:host([plain]){min-height:0;background:none}:host([plain]) .box{min-height:110px}.box{position:relative;height:100%;min-height:inherit;border-radius:inherit}.s{position:absolute;left:50%;top:14px;width:min(290px,86%);height:52px;translate:-50% 0;border:0;padding:0;background:none;color:inherit;font:inherit;text-align:start;cursor:pointer;border-radius:16px}.s:focus-visible{outline:3px solid light-dark(#22304f,#fff);outline-offset:3px}
.t{position:absolute;inset:0;display:flex;align-items:center;gap:12px;padding:0 16px;border-radius:16px;background:linear-gradient(155deg,rgb(255 255 255/.2),rgb(255 255 255/.05)),light-dark(rgb(255 255 255/.97),rgb(34 35 43/.94));border:1px solid light-dark(rgb(18 28 56/.13),rgb(255 255 255/.24));box-shadow:inset 0 1px 0 light-dark(#fff,rgb(255 255 255/.45)),0 1px 2px light-dark(rgb(18 28 56/.14),rgb(0 0 0/.34)),0 4px 8px light-dark(rgb(18 28 56/.08),rgb(0 0 0/.22)),0 12px 24px -2px light-dark(rgb(18 28 56/.1),rgb(0 0 0/.28)),0 28px 56px -8px light-dark(rgb(18 28 56/.14),rgb(0 0 0/.4));transition:transform .42s cubic-bezier(.2,.8,.3,1.1),opacity .3s}.t i{width:12px;height:12px;border-radius:50%;flex:none}.t>*{transition:opacity .2s}.t span{flex:1;min-width:0}.t b,.t small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.t b{display:block;font-size:15px;line-height:1.35}.t small{font-variant-numeric:tabular-nums;display:block;font-size:13px;line-height:1.35}
.add{position:absolute;left:50%;bottom:16px;translate:-50% 0;min-height:44px;padding:0 20px;border:0;border-radius:22px;background:linear-gradient(180deg,#fff,#d3d9e6);color:#0b0d12;box-shadow:inset 0 1px 0 #fff,0 12px 28px light-dark(rgb(18 28 56/.2),rgb(0 0 0/.45)),0 0 34px light-dark(transparent,rgb(200 215 255/.28));font:600 15px/1 inherit;font-family:inherit;cursor:pointer}.add:focus-visible{outline:3px solid light-dark(#161c2e,#f3f7fd);outline-offset:3px}
:host([fixed]){position:fixed;inset:0 0 auto;z-index:50;height:0;min-height:0;background:none}:host([fixed]) .add{display:none}:host([fixed]) .s{top:max(14px,env(safe-area-inset-top,0px))}
@media(prefers-reduced-motion:reduce){.t{transition:none}}
</style><div class="box"><button class="s" type="button" aria-expanded="false"></button><button class="add" type="button">新增通知</button></div>`;
    mount() {
      const s = this.root.querySelector('.s'); this.s = s; s.setAttribute('aria-expanded', !!this.open); this.list = []; this.n = 0; const own = this.items; if (own) { this._items = []; this.root.querySelector('.add').remove(); own.slice(-4).forEach(m => this.push(m)); } else for (let i = 0; i < 3; i++) this.push(); this.lay();
      if (!own) this.root.querySelector('.add').onclick = () => this.push();
      const open = v => { this.open = v; s.setAttribute('aria-expanded', v); this.lay(); };
      s.onclick = () => open(!this.open);
    }
    // 新增一則；不給內容就用示範文字
    push(m) {
      if (m && this.items) this._items = [...this.items, m].slice(-4);
      const [a, b, c] = m || MSG[this.n++ % MSG.length], t = document.createElement('span'); t.className = 't'; t.innerHTML = `<i></i><span><b>${Curio.esc(a)}</b><small>${Curio.esc(b || '')}</small></span>`; t.firstChild.style.background = Curio.tone(c, '#9cc4ff'); t.style.cssText = 'transform:translateY(-70px);opacity:0'; this.s.append(t); this.list.unshift(t);
      if (this.list.length > 4) { const old = this.list.pop(); old.style.opacity = 0; setTimeout(() => old.remove(), 300); }
      this.s.offsetWidth; this.lay();
    }
    // 收合時往後縮成一疊，只露出前三則
    lay() { const g = Math.min(this.num('gap', 58), this.items || this.hasAttribute('fixed') ? 58 : (this.clientHeight - 132) / 2 || 58); this.list.forEach((t, i) => { t.style.zIndex = 9 - i; t.style.transform = this.open ? `translateY(${i * g}px)` : `translateY(${i * 13}px) scale(${1 - i * .06})`; t.style.opacity = i > 2 ? 0 : 1; t.lastElementChild.style.opacity = t.firstElementChild.style.opacity = !i || this.open ? 1 : 0; }); }
    update() { if (this.s) this.lay(); }
  });
})();
