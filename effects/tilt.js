// <curio-tilt angle="14" foil="1" name="CURIOBOX">  全像傾斜卡片
(() => {
  const { Effect, loop, clamp, define } = Curio;
  define('curio-tilt', class extends Effect {
    static observedAttributes = ['angle', 'foil', 'name'];
    static html = `<style>
:host{display:grid;place-items:center;height:100%;min-height:200px;background:#e9e4f7;perspective:800px;touch-action:pan-y}
.card{position:relative;width:min(272px,78%);aspect-ratio:1.6;border-radius:20px;overflow:hidden;background:linear-gradient(140deg,#241b47,#46307f 60%,#2a1f55);color:#fff;box-shadow:0 22px 40px rgb(45 25 100/.4);transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));font-family:system-ui,sans-serif}
.foil,.shine{position:absolute;inset:0;mix-blend-mode:color-dodge;opacity:var(--foil,.7)}
.foil{background:repeating-linear-gradient(115deg,#ff5d8f 0 6%,#ffd166 12%,#5ef2c2 18%,#58b8ff 24%,#c58bff 30%,#ff5d8f 36%);background-size:220% 220%;background-position:var(--fx,50%) var(--fy,50%);mask:radial-gradient(circle at var(--mx,50%) var(--my,50%),#000 5%,rgb(0 0 0/.3) 45%,rgb(0 0 0/.08) 75%)}
.shine{mix-blend-mode:soft-light;opacity:1;background:radial-gradient(circle at var(--mx,50%) var(--my,50%),rgb(255 255 255/.95),transparent 52%)}
svg{position:absolute;right:-8%;top:-14%;width:62%;opacity:.55}b{position:absolute;left:20px;bottom:36px;font-size:22px;line-height:1.2;letter-spacing:.02em}small{position:absolute;left:20px;bottom:15px;font-size:13px;opacity:.85}
</style><div class="card"><svg viewBox="0 0 100 100" fill="none" stroke="#fff" aria-hidden="true"><circle cx="50" cy="50" r="17"/><circle cx="50" cy="50" r="29"/><circle cx="50" cy="50" r="41"/><path d="M50 0v100M0 50h100M15 15l70 70M85 15 15 85" stroke-width=".6"/></svg><div class="foil"></div><div class="shine"></div><b></b><small>觀測站通行證</small></div>`;
    mount() {
      const card = this.root.querySelector('.card'), name = this.root.querySelector('b'); let to = null, x = 0, y = 0;
      this.onpointermove = e => { const r = this.getBoundingClientRect(); to = [clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1), clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1)]; };
      this.onpointerleave = this.onpointercancel = () => { to = null; };
      this.anim = loop(this, t => {
        const g = to ?? [Math.sin(t * .7) * .55, Math.cos(t * .9) * .4]; x += (g[0] - x) * .1; y += (g[1] - y) * .1;
        const a = this.num('angle', 14), v = { rx: -y * a + 'deg', ry: x * a + 'deg', mx: 50 + x * 45 + '%', my: 50 + y * 45 + '%', fx: 50 + x * 50 + '%', fy: 50 + y * 50 + '%', foil: clamp(this.num('foil', 1) * .7) };
        for (const k in v) card.style.setProperty('--' + k, v[k]);
        const n = this.str('name', 'CURIOBOX'); if (name.textContent !== n) name.textContent = n;
      });
    }
    update() { this.anim?.wake(); }
  });
})();
