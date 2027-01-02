// <curio-quota used="62" limit="100">  用量表；邊打邊估這次會用多少，超過先提醒；估算方式可用 el.estimate 換掉
Curio.ui('quota', {
  solid: true,
  props: { used: 62, limit: 100, unit: '點' },
  css: `.card{padding:16px}.b0{position:relative;height:16px;border-radius:8px;background:var(--sf2);overflow:hidden;border:1px solid var(--ed)}.b0 i{position:absolute;inset:0 auto 0 0;transition:width .25s,left .25s}.u{background:var(--ac)}.e{background:repeating-linear-gradient(135deg,var(--ac) 0 4px,transparent 4px 8px)}.over .e{background:repeating-linear-gradient(135deg,var(--bad) 0 4px,transparent 4px 8px)}p{margin:8px 0 12px;font-size:15px}.over p{color:var(--bad);font-weight:600}textarea{width:100%;height:76px;padding:12px 12px;border:1.5px solid var(--ed);border-radius:12px;background:var(--sf);resize:none}`,
  html: `<div class="card"><div class="b0" aria-hidden="true"><i class="u"></i><i class="e"></i></div><p class="num" role="status"></p><textarea aria-label="要送出的內容">把這份 30 頁的報告整理成一頁重點，並附上每段的頁碼。</textarea></div>`,
  mount() { this.$('textarea').oninput = () => this.update(); },
  // 粗略估算：基本 4 點，每 12 個字加 1 點
  update() { const t = this.$('textarea').value.trim(), L = Math.max(1, this.p('limit')), u = Math.min(L, this.p('used')), n = t ? Math.ceil(this.estimate ? this.estimate(t) : 4 + t.length / 12) : 0, left = L - u, over = n > left, k = this.p('unit'); this.$('.card').classList.toggle('over', over); this.$('.u').style.width = u / L * 100 + '%'; this.$('.e').style.cssText = `left:${u / L * 100}%;width:${Math.min(n, left) / L * 100}%`; this.$('p').textContent = over ? `約需 ${n} ${k}，只剩 ${left} ${k}` : n ? `這次約用 ${n} ${k}，用完還剩 ${left - n} ${k}` : `剩下 ${left} ${k}`; }
});
