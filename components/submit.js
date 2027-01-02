// <curio-submit label="送出訂單" fail>  載入按鈕；載入圈直接畫成勾或叉；可把 el.task 設成非同步函式；icon 是平時的圖示，可寫名字或 SVG path
Curio.ui('submit', {
  props: { label: '送出訂單', done: '已送出', icon: 'M21 3 10 14M21 3l-7 18-4-7-7-4z', fail: false },
  css: `:host{text-align:center}.b{min-width:192px;height:58px;font-size:18px}.swap svg{width:24px;height:24px}.ring{fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.b[data-s=done]{--ac:#7df0a8}.b[data-s=fail]{--ac:var(--bad)}
circle{stroke-dasharray:63;stroke-dashoffset:44;transform-origin:center;transition:stroke-dashoffset .35s}[data-s=busy] circle{animation:s .9s linear infinite}[data-s=done] circle,[data-s=fail] circle{stroke-dashoffset:0}@keyframes s{to{transform:rotate(1turn)}}.ring path{stroke-dasharray:22;stroke-dashoffset:22;transition:stroke-dashoffset .3s .25s;visibility:hidden}[data-s=done] .ok,[data-s=fail] .no{stroke-dashoffset:0;visibility:visible}`,
  html: el => `<button class="b" type="button" data-s="idle">${Curio.swap([Curio.icon(el.p('icon')), '<svg class="ring" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path class="ok" d="M7.5 12.5l3 3 6-6.5"/><path class="no" d="M8.5 8.5l7 7M15.5 8.5l-7 7"/></svg>'])}<span class="t" aria-live="polite"></span></button>`,
  mount() {
    const b = this.$('.b'), t = this.$('.t'), face = this.$('.swap'), FAIL = '失敗，再試一次', set = (s, x) => { b.dataset.s = s; t.textContent = x; Curio.swap(face, s === 'idle' ? 0 : 1); b.setAttribute('aria-busy', s === 'busy'); }; this.set = set;
    // 寬度取最長的那句，換字時不變寬
    this.fit = () => { const now = t.textContent; b.style.minWidth = ''; const w = Math.max(...[this.p('label'), '處理中', this.p('done'), FAIL].map(x => { t.textContent = x; return b.offsetWidth; })); t.textContent = now; b.style.minWidth = w + 'px'; };
    b.onclick = async () => {
      if (b.dataset.s === 'busy' || b.dataset.s === 'done') return; set('busy', '處理中');
      // 沒有指定 task 時，用 1.6 秒的假工作示範
      try { await (this.task ? this.task() : new Promise((ok, no) => this.later(this.p('fail') ? no : ok, 1600))); set('done', this.p('done')); this.emit('done', {}); this.later(() => set('idle', this.p('label')), 2200); } catch { set('fail', FAIL); this.emit('fail', {}); }
    };
  },
  update() { this.fit(); if (this.$('.b').dataset.s === 'idle') this.set('idle', this.p('label')); }
});
