// <curio-strip>  展開直欄；點選或聚焦哪一欄就撐寬並露出說明，窄螢幕自動改為直向展開；el.items = [[標題, 副標, 說明, 色碼], …]；事件 change，detail 有 label、index
Curio.ui('strip', {
  css: `:host{--w:560px;container-type:inline-size}.row{display:flex;gap:8px;height:216px}.col{color-scheme:dark;position:relative;flex:1 1 0;min-width:56px;padding:16px;border:1px solid var(--ln);border-radius:12px;background:linear-gradient(170deg,color-mix(in srgb,var(--c) 36%,transparent),rgb(14 16 24/.88)),#161923;color:#fff;text-align:start;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;gap:4px;transition:flex-grow .38s var(--ez),border-color .16s}.col[aria-pressed=true]{flex-grow:3.4;border-color:color-mix(in srgb,var(--c) 75%,#fff)}.col b{max-width:100%;overflow:hidden;text-overflow:ellipsis;font-size:16px;white-space:nowrap}.col small{font-size:13px;color:color-mix(in srgb,var(--tint) 82%,transparent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.col p{font-size:13px;color:color-mix(in srgb,var(--tint) 88%,transparent);line-height:1.45;max-height:0;opacity:0;overflow:hidden;transition:opacity .25s,max-height .3s}.col[aria-pressed=true] p{max-height:90px;opacity:1;margin-top:4px}.col .num{position:absolute;top:12px;left:14px;max-width:calc(100% - 28px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;opacity:.75;font-variant-numeric:tabular-nums}
@container (max-width:480px){.row{flex-direction:column;height:auto}.col{min-height:54px;flex:none}.col[aria-pressed=true]{flex:none}.col .num{left:auto;right:14px;top:16px;max-width:30%}.col b{max-width:66%}}`,
  html: el => {
    const D = el.items || [
      ['觀測', '01', '每天蒐集指標與異常波動。', '#3b82f6'],
      ['判斷', '02', '依規則排序風險與優先級。', '#8b5cf6'],
      ['彙整', '03', '壓縮成一眼能讀的重點摘要。', '#10b981'],
      ['通知', '04', '只在超過門檻時主動送出。', '#f59e0b']
    ];
    const esc = Curio.esc;
    return `<div class="row" role="group" aria-label="展開直欄">${D.map((d, i) => `<button class="col" type="button" data-i="${i}" aria-pressed="${i === 0}"><span class="num">${esc(d[1] || String(i + 1).padStart(2, '0'))}</span><b>${esc(d[0])}</b><p>${esc(d[2] || '')}</p></button>`).join('')}</div>`;
  },
  mount() {
    const D = this.items || [['觀測'], ['判斷'], ['彙整'], ['通知']];
    const cols = this.$$('.col'), colors = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b'];
    if (!cols.length) return;
    let cur = 0;
    cols.forEach((c, i) => c.style.setProperty('--c', /^#[0-9a-f]{3,8}$/i.test(D[i]?.[3]) ? D[i][3] : colors[i % 4]));
    const set = (idx, fire) => {
      cur = idx;
      cols.forEach((c, i) => c.setAttribute('aria-pressed', i === cur));
      if (fire) this.emit('change', { index: cur, label: D[cur]?.[0] || '' });
    };
    this.$('.row').onclick = e => { const b = e.target.closest('.col'); if (b) set(Number(b.dataset.i), true); };
    this.$('.row').onkeydown = e => {
      const next = Curio.step(e, cur, cols.length);
      if (next !== undefined) { set(next, true); cols[next].focus(); }
    };
  }
});
