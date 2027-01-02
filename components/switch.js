// <curio-switch label="公開頁面" checked>  開關；點一下或拖著滑塊切換；look 選款式（looks/switch/），文字寫在標籤裡或 label，only 只留開關；busy 等待確認，停在中間；disabled；el.task = 非同步函式會自動等它，失敗就回原位；沒選款式、沒給 task 也不在表單裡時，示範等待 0.9 秒；事件 change、fail
Curio.ui('switch', {
  form: el => el.p('checked') ? el.getAttribute('value') ?? 'on' : null,
  props: { label: '公開頁面', checked: false, only: false, busy: false, disabled: false },
  css: `.o{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;align-content:center;gap:16px;width:100%;min-height:64px;padding:12px 20px;text-align:start}.o i{position:relative;width:60px;height:34px;margin-block:calc((1lh - 34px)/2);border-radius:12px;background:var(--ed);transition:background-color .2s}.o i::after{content:"";position:absolute;left:4px;top:4px;width:26px;height:26px;border-radius:50%;background:#fff;transition:translate .24s var(--ez)}.o[aria-checked=true] i{background:var(--ac)}.o[aria-checked=true] i::after{translate:26px 0}.o[aria-busy=true] i::after{translate:13px 0;animation:b 1s ease-in-out infinite}@keyframes b{50%{scale:.72}}.o:disabled{opacity:.5;cursor:not-allowed}small{display:block;margin-top:8px;min-height:21px}
/* 有款式時的骨架：--at 從 0（關）到 1（開），等待時是 .5，拖動時跟著手指；款式用它決定滑塊位置與顏色，並自己訂 --at 的過渡 */
:host([look]){display:inline-block;width:auto;max-width:100%;vertical-align:middle}.k{--at:0;display:inline-flex;align-items:center;justify-content:space-between;gap:16px;width:100%;min-width:44px;min-height:44px;padding:0;border:0;background:none;font-size:16px;line-height:1.4;text-align:start;touch-action:pan-y;user-select:none;-webkit-user-select:none}.k[aria-checked=true]{--at:1}.k[aria-busy=true]{--at:.5;cursor:progress}.k.drag{transition:none!important;cursor:grabbing}.k:disabled{cursor:not-allowed}.k .t{min-width:0}.k .tr{position:relative;isolation:isolate;flex:none}.k .th{position:absolute}.k:focus-visible{outline:0}`,
  html: el => el.skin
    ? `<button class="k" type="button" role="switch"><span class="t"><slot><span class="n"></span></slot></span><span class="tr" aria-hidden="true"><span class="th"></span></span></button><span class="sr" role="status"></span>`
    : `<button class="card o" type="button" role="switch"><span class="n"></span><i></i></button><small role="status"></small>`,
  mount() {
    this.fill = v => this.toggleAttribute('checked', v === true || !!v && v !== 'off' && v !== 'false');
    const b = this.$('button'), note = this.$('[role=status]'), tr = this.$('.tr'); let from = 0, at = 0, moved = false;
    const flip = async () => {
      if (b.getAttribute('aria-busy') === 'true') return; const to = !this.p('checked'); let ok = true;
      if (this.task || !this.skin && !this.form) {
        this.wait = true; this.update(); note.textContent = '等待確認';
        try { await (this.task ? this.task(to) : new Promise(r => this.later(r, 900))); } catch (error) { ok = false; this.emit('fail', { error }); }
        this.wait = false;
      }
      if (ok) { this.toggleAttribute('checked', to); this.emit('change', { checked: to }); } else { this.update(); if (tr) Curio.move(tr, [0, -4, 4, -2, 0].map(x => ({ translate: x + 'px 0' })), { duration: 260 }); }
      note.textContent = !ok ? '沒有成功，維持原本設定' : this.skin && !this.task ? '' : to ? '已開啟' : '已關閉';
    };
    // 拖過之後瀏覽器仍會送出一次點擊；鍵盤觸發的點擊 detail 是 0
    b.onclick = e => { if (moved && e.detail) { moved = false; return; } flip(); };
    if (tr) Curio.drag(b, {
      start: () => { moved = false; if (b.disabled || b.getAttribute('aria-busy') === 'true') return false; from = at = +this.p('checked'); },
      move: (e, dx) => { if (!moved && Math.abs(dx) < 5) return; moved = true; at = Curio.clamp(from + dx / Math.max(20, tr.offsetWidth - this.$('.th').offsetWidth), 0, 1); b.classList.add('drag'); b.style.setProperty('--at', at); },
      end: e => { if (!moved) return; b.classList.remove('drag'); b.style.removeProperty('--at'); if (e.type !== 'pointercancel' && at > .5 !== this.p('checked')) flip(); }
    });
  },
  update() { const b = this.$('button'); b.setAttribute('aria-checked', this.p('checked')); b.setAttribute('aria-busy', !!this.wait || this.p('busy')); b.disabled = this.p('disabled'); this.$('.n').textContent = this.p('label'); this.$('.t')?.classList.toggle('sr', this.p('only')); }
});
