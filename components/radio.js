// <curio-radio options="甲,乙,丙" value="甲">  單選；圓點像水滴，從舊選項流到新選項；事件 change
Curio.ui('radio', {
  form: el => el.$('input:checked')?.value ?? null,
  solid: true,
  props: { options: '宅配到府,超商取貨,自己來拿', value: '宅配到府', label: '取貨方式' },
  css: `fieldset{position:relative;margin:0;padding:8px 16px;min-width:0}legend{float:left;width:100%;padding:4px 0;font-weight:600}label{clear:both;display:grid;grid-template-columns:26px minmax(0,1fr);align-items:start;align-content:center;gap:12px;min-height:46px;padding-block:4px;cursor:pointer}input{appearance:none;width:26px;height:26px;margin:calc((1lh - 26px)/2) 0 0;border:2px solid var(--ed);border-radius:50%;flex:none;background:var(--sf)}input:checked{border-color:var(--ac)}i{position:absolute;left:21px;top:0;width:12px;height:12px;border-radius:6px;background:var(--ac);pointer-events:none}@media(forced-colors:active){input{appearance:auto}}`,
  html: `<fieldset class="card"><legend></legend><div class="o"></div><i></i></fieldset>`,
  mount() { this.was = undefined;
    const dot = this.$('i'), y = n => { const f = this.$('fieldset').getBoundingClientRect(), r = n.getBoundingClientRect(); return r.top - f.top + 6; };
    this.flow = (n, soft) => { const a = this.top, b = y(n); this.top = b; dot.hidden = false; dot.style.top = b + 'px'; if (soft && a !== undefined && a !== b) Curio.move(dot, [{ top: a + 'px', height: '12px', width: '12px' }, { top: Math.min(a, b) + 'px', height: Math.abs(a - b) + 12 + 'px', width: '7px', marginLeft: '2.5px', offset: .45 }, { top: b + 'px', height: '12px', width: '12px' }], { duration: 340 }); };
    this.$('.o').onchange = e => { this.setAttribute('value', e.target.value); this.flow(e.target, true); this.emit('change', { value: e.target.value }); }; const ro = new ResizeObserver(() => { const c = this.$('input:checked'); if (c) this.flow(c); }); ro.observe(this); this.ends.push(() => ro.disconnect());
  },
  update() { const o = this.p('options'), v = this.p('value'); this.$('legend').textContent = this.p('label'); if (o !== this.was) { this.was = o; const l = o.split(',').map(s => s.trim()).filter(Boolean); this.$('.o').innerHTML = l.map(x => `<label><input type="radio" name="r" value="${Curio.esc(x)}">${Curio.esc(x)}</label>`).join(''); } const c = this.$$('input').find(x => x.value === v) || (this.real && !v ? null : this.$('input')); this.$('i').hidden = !c; if (!c) this.$$('input').forEach(x => { x.checked = false; }); if (c && !c.checked) { c.checked = true; this.flow(c); } }
});
