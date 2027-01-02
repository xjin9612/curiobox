// <curio-hovercard>  意圖預判懸停卡；停頓 220ms 確認意圖才展開，已展開時滑過相鄰項目零延遲跟隨並有離場緩衝；el.items = [[名稱, 職稱, 狀態, 簡介, 指標], …]；事件 action，detail 有 name
Curio.ui('hovercard', {
  css: `:host{--w:560px}.stage{position:relative;min-height:178px;display:grid;gap:12px}.list{display:flex;flex-wrap:wrap;gap:8px}.chip{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border:1px solid var(--ln);border-radius:99px;background:var(--sf);color:var(--ink);font-size:14px;transition:background .18s,border-color .18s}.chip:hover,.chip[aria-expanded=true]{background:var(--sf2);border-color:var(--ac)}.chip i{width:8px;height:8px;border-radius:50%;background:var(--sc)}
.cardbox{position:relative;min-height:112px;padding:16px;border:1px solid var(--ln);border-radius:12px;background:linear-gradient(155deg,rgb(255 255 255/.12),rgb(255 255 255/.03)),var(--deep);box-shadow:var(--rim),var(--drop);display:grid;gap:8px;opacity:0;transform:translateY(6px) scale(.98);pointer-events:none;transition:opacity .2s var(--ez),transform .24s var(--ez)}.cardbox.open{opacity:1;transform:none;pointer-events:auto}.hd{display:flex;justify-content:space-between;align-items:center;gap:8px}.hd b{font-size:16px}.hd small{color:var(--mu)}.cardbox p{font-size:14px;color:var(--ink)}.ft{display:flex;justify-content:space-between;align-items:center;gap:12px}.ft span{font-size:13px;color:var(--mu);font-variant-numeric:tabular-nums}.ft .b{min-height:44px;padding:0 16px;font-size:13px}.hint{position:absolute;inset:0;display:grid;place-items:center;font-size:14px;color:var(--mu);border:1px dashed var(--ln);border-radius:12px;transition:opacity .18s}.stage.has .hint{opacity:0;pointer-events:none}`,
  html: `<div class="stage"><div class="list" role="group" aria-label="協作者名單"></div><div style="position:relative"><div class="hint">移到人名上停頓一下展開，展開後可快速滑換</div><div class="cardbox" role="region" aria-live="polite"><div class="hd"><b class="nm"></b><small class="rl"></small></div><p class="ds"></p><div class="ft"><span class="mt"></span><button class="b q act" type="button">發送訊息</button></div></div></div></div>`,
  mount() {
    const D = this.items || [
      ['林小安', '前端架構', 'on', '負責設計系統與無障礙測試，偏好原生 API。', '本週提交 18 次'],
      ['陳品妤', '視覺設計', 'on', '正在調整玻璃邊緣光暈與淺色陶瓷對比。', '審查中 4 份'],
      ['張宇軒', '系統維運', 'busy', '維護自動化建置與邊緣快取節點。', '待處理告警 1'],
      ['周子晴', '產品策略', 'off', '整理下一季元件庫公開路線圖。', '更新於 2 小時前']
    ];
    const list = this.$('.list'), stage = this.$('.stage'), box = this.$('.cardbox'), esc = Curio.esc;
    if (!D.length) { this.$('.hint').textContent = '目前沒有協作者資料'; return; }
    const col = s => s === 'on' ? '#57d19f' : s === 'busy' ? '#ffab4a' : '#8e96a6';
    list.innerHTML = D.map((d, i) => `<button class="chip" type="button" data-i="${i}" aria-expanded="false"><i></i><span>${esc(d[0])}</span></button>`).join('');
    const btns = this.$$('.chip');
    D.forEach((d, i) => btns[i].querySelector('i').style.setProperty('--sc', col(d[2])));
    let cur = -1, open = false, tIn = 0, tOut = 0;
    const fill = (b, d) => [['.nm', d[0]], ['.rl', d[1]], ['.ds', d[3]], ['.mt', d[4]]].forEach(([s, t]) => { b.querySelector(s).textContent = t || ''; }); Curio.room(this, box, ...D.map(d => g => fill(g, d)));
    const render = i => {
      cur = i; open = true;
      btns.forEach((b, idx) => b.setAttribute('aria-expanded', idx === i));
      fill(box, D[i]);
      stage.classList.add('has'); box.classList.add('open');
    };
    const close = () => {
      open = false; cur = -1;
      btns.forEach(b => b.setAttribute('aria-expanded', 'false'));
      stage.classList.remove('has'); box.classList.remove('open');
    };
    const enter = (i, instant) => {
      clearTimeout(tOut); clearTimeout(tIn);
      if (open || instant || Curio.calm.matches) render(i);
      else tIn = this.later(() => render(i), 220);
    };
    const leave = () => {
      clearTimeout(tIn);
      tOut = this.later(close, 260);
    };
    list.onpointerover = e => {
      if (e.pointerType === 'touch') return;
      const b = e.target.closest('.chip'); if (b) enter(Number(b.dataset.i), false);
    };
    list.onpointerout = e => {
      if (e.pointerType === 'touch') return;
      if (e.target.closest('.chip')) leave();
    };
    list.onclick = e => {
      const b = e.target.closest('.chip'); if (!b) return;
      const i = Number(b.dataset.i);
      if (!e.detail) { enter(i, true); this.$('.act').focus({ preventScroll: true }); } else if (open && cur === i && e.pointerType !== 'mouse') close(); else enter(i, true);
    };
    list.addEventListener('focusin', e => { const b = e.target.closest('.chip'); if (b?.matches(':focus-visible')) enter(Number(b.dataset.i), true); });
    box.onkeydown = e => { if (e.key === 'Escape' && cur >= 0) { e.stopPropagation(); const i = cur; close(); btns[i].focus({ preventScroll: true }); } };
    box.onpointerenter = () => clearTimeout(tOut);
    box.onpointerleave = leave;
    this.$('.act').onclick = () => {
      if (cur < 0) return;
      const btn = this.$('.act'), name = D[cur][0];
      btn.style.minWidth = `${btn.offsetWidth}px`;
      btn.textContent = '已送出';
      this.emit('action', { name, index: cur });
      this.later(() => { btn.textContent = '發送訊息'; }, 1200);
    };
  }
});
