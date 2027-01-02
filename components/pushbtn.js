// <curio-pushbtn>  厚按鍵與漣漪；立體鍵帽按下沉到底部並從點擊處擴散漣漪；props: label、color、depth；事件 press，detail 有 count
Curio.ui('pushbtn', {
  props: { label: '立即發布', color: '#3d68ea', depth: 6 },
  css: `:host{--w:340px;text-align:center}.wrap{display:grid;justify-items:center;gap:16px}.key{position:relative;overflow:hidden;min-width:176px;min-height:54px;padding:0 28px;border:1px solid color-mix(in srgb,var(--tint) 35%,transparent);border-radius:12px;background:linear-gradient(180deg,color-mix(in srgb,var(--tint) 22%,transparent),transparent 45%),var(--c);color:var(--kc,#fff);font-size:17px;font-weight:750;letter-spacing:.02em;box-shadow:0 var(--d) 0 color-mix(in srgb,var(--c) 56%,#000),0 calc(var(--d) + 8px) 22px rgb(0 0 0/.38),inset 0 1px 0 rgb(255 255 255/.5);transition:transform 90ms ease,box-shadow 90ms ease}.key:active,.key.down{transform:translateY(calc(var(--d) - 1px));box-shadow:0 1px 0 color-mix(in srgb,var(--c) 56%,#000),0 3px 8px rgb(0 0 0/.34),inset 0 1px 0 rgb(255 255 255/.35)}.rip{position:absolute;border-radius:50%;background:color-mix(in srgb,var(--tint) 40%,transparent);pointer-events:none;transform:translate(-50%,-50%) scale(0)}small{font-size:14px;color:var(--mu);font-variant-numeric:tabular-nums}`,
  html: el => `<div class="wrap"><button class="key" type="button">${Curio.esc(el.p('label'))}</button><small role="status">已按 0 次</small></div>`,
  mount() {
    const key = this.$('.key'), st = this.$('small');
    const c = /^#[0-9a-f]{3,8}$/i.test(this.p('color')) ? this.p('color') : '#3d68ea';
    const [r, g, b] = Curio.rgb(c);
    key.style.setProperty('--c', c);
    key.style.setProperty('--d', `${Curio.clamp(this.p('depth'), 2, 12)}px`);
    key.style.setProperty('--kc', (r * 0.299 + g * 0.587 + b * 0.114) > 0.62 ? '#101318' : '#ffffff');
    let count = 0;
    key.onclick = e => {
      count++;
      st.textContent = `已按 ${count} 次`;
      if (!Curio.calm.matches) {
        const rect = key.getBoundingClientRect(), sz = Math.max(rect.width, rect.height) * 1.1;
        const dot = document.createElement('span'); dot.className = 'rip';
        dot.style.width = dot.style.height = `${sz}px`;
        dot.style.left = `${e.detail ? e.clientX - rect.left : rect.width / 2}px`;
        dot.style.top = `${e.detail ? e.clientY - rect.top : rect.height / 2}px`;
        key.append(dot);
        dot.animate([{ transform: 'translate(-50%,-50%) scale(0)', opacity: .85 }, { transform: 'translate(-50%,-50%) scale(2.4)', opacity: 0 }], { duration: 480, easing: 'ease-out', fill: 'forwards' }).onfinish = () => dot.remove();
      }
      this.emit('press', { count });
    };
  }
});
