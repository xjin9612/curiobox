// <curio-viewswitch>  檢視與排序工具列；切換格狀/列表、排序欄位與升降冪，即時套用到項目清單；props: view、sort、dir；el.items = [[名稱, 分數, 日期字串, 標籤], …]；事件 change，detail 有 view、sort、dir
Curio.ui('viewswitch', {
  props: { view: 'grid', sort: '分數', dir: 'desc' },
  css: `:host{container-type:inline-size;--w:560px}.bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:12px}.seg{display:inline-flex;padding:3px;border:1px solid var(--ln);border-radius:12px;background:var(--sf)}.seg button{min-width:44px;min-height:44px;padding:0 12px;border:0;border-radius:8px;background:none;color:var(--mu);display:inline-flex;align-items:center;justify-content:center;gap:4px;font-size:14px}.seg button[aria-pressed=true]{background:var(--ac);color:var(--on);-webkit-text-stroke:.35px}
select,.dir{min-height:44px;border:1px solid var(--ln);border-radius:12px;background:var(--sf);color:var(--ink);font-size:14px}select{padding:0 12px}@media(pointer:coarse){select{font-size:16px}}.dir{width:44px;padding:0;display:grid;place-items:center}.dir:hover{background:var(--sf2)}.cnt{margin-inline-start:auto;font-size:13px;color:var(--mu);font-variant-numeric:tabular-nums}
.items{display:grid;gap:8px}.items.grid{grid-template-columns:repeat(auto-fill,minmax(160px,1fr))}.items.list{grid-template-columns:1fr}.it{padding:12px 16px;border-radius:12px;background:var(--sf);border:1px solid var(--ln);display:grid;gap:4px}.items.list .it{grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:0 16px}@container(max-width:400px){.list .it{grid-template-columns:minmax(0,1fr) auto}.list .it small{grid-row:2;grid-column:1/-1}}.it b{font-size:15px}.it small{font-size:13px;color:var(--mu);font-variant-numeric:tabular-nums}.it .sc{font-size:14px;font-weight:650;font-variant-numeric:tabular-nums;color:var(--ac)}.empty{padding:20px;text-align:center;color:var(--mu);border:1px dashed var(--ln);border-radius:12px}`,
  html: `<div class="bar"><div class="seg" role="group" aria-label="檢視方式"><button type="button" data-v="grid" aria-label="格狀檢視" aria-pressed="true">${Curio.icon('grid')}</button><button type="button" data-v="list" aria-label="列表檢視" aria-pressed="false">${Curio.icon('M4 6h16M4 12h16M4 18h16')}</button></div><select aria-label="排序依據"><option value="分數">依分數</option><option value="日期">依日期</option><option value="名稱">依名稱</option></select><button class="dir" type="button" aria-label="切換升降冪"></button><span class="cnt" role="status"></span></div><div class="items grid"></div>`,
  mount() {
    const D = this.items || [
      ['原生浮層定位', 96, '2026-12-18', '元件'],
      ['捲動敘事舞台', 88, '2026-12-21', '版面'],
      ['多欄位資料表', 92, '2026-12-10', '資料'],
      ['差異比對檢視', 85, '2026-12-24', '開發'],
      ['即時日誌串流', 79, '2026-12-05', '開發'],
      ['鍵盤快捷提示', 91, '2026-12-14', '互動']
    ];
    let view = this.p('view') === 'list' ? 'list' : 'grid';
    let sort = ['分數', '日期', '名稱'].includes(this.p('sort')) ? this.p('sort') : '分數';
    let dir = this.p('dir') === 'asc' ? 'asc' : 'desc';
    const sel = this.$('select'), dirBtn = this.$('.dir'), box = this.$('.items'), cnt = this.$('.cnt'), esc = Curio.esc;
    const draw = (fire) => {
      this.$$('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === view));
      sel.value = sort;
      dirBtn.innerHTML = Curio.icon(dir === 'desc' ? 'down' : 'up');
      dirBtn.setAttribute('aria-label', dir === 'desc' ? '目前降冪，點此改升冪' : '目前升冪，點此改降冪');
      const sorted = [...D].sort((a, b) => {
        let r = 0;
        if (sort === '分數') r = Number(a[1]) - Number(b[1]);
        else if (sort === '日期') r = String(a[2] || '').localeCompare(String(b[2] || ''));
        else r = String(a[0] || '').localeCompare(String(b[0] || ''), 'zh-Hant');
        return dir === 'desc' ? -r : r;
      });
      box.className = `items ${view}`;
      cnt.textContent = `共 ${D.length} 筆`;
      box.innerHTML = sorted.length ? sorted.map(d => `<div class="it"><b>${esc(d[0])}</b><small>${esc(d[2] || '')}${d[3] ? `・${esc(d[3])}` : ''}</small><span class="sc">${esc(d[1])} 分</span></div>`).join('') : `<div class="empty">目前沒有資料</div>`;
      if (fire) this.emit('change', { view, sort, dir });
    };
    this.$('.seg').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.v === view) return; view = b.dataset.v; draw(true); };
    sel.onchange = () => { sort = sel.value; draw(true); };
    dirBtn.onclick = () => { dir = dir === 'desc' ? 'asc' : 'desc'; draw(true); };
    draw(false);
  }
});
