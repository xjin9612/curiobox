// <curio-chipbar>  多標籤交集篩選；點標籤取交集並即時更新各標籤剩餘筆數，歸零自動停用；el.items = [[標題, [標籤, …], 副標], …]；事件 change，detail 有 tags 與 count
Curio.ui('chipbar', {
  css: `:host{--w:560px}.top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}.top small{font-variant-numeric:tabular-nums}.clr{min-height:44px;padding:0 12px;border:1px solid var(--ln);border-radius:12px;background:none;color:var(--ink);font-size:14px}.clr:hover:not(:disabled){background:var(--sf2)}.clr:disabled{opacity:.4;cursor:default}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}.c{max-width:100%;text-align:start;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border:1px solid var(--ln);border-radius:22px;background:var(--sf);color:var(--ink);font-size:14px;transition:background .16s,border-color .16s,opacity .16s}.c:hover:not(:disabled,[aria-pressed=true]){background:var(--sf2)}.c[aria-pressed=true]{background:var(--ac);border-color:var(--ac);color:var(--on)}.c[aria-pressed=true] em{color:var(--on);background:color-mix(in srgb,var(--on) 20%,transparent)}.c:disabled{opacity:.36;cursor:default}.c em{display:inline-grid;place-items:center;min-width:24px;height:22px;margin-inline-end:-4px;padding:0 8px;border-radius:99px;background:var(--sf2);font-style:normal;font-size:12px;font-weight:600;color:var(--mu);font-variant-numeric:tabular-nums}
ul{display:grid;gap:8px}li{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:44px;padding:12px 16px;border-radius:12px;background:var(--sf)}li b{font-size:15px}li small{font-size:13px;color:var(--mu);max-width:50%;text-align:end}.empty{padding:16px;border-radius:12px;border:1px dashed var(--ln);text-align:center;color:var(--mu);font-size:14px}`,
  html: `<div class="top"><small class="st" role="status"></small><button class="clr" type="button">清除篩選</button></div><div class="chips" role="group" aria-label="標籤篩選"></div><ul class="list"></ul>`,
  mount() {
    const D = this.items || [
      ['陶藝入門班', ['手作', '週末', '新手'], '還有 4 個名額'],
      ['夜間攝影散步', ['戶外', '晚上', '攝影'], '自備相機'],
      ['手沖咖啡體驗', ['手作', '新手', '平日'], '含三支豆子'],
      ['河岸寫生', ['戶外', '週末', '新手'], '雨天延期'],
      ['底片沖洗實作', ['攝影', '晚上'], '限 6 人'],
      ['木器修復', ['手作', '週末', '平日'], '共 3 堂']
    ];
    const tags = [...new Set(D.flatMap(d => Array.isArray(d[1]) ? d[1] : []))];
    const sel = new Set();
    const chips = this.$('.chips'), list = this.$('.list'), st = this.$('.st'), clr = this.$('.clr');
    const esc = Curio.esc;
    const match = (item, set) => { const listT = Array.isArray(item[1]) ? item[1] : []; for (const t of set) if (!listT.includes(t)) return false; return true; };
    chips.innerHTML = tags.map(t => `<button class="c" type="button" data-t="${esc(t)}" aria-pressed="false"><span>${esc(t)}</span><em>0</em></button>`).join('');
    const btns = [...chips.querySelectorAll('.c')];
    const draw = (fire) => {
      const hit = D.filter(d => match(d, sel));
      btns.forEach(b => {
        const t = b.dataset.t, on = sel.has(t);
        const test = new Set(sel); if (!on) test.add(t);
        const n = D.filter(d => match(d, test)).length;
        b.setAttribute('aria-pressed', on);
        b.querySelector('em').textContent = n;
        b.disabled = !on && n === 0;
      });
      clr.disabled = sel.size === 0;
      st.textContent = sel.size ? `已選 ${sel.size} 項，符合 ${hit.length} / ${D.length} 筆` : `共 ${D.length} 筆，點標籤交集篩選`;
      list.innerHTML = hit.length ? hit.slice(0, 8).map(d => `<li><b>${esc(d[0])}</b><small>${esc(d[2] || (d[1] || []).join('・'))}</small></li>`).join('') : `<li class="empty">${D.length ? '沒有同時符合這些標籤的項目' : '目前沒有資料'}</li>`;
      if (fire) this.emit('change', { tags: [...sel], count: hit.length });
    };
    chips.onclick = e => {
      const b = e.target.closest('.c'); if (!b || b.disabled) return;
      const t = b.dataset.t; sel.has(t) ? sel.delete(t) : sel.add(t); draw(true);
    };
    clr.onclick = () => { if (!sel.size) return; sel.clear(); draw(true); };
    draw(false);
  }
});
