// <curio-spotlight>  聚光燈卡片網格；單一游標監聽讓鄰近卡片的表面與邊緣同時浮現柔光；el.items = [[標題, 說明, 圖示], …]；事件 select，detail 有 label、index
Curio.ui('spotlight', {
  css: `:host{--w:560px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}.sp{position:relative;overflow:hidden;min-height:112px;padding:16px;border:1px solid var(--ln);border-radius:12px;background:var(--sf);color:var(--ink);text-align:start;display:grid;align-content:space-between;gap:12px;isolation:isolate;--sx:-999px;--sy:-999px}.sp::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(220px circle at var(--sx) var(--sy),color-mix(in srgb,var(--ac) 26%,transparent),transparent 70%);opacity:0;transition:opacity .25s}.sp::after{content:"";position:absolute;inset:0;padding:1px;border-radius:inherit;pointer-events:none;background:radial-gradient(180px circle at var(--sx) var(--sy),color-mix(in srgb,var(--tint) 80%,transparent),transparent 65%);-webkit-mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);opacity:0;transition:opacity .25s}.grid.on .sp::before,.grid.on .sp::after{opacity:1}.sp .top{display:flex;align-items:center;gap:8px}.sp .top svg{color:var(--ac)}.sp b{font-size:15px}.sp small{font-size:13px;color:var(--mu);line-height:1.45}@media(hover:none),(prefers-reduced-motion:reduce){.sp::before,.sp::after{display:none}}`,
  html: el => {
    const D = el.items || [
      ['零依賴架構', '直接引入即可使用，不綁任何框架。', 'grid'],
      ['無障礙內建', '鍵盤操作與減少動態開箱即用。', 'check'],
      ['多層疊陰影', '貼地層與外擴層分離，層次更立體。', 'star'],
      ['即時換資料', '重新指定 items 就會自動重畫。', 'edit']
    ];
    const esc = Curio.esc;
    return `<div class="grid">${D.map((d, i) => `<button class="sp" type="button" data-i="${i}"><span class="top">${Curio.icon(d[2] || 'dot')}<b>${esc(d[0])}</b></span><small>${esc(d[1] || '')}</small></button>`).join('')}</div>`;
  },
  mount() {
    const grid = this.$('.grid'), cards = this.$$('.sp'), D = this.items || [['零依賴架構'], ['無障礙內建'], ['多層疊陰影'], ['即時換資料']];
    this.even(grid, 200); let raf = 0, mx = 0, my = 0;
    grid.onpointerenter = e => { if (e.pointerType !== 'touch') grid.classList.add('on'); };
    grid.onpointerleave = () => grid.classList.remove('on');
    grid.onpointermove = e => {
      if (e.pointerType === 'touch') return;
      grid.classList.add('on');
      mx = e.clientX; my = e.clientY;
      raf ||= requestAnimationFrame(() => {
        raf = 0;
        cards.forEach(c => { const r = c.getBoundingClientRect(); c.style.setProperty('--sx', `${mx - r.left}px`); c.style.setProperty('--sy', `${my - r.top}px`); });
      });
    };
    grid.onclick = e => {
      const b = e.target.closest('.sp'); if (!b) return;
      const i = Number(b.dataset.i);
      this.emit('select', { index: i, label: D[i]?.[0] || '' });
    };
  }
});
