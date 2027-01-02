// <curio-money currency="NT$" value="1280*3">  金額輸入；自動加千分位，也能直接打算式；事件 change，detail.value
Curio.ui('money', {
  form: el => el.read(),
  props: { currency: 'NT$', label: '報價金額', value: '1280*3+500' },
  css: `label{display:block;font-weight:600;margin-bottom:8px}.w{display:flex;align-items:center;gap:12px;height:62px;padding:0 16px;border:1.5px solid var(--ed);border-radius:12px;background:var(--sf)}.w:focus-within{outline:3px solid var(--ac);outline-offset:1px}input{flex:1;width:100%;min-width:0;height:100%;border:0;background:none;outline:0;font-size:24px;font-weight:600;text-align:end;font-variant-numeric:tabular-nums}.w span{color:var(--mu);font-weight:600}small{display:block;margin-top:8px;text-align:end;min-height:21px}.no{color:var(--bad)}`,
  html: `<label for="i"></label><div class="w"><span></span><input id="i" inputmode="text" autocomplete="off"></div><small aria-live="polite"></small>`,
  mount() {
    this.was = undefined;
    // 自己解析四則運算，不用 eval
    const calc = s => Math.round(sums(s) * 100) / 100, sums = s => { const t = s.replace(/[,\s]/g, '').replace(/[×xX＊]/g, '*').replace(/[÷／]/g, '/').match(/\d+\.?\d*|\.\d+|[-+*/()]/g) || []; if (t.join('').length !== s.replace(/[,\s]/g, '').length) return NaN; let k = 0; const atom = () => { const c = t[k++]; if (c === '-') return -atom(); if (c === '(') { const v = sum(); return t[k++] === ')' ? v : NaN; } return c === undefined ? NaN : parseFloat(c); }, mul = () => { let v = atom(); while (t[k] === '*' || t[k] === '/') v = t[k++] === '*' ? v * atom() : v / atom(); return v; }, sum = () => { let v = mul(); while (t[k] === '+' || t[k] === '-') v = t[k++] === '+' ? v + mul() : v - mul(); return v; }; const v = sum(); return k === t.length && Number.isFinite(v) ? v : NaN; };
    const i = this.$('input'), n = this.$('small'), f = v => v.toLocaleString('en-US', { maximumFractionDigits: 2 }); let v = 0;
    this.read = () => i.value.trim() ? Number.isNaN(calc(i.value)) ? null : calc(i.value) : ''; this.fill = v => { i.value = v === null || v === undefined || v === '' ? '' : typeof v === 'number' ? f(v) : v; this.run(false); }; this.flaw = () => i.value.trim() && Number.isNaN(calc(i.value)) ? '這個算式不完整' : '';
    this.run = done => { const raw = i.value.trim(), math = /[^\d,.\s]/.test(raw); v = raw ? calc(raw) : 0; const bad = Number.isNaN(v); n.classList.toggle('no', bad && done); n.textContent = !raw ? '可以直接打算式，例如 120*3' : bad ? (done ? '這個算式不完整' : '') : math ? `= ${this.p('currency')} ${f(v)}` : ''; if (done && !bad && raw) { i.value = f(v); n.textContent = math ? `由 ${raw} 算出` : ''; this.emit('change', { value: v }); } };
    i.oninput = () => { if (/^[\d,]+$/.test(i.value)) { const tail = i.value.length - i.selectionStart; i.value = f(+i.value.replace(/,/g, '')); const p = Math.max(0, i.value.length - tail); i.setSelectionRange(p, p); } this.run(false); }; i.onblur = () => this.run(true); i.onkeydown = e => { if (e.key === 'Enter' && !Curio.typing(e)) this.run(true); };
  },
  update() { this.$('label').textContent = this.p('label'); this.$('.w span').textContent = this.p('currency'); if (this.was !== this.p('value')) { this.was = this.p('value'); this.$('input').value = this.was; } this.run(false); }
});
