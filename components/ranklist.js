// <curio-ranklist>  趨勢排行榜；等寬名次、升降符號或新進榜標章，附相對比例底條；el.items = [[名稱, 數值, 變動量(正/負/0/'new'), 說明], …]；事件 select，detail 有 name、rank、value
Curio.ui('ranklist', {
  css: `:host{--w:560px}ol{display:grid;gap:8px}li button{position:relative;overflow:hidden;width:100%;min-height:52px;padding:12px 12px;border:1px solid var(--ln);border-radius:12px;background:var(--sf);color:var(--ink);display:grid;grid-template-columns:28px 1fr auto auto;align-items:baseline;align-content:center;gap:12px;text-align:start;isolation:isolate}li button::before{content:"";position:absolute;inset:0 auto 0 0;z-index:-1;width:var(--pct,0%);background:color-mix(in srgb,var(--ac) 16%,transparent);transition:width .4s var(--ez)}li button:hover{border-color:var(--ed)}.rk{font-weight:750;font-variant-numeric:tabular-nums;color:var(--mu);text-align:center}li:first-child .rk{color:var(--ac)}.nm{min-width:0}.nm b{display:block;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nm small{display:block;font-size:12px;color:var(--mu);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dt{font-size:12px;font-weight:650;padding:4px 8px;border-radius:99px;font-variant-numeric:tabular-nums;white-space:nowrap;line-height:1.25}.dt.up{color:var(--ok);background:light-dark(#e6f7ee,#1d3a2e)}.dt.dn{color:var(--bad);background:light-dark(#fdeae8,#46272a)}.dt.nw{color:var(--info);background:light-dark(#e6eefc,#243552)}.dt.eq{color:var(--mu);background:var(--sf2)}.vl{font-weight:700;font-variant-numeric:tabular-nums;font-size:15px;min-width:52px;text-align:end}.empty{padding:16px;text-align:center;color:var(--mu);border:1px dashed var(--ln);border-radius:12px}`,
  html: `<ol></ol>`,
  mount() {
    const D = this.items || [
      ['潮汐週報', 2840, 3, '每週海況與潮位'],
      ['格線筆記', 2190, 'new', '方格紙與手帳'],
      ['枝葉圖鑑', 1760, -1, '陽台植物分類'],
      ['夜巡日誌', 1420, 0, '燈塔值班紀錄'],
      ['紙鶴書評', 1180, 2, '舊書與讀後感']
    ];
    const ol = this.$('ol'), esc = Curio.esc;
    if (!D.length) { ol.innerHTML = `<li class="empty">目前沒有排行資料</li>`; return; }
    const max = Math.max(1, ...D.map(d => Number(d[1]) || 0));
    const badge = v => {
      if (v === 'new') return `<span class="dt nw">★ 新進</span>`;
      const n = Number(v) || 0;
      if (n > 0) return `<span class="dt up">▲ ${n}</span>`;
      if (n < 0) return `<span class="dt dn">▼ ${Math.abs(n)}</span>`;
      return `<span class="dt eq">— 持平</span>`;
    };
    ol.innerHTML = D.map((d, i) => `<li><button type="button" data-i="${i}"><span class="rk">${i + 1}</span><span class="nm"><b>${esc(d[0])}</b>${d[3] ? `<small>${esc(d[3])}</small>` : ''}</span>${badge(d[2])}<span class="vl">${esc(Curio.num(Number(d[1])))}</span></button></li>`).join('');
    this.$$('li button').forEach((b, i) => b.style.setProperty('--pct', `${Math.max(4, (Number(D[i][1]) || 0) / max * 100)}%`));
    ol.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const i = Number(b.dataset.i);
      this.emit('select', { name: D[i][0], rank: i + 1, value: D[i][1] });
    };
  }
});
