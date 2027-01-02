// <curio-combo label options="..." >  搜尋選單；容許打錯字，找不到可當場新增；事件 change，detail.value 與 detail.isNew
Curio.ui('combo', {
  form: el => { const v = el.$('input').value.trim(); return !v || el.opts.includes(v) ? v : null; },
  props: { label: '程式語言', options: 'TypeScript,JavaScript,Python,Rust,Go,Kotlin,Swift,PHP' },
  css: `label{display:block;font-weight:600;margin-bottom:8px}input{width:100%;height:52px;padding:0 16px;border:1.5px solid var(--ed);border-radius:12px;background:var(--sf)}input:focus{outline:3px solid var(--ac);outline-offset:1px}
[role=option]{min-height:44px;padding:8px 12px;border-radius:12px;cursor:pointer}.at{background:var(--sf2)}mark{background:none;color:var(--ac);font-weight:700;text-decoration:underline;text-underline-offset:3px}.new{color:var(--ac);font-weight:600}small{display:block;margin-top:8px}`,
  html: `<label for="i"></label><input id="i" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="list" autocomplete="off" placeholder="打字搜尋，例如 pyhton"><small aria-live="polite">打錯一兩個字也找得到</small><div id="list" popover="manual" role="listbox"></div>`,
  mount() {
    this.fill = v => { this.$('input').value = v ?? ''; };
    this.flaw = () => { const v = this.$('input').value.trim(); return v && !this.opts.includes(v) ? '請從清單裡選一個' : ''; };
    const i = this.$('input'), pop = this.$('#list'); let hits = [], at = 0;
    // 相鄰交換也只算一次錯誤的編輯距離
    const dist = (a, b) => { const m = Array.from({ length: a.length + 1 }, (_, x) => [x]); for (let y = 0; y <= b.length; y++) m[0][y] = y; for (let x = 1; x <= a.length; x++) for (let y = 1; y <= b.length; y++) { m[x][y] = Math.min(m[x - 1][y] + 1, m[x][y - 1] + 1, m[x - 1][y - 1] + (a[x - 1] !== b[y - 1])); if (x > 1 && y > 1 && a[x - 1] === b[y - 2] && a[x - 2] === b[y - 1]) m[x][y] = Math.min(m[x][y], m[x - 2][y - 2] + 1); } return m[a.length][b.length]; };
    const hide = () => { if (pop.matches(':popover-open')) pop.hidePopover(); i.setAttribute('aria-expanded', false); i.removeAttribute('aria-activedescendant'); };
    const show = () => {
      const q = i.value.trim(), k = q.toLowerCase(), all = this.opts;
      hits = all.map(o => { const l = o.toLowerCase(), p = l.indexOf(k); return { o, p, s: !k ? 0 : p === 0 ? 0 : p > 0 ? 1 : k.length > 2 ? 2 + Math.min(dist(k, l), dist(k, l.slice(0, k.length))) : 99 }; }).filter(h => h.s <= 3 + (k.length > 5)).sort((a, b) => a.s - b.s);
      if (q && !all.some(o => o.toLowerCase() === k)) hits.push({ o: q, isNew: true }); at = Math.min(at, Math.max(0, hits.length - 1));
      pop.innerHTML = hits.map((h, n) => `<div role="option" id="o${n}" aria-selected="${n === at}" class="${n === at ? 'at' : ''} ${h.isNew ? 'new' : ''}">${h.isNew ? `新增「${Curio.esc(h.o)}」` : k && h.p >= 0 ? Curio.esc(h.o.slice(0, h.p)) + `<mark>${Curio.esc(h.o.slice(h.p, h.p + k.length))}</mark>` + Curio.esc(h.o.slice(h.p + k.length)) : Curio.esc(h.o)}</div>`).join('');
      if (!hits.length) return hide(); Curio.place(i, pop, true); i.setAttribute('aria-expanded', true); i.setAttribute('aria-activedescendant', 'o' + at); pop.children[at].scrollIntoView({ block: 'nearest' });
    };
    const pick = h => { if (!h) return; if (h.isNew) this.opts.push(h.o); i.value = h.o; hide(); this.$('small').textContent = h.isNew ? `已新增「${h.o}」` : `已選擇 ${h.o}`; this.emit('change', { value: h.o, isNew: !!h.isNew }); };
    i.oninput = () => { at = 0; show(); }; i.onclick = show; i.onblur = hide; pop.onpointerdown = e => e.preventDefault(); pop.onclick = e => { const o = e.target.closest('[role=option]'); if (o) pick(hits[+o.id.slice(1)]); };
    i.onkeydown = e => { if (Curio.typing(e)) return; const open = i.getAttribute('aria-expanded') === 'true'; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (open) at = (at + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length; show(); } else if (e.key === 'Enter' && open) { e.preventDefault(); pick(hits[at]); } else if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); hide(); } };
  },
  update() { if (this.was !== this.p('options')) { this.was = this.p('options'); this.opts = this.was.split(',').map(s => s.trim()).filter(Boolean); } this.$('label').textContent = this.p('label'); this.$('#list').setAttribute('aria-label', this.p('label')); }
});
