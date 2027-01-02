// <curio-affix offset="0" label="章節導覽列" active>  吸頂圖釘；捲過就釘住、離開容器就放開，以 IntersectionObserver 偵測且版面不跳動；把內容放進標籤就能釘在所在的容器裡；事件 change（detail: { pinned }）；el.text 換標題，el.items = [段落文字, …]
{
const own = el => [...el.children].some(c => c.localName !== 'script');
Curio.ui('affix', {
  props: { offset: 0, label: '章節導覽列', active: true },
  css: `:host{--w:380px;--af-h:48px}
.vp{height:220px;overflow-y:auto;border:1px solid var(--ln);border-radius:12px;background:var(--sf);padding:12px 16px;display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
.vp:focus-visible{outline-offset:-3px}
.intro,.outro,.body p{padding:12px;border-radius:12px;background:color-mix(in srgb,var(--tint) 5%,transparent);border:1px solid color-mix(in srgb,var(--tint) 8%,transparent);font-size:14px;line-height:1.65;color:var(--mu)}
.zone{position:relative;display:grid;gap:12px}
.sentinel{height:1px;width:100%;pointer-events:none}
.hold{height:var(--af-h);position:relative}
.bar{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:var(--af-h);padding:0 16px;border-radius:12px;border:1px solid var(--ln);background:light-dark(rgb(255 255 255/.9),rgb(32 34 44/.9));color:var(--ink);font-weight:650;transition:border-color .18s var(--ez),box-shadow .18s var(--ez),background .18s var(--ez)}
.bar.sticky{position:sticky;top:var(--af-off,0px);z-index:2}
.bar.pinned{border-color:var(--ac);background:light-dark(#fff,rgb(44 48 64/.96));box-shadow:var(--rim),var(--lift)}
.title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bar>:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.badge{flex:none;font-size:12px;font-weight:600;padding:4px 8px;border-radius:99px;background:color-mix(in srgb,var(--tint) 12%,transparent);color:var(--mu);white-space:nowrap;line-height:1.25}
.bar.pinned .badge{background:var(--ac);color:var(--on)}
.zone,.hold{min-width:0;grid-template-columns:minmax(0,1fr)}.body{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
.empty{padding:20px 12px;text-align:center;color:var(--mu);font-size:14px}`,
  html: el => {
    if (own(el)) return `<style>:host{position:sticky;top:var(--af-off);z-index:20;max-width:none}:host(:not([active])){position:static}</style><slot></slot>`;
    const D = el.items ?? [
      '第一節：元件預設維持安靜外觀，只在捲動跨過容器頂部時切換固定態。',
      '第二節：外層預留固定高度佔位盒，切換釘住時不會推動下方文字。',
      '第三節：狀態判斷只依賴頂部與底部哨兵的 IntersectionObserver，不在 scroll 事件量尺寸。',
      '第四節：繼續往下捲至容器尾端後，導覽列將自然跟隨容器離開視窗並解除釘住。'
    ];
    const esc = Curio.esc;
    return `<div class="vp" tabindex="0" role="region" aria-label="吸頂示範捲動區">
      <div class="intro">前導段落：往下捲動，觀察上方標題列何時釘住並保持版面不跳動。</div>
      <div class="zone">
        <div class="sentinel s-top" aria-hidden="true"></div>
        <div class="hold">
          <div class="bar sticky">
            <span class="title"></span>
            <span class="badge" role="status">未釘住</span>
          </div>
        </div>
        <div class="body">
          ${D.length ? D.map(t => `<p>${esc(String(t ?? ''))}</p>`).join('') : '<div class="empty">目前沒有章節內容</div>'}
        </div>
        <div class="sentinel s-end" aria-hidden="true"></div>
      </div>
      <div class="outro">後續段落：已經離開吸頂容器，上方的標題列不再停駐。</div>
    </div>`;
  },
  mount() {
    // 標籤裡的內容可能在元件建立之後才加入，出現或拿掉時重畫
    const was = own(this), mo = new MutationObserver(() => { if (own(this) !== was) this.redraw(); });
    mo.observe(this, { childList: true });
    this.ends.push(() => mo.disconnect());
    if (was) {
      this.classList.remove('pane');
      let io = null, pinned = false;
      const tell = next => { if (next === pinned) return; pinned = next; this.toggleAttribute('data-pinned', pinned); this.emit('change', { pinned }); };
      this.ends.push(() => io?.disconnect());
      // 釘住時上緣會比觀察範圍高 1px，所以可見比例小於 1
      this.sync = () => {
        const off = Math.max(0, this.p('offset'));
        this.style.setProperty('--af-off', `${off}px`); io?.disconnect(); if (!this.p('active')) return tell(false);
        io = new IntersectionObserver(([e]) => tell(e.intersectionRatio < 1 && e.boundingClientRect.top <= off + 1 && e.boundingClientRect.bottom > off), { rootMargin: `-${off + 1}px 0px 0px 0px`, threshold: [0, 1] });
        io.observe(this);
      };
      return;
    }
    const vp = this.$('.vp'), bar = this.$('.bar'), titleEl = this.$('.title');
    const badge = this.$('.badge'), sTop = this.$('.s-top'), sEnd = this.$('.s-end');
    let topOut = false, endIn = true, pinned = false;

    const updatePinned = () => {
      const next = this.p('active') && topOut && endIn;
      if (next === pinned) return;
      pinned = next;
      bar.classList.toggle('pinned', pinned);
      badge.textContent = pinned ? '已釘住' : '未釘住';
      this.emit('change', { pinned });
    };

    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.target === sTop) {
          topOut = !e.isIntersecting && e.boundingClientRect.top <= (e.rootBounds?.top ?? 0) + this.p('offset') + 2;
        } else if (e.target === sEnd) {
          endIn = e.isIntersecting || e.boundingClientRect.bottom > (e.rootBounds?.top ?? 0) + 48;
        }
      }
      updatePinned();
    }, { root: vp, threshold: 0 });

    io.observe(sTop);
    io.observe(sEnd);
    this.ends.push(() => io.disconnect());

    this.sync = () => {
      const active = this.p('active');
      const offset = Math.max(0, this.p('offset'));
      bar.classList.toggle('sticky', active);
      bar.style.setProperty('--af-off', offset + 'px');
      titleEl.textContent = this.text !== undefined ? this.text : this.p('label');
      updatePinned();
    };
  },
  update() { this.sync(); }
});
}
