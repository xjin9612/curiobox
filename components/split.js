// <curio-split ratio="50" vertical>  分割面板；拖到邊緣會收合，雙擊回到原本比例；插槽 a、b
Curio.ui('split', {
  solid: true,
  props: { ratio: 50, vertical: false },
  css: `:host{--w:560px}.card{display:flex;height:214px;overflow:hidden}.v{flex-direction:column}.p{overflow:auto;flex:none}.a{flex-basis:calc((100% - 14px)*var(--r)/100)}.z{flex:1}.s{flex:none;position:relative;width:14px;background:var(--sf2);cursor:col-resize;touch-action:none;border:0}.v .s{width:auto;height:14px;cursor:row-resize}.s::before{content:"";position:absolute;inset:0;margin:auto;width:4px;height:40px;border-radius:2px;background:var(--ed)}.v .s::before{width:40px;height:4px}.s::after{content:"";position:absolute;inset:0 -15px}.v .s::after{inset:-15px 0}.s:hover,.s.on{background:var(--ac)}.s:hover::before,.s.on::before{background:var(--on)}.s:focus-visible{outline-offset:-3px;outline-color:var(--ink)}
.t{transition:flex-basis .25s var(--ez)}.in{padding:16px 16px;min-width:150px}.in b{display:block}ul li{padding:4px 0}`,
  html: `<div class="card"><div class="p a" id="a"><slot name="a"><div class="in"><b>檔案</b><ul><li>index.html</li><li>catalog.js</li><li>README.md</li></ul></div></slot></div><div class="s" role="separator" tabindex="0" aria-controls="a" aria-label="調整兩側大小" aria-valuemin="0" aria-valuemax="100"></div><div class="p z"><slot name="b"><div class="in"><b>預覽</b><p>拖動中間的分隔線。拖到最旁邊會收合，雙擊恢復。</p></div></slot></div></div>`,
  mount() {
    const box = this.$('.card'), s = this.$('.s'), a = this.$('.a'); let r = 50, on = false, at = null; const M = Curio.mover(this);
    this.put = (v, soft) => { r = Math.max(0, Math.min(100, v)); a.classList.toggle('t', !!soft); box.style.setProperty('--r', r); s.setAttribute('aria-valuenow', Math.round(r)); };
    const ratio = e => { const b = box.getBoundingClientRect(), v = this.p('vertical'); return ((v ? e.clientY - b.top : e.clientX - b.left) - 7) / ((v ? b.height : b.width) - 14) * 100; };
    s.onpointerdown = e => { on = true; at = [e.clientX, e.clientY]; s.setPointerCapture(e.pointerId); Curio.grip(s, e.pointerId, () => { on = false; s.classList.remove('on'); }); s.classList.add('on'); }; s.onpointermove = e => { if (!on || at && Math.hypot(e.clientX - at[0], e.clientY - at[1]) < 3) return; const v = ratio(e); this.put(v < 14 ? 0 : v > 86 ? 100 : v, v < 14 || v > 86); };
    s.onpointerup = s.onpointercancel = e => { if (!on) return; on = false; s.classList.remove('on'); this.emit('resize', { ratio: r }); if (e.type !== 'pointerup' || !at || Math.hypot(e.clientX - at[0], e.clientY - at[1]) > 4) return; s.focus({ preventScroll: true }); const v = this.p('vertical'); M.keys(() => s, '分隔線', v ? [['up', '往上', 'ArrowUp'], ['down', '往下', 'ArrowDown'], ['恢復', '恢復原本比例', 'Enter']] : [['left', '往左', 'ArrowLeft'], ['right', '往右', 'ArrowRight'], ['恢復', '恢復原本比例', 'Enter']]); }; s.ondblclick = () => this.put(this.p('ratio'), true);
    s.onkeydown = e => { const n = { ArrowLeft: r - 5, ArrowUp: r - 5, ArrowRight: r + 5, ArrowDown: r + 5, Home: 0, End: 100, Enter: this.p('ratio') }[e.key]; if (n !== undefined) { e.preventDefault(); this.put(n, true); } };
  },
  update() { const v = this.p('vertical'); this.$('.card').classList.toggle('v', v); this.$('.s').setAttribute('aria-orientation', v ? 'horizontal' : 'vertical'); this.put(this.p('ratio'), true); }
});
