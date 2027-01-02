// <curio-digits>  長號碼；卡號、電話、統一編號、訂單編號各有分段方式，點一列就複製，複製時空隙合起來，貼出去沒有空格；el.items = [[名稱, 號碼, 種類, 要不要遮住], …]，種類是 card、phone、taxid、order；事件 copy-number，detail 有 label、value
Curio.ui('digits', {
  css: `:host{--w:380px;container-type:inline-size}ul{display:grid;gap:4px}li{display:flex;align-items:center}.r{flex:1;min-width:0;display:grid;grid-template-columns:minmax(0,1fr) 20px;align-items:center;gap:0 12px;padding:8px 12px;border:0;border-radius:12px;background:none;text-align:start;transition:background-color .16s}.r:hover{background:var(--sf)}.r:focus-visible{outline-offset:-3px}.r small{grid-column:1/-1}.v{font-size:clamp(15px,5.8cqi,21px);line-height:1.4;font-weight:600;letter-spacing:.01em}.v .dg{white-space:normal}.v .dg i:not(:last-child){margin-inline-end:8px}@container(max-width:340px){.v .dg i:not(:last-child){margin-inline-end:4px}}.v i{transition:margin .28s var(--ez)}.r.did .v i{margin-inline-end:0}.v i.off{overflow:hidden;vertical-align:bottom;letter-spacing:-.08em;text-align:center;white-space:nowrap;color:var(--mu)}.swap{color:var(--mu)}.did .swap{color:var(--ok)}@media(hover:hover){.r:not(:hover,:focus-visible,.did) .swap{opacity:0}}li:not(:has(.eye)) .r{margin-inline-end:0}p{padding:12px;color:var(--mu)}`,
  html: `<ul></ul><span class="sr" role="status"></span>`,
  mount() {
    const ul = this.$('ul'), say = this.$('[role=status]'), esc = Curio.esc, D = (this.items || [['付款卡號', '4242424242424242', 'card', true], ['取貨電話', '0912345678', 'phone'], ['統一編號', '12345675', 'taxid'], ['訂單編號', 'A202612048831', 'order']]).map(([n, v, k, hide]) => ({ n: String(n ?? ''), v: Curio.tidy(v, k).why ? String(v ?? '') : Curio.tidy(v, k).value, k, hide: !!hide, open: false }));
    if (!D.length) { ul.outerHTML = '<p>還沒有號碼</p>'; return; }
    const EYE = [Curio.icon('M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'), Curio.icon('M3 3l18 18M10.6 10.6a2.5 2.5 0 0 0 3.3 3.3M6.7 6.7C4.2 8.3 2 12 2 12s3.8 7 10 7c2 0 3.7-.6 5.2-1.5M9.9 5.2A9.9 9.9 0 0 1 12 5c6.2 0 10 7 10 7a17 17 0 0 1-3.2 4.1')];
    ul.innerHTML = D.map((d, i) => `<li data-i="${i}"><button class="r" type="button"><small></small><span class="v"></span>${Curio.swap([Curio.icon('copy'), Curio.icon('check')])}</button>${d.hide ? `<button class="x eye" type="button" aria-pressed="false">${Curio.swap(EYE)}</button>` : ''}</li>`).join('');
    const draw = i => {
      const d = D[i], li = ul.children[i], shut = d.hide && !d.open, g = Curio.group(d.v, d.k); li.querySelector('small').textContent = d.n;
      li.querySelector('.v').innerHTML = shut ? `<span class="dg"><span class="sr">末四碼 ${esc([...d.v.slice(-4)].join(' '))}</span><span aria-hidden="true">${g.map((x, k) => k < g.length - 1 ? `<i class="off" style="width:${[...x].length}ch">${'•'.repeat([...x].length)}</i>` : `<i>${esc(x)}</i>`).join('')}</span></span>` : Curio.digits(d.v, d.k);
      const e = li.querySelector('.eye'); if (e) { e.setAttribute('aria-pressed', d.open); e.setAttribute('aria-label', `顯示完整的${d.n}`); Curio.swap(e.querySelector('.swap'), d.open ? 1 : 0); }
    };
    D.forEach((_, i) => draw(i)); const wait = new Map();
    ul.onclick = async e => {
      const li = e.target.closest('li'), i = +li?.dataset.i, d = D[i]; if (!d) return; if (e.target.closest('.eye')) { d.open = !d.open; return draw(i); } const r = e.target.closest('.r'); if (!r || String(this.root.getSelection?.() || getSelection())) return;
      try { await navigator.clipboard.writeText(d.v); } catch { say.textContent = '這個瀏覽器不讓網頁複製，請手動選取'; return; }
      say.textContent = ''; say.textContent = `已複製${d.n}`; r.classList.add('did'); Curio.swap(r.querySelector('.swap'), 1); clearTimeout(wait.get(i)); wait.set(i, this.later(() => { r.classList.remove('did'); Curio.swap(r.querySelector('.swap'), 0); }, 1400)); this.emit('copy-number', { label: d.n, value: d.v });
    };
  }
});
