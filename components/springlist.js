// <curio-springlist strength="1">  彈性清單；捲動時離手指越遠的項目跟得越慢，停下來再彈回原位；el.items = [[標題, 說明, 圖示], …]
Curio.ui('springlist', {
  props: { strength: 1 },
  css: `:host{--w:360px}.s{height:252px;margin:-4px;padding:4px;overflow-y:auto;border-radius:16px;scrollbar-width:none;-webkit-mask:linear-gradient(transparent,#000 14px,#000 calc(100% - 14px),transparent);mask:linear-gradient(transparent,#000 14px,#000 calc(100% - 14px),transparent)}.s:focus-visible{outline-offset:-2px;-webkit-mask:none;mask:none}
li{display:flex;align-items:center;gap:12px;min-height:58px;margin-bottom:12px;padding:0 16px;border-radius:12px;background:linear-gradient(180deg,light-dark(#fff,rgb(255 255 255/.2)),light-dark(#f1f4fb,rgb(255 255 255/.09)));box-shadow:var(--rim),0 4px 10px var(--sh2);will-change:transform}li:last-child{margin:0}li span{flex:1;min-width:0}li b,li small{display:block;line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`,
  html: `<div class="s" tabindex="0" role="group" aria-label="可捲動的清單"><ul></ul></div>`,
  mount() {
    const D = this.items || [['帶外套', '傍晚會降到 16 度', 'info'], ['回覆房東', '合約第三條', 'mail'], ['訂週六的位子', '四個人，靠窗', 'calendar'], ['買咖啡豆', '淺焙，半磅', 'cart'], ['備份相簿', '還有 214 張', 'image'], ['練琴', '第二樂章', 'music'], ['剪頭髮', '老地方', 'user'], ['寫週記', '三行就好', 'edit'], ['換濾心', '廚房櫃子裡', 'settings'], ['澆花', '陽台那盆', 'heart']];
    const s = this.$('.s'), esc = Curio.esc; this.$('ul').innerHTML = D.map(d => `<li>${Curio.icon(d[2])}<span><b>${esc(d[0])}</b>${d[1] ? `<small>${esc(d[1])}</small>` : ''}</span></li>`).join('');
    const rows = this.$$('li'), box = { h: 1, end: 0, y: null }; let last = 0, spots = [];
    const measure = () => { box.h = s.clientHeight || 1; box.end = Math.max(0, this.$('ul').offsetHeight + 12 - box.h); spots = rows.map(r => r.offsetTop + r.offsetHeight / 2); };
    const lag = Curio.spring(this, x => {
      // 往下的位移會撐大捲動高度，接近底部時逐漸歸零，手指才能接著捲頁面
      if (x > 0) x *= Math.min(1, (box.end - s.scrollTop) / 64); const y = s.scrollTop + (box.y ?? box.h / 2); rows.forEach((r, i) => { const far = Math.min(1.2, Math.abs(spots[i] - y) / 260); r.style.transform = x ? `translateY(${(x * far).toFixed(2)}px)` : ''; }); }, { k: 230, c: 19, rest: .05 });
    s.addEventListener('scroll', () => { const d = s.scrollTop - last; last = s.scrollTop; if (Curio.calm.matches) return; const most = 30 * Math.max(.1, this.p('strength')); lag.push(most * Math.tanh((lag.x + d * .3 * this.p('strength')) / most)); }, { passive: true });
    s.onpointermove = s.onpointerdown = e => { box.y = e.clientY - s.getBoundingClientRect().top; };
    s.onpointerleave = () => { box.y = null; };
    const ro = new ResizeObserver(measure); ro.observe(s); this.ends.push(() => ro.disconnect()); measure();
  }
});
