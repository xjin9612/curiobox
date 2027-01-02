// <curio-peelcard>  捲角預覽卡片；游標靠近右下角時紙角連續捲起露出底層提示，點擊整張展開背面；el.items = [正面標籤, 正面標題, 正面摘要, 背面標題, 背面詳情]；事件 toggle，detail 有 open
Curio.ui('peelcard', {
  css: `:host{--w:340px}.cardbox{position:relative;display:grid;min-height:192px;border-radius:12px;overflow:hidden;border:1px solid var(--ln);background:linear-gradient(155deg,#1d2438,#111520);box-shadow:var(--lift);--peel:40px}.back{grid-area:1/1;min-width:0;gap:12px;padding:20px;display:flex;flex-direction:column;justify-content:space-between;background:radial-gradient(220px circle at 100% 100%,color-mix(in srgb,var(--ac) 30%,transparent),transparent 72%),#0f1320;color-scheme:dark;color:#fff}.back small{display:block;font-size:12px;color:var(--mu)}.back b{font-size:18px}.back p{font-size:14px;color:var(--ink);line-height:1.55}
.front{position:relative;grid-area:1/1;min-width:0;gap:12px;padding:20px;border:0;width:100%;height:100%;text-align:start;color:#1b1d24;background:linear-gradient(155deg,#f8f5ee,#eae3d5);display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;clip-path:polygon(0 0,100% 0,100% calc(100% - var(--peel)),calc(100% - var(--peel)) 100%,0 100%);transition:clip-path .28s var(--ez)}.front small{font-size:12px;color:#5a544a;font-weight:650}.front b{font-size:20px;line-height:1.3}.front p{font-size:14px;color:#4a453c}
.flap{position:absolute;right:0;bottom:0;width:var(--peel);height:var(--peel);pointer-events:none;background:linear-gradient(135deg,#e2dacb 0%,#fff 48%,#c4bcae 52%,transparent 52.5%);filter:drop-shadow(-3px -3px 6px rgb(0 0 0/.28));transition:width .28s var(--ez),height .28s var(--ez)}.cardbox.open .front{clip-path:polygon(0 0,100% 0,100% 0,0 0,0 0);pointer-events:none}.cardbox.open .flap{width:0;height:0;opacity:0}.cardbox.hover .front,.cardbox.hover .flap{transition-duration:90ms}.close{align-self:flex-start;min-height:44px;padding:0 16px;font-size:13px}`,
  html: el => {
    const D = el.items || ['秘密筆記', '為什麼介面要像紙一樣？', '靠近右下角輕輕捲起，點一下掀開整張。', '底層設計原則', '人類對「邊角露出東西」有天生好奇心，適度暗示比長篇說明更有效。'];
    const esc = Curio.esc;
    return `<div class="cardbox"><div class="back" inert><div><small>背面內容</small><b>${esc(D[3] || '')}</b></div><p>${esc(D[4] || '')}</p><button class="b q close" type="button">蓋回正面</button></div><button class="front" type="button" aria-expanded="false"><small>${esc(D[0] || '')}</small><div><b>${esc(D[1] || '')}</b><p>${esc(D[2] || '')}</p></div><small>點此掀開 ↗</small></button><span class="flap" aria-hidden="true"></span></div>`;
  },
  mount() {
    const box = this.$('.cardbox'), front = this.$('.front'), close = this.$('.close');
    let open = false;
    const setOpen = next => {
      open = next;
      box.classList.toggle('open', open); this.$('.back').inert = !open; front.inert = open;
      front.setAttribute('aria-expanded', open);
      this.emit('toggle', { open });
      if (open) close.focus(); else front.focus();
    };
    box.onpointermove = e => {
      if (open || e.pointerType === 'touch' || Curio.calm.matches) return;
      const r = box.getBoundingClientRect();
      const dist = Math.hypot(r.right - e.clientX, r.bottom - e.clientY);
      const peel = Math.round(Curio.clamp(1 - dist / 220, 0, 1) * 58 + 30);
      box.classList.add('hover');
      box.style.setProperty('--peel', `${peel}px`);
    };
    box.onpointerleave = () => {
      box.classList.remove('hover');
      box.style.setProperty('--peel', '40px');
    };
    front.onclick = () => setOpen(true);
    close.onclick = () => setOpen(false);
  }
});
