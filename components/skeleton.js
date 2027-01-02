// <curio-skeleton loading>內容</curio-skeleton>  骨架屏；照實際內容的位置和大小蓋上色塊，載入完不會跳動
Curio.ui('skeleton', {
  props: { loading: false },
  css: `.w{position:relative}.c{transition:opacity .25s}.on .c{opacity:0}.k{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .25s}.on .k{opacity:1}.k i{position:absolute;border-radius:8px;background:color-mix(in srgb,var(--tint) 24%,transparent);animation:p 1.5s ease-in-out infinite;animation-delay:var(--d)}@keyframes p{50%{opacity:.45}}
.demo{display:grid;grid-template-columns:56px 1fr;gap:4px 16px;padding:20px}.demo svg{width:56px;height:56px;grid-row:span 2}.demo b{font-size:17px}.demo p{grid-column:1/-1;padding-top:8px}.r{margin-top:12px}`,
  html: `<div class="w"><div class="c"><slot><div class="card demo"><svg viewBox="0 0 56 56" data-k aria-hidden="true"><circle cx="28" cy="28" r="28" fill="#5cc8ae"/><path d="M14 38 24 22l7 9 5-6 8 13z" fill="#fff"/></svg><b data-k>松林步道</b><small data-k>來回 6.2 公里，約 3 小時</small><p data-k>前段平緩，過了木橋開始爬升，山頂可以看到整片海岸。</p></div></slot></div><div class="k" aria-hidden="true"></div></div><button class="b q r" type="button">重新載入</button>`,
  mount() {
    this.$('.r').onclick = () => { this.setAttribute('loading', ''); this.later(() => this.removeAttribute('loading'), 2200); };
    this.draw = () => {
      const w = this.$('.w'), o = w.getBoundingClientRect(), s = this.$('slot').assignedElements(), list = s.length ? s.flatMap(e => e.children.length ? [...e.querySelectorAll('*')].filter(x => !x.children.length) : [e]) : this.$$('[data-k]');
      // 文字用 Range 取得每一行的實際範圍
      const rects = list.flatMap(e => { if (e.tagName === 'svg' || e.tagName === 'IMG') return [[e.getBoundingClientRect(), '50%']]; const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()].map(q => [q, '']); });
      this.$('.k').innerHTML = rects.map(([r, q], i) => `<i style="left:${r.left - o.left}px;top:${r.top - o.top + (q ? 0 : 3)}px;width:${r.width}px;height:${r.height - (q ? 0 : 6)}px;--d:${i * 90}ms;${q ? 'border-radius:' + q : ''}"></i>`).join('');
    };
  },
  update() { const on = this.p('loading'); if (on) this.draw(); this.$('.w').classList.toggle('on', on); this.$('.c').inert = on; this.$('.w').setAttribute('aria-busy', on); }
});
