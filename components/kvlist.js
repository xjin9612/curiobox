// <curio-kvlist>  鍵值資訊卡；結構化欄位網格，支援單列一鍵複製且寬度不跳動；el.items = [[欄位名, 數值, 可複製(bool), 狀態色(可選)], …]；事件 copy，detail 有 key、value
Curio.ui('kvlist', {
  css: `:host{--w:560px}dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin:0}.row{position:relative;display:grid;align-content:center;padding:12px 16px;border:1px solid var(--ln);border-radius:12px;background:var(--sf);min-height:56px}.row:has(.cp){padding-inline-end:64px}dt{font-size:13px;color:var(--mu);margin-bottom:4px}dd{margin:0;font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums}.dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-inline-end:8px;background:var(--c);vertical-align:middle}
.cp{position:absolute;inset-inline-end:11px;top:50%;translate:0 -50%;min-width:44px;min-height:44px;padding:0 12px;border:1px solid var(--ln);border-radius:99px;background:none;color:var(--ink);font-size:13px;display:inline-flex;align-items:center;justify-content:center;gap:4px}.cp:hover{background:var(--sf2)}.cp[data-ok]{color:var(--ok);border-color:rgb(124 245 196/.4)}.empty{padding:16px;text-align:center;color:var(--mu);border:1px dashed var(--ln);border-radius:12px;grid-column:1/-1}`,
  html: `<dl></dl>`,
  mount() {
    const D = this.items || [
      ['版本號', 'v2.4.1', true],
      ['建置狀態', '正常運行', false, '#57d19f'],
      ['提交雜湊', 'e4f91c2', true],
      ['部署區域', 'asia-east1', false]
    ];
    const dl = this.$('dl'), esc = Curio.esc;
    if (!D.length) { dl.innerHTML = `<div class="empty">目前沒有資訊欄位</div>`; return; }
    dl.innerHTML = D.map((d, i) => `<div class="row"><dt>${esc(d[0])}</dt><dd>${d[3] && /^#[0-9a-f]{3,8}$/i.test(d[3]) ? `<i class="dot" data-i="${i}"></i>` : ''}${esc(d[1])}${d[2] ? `<button class="cp" type="button" data-i="${i}" aria-label="複製${esc(d[0])}">${Curio.icon('copy')}</button>` : ''}</dd></div>`).join('');
    this.$$('.dot').forEach(el => el.style.setProperty('--c', Curio.tone(D[Number(el.dataset.i)][3], 'var(--mu)')));
    this.even(dl, 220);
    dl.onclick = async e => {
      const b = e.target.closest('.cp'); if (!b) return;
      const i = Number(b.dataset.i), key = String(D[i][0]), val = String(D[i][1]);
      b.style.minWidth = `${Math.max(44, b.offsetWidth)}px`;
      let ok = true; try { await navigator.clipboard.writeText(val); } catch { ok = false; }
      if (ok) { b.dataset.ok = '1'; b.innerHTML = Curio.icon('check'); this.emit('copy', { key, value: val }); } else { b.innerHTML = Curio.icon('M7 7l10 10M17 7 7 17'); b.title = '複製失敗'; }
      this.later(() => { delete b.dataset.ok; b.innerHTML = Curio.icon('copy'); }, 1500);
    };
  }
});
