// <curio-select label options="甲,乙,丙" value="甲">  選項 4 個以內自動攤開，超過才用下拉；事件 change
Curio.ui('select', {
  form: el => { const L = el.p('options').split(',').map(s => s.trim()).filter(Boolean), v = el.p('value'); const now = L.includes(v) ? v : L[0] ?? ''; return /^(不指定|請選擇)/.test(now) ? '' : now; },
  props: { label: '配送時段', options: '不指定,上午,中午,下午,傍晚,晚上', value: '不指定' },
  css: `.l{display:block;font-weight:600;margin-bottom:8px}.seg{display:flex;padding:4px;border-radius:12px;background:var(--sf2);border:1px solid var(--ed)}.seg button{flex:1;min-height:44px;border:0;border-radius:10px;background:none;padding:0 8px}.seg [aria-checked=true]{background:var(--ac);color:var(--on);-webkit-text-stroke:.35px}
.t{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:52px;padding:0 16px 0 16px;border:1.5px solid var(--ed);border-radius:12px;background:var(--sf);text-align:start}.t svg{transition:rotate .2s}.t[aria-expanded=true] svg{rotate:180deg}
[role=option]{display:flex;align-items:center;justify-content:space-between;min-height:44px;padding:0 12px;border-radius:12px;cursor:pointer}[role=option].at{background:var(--sf2)}[role=option] svg{visibility:hidden;color:var(--ac)}[aria-selected=true] svg{visibility:visible}`,
  html: `<span class="l" id="l"></span><div class="box"></div><div id="list" popover role="listbox" aria-labelledby="l"></div>`,
  mount() { this.typed = ''; this.fill = v => this.setAttribute('value', v || this.p('options').split(',').map(s => s.trim()).find(o => /^(不指定|請選擇)/.test(o)) || ''); },
  update() {
    const opts = this.p('options').split(',').map(s => s.trim()).filter(Boolean), value = opts.includes(this.p('value')) ? this.p('value') : opts[0], box = this.$('.box'), pop = this.$('#list');
    this.$('.l').textContent = this.p('label');
    const pick = v => { this.setAttribute('value', v); this.emit('change', { value: v }); };
    if (opts.length <= 4) {
      const had = this.root.activeElement?.role === 'radio';
      box.innerHTML = `<div class="seg" role="radiogroup" aria-labelledby="l">${opts.map(o => `<button type="button" role="radio" aria-checked="${o === value}" tabindex="${o === value ? 0 : -1}">${Curio.esc(o)}</button>`).join('')}</div>`;
      const all = this.$$('[role=radio]'); if (had) all[opts.indexOf(value)]?.focus();
      all.forEach((b, i) => { b.onclick = () => pick(opts[i]); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick(opts[(i + d + opts.length) % opts.length]); } }; });
      return;
    }
    if (!this.$('.t')) box.innerHTML = `<button class="t" type="button" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="list" aria-labelledby="l v"><span id="v"></span>${Curio.icon('m6 9 6 6 6-6')}</button>`;
    const t = this.$('.t'); this.$('#v').textContent = value;
    pop.innerHTML = opts.map((o, i) => `<div role="option" id="o${i}" aria-selected="${o === value}">${Curio.esc(o)}${Curio.icon('m5 12 5 5L20 7')}</div>`).join('');
    let at = opts.indexOf(value); const mark = i => { at = (i + opts.length) % opts.length; [...pop.children].forEach((c, k) => c.classList.toggle('at', k === at)); t.setAttribute('aria-activedescendant', 'o' + at); pop.children[at].scrollIntoView({ block: 'nearest' }); };
    const open = () => { Curio.place(t, pop, true); mark(at); }, shown = () => pop.matches(':popover-open');
    pop.onbeforetoggle = e => { t.setAttribute('aria-expanded', e.newState === 'open'); if (e.newState === 'closed') { t.removeAttribute('aria-activedescendant'); } };
    t.onclick = () => { const was = this.was; this.was = false; if (shown()) pop.hidePopover(); else if (!was) open(); };
    // 點外面會先自動關閉浮層，所以要記住按下當時是不是開著
    t.onpointerdown = () => { this.was = shown(); };
    [...pop.children].forEach((c, i) => { c.onpointermove = () => mark(i); c.onclick = () => { pop.hidePopover(); pick(opts[i]); }; });
    t.onkeydown = e => {
      const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (d) { e.preventDefault(); shown() ? mark(at + d) : open(); } else if ((e.key === 'Enter' || e.key === ' ') && shown()) { e.preventDefault(); pop.hidePopover(); pick(opts[at]); }
      else if (e.key.length === 1 && e.key !== ' ') { this.typed += e.key; clearTimeout(this.tt); this.tt = this.later(() => { this.typed = ''; }, 600); const k = opts.findIndex(o => o.toLowerCase().startsWith(this.typed.toLowerCase())); if (k >= 0) { if (!shown()) open(); mark(k); } }
    };
  }
});
