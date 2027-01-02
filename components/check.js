// <curio-check items="甲,乙,丙" value="甲">  核取清單；勾是一筆畫出來的，全選會往下傳；事件 change，detail.values；名稱裡有逗號時用 el.items = [名稱, …]
Curio.ui('check', {
  form: el => el.$$('ul input').filter(x => x.checked).map(x => x.value),
  solid: true,
  props: { items: '備份資料庫,清除快取,重新整理索引', value: '備份資料庫', heading: '全部執行' },
  css: `.card{padding:8px 16px}label{display:grid;grid-template-columns:24px minmax(0,1fr);align-items:start;align-content:center;gap:12px;min-height:44px;padding-block:4px;cursor:pointer}li label{border-radius:10px;padding-inline-start:20px}.all{border-bottom:1px solid var(--ln);font-weight:600}
input{position:absolute;opacity:0;width:24px;height:24px}svg{width:24px;height:24px;margin-top:calc((1lh - 24px)/2);border:2px solid var(--ed);border-radius:8px;fill:none;stroke:var(--on);stroke-width:3;stroke-linecap:round;stroke-linejoin:round;transition:background-color .15s,border-color .15s;transition-delay:var(--d,0s)}
path{stroke-dasharray:22;stroke-dashoffset:22;transition:stroke-dashoffset .24s ease-out;transition-delay:var(--d,0s)}.dash{stroke-dasharray:12;stroke-dashoffset:12}
input:checked+svg,input:indeterminate+svg{background:var(--ac);border-color:var(--ac)}input:checked:not(:indeterminate)+svg .tick,input:indeterminate+svg .dash{stroke-dashoffset:0}input:focus-visible+svg{outline:3px solid var(--ac);outline-offset:2px}`,
  html: `<div class="card"><label class="all"><input type="checkbox"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="tick" d="M6 12.5l4 4 8-9"/><path class="dash" d="M7 12h10"/></svg><span></span></label><ul></ul></div>`,
  mount() { this.was = undefined;
    const all = this.$('.all input'), ul = this.$('ul'), sync = () => { const c = [...ul.querySelectorAll('input')], n = c.filter(x => x.checked).length; all.checked = n === c.length; all.indeterminate = n > 0 && n < c.length; this.emit('change', { values: c.filter(x => x.checked).map(x => x.value) }); };
    all.onchange = () => { [...ul.children].forEach((li, i) => { li.style.setProperty('--d', i * 60 + 'ms'); li.querySelector('input').checked = all.checked; }); sync(); this.later(() => [...ul.children].forEach(li => li.style.removeProperty('--d')), 700); };
    ul.onchange = sync; this.sync = sync; this.fill = v => { this.was = undefined; this.setAttribute('value', [v ?? ''].flat().join(',')); this.update(); };
  },
  update() { const items = (this.items || this.p('items').split(',')).map(s => String(s).trim()).filter(Boolean); const has = this.p('value').split(',').map(s => s.trim()), key = this.p('items') + '|' + this.p('value'); this.$('.all span').textContent = this.p('heading'); if (this.was === key) return; this.was = key; this.$('ul').innerHTML = items.map(t => `<li><label><input type="checkbox" value="${Curio.esc(t)}" ${has.includes(t) ? 'checked' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path class="tick" d="M6 12.5l4 4 8-9"/></svg><span>${Curio.esc(t)}</span></label></li>`).join(''); this.sync(); }
});
