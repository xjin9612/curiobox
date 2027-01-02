// <curio-marquee speed="40">  跑馬燈；滑過或按暫停就停；el.items = [文字, …] 換內容；放整頁寬時在外層設 max-width:none
Curio.ui('marquee', {
  props: { speed: 40, back: false },
  css: `:host{--w:680px;overflow:hidden}.v{overflow:hidden;margin-inline:-15px;-webkit-mask:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}.t{display:flex;width:max-content;animation:m var(--d,20s) linear infinite}.t.b{animation-direction:reverse}@keyframes m{to{transform:translateX(-50%)}}ul{display:flex;flex:none}li{display:flex;align-items:center;gap:24px;padding-inline-end:24px;font-size:26px;font-weight:700;letter-spacing:.02em;white-space:nowrap}li::after{content:"";width:7px;height:7px;border-radius:50%;background:var(--ed)}@media(hover:hover){.v:hover .t{animation-play-state:paused}}.off .t{animation-play-state:paused}.r{display:flex;justify-content:flex-end;margin-top:8px}.x{box-shadow:inset 0 0 0 1px var(--ed);background-color:var(--sf)}@media(prefers-reduced-motion:reduce){.t{animation:none;width:auto}ul+ul,.r{display:none}ul{flex:1;flex-wrap:wrap;justify-content:center;row-gap:8px}}`,
  html: `<div class="v"><div class="t"><ul></ul><ul aria-hidden="true"></ul></div></div><div class="r"><button class="x" type="button"></button></div>`,
  mount() {
    const L = this.items || ['春茶', '手沖濾杯', '淺焙豆', '陶杯', '掛耳包', '冷萃壺'], [a, b] = this.$$('ul'), v = this.$('.v'), x = this.$('.x'); const one = L.map(t => `<li>${Curio.esc(t)}</li>`).join('');
    // 內容太短時多放幾份，接縫才不會露出空白
    this.fit = () => { a.innerHTML = one; const n = Math.max(1, Math.ceil(v.clientWidth / Math.max(1, a.offsetWidth))); a.innerHTML = b.innerHTML = one.repeat(n); [...a.children].slice(L.length).forEach(e => e.setAttribute('aria-hidden', 'true')); this.$('.t').style.setProperty('--d', a.offsetWidth / Math.max(5, this.p('speed')) + 's'); this.$('.t').classList.toggle('b', this.p('back')); };
    const draw = () => { const off = v.classList.contains('off'); x.innerHTML = Curio.icon(off ? 'play' : 'pause'); x.setAttribute('aria-label', off ? '繼續捲動' : '暫停捲動'); }; x.onclick = () => { v.classList.toggle('off'); draw(); }; draw(); let w = 0; const ro = new ResizeObserver(() => { if (v.clientWidth !== w) { w = v.clientWidth; this.fit(); } }); ro.observe(v); this.ends.push(() => ro.disconnect());
  },
  update() { if (this.$('li')) this.fit(); }
});
