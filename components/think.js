// <curio-think>  思考過程；逐條出現，位置先留好所以不會越長越高；結束後點標題收起來，加 fold 就自動收成一行；el.play() 重播；el.items = [文字, …]
Curio.ui('think', {
  props: { fold: false },
  css: `.card{overflow:hidden}.h{display:flex;align-items:center;gap:12px;width:100%;min-height:50px;padding:0 16px;border:0;background:none;text-align:start;font-weight:600}.h span{flex:1}.h:focus-visible{outline-offset:-4px;border-radius:12px}.h .i{transition:rotate .2s}[aria-expanded=true] .i{rotate:180deg}.dot{width:10px;height:10px;border-radius:50%;background:var(--ac)}.go .dot{animation:p 1s ease-in-out infinite}@keyframes p{50%{transform:scale(.5);opacity:.5}}
.d{display:grid;grid-template-rows:0fr;transition:grid-template-rows .3s var(--ez)}.on .d{grid-template-rows:1fr}.d ol{overflow:hidden;visibility:hidden}.on .d ol{visibility:visible}li{display:grid;grid-template-columns:20px 1fr;gap:4px;padding:0 16px 8px;font-size:15px}li.in{animation:u .3s var(--ez)}li:not(.in){visibility:hidden}li:last-child{padding-bottom:16px}li::before{content:"";width:7px;height:7px;margin:8px 0 0 2px;border-radius:50%;background:var(--ed)}@keyframes u{from{opacity:0;transform:translateY(6px)}}.re{margin-top:12px}`,
  html: `<div class="card"><button class="h" type="button" aria-expanded="false" aria-controls="d"><i class="dot" aria-hidden="true"></i><span role="status"></span>${Curio.icon('m6 9 6 6 6-6')}</button><div class="d"><ol id="d"></ol></div></div><button class="b q re" type="button">重播</button>`,
  mount() {
    const c = this.$('.card'), ol = this.$('ol'), h = this.$('.h'), s = this.$('span'), steps = this.items || ['讀了你貼的錯誤訊息', '找到 3 個可能相關的檔案', '比對最近兩次修改', '確認是逾時設定太短'];
    const open = v => { c.classList.toggle('on', v); h.setAttribute('aria-expanded', v); }; h.onclick = () => open(!c.classList.contains('on')); let run = 0, w = null;
    this.play = () => { const id = ++run; ol.innerHTML = steps.map(t => `<li>${Curio.esc(t)}</li>`).join(''); c.classList.add('go'); w?.stop(); w = Curio.waiting(this, s, '正在思考'); open(true); steps.forEach((_, i) => this.later(() => { if (id === run) ol.children[i].classList.add('in'); }, 400 + i * 700)); this.later(() => { if (id !== run) return; c.classList.remove('go'); s.textContent = `想了 ${steps.length} 步，花 ${Curio.lasted(w.stop())}`; if (this.p('fold')) open(false); }, 900 + steps.length * 700); };
    this.$('.re').onclick = () => this.play(); this.play();
  }
});
