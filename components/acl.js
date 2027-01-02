// <curio-acl>  權限矩陣；勾選角色權限，點角色或欄名可整列/整欄切換並跳過鎖定列；el.labels = [權限名, …]，el.items = [[角色名, [0/1, …], 鎖定(bool)], …]；事件 change、save
Curio.ui('acl', {
  form: el => el.read?.() ?? null,
  css: `:host{--w:560px}.scroll{overflow-x:auto;border:1px solid var(--ln);border-radius:12px;background:var(--sf)}table{width:100%;border-collapse:collapse}th,td{padding:4px;border-bottom:1px solid var(--ln);text-align:center}tr:last-child td{border-bottom:0}th:first-child,td:first-child{text-align:start;padding-inline-start:8px}
.hdr,.role{min-width:44px;min-height:44px;padding:0 4px;border:0;border-radius:10px;background:none;color:var(--ink);font-size:14px;font-weight:650;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.role{margin-inline-start:-4px}.hdr:hover,.role:hover:not(:disabled){background:var(--sf2)}.role:disabled{opacity:.7;cursor:default}.lock{font-size:12px;color:var(--mu);font-weight:400;display:block}.role{text-align:start}
.cell{width:44px;height:44px;margin:auto;padding:0;border:1px solid var(--ln);border-radius:10px;background:none;color:var(--mu);display:grid;place-items:center;transition:background .15s,border-color .15s}.cell[aria-checked=true]{background:var(--ac);border-color:var(--ac);color:var(--on)}.cell.dirty{box-shadow:0 0 0 2px #ffbe55}.cell:disabled{opacity:.48;cursor:default}
.foot{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-top:12px}.foot small{color:var(--mu);font-variant-numeric:tabular-nums}.acts{display:flex;gap:8px}.acts .b{min-height:44px;padding:0 16px;font-size:14px}.empty{padding:16px;text-align:center;color:var(--mu)}`,
  html: `<div class="scroll"><table><thead></thead><tbody></tbody></table></div><div class="foot"><small class="st" role="status"></small><div class="acts"><button class="b q rst" type="button" disabled>還原</button><button class="b sv" type="button" disabled>儲存權限</button></div></div>`,
  mount() {
    const cols = this.labels || ['檢視', '編輯', '刪除', '管理'];
    const base = this.items || [
      ['擁有者', [1, 1, 1, 1], true],
      ['管理員', [1, 1, 1, 0], false],
      ['編輯者', [1, 1, 0, 0], false],
      ['訪客', [1, 0, 0, 0], false]
    ];
    const thead = this.$('thead'), tbody = this.$('tbody'), st = this.$('.st'), rst = this.$('.rst'), sv = this.$('.sv'), esc = Curio.esc;
    if (!base.length || !cols.length) {
      thead.innerHTML = ''; tbody.innerHTML = `<tr><td class="empty">目前沒有角色或權限資料</td></tr>`; st.textContent = '共 0 筆'; return;
    }
    const orig = base.map(r => cols.map((_, c) => Boolean(r[1]?.[c])));
    let cur = orig.map(r => [...r]);
    this.fill = v => { let m = v; if (typeof v === 'string' && v) try { m = JSON.parse(v); } catch { return; } cur = orig.map((r, i) => locked[i] ? [...r] : r.map((x, c) => m ? Boolean(m[i]?.[c]) : false)); draw(false); };
    this.read = () => JSON.stringify(cur.map(r => r.map(Number)));
    const locked = base.map(r => Boolean(r[2]));

    thead.innerHTML = `<tr><th>角色</th>${cols.map((c, ci) => `<th><button class="hdr" type="button" data-col="${ci}" title="切換整欄「${esc(c)}」">${esc(c)}</button></th>`).join('')}</tr>`;
    tbody.innerHTML = base.map((r, ri) => `<tr><td><button class="role" type="button" data-row="${ri}" ${locked[ri] ? 'disabled' : ''}>${esc(r[0])}${locked[ri] ? '<span class="lock">鎖定</span>' : ''}</button></td>${cols.map((c, ci) => `<td><button class="cell" type="button" role="checkbox" data-r="${ri}" data-c="${ci}" aria-label="${esc(r[0])}・${esc(c)}" aria-checked="${cur[ri][ci]}" ${locked[ri] ? 'disabled' : ''}></button></td>`).join('')}</tr>`).join('');

    const draw = (fire) => {
      let dirty = 0;
      base.forEach((_, ri) => cols.forEach((_, ci) => {
        const b = tbody.querySelector(`[data-r="${ri}"][data-c="${ci}"]`);
        const isD = cur[ri][ci] !== orig[ri][ci];
        if (isD) dirty++;
        b.setAttribute('aria-checked', cur[ri][ci]);
        b.classList.toggle('dirty', isD);
        b.innerHTML = cur[ri][ci] ? Curio.icon('check') : '';
      }));
      rst.disabled = sv.disabled = dirty === 0;
      st.textContent = dirty ? `已變更 ${dirty} 格，尚未儲存` : '目前權限已同步';
      if (fire) this.emit('change', { dirty, matrix: cur.map(r => r.map(Number)) });
    };
    thead.onclick = e => {
      const h = e.target.closest('[data-col]'); if (!h) return;
      const ci = Number(h.dataset.col);
      const editable = base.map((_, ri) => ri).filter(ri => !locked[ri]);
      const next = !editable.every(ri => cur[ri][ci]);
      editable.forEach(ri => { cur[ri][ci] = next; });
      draw(true);
    };
    tbody.onclick = e => {
      const rb = e.target.closest('[data-row]');
      if (rb && !rb.disabled) {
        const ri = Number(rb.dataset.row);
        const next = !cur[ri].every(Boolean);
        cur[ri] = cols.map(() => next); draw(true); return;
      }
      const cb = e.target.closest('.cell');
      if (cb && !cb.disabled) {
        const ri = Number(cb.dataset.r), ci = Number(cb.dataset.c);
        cur[ri][ci] = !cur[ri][ci]; draw(true);
      }
    };
    rst.onclick = () => { cur = orig.map(r => [...r]); draw(true); };
    sv.onclick = () => {
      cur.forEach((r, ri) => r.forEach((v, ci) => { orig[ri][ci] = v; }));
      draw(false);
      st.textContent = '權限已儲存';
      this.emit('save', { matrix: cur.map(r => r.map(Number)) });
    };
    draw(false);
  }
});
