// <curio-deck spread="1">  層疊卡片；左右滑走最上面那張，事件 change，detail.name；el.items = [[名稱, 圖片網址], …]，張數不限；plain 拿掉示範背景
(() => {
  const { Effect, define, calm } = Curio;
  const CARDS = [['山稜'], ['深海'], ['苔原'], ['夜空']], G = [['#ffcf99', '#e76f51', '#6d2e46'], ['#a8dadc', '#457b9d', '#1d3557'], ['#e9edc9', '#7f9c5b', '#31572c'], ['#8d86c9', '#4a3f8f', '#1b1440']];
  define('curio-deck', class extends Effect {
    static observedAttributes = ['spread'];
    static html = `<style>
:host{color-scheme:var(--curio-scheme,dark);isolation:isolate;display:grid;place-items:center;height:100%;min-height:200px;background:light-dark(#e6ebf7,#0c0d10);color:#fff}
.pile{position:relative;width:148px;height:188px;touch-action:pan-y;cursor:grab;border-radius:18px;outline-offset:14px}.pile:active{cursor:grabbing}.pile:focus-visible{outline:3px solid light-dark(#22304f,#fff)}
.c{position:absolute;inset:0;border-radius:18px;overflow:hidden;box-shadow:inset 0 1px 0 rgb(255 255 255/.6),0 1px 2px rgb(0 0 0/.34),0 4px 8px rgb(0 0 0/.22),0 12px 24px -2px rgb(0 0 0/.28),0 28px 56px -8px rgb(0 0 0/.4);transition:transform .42s cubic-bezier(.2,.8,.3,1.15);user-select:none;-webkit-user-select:none}.c.drag{transition:none}
.c :is(svg,img){display:block;width:100%;height:100%;object-fit:cover}.c img~b{text-shadow:0 1px 8px rgb(0 0 0/.7)}:host([plain]){height:auto;min-height:0;padding:28px 0 8px;background:none}.c b{position:absolute;left:14px;right:14px;bottom:10px;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere;font:700 18px/1.4 system-ui,"Noto Sans TC",sans-serif}
</style><div class="pile" tabindex="0" role="group" aria-roledescription="卡片堆"></div>`;
    mount() {
      const pile = this.root.querySelector('.pile'); let x0 = null, dx = 0, busy = false;
      pile.innerHTML = (this.items || CARDS).map(([n, src], k) => { const i = k % 4, [a, b, c] = G[i]; return `<div class="c">${Curio.pic(src, n, src ? '' : `<svg viewBox="0 0 148 188" aria-hidden="true"><rect width="148" height="188" fill="${a}"/><circle cx="${100 - i * 18}" cy="50" r="19" fill="#fff" opacity=".85"/><path fill="${b}" d="M0 118 ${34 + i * 8} ${70 + i * 6} 78 112 112 82 148 116V188H0Z"/><path fill="${c}" d="M0 150Q40 ${122 + i * 5} 78 146T148 138V188H0Z"/></svg>`)}<b>${Curio.esc(n || '')}</b></div>`; }).join('');
      this.pile = pile; this.order = [...pile.children]; this.lay();
      // 往旁邊飛出去，再塞回最底層
      const toss = dir => {
        if (busy || this.order.length < 2) return this.lay(); busy = true; const top = this.order[0]; top.classList.remove('drag');
        top.style.transform = `translate(${dir * 170}px,-14px) rotate(${dir * 16}deg)`;
        this.fly = setTimeout(() => { this.order.push(this.order.shift()); this.lay(); busy = false; this.emit('change', { name: this.order[0].textContent }); }, calm.matches ? 0 : 230);
      };
      pile.onpointerdown = e => { if (busy || e.button || !this.order.length) return; x0 = e.clientX; dx = 0; pile.setPointerCapture(e.pointerId); Curio.grip(pile, e.pointerId); this.order[0].classList.add('drag'); };
      pile.onpointermove = e => { if (x0 === null) return; dx = e.clientX - x0; this.order[0].style.transform = `translateX(${dx}px) rotate(${dx * .08}deg)`; };
      pile.onpointerup = pile.onpointercancel = e => { if (x0 === null) return; x0 = null; this.order[0].classList.remove('drag'); if (e.type === 'pointerup' && Math.abs(dx) > 52) toss(Math.sign(dx)); else if (e.type === 'pointerup' && Math.abs(dx) < 4) toss(1); else this.lay(); };
      pile.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1, Enter: 1, ' ': 1 }[e.key]; if (d) { e.preventDefault(); toss(d); } };
    }
    lay() {
      const s = this.num('spread', 1);
      this.order.forEach((c, i) => { const k = Math.min(i, 3); c.style.zIndex = 99 - i; c.style.opacity = i > 3 ? 0 : 1; c.style.transform = `translate(${[0, 13, -13, 5][k] * s}px,${-k * 7 * s}px) rotate(${[0, 6, -6, 2][k] * s}deg) scale(${1 - k * .035})`; });
      this.pile.setAttribute('aria-label', `目前是${this.order[0]?.textContent}，按左右鍵換下一張`);
    }
    clean() { clearTimeout(this.fly); super.clean(); }
    update() { if (this.pile) this.lay(); }
  });
})();
