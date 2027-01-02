// <curio-pilltabs>  果凍磁吸分頁；膠囊切換時依距離伸展回彈，支援點擊、方向鍵與拖曳滑動；el.items = [[標籤名, 標題, 說明], …]；事件 change，detail 有 index、label
Curio.ui('pilltabs', {
  css: `:host{--w:560px}.bar{position:relative;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(64px,1fr);overflow-x:auto;scrollbar-width:none;padding:4px;border:1px solid var(--ln);border-radius:99px;background:var(--sf);touch-action:pan-y;user-select:none;-webkit-user-select:none}.pill{position:absolute;top:5px;bottom:5px;left:0;border-radius:99px;background:var(--bright);box-shadow:inset 0 1px 0 light-dark(rgb(255 255 255/.3),#fff),0 4px 12px var(--sh4);pointer-events:none;transform-origin:center}.tab:focus-visible{outline-offset:-3px}.tab{overflow:hidden;text-overflow:ellipsis;position:relative;z-index:1;min-height:44px;padding:0 12px;border:0;border-radius:99px;background:none;color:var(--mu);font-size:14px;font-weight:600;transition:color .16s;white-space:nowrap}.tab[aria-selected=true]{color:var(--on);-webkit-text-stroke:.35px}
.panel{margin-top:12px;padding:16px 20px;border:1px solid var(--ln);border-radius:12px;background:var(--sf);min-height:92px}.panel b{display:block;font-size:16px;margin-bottom:4px}.panel p{font-size:14px;color:var(--mu);line-height:1.55}`,
  html: `<div class="bar" role="tablist" aria-label="果凍分頁"><i class="pill" aria-hidden="true"></i></div><div class="panel" role="tabpanel"><b></b><p></p></div>`,
  mount() {
    const D = this.items || [
      ['手感', '彈性伸展不死板', '膠囊移動時先拉長再柔和收斂，讓眼睛自然跟上切換方向。'],
      ['速度', '零延遲響應操作', '快速連點直接從當前位置重定向，不會排隊卡住。'],
      ['觸控', '滑過去就能切換', '手指可以直接在膠囊軌道上左右滑動選擇分頁。'],
      ['無障礙', '完整鍵盤方向支援', '用左右鍵或 Home / End 切換，減少動態時改為直移。']
    ];
    const bar = this.$('.bar'), pill = this.$('.pill'), panel = this.$('.panel'), esc = Curio.esc;
    if (!D.length) { panel.innerHTML = `<p>目前沒有分頁內容</p>`; return; }
    bar.insertAdjacentHTML('beforeend', D.map((d, i) => `<button class="tab" type="button" role="tab" data-i="${i}" aria-selected="${i === 0}">${esc(d[0])}</button>`).join(''));
    const tabs = this.$$('.tab'); Curio.room(this, panel, ...D.map(d => g => { g.querySelector('b').textContent = d[1] || d[0] || ''; g.querySelector('p').textContent = d[2] || ''; }));
    let cur = 0, was = 0, lastX = 0, lastW = 0;
    const place = (idx, anim) => {
      const t = tabs[idx]; if (!t) return;
      const x = t.offsetLeft, w = t.offsetWidth;
      if (anim && !Curio.calm.matches && lastW > 0 && Math.abs(x - lastX) > 2) {
        const stretch = Math.min(1.22, 1 + Math.abs(x - lastX) / 420);
        const dir = x > lastX ? 'left center' : 'right center';
        pill.style.transformOrigin = dir;
        pill.animate([
          { transform: `translateX(${lastX}px) scaleX(1)`, width: `${lastW}px` },
          { transform: `translateX(${(lastX + x) / 2}px) scaleX(${stretch})`, width: `${(lastW + w) / 2}px`, offset: 0.45 },
          { transform: `translateX(${x}px) scaleX(0.96)`, width: `${w}px`, offset: 0.8 },
          { transform: `translateX(${x}px) scaleX(1)`, width: `${w}px` }
        ], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
      pill.style.width = `${w}px`;
      pill.style.transform = `translateX(${x}px)`;
      lastX = x; lastW = w;
    };
    const show = (idx, anim, fire) => {
      cur = idx;
      tabs.forEach((b, i) => b.setAttribute('aria-selected', i === cur));
      place(cur, anim); if (fire && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: tabs[cur].offsetLeft - (bar.clientWidth - tabs[cur].offsetWidth) / 2, behavior: Curio.calm.matches ? 'auto' : 'smooth' });
      this.$('.panel b').textContent = D[cur][1] || D[cur][0] || '';
      this.$('.panel p').textContent = D[cur][2] || '';
      if (anim && !Curio.calm.matches) panel.animate([{ opacity: .35, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' });
      if (fire) this.emit('change', { index: cur, label: D[cur][0] });
    };
    bar.onclick = e => { const b = e.target.closest('.tab'); if (b) { const i = Number(b.dataset.i); if (i !== cur) show(i, true, true); } };
    bar.onkeydown = e => {
      const next = Curio.step(e, cur, tabs.length);
      if (next !== undefined) { show(next, true, true); tabs[next].focus(); }
    };
    Curio.drag(bar, {
      start: () => { was = cur; }, cancel: () => { if (was !== cur) show(was, true, true); }, lock: () => {},
      move: e => {
        const hit = tabs.findIndex(t => { const r = t.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right; });
        if (hit >= 0 && hit !== cur) show(hit, true, true);
      }
    });
    const ro = new ResizeObserver(() => place(cur, false));
    ro.observe(bar); this.ends.push(() => ro.disconnect());
    requestAnimationFrame(() => show(0, false, false));
  }
});
