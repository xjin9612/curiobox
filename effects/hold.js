// <curio-hold label="按住刪除" done="已刪除" seconds="1.2" color="#e5383b">  長按確認；事件 confirm
(() => {
  const { Effect, loop, define } = Curio;
  define('curio-hold', class extends Effect {
    static observedAttributes = ['label', 'done', 'seconds', 'color'];
    static html = `<style>
:host{color-scheme:var(--curio-scheme,dark);display:grid;place-items:center;height:100%;min-height:200px;background:light-dark(#e6ebf7,#0c0d10);color:light-dark(#161c2e,#f3f7fd);-webkit-tap-highlight-color:transparent}
button{position:relative;width:232px;height:72px;padding:0;border-radius:22px;overflow:hidden;background:linear-gradient(155deg,light-dark(rgb(255 255 255/.8),rgb(255 255 255/.24)),light-dark(rgb(255 255 255/.3),rgb(255 255 255/.07))),light-dark(rgb(236 240 249/.7),rgb(24 25 31/.55));-webkit-backdrop-filter:blur(22px) saturate(170%);backdrop-filter:blur(22px) saturate(170%);color:light-dark(#161c2e,#f3f7fd);border:1px solid light-dark(rgb(18 28 56/.16),rgb(255 255 255/.26));box-shadow:inset 0 1px 0 light-dark(#fff,rgb(255 255 255/.45)),0 1px 2px light-dark(rgb(18 28 56/.14),rgb(0 0 0/.34)),0 4px 8px light-dark(rgb(18 28 56/.08),rgb(0 0 0/.22)),0 12px 24px -2px light-dark(rgb(18 28 56/.1),rgb(0 0 0/.28)),0 28px 56px -8px light-dark(rgb(18 28 56/.14),rgb(0 0 0/.4));font:700 20px/70px system-ui,"Noto Sans TC",sans-serif;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
button:focus-visible{outline:3px solid currentColor;outline-offset:4px}span{position:absolute;inset:0;border-radius:inherit}.f{color:#fff;clip-path:inset(0 100% 0 0)}
</style><button type="button"><span class="a"></span><span class="f" aria-hidden="true"></span></button>`;
    mount() {
      const b = this.root.querySelector('button'), f = this.root.querySelector('.f'); this.txt = this.root.querySelectorAll('span'); this.state = false; this.update();
      let p = 0, down = false, rest = 0;
      const start = () => { if (!this.state) { down = true; this.anim.wake(); } }, stop = () => { down = false; };
      b.onpointerdown = e => { if (e.button === 0) { b.setPointerCapture(e.pointerId); Curio.grip(b, e.pointerId); start(); } }; b.onpointerup = b.onpointercancel = b.onblur = stop; b.oncontextmenu = e => e.preventDefault();
      b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) { Curio.grip(b, null); start(); } } else if (e.key === 'Escape') stop(); }; b.onkeyup = stop;
      // 進度用時間計算，提早放開就從目前位置退回
      const step = dt => {
        if (this.state) { rest -= dt; if (rest <= 0) { this.state = false; p = 0; this.update(); } }
        else { p = down ? Math.min(1, p + dt / Math.max(.3, this.num('seconds', 1.2))) : Math.max(0, p - dt * 3.2); if (p === 1) { down = false; this.state = true; rest = 1.6; this.update(); this.emit('confirm', {}); } }
        f.style.clipPath = `inset(0 ${100 - p * 100}% 0 0)`; b.style.scale = down ? .97 : 1;
      };
      this.anim = loop(this, (_, dt) => { step(dt); return down || p > 0 || this.state; });
      // 減少動態時畫面不會連續更新，改用計時器推進
      this.timer = setInterval(() => { if (Curio.calm.matches && (down || p || this.state)) step(.1); }, 100);
    }
    clean() { clearInterval(this.timer); super.clean(); }
    update() { if (!this.txt) return; const t = this.state ? this.str('done', '已刪除') : this.str('label', '按住刪除'); this.txt.forEach(s => { s.textContent = t; }); this.txt[1].style.background = this.state ? '#1f7a3d' : this.str('color', '#e5383b'); }
  });
})();
