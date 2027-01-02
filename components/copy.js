// <curio-copy text="…" label="複製連結">  複製按鈕；複製後露出內容開頭，確認沒有複製錯；事件 copied
Curio.ui('copy', {
  props: { text: 'https://example.com/papercrane', label: '複製連結' },
  css: `:host{text-align:center}.b{width:min(280px,100%);height:58px;overflow:hidden;padding:0 16px}.t{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.t.code{font:14px ui-monospace,Consolas,monospace}.in{animation:u .18s var(--ez)}@keyframes u{from{opacity:0;transform:translateY(8px)}}`,
  html: `<button class="b q" type="button">${Curio.swap([Curio.icon('copy'), Curio.icon('check'), Curio.icon('info')])}<span class="t" role="status"></span></button>`,
  mount() {
    const face = this.$('.swap'), t = this.$('.t'), put = (i, text, code) => { Curio.swap(face, i); if (t.textContent === text) return; t.textContent = text; t.className = code ? 't code' : 't'; t.offsetWidth; t.classList.add('in'); };
    this.rest = () => put(0, this.p('label'));
    this.$('.b').onclick = async () => { const s = this.p('text'); let ok = true; try { await navigator.clipboard.writeText(s); } catch { ok = false; } if (ok) put(1, s.replace(/^https?:\/\//, ''), true); else put(2, '瀏覽器不允許複製'); clearTimeout(this.t); this.t = this.later(this.rest, 2200); if (ok) this.emit('copied', { text: s }); };
  },
  update() { this.rest(); this.$('.t').classList.remove('in'); }
});
