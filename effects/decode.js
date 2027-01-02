// <curio-decode text="ACCESS OK" speed="1" color="#b8ff5c">  字元解碼，點一下重播
(() => {
  const { Effect, define, calm } = Curio, POOL = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+=<>/';
  define('curio-decode', class extends Effect {
    static observedAttributes = ['text', 'speed', 'color'];
    static html = `<style>
:host{display:block;height:100%;min-height:200px;background:#14180f;color:#eef5e4;container-type:inline-size}
button{width:100%;height:100%;padding:0 12px;border:0;border-radius:inherit;background:none;color:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;font:700 min(40px,calc(86cqw/var(--n)/.68))/1.3 ui-monospace,Consolas,monospace}button:focus-visible{outline:3px solid currentColor;outline-offset:-5px}
span{width:.68em;text-align:center;font-variant-numeric:tabular-nums;transition:color .4s}.w{width:1.08em}.x{color:#8b957d;transition:none}.hit{color:var(--c);transition:none}
</style><button type="button"></button>`;
    mount() {
      this.b = this.root.querySelector('button'); this.b.onclick = () => this.play();
      this.io = new IntersectionObserver(e => { if (e.at(-1).isIntersecting) { this.play(); this.io.disconnect(); } }, { threshold: .5 }); this.io.observe(this); this.fill();
    }
    clean() { clearInterval(this.timer); this.io?.disconnect(); super.clean(); }
    // 每個字放在固定寬度的格子裡，亂碼跳動時整行不會晃
    fill() {
      const t = [...this.str('text', 'ACCESS OK')].slice(0, 16), n = t.reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 1.6 : 1), 0) || 1;
      this.b.style.setProperty('--n', n); this.b.style.setProperty('--c', this.str('color', '#b8ff5c')); this.b.setAttribute('aria-label', t.join('') + '，按一下重播');
      this.b.replaceChildren(...t.map(c => { const s = document.createElement('span'); s.textContent = c; s.ariaHidden = 'true'; if (c.charCodeAt(0) > 255) s.className = 'w'; return s; })); this.t = t;
    }
    play() {
      clearInterval(this.timer); this.fill(); if (calm.matches) return; const S = [...this.b.children]; let k = 0; const per = Math.max(1, 3 / Math.max(.2, this.num('speed', 1)));
      this.timer = setInterval(() => { k++; const lock = Math.floor(k / per) - 4; S.forEach((s, i) => { const wide = this.t[i].charCodeAt(0) > 255 ? 'w ' : ''; if (i > lock && this.t[i] !== ' ') { s.textContent = POOL[Math.random() * POOL.length | 0]; s.className = wide + 'x'; } else { s.textContent = this.t[i]; s.className = wide + (i > lock - 2 ? 'hit' : ''); } }); if (lock > S.length + 2) clearInterval(this.timer); }, 40);
    }
    update() { if (this.b) this.play(); }
  });
})();
