// <curio-donut>  環形分佈圖；SVG 多段圓環搭配中央讀數與可點擊圖例；el.items = [[名稱, 數值, 顏色], …]；事件 select，detail 有 name、value、percent
Curio.ui('donut', {
  css: `:host{--w:340px}.wrap{display:grid;justify-items:center;gap:16px}.ring{position:relative;width:184px;height:184px;display:grid;place-items:center}.ring svg{width:100%;height:100%;transform:rotate(-90deg);overflow:visible}circle.seg{fill:none;stroke-width:22;cursor:pointer;transition:opacity .2s,stroke-width .2s}circle.seg.dim{opacity:.3}circle.seg.on{stroke-width:27}.mid{position:absolute;inset:0;display:grid;place-content:center;text-align:center;pointer-events:none;padding:24px}.mid b{font-size:24px;line-height:1.15;font-variant-numeric:tabular-nums}.mid small{font-size:13px;color:var(--mu)}
.leg{width:100%;display:grid;gap:4px}.leg button{display:grid;grid-template-columns:12px 1fr auto auto;align-items:center;gap:8px;min-height:44px;padding:0 12px;border:1px solid transparent;border-radius:10px;background:none;color:var(--ink);font-size:14px;text-align:start}.leg button:hover{background:var(--sf)}.leg button[aria-pressed=true]{background:var(--sf2);border-color:var(--ln)}.leg i{width:10px;height:10px;border-radius:50%;background:var(--c)}.leg em{font-style:normal;font-variant-numeric:tabular-nums;color:var(--mu)}.leg strong{font-variant-numeric:tabular-nums}`,
  html: `<div class="wrap"><div class="ring"><svg viewBox="0 0 180 180" aria-hidden="true"></svg><div class="mid" role="status"><b></b><small></small></div></div><div class="leg" role="group" aria-label="分佈圖例"></div></div>`,
  mount() {
    const D = (this.items || [
      ['TypeScript', 48, '#5ca4ff'],
      ['CSS', 22, '#a78bfa'],
      ['HTML', 18, '#57d19f'],
      ['Shell', 12, '#ffab4a']
    ]).map(d => [d[0], Math.max(0, Number(d[1]) || 0), /^#[0-9a-f]{3,8}$/i.test(d[2]) ? d[2] : '#8aa6ff']);
    const total = D.reduce((s, d) => s + d[1], 0), esc = Curio.esc;
    const svg = this.$('svg'), midB = this.$('.mid b'), midS = this.$('.mid small'), leg = this.$('.leg');
    if (!D.length || !total) {
      svg.innerHTML = `<circle cx="90" cy="90" r="68" fill="none" stroke="light-dark(rgb(18 28 56/.1),rgb(255 255 255/.14))" stroke-width="22"/>`;
      midB.textContent = '0'; midS.textContent = '無資料'; leg.innerHTML = ''; return;
    }
    const R = 68, C = 2 * Math.PI * R; let acc = 0;
    svg.innerHTML = D.map((d, i) => {
      const len = d[1] / total * C, gap = D.length > 1 ? 3 : 0;
      const dash = `${Math.max(0, len - gap).toFixed(2)} ${C.toFixed(2)}`, off = (-acc).toFixed(2);
      acc += len;
      return `<circle class="seg" data-i="${i}" cx="90" cy="90" r="${R}" stroke="${d[2]}" stroke-dasharray="${dash}" stroke-dashoffset="${off}"/>`;
    }).join('');
    leg.innerHTML = D.map((d, i) => `<button type="button" data-i="${i}" aria-pressed="false"><i></i><span>${esc(d[0])}</span><strong>${d[1]}</strong><em>${(d[1] / total * 100).toFixed(1)}%</em></button>`).join('');
    const segs = [...svg.querySelectorAll('.seg')], btns = [...leg.querySelectorAll('button')];
    D.forEach((d, i) => btns[i].querySelector('i').style.setProperty('--c', d[2]));
    let on = -1;
    const show = (idx, fire) => {
      on = idx;
      segs.forEach((s, i) => { s.classList.toggle('on', i === on); s.classList.toggle('dim', on >= 0 && i !== on); });
      btns.forEach((b, i) => b.setAttribute('aria-pressed', i === on));
      if (on < 0) { midB.textContent = Curio.num(total); midS.textContent = '總計'; }
      else {
        const pct = Math.round(D[on][1] / total * 1000) / 10;
        midB.textContent = `${pct}%`; midS.textContent = D[on][0];
        if (fire) this.emit('select', { name: D[on][0], value: D[on][1], percent: pct });
      }
    };
    svg.onclick = leg.onclick = e => {
      const t = e.target.closest('[data-i]'); if (!t) return;
      const i = Number(t.dataset.i); show(on === i ? -1 : i, true);
    };
    show(-1, false);
  }
});
