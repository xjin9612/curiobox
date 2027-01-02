// <curio-divider orientation="horizontal" variant="solid" align="center" label="基本資料">  分隔線；支援水平／垂直、實線／虛線／漸隱，以及可選標題與對齊位置；el.text 可換標題
Curio.ui('divider', {
  props: { orientation: 'horizontal', variant: 'solid', align: 'center', label: '基本資料' },
  css: `:host{--w:360px;--dv-color:light-dark(rgb(18 28 56/.2),rgb(255 255 255/.26));--dv-ink:var(--mu)}
.dv{display:flex;align-items:center;gap:12px;width:100%;color:var(--dv-ink);font-size:14px;font-weight:500}
.dv i{flex:1;height:0;border:0;border-top:1px solid var(--dv-color)}
.dv.dashed i{border-top-style:dashed}
.dv.fade i{border-top:0;height:1px;background:linear-gradient(90deg,transparent,var(--dv-color))}
.dv.fade i:last-child{background:linear-gradient(90deg,var(--dv-color),transparent)}
.dv.nolbl i{flex:1}
.dv.fade.nolbl i:first-child{background:linear-gradient(90deg,transparent,var(--dv-color),transparent)}
.dv.fade.nolbl i:last-child{display:none}
.dv.start i:first-child{flex:0 0 18px}
.dv.end i:last-child{flex:0 0 18px}
.dv i{min-width:16px}.dv .t{flex:0 1 auto;text-align:center;text-wrap-style:balance;line-height:1.4}
.dv.vertical{flex-direction:column;width:auto;min-height:110px;margin:0 auto;gap:12px}
.dv.vertical i{width:0;height:auto;min-height:20px;border-top:0;border-left:1px solid var(--dv-color)}
.dv.vertical.dashed i{border-left-style:dashed}
.dv.vertical.fade i{border-left:0;width:1px;height:auto;background:linear-gradient(180deg,transparent,var(--dv-color))}
.dv.vertical.fade i:last-child{background:linear-gradient(180deg,var(--dv-color),transparent)}
.dv.vertical.fade.nolbl i:first-child{background:linear-gradient(180deg,transparent,var(--dv-color),transparent)}
.dv.vertical.start i:first-child{flex:0 0 16px}
.dv.vertical.end i:last-child{flex:0 0 16px}
.dv.vertical .t{writing-mode:horizontal-tb}`,
  html: `<div class="dv" role="separator"><i aria-hidden="true"></i><span class="t"></span><i aria-hidden="true"></i></div>`,
  update() {
    const dv = this.$('.dv'), t = this.$('.t');
    const ori = this.p('orientation') === 'vertical' ? 'vertical' : 'horizontal';
    const variant = ['solid', 'dashed', 'fade'].includes(this.p('variant')) ? this.p('variant') : 'solid';
    const align = ['start', 'center', 'end'].includes(this.p('align')) ? this.p('align') : 'center';
    const label = this.text !== undefined ? this.text : this.p('label');
    dv.className = `dv ${ori} ${variant} ${align}${label ? '' : ' nolbl'}`;
    dv.setAttribute('aria-orientation', ori);
    if (label) dv.setAttribute('aria-label', label); else dv.removeAttribute('aria-label');
    t.textContent = label;
    t.hidden = !label;
  }
});
