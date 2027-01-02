// <curio-weekdays label="重複的日子" value="mon,wed,fri">  選星期；按一下選一天，按著拖過去連選；single 只選一天；brief 不顯示下面那句說明；start="1" 從星期一開始排，送出的值不變；值是 mon、tue、wed、thu、fri、sat、sun，固定從星期一排起；事件 change，detail.value 是陣列、detail.text 是「每週一、三、五」
// value 也看得懂「一,三,五」與 1～7（7 是星期日）；Curio.weekdays.say(['mon', 'wed']) 回傳說明的句子
(() => {
  const KEY = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'], ZH = '一二三四五六日';
  const read = v => { const s = new Set((Array.isArray(v) ? v : String(v ?? '').split(/[,、\s]+/)).map(x => String(x).trim().toLowerCase().replace(/^(星期|週|周)/, '').replace('天', '日')).map(x => KEY.includes(x.slice(0, 3)) ? x.slice(0, 3) : ZH.includes(x) && x ? KEY[ZH.indexOf(x)] : KEY[x - 1])); return KEY.filter(k => s.has(k)); };
  // 連著三天以上寫成「到」；跨過星期日的也算，例如六到一
  const say = L => {
    const on = read(L).map(k => KEY.indexOf(k)), n = on.length; if (!n) return '還沒選'; if (n === 7) return '每天'; const runs = [];
    for (const i of on) runs.at(-1)?.[1] === i - 1 ? runs.at(-1)[1] = i : runs.push([i, i]); const a = runs[0], z = runs.at(-1); if (runs.length > 1 && a[0] === 0 && z[1] === 6 && a[1] + 8 - z[0] >= 3) { runs.shift(); z[1] = 7 + a[1]; } return `每週${runs.map(([a, b]) => b - a >= 2 ? `${ZH[a]}到${ZH[b % 7]}` : Array.from({ length: b - a + 1 }, (_, i) => ZH[(a + i) % 7]).join('、')).join('、')}`;
  };
  Curio.weekdays = { KEY, read, say };
  Curio.ui('weekdays', {
    form: el => el.p('single') ? el.on[0] || '' : el.on,
    props: { label: '選星期', value: '', start: 1, single: false },
    css: `:host{--w:420px;container-type:inline-size}.l{display:block;margin-bottom:12px;font-weight:600}.d{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;touch-action:pan-y;user-select:none;-webkit-user-select:none}.d button{position:relative;height:48px;padding:0;border:1px solid var(--ln);border-radius:12px;background:var(--sf);font-size:17px;transition:background-color .14s,color .14s,border-color .14s}.d [aria-pressed=true],.d [aria-checked=true]{border-color:var(--ac);background:var(--ac);color:var(--on);-webkit-text-stroke:.35px}@media(hover:hover){.d button:not([aria-pressed=true],[aria-checked=true]):hover{background:var(--sf2)}}
.q3{display:flex;gap:8px;margin-top:12px}.q3 button{flex:1;min-height:44px;padding:0 8px;border:1px solid var(--ln);border-radius:12px;background:none}.q3 button:hover{background:var(--sf2)}.q3 [aria-pressed=true]{border-color:var(--ink);box-shadow:inset 0 0 0 .5px var(--ink)}.m{margin-top:12px;font-size:16px}:host([single]) .q3,:host([brief]) .m{display:none}@container(max-width:330px){.d{grid-template-columns:repeat(4,minmax(0,1fr))}}`,
    html: el => `<span class="l" id="l"></span><div class="d" role="${el.p('single') ? 'radiogroup' : 'group'}" aria-labelledby="l"></div><div class="q3" role="group" aria-label="快速選"><button type="button" data-q="mon,tue,wed,thu,fri">平日</button><button type="button" data-q="sat,sun">週末</button><button type="button" data-q="${KEY}">每天</button></div><p class="m" role="status"></p>`,
    mount() {
      const d = this.$('.d'), one = this.p('single'), s0 = Curio.clamp(this.p('start'), 0, 6), order = Array.from({ length: 7 }, (_, i) => KEY[(s0 + 6 + i) % 7]), attr = one ? 'aria-checked' : 'aria-pressed'; this.on = []; this.of = one;
      d.innerHTML = order.map(k => `<button type="button" data-k="${k}" ${one ? 'role="radio"' : ''} aria-label="星期${ZH[KEY.indexOf(k)]}">${ZH[KEY.indexOf(k)]}</button>`).join(''); const B = [...d.children]; let at = 0, from = -1, want = true, base = [], moved = false, slid = false;
      const paint = () => { B.forEach((b, i) => { b.setAttribute(attr, this.on.includes(b.dataset.k)); b.tabIndex = i === at ? 0 : -1; }); this.$$('.q3 button').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === this.on.join())); this.$('.m').textContent = one && this.on.length ? `每週${ZH[KEY.indexOf(this.on[0])]}` : say(this.on); };
      const set = (L, tell) => { const was = this.on.join(); this.on = one ? read(L).slice(0, 1) : read(L); paint(); if (tell && was !== this.on.join()) this.emit('change', { value: [...this.on], text: this.$('.m').textContent }); else this.tally(); };
      const flip = k => set(one ? [k] : this.on.includes(k) ? this.on.filter(x => x !== k) : [...this.on, k], true); this.fill = v => { set(v); const i = B.findIndex(b => this.on.includes(b.dataset.k)); at = Math.max(0, i); paint(); };
      // 按著拖過去：第一顆變成什麼，經過的就跟著變；往回拖就還原
      const span = to => { const [a, b] = [Math.min(from, to), Math.max(from, to)], hit = order.slice(a, b + 1); this.on = read(want ? [...base, ...hit] : base.filter(k => !hit.includes(k))); at = to; paint(); };
      Curio.drag(d, { start: e => { const b = e.target.closest?.('button'); if (one || !b) return false; from = B.indexOf(b); base = [...this.on]; want = !base.includes(b.dataset.k); moved = slid = false; }, move: e => { const b = this.root.elementFromPoint(e.clientX, e.clientY)?.closest?.('.d button'), i = B.indexOf(b); if (i < 0 || (!moved && i === from)) return; moved = true; span(i); }, end: () => { if (!moved) return; slid = true; this.later(() => { slid = false; }, 0); if (this.on.join() !== base.join()) this.emit('change', { value: [...this.on], text: this.$('.m').textContent }); }, cancel: () => { if (moved) { this.on = base; paint(); } }, lock: () => {} });
      d.onclick = e => { const b = e.target.closest('button'); if (!b || slid) return; at = B.indexOf(b); flip(b.dataset.k); }; d.onkeydown = e => { const i = B.indexOf(e.target.closest('button')), n = Curio.step(e, i, 7); if (n === undefined) return; at = n; if (one) flip(order[n]); else paint(); B[n].focus(); };
      this.$('.q3').onclick = e => { const b = e.target.closest('button'); if (b) set(b.dataset.q === this.on.join() ? [] : b.dataset.q, true); }; this.was = [s0, one].join(); paint();
    },
    update() { if (this.was !== undefined && this.was !== [Curio.clamp(this.p('start'), 0, 6), this.p('single')].join()) return this.redraw(); this.$('.l').textContent = this.p('label'); const v = this.p('value'); if (this.had !== v || !this.mounted) { this.had = v; this.fill(v); } }
  });
})();
