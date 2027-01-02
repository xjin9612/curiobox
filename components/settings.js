// <curio-settings>  設定清單；支援開關、下拉與數字列，標示已修改項目並可恢復預設；el.items = [[鍵, 名稱, 說明, 'bool'|'select'|'num', 預設值, 選項陣列或[min,max]], …]；事件 change，detail 有 key、value、values
Curio.ui('settings', {
  form: el => el.read?.() ?? null,
  css: `:host{--w:560px}.hd{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px}.hd small{color:var(--mu);font-variant-numeric:tabular-nums}.rst{min-height:44px;padding:0 12px;border:1px solid var(--ln);border-radius:12px;background:none;color:var(--ink);font-size:14px}.rst:hover:not(:disabled){background:var(--sf2)}.rst:disabled{opacity:.4;cursor:default}
ul{display:grid;gap:8px}li{display:grid;grid-template-columns:1fr auto;align-items:start;gap:12px;padding:12px 16px;border:1px solid var(--ln);border-radius:12px;background:var(--sf)}li.mod{border-color:color-mix(in srgb,var(--ac) 55%,transparent)}.info{padding-top:calc((44px - 1lh)/2)}.info b{font-size:15px}.info small{display:block;font-size:13px;color:var(--mu);margin-top:4px}.badge{display:inline-block;margin-inline-start:8px;padding:4px 8px;border-radius:99px;font-size:12px;background:color-mix(in srgb,var(--ac) 24%,transparent);color:var(--ac);vertical-align:middle;line-height:1.25}
.sw{position:relative;width:52px;height:32px;margin-top:6px;border:1px solid var(--ln);border-radius:99px;background:color-mix(in srgb,var(--tint) 12%,transparent);padding:0;transition:background .16s}.sw::before{content:"";position:absolute;inset:-7px 0}.sw::after{content:"";position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .2s var(--ez)}.sw[aria-checked=true]{background:var(--ac);border-color:var(--ac)}.sw[aria-checked=true]::after{background:var(--on);transform:translateX(20px)}
select,input[type=number]{min-height:44px;padding:0 12px;border:1px solid var(--ln);border-radius:10px;background:var(--deep);color:var(--ink);font-size:14px}input[type=number]{width:84px;text-align:end;font-variant-numeric:tabular-nums}@media(pointer:coarse){select,input[type=number]{font-size:16px}}.empty{padding:16px;text-align:center;color:var(--mu);border:1px dashed var(--ln);border-radius:12px}`,
  html: `<div class="hd"><small class="st" role="status"></small><button class="rst" type="button" disabled>恢復預設</button></div><ul></ul>`,
  mount() {
    const D = this.items || [
      ['notify', '啟用提醒通知', '有新事件時顯示角落橫幅', 'bool', true],
      ['density', '版面密度', '調整表格與清單的列高', 'select', '適中', ['緊湊', '適中', '寬鬆']],
      ['limit', '每頁筆數', '建議維持 10 到 100 之間', 'num', 25, [10, 100]]
    ];
    const ul = this.$('ul'), st = this.$('.st'), rst = this.$('.rst'), esc = Curio.esc;
    if (!D.length) { ul.innerHTML = `<li class="empty" style="grid-template-columns:1fr">目前沒有設定項目</li>`; st.textContent = '共 0 項'; return; }
    const defs = Object.fromEntries(D.map(d => [d[0], d[4]]));
    const vals = { ...defs };
    this.read = () => ({ ...vals });
    this.fill = v => { for (const k in vals) vals[k] = v?.[k] ?? defs[k]; sync(); };
    const sync = (changedKey) => {
      let mods = 0;
      D.forEach((d, i) => {
        const li = ul.children[i], k = d[0], mod = String(vals[k]) !== String(defs[k]);
        if (mod) mods++;
        li.classList.toggle('mod', mod);
        li.querySelector('.badge').hidden = !mod;
        if (d[3] === 'bool') li.querySelector('.sw').setAttribute('aria-checked', Boolean(vals[k]));
        else li.querySelector('select,input').value = vals[k];
      });
      rst.disabled = mods === 0;
      st.textContent = mods ? `已修改 ${mods} 項` : '目前皆為預設值';
      if (changedKey !== undefined) this.emit('change', { key: changedKey, value: vals[changedKey], values: { ...vals } });
    };
    ul.innerHTML = D.map((d, i) => {
      const [k, name, desc, kind, def, opt] = d;
      let ctl = '';
      if (kind === 'bool') ctl = `<button class="sw" type="button" role="switch" data-k="${esc(k)}" aria-label="${esc(name)}" aria-checked="${Boolean(def)}"></button>`;
      else if (kind === 'select') ctl = `<select data-k="${esc(k)}" aria-label="${esc(name)}">${(opt || []).map(o => `<option>${esc(o)}</option>`).join('')}</select>`;
      else ctl = `<input type="number" data-k="${esc(k)}" aria-label="${esc(name)}" min="${esc(opt?.[0] ?? 0)}" max="${esc(opt?.[1] ?? 999)}" value="${esc(def)}">`;
      return `<li data-i="${i}"><div class="info"><b>${esc(name)}</b><span class="badge" hidden>已修改</span><small>${esc(desc || '')}</small></div>${ctl}</li>`;
    }).join('');
    ul.onclick = e => {
      const sw = e.target.closest('.sw'); if (!sw) return;
      const k = sw.dataset.k; vals[k] = !vals[k]; sync(k);
    };
    ul.onchange = e => {
      const el = e.target; if (!el.dataset.k) return;
      const k = el.dataset.k, row = D.find(d => d[0] === k);
      if (row?.[3] === 'num') {
        const min = row[5]?.[0] ?? 0, max = row[5]?.[1] ?? 999, n = el.value.trim() === '' ? NaN : Number(el.value);
        vals[k] = Curio.clamp(Number.isFinite(n) ? n : min, min, max);
      } else vals[k] = el.value;
      sync(k);
    };
    rst.onclick = () => { Object.assign(vals, defs); sync('*'); };
    sync();
  }
});
