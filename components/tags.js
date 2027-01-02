// <curio-tags value="設計,前端">  標籤輸入；貼上用逗號分隔的文字會自動拆開；事件 change，detail.tags
Curio.ui('tags', {
  form: el => [...el.list],
  props: { value: '設計,前端', label: '標籤' },
  css: `label{display:block;font-weight:600;margin-bottom:8px}.w{display:flex;flex-wrap:wrap;gap:8px;padding:8px;min-height:60px;border:1.5px solid var(--ed);border-radius:12px;background:var(--sf);cursor:text}.w:focus-within{outline:3px solid var(--ac);outline-offset:1px}ul{display:contents}li{display:flex;align-items:center;height:44px;padding-inline-start:16px;border-radius:99px;background:var(--sf2);animation:p .2s var(--ez)}li.at{background:var(--ink);color:var(--on)}@keyframes p{from{scale:.6;opacity:0}}li button{width:44px;height:44px;border:0;background:none;padding:0}input{flex:1 1 170px;min-width:0;height:44px;padding:0 8px;border:0;background:none;outline:0}small{display:block;margin-top:8px}`,
  html: `<label for="i"></label><div class="w"><ul></ul><input id="i" enterkeyhint="enter" autocomplete="off" placeholder="輸入後按 Enter"></div><small role="status">試試貼上「React, 動畫、測試」</small>`,
  mount() {
    const i = this.$('input'), ul = this.$('ul'), say = this.$('small'); let armed = false; this.list = this.p('value').split(/[,，、]/).map(s => s.trim()).filter(Boolean);
    const draw = () => { ul.innerHTML = this.list.map((t, n) => `<li class="${armed && n === this.list.length - 1 ? 'at' : ''}">${Curio.esc(t)}<button type="button" data-n="${n}" aria-label="移除${Curio.esc(t)}">×</button></li>`).join(''); }, out = () => this.emit('change', { tags: [...this.list] });
    const add = s => { const all = s.split(/[,，、;；\n\t]+/).map(x => x.trim()).filter(Boolean), nw = [...new Set(all)].filter(x => !this.list.includes(x)); armed = false; this.list.push(...nw); draw(); say.textContent = nw.length ? `加了 ${nw.length} 個` + (all.length > nw.length ? '，重複的略過' : '') : '這個已經有了'; if (nw.length) out(); };
    this.fill = v => { this.list = (Array.isArray(v) ? v : String(v ?? '').split(/[,，、]/)).map(s => String(s).trim()).filter(Boolean); armed = false; draw(); };
    i.onkeydown = e => { if (Curio.typing(e)) return; if ((e.key === 'Enter' || e.key === ',') && i.value.trim()) { e.preventDefault(); add(i.value); i.value = ''; } else if (e.key === 'Backspace' && !i.value && this.list.length) { if (armed) { say.textContent = `移除了「${this.list.pop()}」`; armed = false; out(); } else { armed = true; say.textContent = '再按一次退格就移除'; } draw(); } else if (armed) { armed = false; draw(); } };
    i.onpaste = e => { const t = e.clipboardData.getData('text'); if (/[,，、;；\n\t]/.test(t)) { e.preventDefault(); add(t); } }; ul.onclick = e => { const b = e.target.closest('button'); if (b) { this.list.splice(+b.dataset.n, 1); draw(); out(); i.focus(); } }; this.$('.w').onclick = e => { if (e.target.className === 'w') i.focus(); }; draw();
  },
  update() { const v = this.getAttribute('value'); if (this.was !== undefined && this.was !== v) this.fill(v); this.was = v; this.$('label').textContent = this.p('label'); }
});
