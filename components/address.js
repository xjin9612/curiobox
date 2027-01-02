// <curio-address>  地址與聯絡資料；貼上整段文字，自動拆進各欄；事件 change，detail 是各欄內容
Curio.ui('address', {
  form: el => el.read(),
  css: `:host{--w:560px}.g{display:grid;grid-template-columns:1fr 1fr;gap:8px 12px}textarea{grid-column:1/-1;height:58px;padding:8px 12px;border:1.5px dashed var(--ed);border-radius:12px;background:var(--sf);resize:none;width:100%}label{font-size:13px;color:var(--mu)}label:last-of-type{grid-column:1/-1}input{display:block;width:100%;height:42px;padding:0 12px;border:1.5px solid var(--ed);border-radius:12px;background:var(--sf);color:var(--ink);font-size:16px}.no input{border-color:var(--bad);background:rgb(255 105 95/.14)}.no{color:var(--bad)}`,
  html: el => `<div class="g" data-form><textarea aria-label="貼上整段聯絡資料" placeholder="貼上整段姓名、電話、地址">${el.real ? '' : '王小明 0912-345-678 106 台北市大安區和平東路二段 100 號 3 樓'}</textarea><label>姓名<input data-k="name"></label><label>電話<input data-k="phone" inputmode="tel"></label><label>地址<input data-k="address"></label></div>`,
  mount() {
    const parse = s => { let r = s.replace(/\s+/g, ' ').trim(); const take = re => { const m = r.match(re); if (m) r = r.replace(m[0], ' ').trim(); return m ? m[0].trim() : ''; }; const phone = take(/(?:\+886[- ]?|0)(?:9\d{2}[- ]?\d{3}[- ]?\d{3}|\d{1,2}[- ]?\d{3,4}[- ]?\d{3,4})/); const addr = take(/(\d{3,6} ?)?[\u4e00-\u9fff]{2}[市縣].*?(?:\d+ ?(?:之 ?\d+ ?)?號(?: ?之 ?\d+)?(?: ?\d+ ?樓(?:之 ?\d+)?)?|$)/); const name = r.replace(/(姓名|收件人|電話|手機|地址)\s*[:：]?/g, ' ').trim().split(/[ ,，]/)[0] || ''; return { name, phone, address: addr }; };
    const all = this.$$('input'), out = () => this.emit('change', Object.fromEntries(all.map(i => [i.dataset.k, i.value]))), flag = i => i.parentNode.classList.toggle('no', !i.value.trim());
    this.read = () => Object.fromEntries(all.map(i => [i.dataset.k, i.value]));
    const run = () => { const p = parse(this.$('textarea').value); all.forEach(i => { i.value = p[i.dataset.k]; flag(i); }); out(); }; this.$('textarea').oninput = run; all.forEach(i => { i.oninput = () => { flag(i); out(); }; }); if (this.$('textarea').value) run(); this.fill = v => { if (v && typeof v === 'object') all.forEach(i => { i.value = v[i.dataset.k] ?? ''; }); else { this.$('textarea').value = v ?? ''; const p = v ? parse(v) : {}; all.forEach(i => { i.value = p[i.dataset.k] ?? ''; }); } all.forEach(i => i.parentNode.classList.remove('no')); };
  }
});
