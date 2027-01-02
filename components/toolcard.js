// <curio-toolcard>  工具執行卡；動手前列出會改哪些檔案，允許後才執行；事件 allow、deny；el.items = [[動作, 檔案], …]
Curio.ui('toolcard', {
  solid: true,
  css: `.card{padding:16px 16px}.h{display:flex;align-items:center;gap:12px;font-weight:600}ul{margin:8px 0 12px;font:14px/1.5 ui-monospace,Consolas,monospace}li{display:flex;align-items:center;gap:12px;min-height:30px}li b{width:38px;font-family:system-ui,"Noto Sans TC",sans-serif;font-size:13px}.del{color:var(--bad)}li i{margin-inline-start:auto;font-style:normal;color:var(--ac);font-weight:700}.r{display:flex;gap:8px;align-items:center;min-height:44px}.r .b{flex:1}`,
  html: `<div class="card"><div class="h">${Curio.icon('M5 6l5 5-5 5M12 18h7')}<span>要修改這 3 個檔案</span></div><ul></ul><div class="r"></div></div>`,
  mount() {
    const files = this.items || [['修改', 'config/timeout.json'], ['新增', 'tests/timeout.js'], ['刪除', 'old/retry.js']], r = this.$('.r'), h = this.$('.h span');
    const reset = f => { h.textContent = `要動到這 ${files.length} 個檔案`; this.$('ul').innerHTML = files.map(([k, n]) => `<li><b class="${k === '刪除' ? 'del' : ''}">${Curio.esc(k)}</b><span>${Curio.esc(n)}</span><i></i></li>`).join(''); r.innerHTML = '<button class="b q" type="button">拒絕</button><button class="b" type="button">允許</button>'; const [no, yes] = r.children; if (f) yes.focus({ preventScroll: true });
      const end = t => { h.textContent = t; r.innerHTML = '<button class="b q" type="button">重來</button>'; r.firstChild.onclick = () => reset(true); r.firstChild.focus({ preventScroll: true }); };
      no.onclick = () => { this.emit('deny', {}); end('已拒絕，沒有動到任何檔案'); };
      yes.onclick = () => { this.emit('allow', { files }); r.innerHTML = '<small role="status">做完會停在這裡</small>'; const say = i => `正在${files[i][0]} ${files[i][1]}`, w = Curio.waiting(this, h, files.length ? say(0) : '正在處理'); this.$$('li i').forEach((x, i) => this.later(() => { x.textContent = '✓'; if (i < files.length - 1) w.say(say(i + 1)); else end(`${files.length} 個檔案都處理好了，花 ${Curio.lasted(w.stop())}`); }, 500 * (i + 1))); if (!files.length) end('沒有檔案要處理'); }; }; reset(false);
  }
});
