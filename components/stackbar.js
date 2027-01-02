// <curio-stackbar>  堆疊比例條；每段可點擊與方向鍵選取，顯示佔比與數值；el.items = [[名稱, 數值, 顏色], …]；事件 select，detail 有 name、value、percent
Curio.ui('stackbar', {
  css: `:host{--w:560px}.hd{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:12px}.hd b{font-size:17px;font-variant-numeric:tabular-nums}.hd small{color:var(--mu);font-variant-numeric:tabular-nums}
.track{display:flex;gap:3px;height:28px;border-radius:10px;overflow:hidden;background:var(--sf);padding:3px}.seg{min-width:10px;height:100%;border:0;padding:0;border-radius:6px;background:var(--c);flex-grow:var(--w);transition:opacity .16s,transform .2s}.seg:first-child{border-radius:7px 5px 5px 7px}.seg:last-child{border-radius:5px 7px 7px 5px}.track.dim .seg:not([aria-pressed=true]){opacity:.34}.seg[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--ink)}
.leg{display:flex;flex-wrap:wrap;gap:8px 12px;margin-top:12px}.leg button{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 12px;border:1px solid transparent;border-radius:10px;background:none;color:var(--ink);font-size:14px}.leg button:hover{background:var(--sf)}.leg button[aria-pressed=true]{background:var(--sf2);border-color:var(--ln)}.leg i{width:10px;height:10px;border-radius:3px;background:var(--c);flex:none}.leg em{font-style:normal;color:var(--mu);font-variant-numeric:tabular-nums}.empty{padding:16px;text-align:center;color:var(--mu);font-size:14px}`,
  html: `<div class="hd"><b class="val" role="status"></b><small class="sum"></small></div><div class="track" role="group" aria-label="比例分段"></div><div class="leg" role="group" aria-label="圖例"></div>`,
  mount() {
    const D = (this.items || [
      ['嚴重', 12, '#ff6b6b'],
      ['高', 28, '#ffab4a'],
      ['中', 41, '#5ca4ff'],
      ['低', 19, '#57d19f']
    ]).map(d => [d[0], Math.max(0, Number(d[1]) || 0), /^#[0-9a-f]{3,8}$/i.test(d[2]) ? d[2] : '#8aa6ff']);
    const total = D.reduce((s, d) => s + d[1], 0), esc = Curio.esc;
    const track = this.$('.track'), leg = this.$('.leg'), val = this.$('.val'), sum = this.$('.sum');
    let on = -1;
    if (!D.length || !total) {
      val.textContent = '目前沒有資料'; sum.textContent = ''; track.innerHTML = ''; leg.innerHTML = `<span class="empty">新增數值後會自動計算比例</span>`; return;
    }
    track.innerHTML = D.map((d, i) => `<button class="seg" type="button" data-i="${i}" aria-pressed="false" aria-label="${esc(d[0])} ${d[1]}（${(d[1] / total * 100).toFixed(1)}%）"></button>`).join('');
    leg.innerHTML = D.map((d, i) => `<button type="button" data-i="${i}" aria-pressed="false"><i></i><span>${esc(d[0])}</span><em>${d[1]}（${(d[1] / total * 100).toFixed(1)}%）</em></button>`).join('');
    const segs = [...track.querySelectorAll('.seg')], legs = [...leg.querySelectorAll('button')];
    D.forEach((d, i) => {
      segs[i].style.setProperty('--c', d[2]); segs[i].style.setProperty('--w', d[1]);
      legs[i].querySelector('i').style.setProperty('--c', d[2]);
    });
    const show = (idx, fire) => {
      on = idx;
      track.classList.toggle('dim', on >= 0);
      segs.forEach((s, i) => s.setAttribute('aria-pressed', i === on));
      legs.forEach((l, i) => l.setAttribute('aria-pressed', i === on));
      if (on < 0) {
        val.textContent = `總計 ${Curio.num(total)}`;
        sum.textContent = '點選區塊檢視細節';
      } else {
        const pct = Math.round(D[on][1] / total * 1000) / 10;
        val.textContent = `${D[on][0]}：${Curio.num(D[on][1])}（${pct}%）`;
        sum.textContent = `佔總計 ${Curio.num(total)}`;
        if (fire) this.emit('select', { name: D[on][0], value: D[on][1], percent: pct });
      }
    };
    const toggle = e => {
      const b = e.target.closest('button'); if (!b) return;
      const i = Number(b.dataset.i); show(on === i ? -1 : i, true);
    };
    track.onclick = leg.onclick = toggle;
    track.onkeydown = e => {
      const next = Curio.step(e, on < 0 ? 0 : on, D.length);
      if (next !== undefined) { show(next, true); segs[next].focus(); }
    };
    show(-1, false);
  }
});
