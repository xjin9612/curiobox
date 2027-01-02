// <curio-dialog label="編輯名稱" heading="專案名稱" recede="main">  對話框；從按鈕長出來，關閉時收回去；recede 選用，寫要跟著縮小的那一塊；事件 close，detail.value
// 內容要自己寫就放進標籤裡。還有下一步時不要再疊一個對話框，在同一個框裡換頁：<section data-page="配送">…<button data-go="付款方式">付款方式</button></section><section data-page="付款方式">…<button data-back>好了</button></section>；data-done 是完成並關上，事件 page（detail.page）、close（detail.ok）
// 填過的內容會留著，返回時焦點回到原本的按鈕；Esc 先回上一頁。加 guard 時，改過還沒存就要關，會在同一個框裡先問；pages 看示範
// 刪除用：note 寫後果，match 寫要輸入一樣的名稱才能按，act 是按鈕上的動作，例如 <curio-dialog label="刪除專案" heading="刪除「河岸電影夜」" note="12 張照片會一起刪掉" match="河岸電影夜">；close 的 detail.ok 是有沒有執行
Curio.ui('dialog', {
  props: { label: '編輯名稱', heading: '專案名稱', note: '', match: '', act: '刪除', pages: false, guard: false },
  css: `:host{text-align:center}dialog{width:min(400px,calc(100vw - 32px));padding:27px;border-radius:28px;text-align:start}form{opacity:calc(var(--p,1)*2 - 1)}h3{font-size:20px;margin-bottom:16px}input{width:100%;height:50px;padding:0 16px;border:1.5px solid var(--ed);border-radius:12px;background:var(--sf)}.r{display:flex;justify-content:flex-end;gap:12px;margin-top:20px}.o small{display:block;margin-top:12px}dialog:has(.own){padding:12px 12px 20px}.own{opacity:calc(var(--p,1)*2 - 1)}.hd{display:flex;align-items:center;gap:4px;min-height:44px}.hd h3{flex:1;min-width:0;margin:0 0 0 12px}.hd .bk:not([hidden])+h3{margin-inline-start:4px}.bd{display:grid;padding:12px 12px 0;max-height:min(70dvh,560px);overflow:auto}${Curio.pages.css}`,
  html: el => {
    const own = el.p('pages') || [...el.children].some(n => n.localName !== 'script'), top = own ? '<div class="o"><button class="b" type="button"></button></div>' : `<div class="o"><button class="b" type="button"></button><small aria-live="polite">目前名稱：<span class="v">觀測站</span></small></div>`;
    return `${top}<dialog aria-labelledby="h">${own ? `<div class="own"><div class="hd"><button class="x bk" type="button" aria-label="返回" hidden>${Curio.icon('left')}</button><h3 id="h"></h3><button class="x cl" type="button" aria-label="關閉">${Curio.icon('close')}</button></div><div class="bd pgs"><slot>${el.p('pages') ? Curio.pages.demo : ''}</slot></div></div>` : `<form method="dialog"><h3 id="h"></h3><input aria-labelledby="h" autocomplete="off"><div class="r"><button class="b q" value="">取消</button><button class="b" value="ok">儲存</button></div></form>`}</dialog>`;
  },
  mount() {
    const d = this.$('dialog'), b = this.$('.o .b'), i = this.$('input'), v = this.$('.v');
    const m = Curio.morph(this, d, { take: true });
    const outside = e => { const r = d.getBoundingClientRect(); return e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom); }, slot = this.$('.bd slot');
    if (slot) {
      const box = Curio.guard(this, slot), h = this.$('h3'), off = ok => m.shut(() => this.emit('close', { ok })), leave = async () => { if (await box.leave()) off(false); };
      const pg = Curio.pages(this, slot, { bk: this.$('.bk'), title: t => { h.textContent = t || this.p('heading'); }, done: () => off(true), scroll: this.$('.bd'), stack: true });
      b.onclick = () => { pg.reset(); box.mark(); m.open(b); this.$('.cl').focus({ preventScroll: true }); }; this.$('.cl').onclick = leave; Curio.escape(d, () => { if (!pg.back()) leave(); }); d.onpointerdown = e => { if (outside(e)) leave(); };
      return;
    }
    // 內容比元件晚一步載入時，換成放得下內容的樣子
    const mo = new MutationObserver(() => { if ([...this.children].some(n => n.localName !== 'script')) this.redraw(); }); mo.observe(this, { childList: true }); this.ends.push(() => mo.disconnect());
    b.onclick = async () => { if (this.p('note') || this.p('match')) { const act = this.p('act'), ok = await Curio.sure(this, b, { title: this.p('heading'), note: this.p('note'), match: this.p('match'), act }); this.$('.o small').textContent = ok ? `已${act}` : `沒有${act}`; this.emit('close', { ok, value: this.p('match') }); return; } i.value = v.textContent; m.open(b); i.select(); };
    const shut = ok => m.shut(() => { if (ok && i.value.trim()) v.textContent = i.value.trim(); this.emit('close', { value: v.textContent }); });
    this.$('form').onsubmit = e => { e.preventDefault(); shut(e.submitter?.value === 'ok'); }; d.oncancel = e => { e.preventDefault(); shut(false); };
    i.onkeydown = e => { if (e.key === 'Enter' && !Curio.typing(e)) { e.preventDefault(); shut(true); } };
    d.onpointerdown = e => { if (outside(e)) shut(false); };
  },
  update() { if (this.p('pages') !== !!this.$('.own') && !this.children.length) return this.redraw(); const risky = !!(this.p('note') || this.p('match')); this.$('.o .b').classList.toggle('bad', risky); if (risky && this.$('.v')) this.$('.o small').textContent = '\u200b'; this.$('.o .b').textContent = this.p('label'); this.$('h3').textContent = this.p('heading'); }
});
