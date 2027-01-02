// <curio-daterange value="下週一到週三">  日期範圍；看得懂口語，日曆同步標出來；事件 change，detail.from 與 detail.to
Curio.ui('daterange', {
  form: el => el.read?.() ?? null,
  props: { value: '下週一到週三' },
  css: `input{width:100%;height:50px;padding:0 16px;border:1.5px solid var(--ed);border-radius:12px;background:var(--sf)}.g{user-select:none;-webkit-user-select:none;display:grid;grid-template-columns:repeat(7,1fr);text-align:center;margin-top:12px;font-variant-numeric:tabular-nums}.g span{font-size:13px;color:var(--mu)}.g i{font-style:normal;white-space:nowrap;height:32px;line-height:32px;font-size:15px}.g .t{font-weight:800;text-decoration:underline;text-underline-offset:4px}.g .in{background:var(--ac);color:var(--on)}.g .a{border-radius:10px 0 0 10px}.g .z{border-radius:0 10px 10px 0}.g .a.z{border-radius:10px}small{display:block;margin-top:8px}:host{container-type:inline-size}@container(max-width:270px){.g i{font-size:14px;letter-spacing:-.02em}}`,
  html: `<input aria-label="日期範圍" autocomplete="off" spellcheck="false"><div class="g" aria-hidden="true"></div><small aria-live="polite"></small>`,
  mount() {
    const { add, day, read, iso: ymd, WEEK: W } = Curio.dates, today = day(), monday = Curio.dates.monday(today), one = (s, ref) => read(s, { ref });
    const parse = raw => { const s = raw.replace(/\s/g, ''); let m; if (!s) return null; if (m = s.match(/^(這|本|下)?(?:個)?(?:週末|周末)$/)) { const a = add(monday, m[1] === '下' ? 12 : 5); return [a, add(a, 1)]; } if (m = s.match(/^(.+?)(?:起|開始)?(\d{1,3})天$/)) { const a = one(m[1].replace(/起$/, '')); if (a && +m[2]) return [a, add(a, m[2] - 1)]; } const [x, y] = s.split(/到|至|~|～|-(?=.*[/週月])/), a = one(x), b = y === undefined ? a : one(y, a); return a && b ? (a <= b ? [a, b] : [b, a]) : null; };
    const i = this.$('input'), f = d => `${d.getMonth() + 1}/${d.getDate()}（${W[(d.getDay() + 6) % 7]}）`;
    this.read = () => { const r = parse(i.value); return r && { from: ymd(r[0]), to: ymd(r[1]) }; }; this.fill = v => { i.value = !v ? '' : typeof v === 'string' ? v : `${v.from}到${v.to || v.from}`; this.run(); }; this.flaw = () => i.value.trim() && !parse(i.value) ? '看不懂這個日期' : '';
    this.run = () => {
      const r = parse(i.value), start = r ? add(r[0], -((r[0].getDay() + 6) % 7)) : monday;
      this.$('.g').innerHTML = [...W].map(w => `<span>${w}</span>`).join('') + Array.from({ length: 7 * Curio.clamp(r ? Math.ceil((Math.round((r[1] - start) / 864e5) + 1) / 7) : 2, 2, 6) }, (_, k) => { const d = add(start, k), on = r && d >= r[0] && d <= r[1]; return `<i class="${+d === +today ? 't' : ''} ${on ? 'in' : ''} ${on && +d === +r[0] ? 'a' : ''} ${on && +d === +r[1] ? 'z' : ''}">${!k || d.getDate() === 1 ? `${d.getMonth() + 1}/${d.getDate()}` : d.getDate()}</i>`; }).join('');
      this.$('small').textContent = r ? `${f(r[0])} 到 ${f(r[1])}，共 ${Math.round((r[1] - r[0]) / 864e5) + 1} 天` : i.value.trim() ? '看不懂，試試「這週末」或「明天起 5 天」' : '可以打「這週末」或「明天起 5 天」'; return r;
    };
    i.oninput = () => { const r = this.run(); if (r) this.emit('change', { from: r[0], to: r[1] }); };
  },
  update() { this.$('input').value = this.p('value'); this.run(); }
});
