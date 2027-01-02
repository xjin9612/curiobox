// <curio-code>  程式碼區塊；複製時自動去掉行號和提示符號；用 el.text 換內容
Curio.ui('code', {
  solid: true,
  props: { heading: '終端機' },
  css: `:host{--w:560px}.c{border-radius:28px;overflow:hidden;background:linear-gradient(155deg,rgb(255 255 255/.12),transparent 40%),var(--deep);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);border:1px solid var(--ln);box-shadow:var(--rim),var(--drop);color:var(--ink)}.h{display:flex;align-items:center;justify-content:space-between;padding:4px 8px 4px 16px;border-bottom:1px solid color-mix(in srgb,var(--tint) 14%,transparent);font-size:14px}.h button{min-height:44px;padding:0 16px;border:0;border-radius:10px;background:none;font-weight:600}.h button:hover{background:color-mix(in srgb,var(--tint) 12%,transparent)}.c :focus-visible{outline-color:var(--ac);outline-offset:-3px}pre{border-radius:0 0 27px 27px;margin:0;padding:12px 0;overflow:auto;font:14px/1.75 ui-monospace,Consolas,monospace}pre div{padding:0 16px;width:max-content;min-width:100%}pre div:hover{background:color-mix(in srgb,var(--tint) 7%,transparent)}i{display:inline-block;width:2ch;margin-inline-end:16px;text-align:end;font-style:normal;color:light-dark(#5b657e,#a6adb9);user-select:none;-webkit-user-select:none}u{text-decoration:none;color:var(--ink);user-select:none;-webkit-user-select:none}.o{color:var(--mu)}`,
  html: `<div class="c"><div class="h"><span></span><button type="button" aria-live="polite">複製指令</button></div><pre tabindex="0"></pre></div>`,
  mount() {
    const src = this.text || '$ git clone https://example.com/papercrane\n$ cd papercrane\n$ git log --oneline -1\na41c9e2 更新索引', L = src.split('\n'), shell = L.some(l => /^[$>] /.test(l)), b = this.$('button');
    this.$('pre').innerHTML = L.map((l, i) => { const m = l.match(/^([$>] )(.*)$/); return `<div class="${shell && !m ? 'o' : ''}"><i>${i + 1}</i>${m ? `<u>${Curio.esc(m[1])}</u>${Curio.esc(m[2])}` : Curio.esc(l)}</div>`; }).join('');
    // 有提示符號時只複製指令，略過輸出結果
    const clean = shell ? L.filter(l => /^[$>] /.test(l)).map(l => l.slice(2)).join('\n') : src;
    Curio.steady(b, `已複製 ${clean.split('\n').length} 行`, '複製失敗'); b.onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(clean); } catch { ok = false; } b.textContent = ok ? `已複製 ${clean.split('\n').length} 行` : '複製失敗'; this.later(() => { b.textContent = '複製指令'; }, 1800); this.emit('copy', { text: clean }); };
  },
  update() { this.$('.h span').textContent = this.p('heading'); }
});
