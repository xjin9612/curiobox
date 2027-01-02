// <curio-stepper value="12" min="0" max="999">  數字步進器；按住數字左右拖，拖得越遠加得越快；事件 change
Curio.ui('stepper', {
  form: el => el.p('value'),
  solid: true,
  props: { value: 12, min: 0, max: 999, unit: '份', label: '數量' },
  css: `:host{--w:300px}.card{display:flex;align-items:center;padding:8px}.v{flex:1;height:72px;display:grid;place-content:center;text-align:center;font-size:36px;font-weight:700;line-height:1.1;cursor:ew-resize;touch-action:pan-y;user-select:none;-webkit-user-select:none;border-radius:12px}.v small{font-size:14px;font-weight:500}.v.on{background:var(--sf2)}.v:focus-visible{outline-offset:-4px}.x{width:52px;height:52px;border:1px solid var(--ed)}`,
  html: `<div class="card"><button class="x" type="button" tabindex="-1" aria-label="減一">${Curio.icon('M5 12h14')}</button><div class="v num" role="spinbutton" tabindex="0"><span></span><small></small></div><button class="x" type="button" tabindex="-1" aria-label="加一">${Curio.icon('plus')}</button></div>`,
  mount() {
    const v = this.$('.v'), [a, b] = this.$$('.x'), set = n => { n = Math.max(this.p('min'), Math.min(this.p('max'), Math.round(n))); if (n !== this.p('value')) { this.setAttribute('value', n); this.emit('change', { value: n }); } }; let was = 0, raw = 0, dx = 0, t; const rest = () => { clearInterval(t); v.classList.remove('on'); };
    a.onclick = () => set(this.p('value') - 1); b.onclick = () => set(this.p('value') + 1);
    // 速度跟拖曳距離的 1.8 次方成正比，近的時候可以微調
    Curio.drag(v, { start: () => { raw = was = this.p('value'); dx = 0; v.classList.add('on'); clearInterval(t); t = setInterval(() => { const d = Math.max(0, Math.abs(dx) - 8); raw = Math.max(this.p('min'), Math.min(this.p('max'), raw + Math.sign(dx) * (d / 28) ** 1.8 * .22)); set(raw); }, 30); }, move: (e, x) => { dx = x; }, end: rest, cancel: () => { rest(); set(was); }, lock: rest }); this.ends.push(() => clearInterval(t));
    v.onkeydown = e => { const n = this.p('value'), k = { ArrowUp: n + 1, ArrowRight: n + 1, ArrowDown: n - 1, ArrowLeft: n - 1, PageUp: n + 10, PageDown: n - 10, Home: this.p('min'), End: this.p('max') }[e.key]; if (k !== undefined) { e.preventDefault(); set(k); } };
  },
  update() { const v = this.$('.v'), n = this.p('value'); this.$('.v span').textContent = n.toLocaleString('en-US'); this.$('.v small').textContent = this.p('unit'); v.setAttribute('aria-label', this.p('label')); v.setAttribute('aria-valuenow', n); v.setAttribute('aria-valuemin', this.p('min')); v.setAttribute('aria-valuemax', this.p('max')); this.$$('.x')[0].disabled = n <= this.p('min'); this.$$('.x')[1].disabled = n >= this.p('max'); }
});
