// <curio-datepick label="到貨日" value="2027-01-05">  日期輸入框；打字或點開日曆，看得懂 20270105、2027/1/5、1/5、明天、下週三；值固定是 '2027-01-05'；事件 change，detail.value；要先載入 calendar.js
// min、max 寫 '2027-01-01' 限制範圍；el.items = [[日期, 為什麼不能選], …] 或 (日期字串) => 原因；pick="month" 只選年月（值是 '2027-01'）、pick="year" 只選年（'2027'）；start="1" 一週從星期一開始；note 是下面的說明
Curio.ui('datepick', {
  form: el => el.iso || '',
  props: { label: '日期', value: '', min: '', max: '', pick: 'day', start: 0, note: '' },
  css: `:host{--w:340px}.l{display:block;margin-bottom:8px;font-weight:600}.f{position:relative}input{width:100%;height:50px;padding:0 100px 0 16px;border:1.5px solid var(--ed);border-radius:12px;background:var(--sf);font-size:17px}input[aria-invalid=true]{border-color:var(--bad)}.f .x{position:absolute;top:3px;right:3px;border-radius:10px}.f .c{right:49px}.f .c[hidden]{display:none}.m{display:block;margin-top:8px;font-size:14px;line-height:1.5}.m.bad{color:var(--bad)}
#p{width:324px;max-width:calc(100vw - 16px);max-height:calc(100dvh - 16px);padding:8px}curio-calendar{max-width:none;width:100%}.t{display:flex;justify-content:space-between;gap:8px;padding:0 4px 4px}.t .b{padding:0 16px}`,
  html: `<label class="l" for="i"></label><div class="f"><input id="i" autocomplete="off" spellcheck="false" aria-describedby="m"><button class="x c" type="button" aria-label="清空" hidden>${Curio.icon('M6 6l12 12M18 6 6 18')}</button><button class="x o" type="button" aria-haspopup="dialog" aria-label="打開日曆">${Curio.icon('M5 6h14v14H5zM5 10h14M9 3.500v4M15 3.500v4')}</button></div><small class="m" id="m" role="status"></small><div id="p" popover data-fit role="dialog"><curio-calendar single flat></curio-calendar><div class="t"><button class="b q n" type="button"></button><button class="b q z" type="button">清空</button></div></div>`,
  mount() {
    const D = Curio.dates, i = this.$('input'), say = this.$('.m'), pop = this.$('#p'), cal = this.$('curio-calendar'), box = this.$('.f'); let told = null;
    const kind = () => this.p('pick'), pad = n => String(n).padStart(2, '0'), out = d => !d ? '' : D.iso(d).slice(0, { month: 7, year: 4 }[kind()] || 10), show = d => ({ month: `${d.getFullYear()}/${d.getMonth() + 1}`, year: `${d.getFullYear()}` }[kind()] || `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`), long = d => ({ month: `${d.getFullYear()} 年 ${d.getMonth() + 1} 月`, year: `${d.getFullYear()} 年` }[kind()] || D.long(d));
    const HOW = () => ({ month: '可以打 2027/1 或「下個月」', year: '可以打 2027 或「明年」' }[kind()] || '可以打 1/5、20270105 或「明天」'), BAD = () => `看不懂，${HOW()}`;
    const ban = d => cal.ban?.(+d) || '';
    const read = text => {
      const s = String(text ?? '').replace(/\s/g, ''), now = D.day(); let m; if (!s) return null;
      if (kind() === 'year') { const y = { '今年': 0, '明年': 1, '去年': -1 }[s]; return y !== undefined ? D.at(now.getFullYear() + y, 0, 1) : (m = s.match(/^(\d{4})年?$/)) ? D.at(+m[1], 0, 1) : null; }
      if (kind() === 'month') { const k = { '這個月': 0, '本月': 0, '下個月': 1, '下月': 1, '上個月': -1, '上月': -1 }[s]; if (k !== undefined) return D.at(now.getFullYear(), now.getMonth() + k, 1); if (m = s.match(/^(\d{4})[/年.-]?(\d{1,2})月?$/)) return D.real(+m[1], +m[2], 1); return (m = s.match(/^(\d{1,2})月$/)) ? D.real(now.getFullYear(), +m[1], 1) : null; }
      return D.read(s, { near: now, allow: d => !ban(d) });
    };
    // 打字時就把看懂的結果寫在下面，離開或按 Enter 才整理格式並發事件
    const look = () => { const d = read(i.value), why = d ? ban(d) : i.value.trim() ? (kind() === 'day' && D.never(i.value)) || BAD() : ''; this.iso = d && !why ? out(d) : ''; this.bad = why && d ? `${show(d)} 不能選：${why}` : why; i.setAttribute('aria-invalid', !!why); say.classList.toggle('bad', !!why); say.textContent = this.bad || (d ? long(d) : this.p('note') || HOW()); this.$('.c').hidden = !i.value; this.tally(); return d && !why ? d : null; };
    this.flaw = () => this.bad || '';
    const commit = () => { const d = look(); if (d) i.value = show(d); if (this.bad || told === this.iso) return; told = this.iso; this.emit('change', { value: this.iso }); }, put = d => { i.value = d ? show(d) : ''; commit(); };
    this.fill = v => { const s = String(v ?? ''), d = s ? /^\d{4}(-\d\d){0,2}$/.test(s) ? D.real(...[...s.split('-').map(Number), 1, 1].slice(0, 3)) : read(s) : null; i.value = d ? show(d) : s; look(); told = this.iso; };
    // 放到隔天才打開時，「今天」能不能選要重看一次
    const may = () => { const no = ban(D.day()), n = this.$('.n'); n.disabled = kind() === 'day' && !!no; n.title = no; };
    const open = () => { may(); cal.value = this.iso; const now = D.day(), lo = this.p('min'), hi = this.p('max'), edge = v => D.real(...[...v.split('-').map(Number), 1, 1].slice(0, 3)); if (!this.iso) cal.see?.(lo && D.iso(now) < lo ? edge(lo) : hi && D.iso(now) > hi + '~' ? edge(hi) : now); Curio.place(box, pop); this.later(() => { const g = cal.root; (g.querySelector('.g .z') || g.querySelector('.g .t:not([aria-disabled])') || g.querySelector('.g button:not([aria-disabled])') || g.querySelector('.g button'))?.focus({ preventScroll: true }); }, 0); };
    i.oninput = look; i.onblur = commit; i.onkeydown = e => { if (Curio.typing(e)) return; if (e.key === 'Enter') { commit(); if (this.bad) e.preventDefault(); } else if (e.key === 'ArrowDown') { e.preventDefault(); commit(); open(); } };
    this.$('.o').onclick = () => { if (pop.matches(':popover-open')) pop.hidePopover(); else open(); }; this.$('.o').onpointerdown = e => { if (pop.matches(':popover-open')) e.preventDefault(); };
    pop.addEventListener('toggle', e => this.$('.o').setAttribute('aria-expanded', e.newState === 'open')); cal.addEventListener('change', e => { e.stopPropagation(); put(e.detail.from); pop.hidePopover(); i.focus({ preventScroll: true }); });
    const clear = () => { put(null); if (pop.matches(':popover-open')) pop.hidePopover(); i.focus({ preventScroll: true }); }; this.$('.c').onclick = clear; this.$('.z').onclick = clear;
    this.$('.n').onclick = () => { const n = D.day(), d = kind() === 'day' ? n : D.at(n.getFullYear(), kind() === 'month' ? n.getMonth() : 0, 1); if (ban(d)) { cal.see(n); return; } put(d); pop.hidePopover(); i.focus({ preventScroll: true }); };
    this.sync = () => {
      const L = this.items; cal.closed = typeof L === 'function' ? L : L ? (m => s => m.get(s) || '')(new Map(L.map(([d, w]) => [String(d), String(w || '這天不能選')]))) : null; for (const k of ['min', 'max', 'pick', 'start']) this.hasAttribute(k) ? cal.setAttribute(k, this.p(k)) : cal.removeAttribute(k); cal.draw?.();
      this.$('.l').textContent = this.p('label'); pop.setAttribute('aria-label', `選${this.p('label')}`); this.$('.n').textContent = { month: '這個月', year: '今年' }[kind()] || '今天'; may(); i.inputMode = kind() === 'year' ? 'numeric' : 'text'; Curio.room(this, say, this.p('note') || HOW(), BAD(), '2027 年 12 月 30 日，星期三'); void pad;
    };
    // 日曆的檔案比較晚載入時，補上限制再看一次
    customElements.whenDefined('curio-calendar').then(() => { if (this.isConnected) { this.sync(); look(); } });
  },
  update() { this.sync(); const v = this.p('value'); if (this.had !== v || !this.mounted) { this.had = v; this.fill(v); } }
});
