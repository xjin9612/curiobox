// <curio-elastic value="60" label="音量" icon="music">  彈性滑桿；整條都能拖，拉過頭會被扯長，放手彈回；事件 change
Curio.ui('elastic', {
  form: el => el.p('value'),
  props: { value: 60, label: '音量', icon: 'music' },
  css: `.t{position:relative;height:66px;border-radius:33px;overflow:hidden;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none;background:color-mix(in srgb,var(--well) 34%,transparent);box-shadow:inset 0 2px 6px var(--sh4),0 1px 0 rgb(255 255 255/.16);will-change:transform}.t:active{cursor:grabbing}
.r{position:absolute;inset:0;display:flex;align-items:center;gap:12px;padding:0 20px;font-weight:650;font-size:17px}.r svg.i{width:24px;height:24px}.r>*{transform:scaleX(var(--q,1))}.r span{flex:1}.r b{font-variant-numeric:tabular-nums}
.f{color:var(--on);background:var(--bright);clip-path:inset(0 calc(100% - var(--p,0%)) 0 0)}`,
  html: `<div class="t" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100"><div class="r"></div><div class="r f" aria-hidden="true"></div></div>`,
  mount() { this.look = undefined;
    const t = this.$('.t'); let from = 0, w = 1, wall = false, side = 1;
    const pull = Curio.spring(this, x => {
      // 回彈時沿用拉的那一端，沒碰的那端不會動；文字反向縮放，不跟著變寬
      const s = x * side / w; t.style.transformOrigin = side > 0 ? '0 50%' : '100% 50%'; t.style.transform = x ? `scale(${1 + s},${1 - s * .9})` : ''; t.style.setProperty('--q', 1 / (1 + s));
    }, { k: 420, c: 22, rest: .05 });
    const set = n => { n = Math.round(Curio.clamp(n, 0, 100)); if (n !== this.p('value')) { this.setAttribute('value', n); this.emit('change', { value: n }); } };
    Curio.drag(t, {
      start: () => { from = this.p('value'); w = t.offsetWidth || 1; wall = from <= 0 || from >= 100; },
      move: (e, dx) => {
        const n = from + dx / w * 100, over = (n - Curio.clamp(n, 0, 100)) * w / 100; set(n); if (over) side = Math.sign(over); pull.set(Math.sign(over) * 30 * (1 - 1 / (Math.abs(over) / 90 + 1)));
        const hit = n <= 0 || n >= 100; if (hit && !wall) { navigator.vibrate?.(8); this.$$('svg.i').forEach(i => Curio.move(i, [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 320 })); } wall = hit;
      },
      end: () => pull.to(0),
      cancel: () => { set(from); pull.to(0); }, lock: () => pull.to(0),
      tap: e => { const b = t.getBoundingClientRect(); set((e.clientX - b.left) / b.width * 100); }
    });
    t.onkeydown = e => { const v = this.p('value'), n = { ArrowRight: v + 2, ArrowUp: v + 2, ArrowLeft: v - 2, ArrowDown: v - 2, PageUp: v + 10, PageDown: v - 10, Home: 0, End: 100 }[e.key]; if (n !== undefined) { e.preventDefault(); set(n); } };
  },
  update() {
    const v = Curio.clamp(this.p('value'), 0, 100), t = this.$('.t'), look = this.p('icon') + '|' + this.p('label');
    if (look !== this.look) { this.look = look; this.$$('.r').forEach(r => { r.innerHTML = `${Curio.icon(this.p('icon'))}<span>${Curio.esc(this.p('label'))}</span><b></b>`; }); }
    this.$$('.r b').forEach(b => { b.textContent = v; }); t.style.setProperty('--p', v + '%'); t.setAttribute('aria-label', this.p('label')); t.setAttribute('aria-valuenow', v);
  }
});
