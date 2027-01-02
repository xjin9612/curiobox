// <curio-cite>  引用來源；點編號就翻到原文那一段並標出來；el.text = '回答文字[1]，編號對應第幾段原文[3]'，el.items = [[標題或空字串, 段落], …]；事件 select
Curio.ui('cite', {
  solid: true,
  css: `:host{--w:560px}.g{display:grid;grid-template-columns:1fr 1fr;gap:12px}.a{padding:16px 16px;line-height:1.75}.a button{position:relative;min-width:24px;height:24px;margin:0 4px;padding:0 8px;border:0;border-radius:7px;background:var(--sf2);color:var(--ac);font-size:14px;font-weight:700;line-height:24px}.a button::after{content:"";position:absolute;inset:-10px -6px}.a [aria-pressed=true]{background:var(--ac);color:var(--on)}.o{height:214px;overflow:auto;padding:16px 16px;font-size:15px}.o b{display:block}.o p{margin-top:8px;padding:4px 8px;border-radius:6px;transition:background-color .3s;line-height:1.25}.o .on{background:#ffe58a;color:#16211c}@container(max-width:430px){.g{grid-template-columns:1fr}.o{height:120px}}.w{container-type:inline-size}`,
  html: el => `<div class="w"><div class="g"><div class="card a">${Curio.esc(el.text ?? '逾時設為 5 秒[1]，但尖峰時段的查詢要 6 到 8 秒[3]，所以偶爾會失敗。').replace(/\[(\d+)\]/g, (_, n) => `<button type="button" data-t="${n - 1}">${n}</button>`)}</div><div class="card o" tabindex="0" role="region" aria-label="原文"></div></div></div>`,
  mount() {
    const DOC = this.items || [['設定說明', '連線逾時預設為 5 秒，超過就中斷並回傳錯誤。'], ['', '重試次數預設為 2 次，間隔 1 秒。'], ['效能月報', '尖峰時段（19 到 22 點），訂單查詢平均 6 到 8 秒。'], ['', '離峰時段平均 0.9 秒。']], o = this.$('.o');
    o.innerHTML = DOC.map(([h, t], i) => `${h ? `<b>${Curio.esc(h)}</b>` : ''}<p id="p${i}">${Curio.esc(t)}</p>`).join('');
    const go = (b, first) => { const p = this.$('#p' + b.dataset.t); if (!p) return; if (!first) this.emit('select', { index: +b.dataset.t }); this.$$('.a button').forEach(x => x.setAttribute('aria-pressed', x === b)); this.$$('.o p').forEach(x => x.classList.toggle('on', x === p)); o.scrollTo({ top: p.offsetTop - o.offsetTop - 40, behavior: Curio.calm.matches ? 'auto' : 'smooth' }); };
    this.$$('.a button').forEach((b, i) => { b.setAttribute('aria-label', `來源 ${b.textContent}，顯示原文`); b.onclick = () => go(b); }); const b0 = this.$('.a button'); if (b0) go(b0, true);
  }
});
