// <curio-pile>  堆疊卡片；往下捲，下一張蓋上來，前面幾張退後變小但留著邊；el.items = [[標題, 說明], …] 換內容
Curio.ui('pile', {
  solid: true,
  css: `:host{--w:480px}.s{height:290px;overflow:auto;padding:16px 16px 0;border-radius:27px}.k{position:sticky;top:calc(var(--i)*13px);min-height:196px;gap:12px;margin-bottom:60px;padding:24px;border-radius:12px;border:1px solid color-mix(in srgb,var(--tint) 30%,transparent);background:linear-gradient(155deg,rgb(255 255 255/.22),transparent 55%),var(--c);box-shadow:var(--rim),var(--drop);transform-origin:50% 0;display:grid;align-content:space-between;color:#fff}.k:last-child{margin-bottom:48px}.k b{font-size:23px;line-height:1.35}.k p{line-height:1.7}.k small{color:#fff}`,
  html: `<div class="card"><div class="s" tabindex="0" role="region" aria-label="往下捲看下一張"></div></div>`,
  mount() {
    const S = this.items || [['先聽', '第一週只訪談，不畫任何畫面。'], ['再畫', '三個方向同時做，當面挑一個。'], ['試做', '拿真的資料跑一次，錯的地方當天改。'], ['上線', '先開給一成的人，看數字再放大。']], C = ['#2b3358', '#4a2f5c', '#1f4a55', '#574027'], s = this.$('.s'); s.innerHTML = S.map((x, i) => `<article class="k" style="--i:${Math.min(i, 4)};--c:${C[i % 4]}"><div><b>${Curio.esc(x[0])}</b><p>${Curio.esc(x[1])}</p></div><small>${i + 1} / ${S.length}</small></article>`).join('');
    const K = [...s.children], lay = () => { if (Curio.calm.matches) return; const y = K.map(k => k.offsetTop - s.scrollTop); K.forEach((k, i) => { let d = 0; for (let j = i + 1; j < K.length; j++) d += Curio.clamp(1 - (y[j] - y[i] - 13) / 230); k.style.transform = `scale(${1 - d * .045})`; k.style.filter = d ? `brightness(${1 - Math.min(.45, d * .14)})` : ''; }); }; s.onscroll = lay; const ro = new ResizeObserver(lay); ro.observe(s); this.ends.push(() => ro.disconnect());
  }
});
