// <curio-callout>  提示橫幅；五種語意用淡底色、圖示與文字分辨，支援展開細節、主動作與關閉重開；props: tone(info/tip/warn/danger/ok)、heading、action、detail（展開才看得到的細節）、dismissible；el.text 為內文；事件 action、dismiss
Curio.ui('callout', {
  props: { detail: '', tone: 'warn', heading: '憑證將於 7 天後到期', action: '立即更新', dismissible: true },
  css: `:host{--w:560px}.box{--tx:light-dark(oklch(from var(--t) min(l,.42) c h),oklch(from var(--t) max(l,.85) c h));position:relative;display:grid;grid-template-columns:auto 1fr auto;gap:12px 12px;padding:16px 16px 16px 16px;border-radius:12px;border:1px solid color-mix(in srgb,var(--t) 42%,transparent);background:light-dark(color-mix(in srgb,var(--t) 12%,var(--sf)),color-mix(in srgb,var(--t) 8%,transparent))}.ic{color:var(--tx);padding-top:4px}.box>.x{margin:-10px -8px 0 0}.hd{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.hd b{font-size:15px}.tag{font-size:12px;font-weight:700;padding:4px 8px;border-radius:99px;background:color-mix(in srgb,var(--t) 13%,transparent);color:var(--tx);line-height:1.25}.body p{margin-top:4px;font-size:14px;color:var(--ink)}.acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center}.acts .b{min-height:44px;padding:0 16px;font-size:14px}.more{border:0;background:none;color:color-mix(in srgb,var(--ink) 80%,var(--mu));font-size:14px;min-height:44px;padding:0 8px;text-decoration:underline;text-underline-offset:3px}.more:hover{color:var(--ink)}.det{margin-top:8px;padding:12px 12px;border-radius:10px;background:color-mix(in srgb,var(--well) 20%,transparent);font-size:13px;color:var(--mu)}.reopen{min-height:44px;padding:0 16px;border:1px dashed var(--ln);border-radius:12px;background:none;color:var(--mu);width:100%}.reopen:hover{color:var(--ink);background:var(--sf)}`,
  html: el => {
    const T = {
      info: ['資訊', '#6fa8ff', 'info'],
      tip: ['提示', '#a78bfa', 'star'],
      warn: ['注意', '#ffbe55', 'M12 4 3 20h18zM12 10v4M12 17h.01'],
      danger: ['警告', '#ff7b72', 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM9 9l6 6M15 9l-6 6'],
      ok: ['完成', '#57d19f', 'check']
    };
    const [label, color, icon] = T[el.p('tone')] || T.info;
    const text = el.text || '更新後會自動重新載入所有連線，無須手動重啟。';
    const more = el.p('detail') || (el.hasAttribute('heading') || el.text ? '' : '若錯過到期日，對外請求將回傳驗證失敗錯誤。建議提前於維護時段更新。');
    const esc = Curio.esc;
    return `<div class="box" role="note"><span class="ic">${Curio.icon(icon)}</span><div class="body"><div class="hd"><span class="tag">${label}</span><b>${esc(el.p('heading'))}</b></div><p>${esc(text)}</p><div class="det" hidden>${esc(more)}</div><div class="acts">${el.p('action') ? `<button class="b" type="button" data-act>${esc(el.p('action'))}</button>` : ''}${more ? '<button class="more" type="button" aria-expanded="false">檢視細節</button>' : ''}</div></div>${el.p('dismissible') ? `<button class="x" type="button" aria-label="關閉提示">${Curio.icon('M7 7l10 10M17 7L7 17')}</button>` : ''}</div><button class="reopen" type="button" hidden>已關閉，點此重新顯示提示</button>`;
  },
  mount() {
    const T = { info: '#6fa8ff', tip: '#a78bfa', warn: '#ffbe55', danger: '#ff7b72', ok: '#57d19f' };
    this.$('.box').style.setProperty('--t', T[this.p('tone')] || T.info);
    const box = this.$('.box'), det = this.$('.det'), more = this.$('.more'), reopen = this.$('.reopen'), close = this.$('.x'), act = this.$('[data-act]');
    if (act) act.onclick = () => this.emit('action', { tone: this.p('tone'), heading: this.p('heading') });
    if (more) more.onclick = () => { const open = det.hidden; det.hidden = !open; more.setAttribute('aria-expanded', open); more.textContent = open ? '收合細節' : '檢視細節'; };
    if (close) close.onclick = () => { box.hidden = true; reopen.hidden = false; reopen.focus({ preventScroll: true }); this.emit('dismiss', { heading: this.p('heading') }); };
    reopen.onclick = () => { box.hidden = false; reopen.hidden = true; close?.focus({ preventScroll: true }); };
  }
});
