// <curio-expand recede="main">  展開卡片；卡片從原位長成大張，關掉縮回去；recede 選用，寫要跟著縮小的那一塊；el.items = [[標題, 摘要, 全文], …] 換內容；事件 open，detail.name
Curio.ui('expand', {
  css: `:host{--w:560px}.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px}.k{display:grid;align-content:end;gap:4px;min-height:136px;padding:16px;border:1px solid var(--ln);border-radius:12px;text-align:start;background:linear-gradient(170deg,var(--a),transparent 62%),var(--sf);box-shadow:var(--rim);transition:border-color .16s}.k:hover{border-color:var(--ed)}.k b{font-size:18px;line-height:1.35}dialog{width:min(460px,calc(100vw - 32px));max-height:calc(100dvh - 48px);padding:0;border-radius:28px;overflow:auto;text-align:start}.h,.c,.x{opacity:calc(var(--p,1)*2 - 1)}.h{height:120px;background:linear-gradient(170deg,var(--a),transparent)}.c{padding:0 24px 28px;margin-top:-34px}h3{font-size:25px;margin-bottom:12px}.c p{line-height:1.8;color:var(--ink)}.x{position:absolute;right:15px;top:15px}`,
  html: `<div class="g"></div><dialog aria-labelledby="h"><div class="h"></div><button class="x" type="button" aria-label="關閉">${Curio.icon('close')}</button><div class="c"><h3 id="h"></h3><p></p></div></dialog>`,
  mount() {
    const S = this.items || [['烘豆', '從生豆到出爐', '每批只烘三公斤，出爐後放涼一晚再包裝。包裝上寫的日期是出爐日，兩週內喝味道最好。'], ['沖煮', '一人份的比例', '十五克咖啡配二百四十克水，水溫九十二度。先悶三十秒，再分兩次注水，兩分半左右完成。'], ['保存', '放哪裡最久', '夾好封口，放在陰涼的櫃子裡就好。放冰箱容易吸到別的味道，除非一個月以上不喝。']], C = ['#5b6cff66', '#ff8a6b5c', '#3fbf9a55'], g = this.$('.g'), d = this.$('dialog'), m = Curio.morph(this, d, { take: true, k: 330, c: 31 });
    g.innerHTML = S.map((s, i) => `<button class="k" type="button" aria-haspopup="dialog" style="--a:${C[i % 3]}"><b>${Curio.esc(s[0])}</b><small>${Curio.esc(s[1])}</small></button>`).join('');
    g.onclick = e => { const own = e.target.closest('.k'); if (!own) return; const i = [...g.children].indexOf(own); d.style.setProperty('--a', C[i % 3]); this.$('h3').textContent = S[i][0]; this.$('.c p').textContent = S[i][2]; d.scrollTop = 0; m.open(own); this.emit('open', { name: S[i][0] }); };
    const shut = () => m.shut();
    this.$('.x').onclick = shut; d.oncancel = e => { e.preventDefault(); shut(); }; d.onpointerdown = e => { const r = d.getBoundingClientRect(); if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) shut(); };
  }
});
