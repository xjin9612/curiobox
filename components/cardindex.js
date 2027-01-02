// <curio-cardindex value="0">  索引卡抽屜；左右拖、按方向鍵或點分頁標籤翻卡片，翻過的往前倒進抽屜；事件 change，detail.index、detail.name；el.items = [[名稱, 說明, 顏色], …]
Curio.ui('cardindex', {
  props: { value: 0 },
  css: `:host{--w:340px}.o{position:relative;height:252px;overflow:hidden;border-radius:12px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none;background:linear-gradient(180deg,color-mix(in srgb,var(--well) 10%,transparent),color-mix(in srgb,var(--well) 42%,transparent));perspective:760px;perspective-origin:50% 10%}.o:active{cursor:grabbing}.o:focus-visible{outline-offset:2px}
.c{position:absolute;left:50%;bottom:26px;width:236px;height:146px;margin-left:-118px;transform-origin:50% 100%;color:#2a2620;will-change:transform}.c::before{content:"";position:absolute;inset:0;border-radius:7px;background:linear-gradient(#d8685c 0 0) 0 38px/100% 1.5px no-repeat,repeating-linear-gradient(180deg,transparent 0 21px,rgb(92 128 170/.34) 21px 22px) 0 42px/100% 88px no-repeat,linear-gradient(180deg,#fffdf6,#f3ecdc);box-shadow:0 -1px 0 rgb(255 255 255/.9),0 5px 14px rgb(0 0 0/.34)}
.c u{position:absolute;top:-21px;left:calc(var(--n)*31%);width:38%;height:23px;padding:0 8px;border-radius:7px 7px 0 0;background:var(--c);color:#17140f;font-size:12.5px;font-weight:700;line-height:23px;text-align:center;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.c b,.c p{position:absolute;left:16px;right:16px}.c b{top:10px;font-size:18px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.c p{top:43px;font-size:14px;line-height:22px;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.w{position:absolute;z-index:200;inset:auto 0 0;height:52px;pointer-events:none;background:repeating-linear-gradient(91deg,color-mix(in srgb,var(--tint) 3%,transparent) 0 2px,transparent 2px 9px),linear-gradient(180deg,#8a623f,#5c3d25);box-shadow:inset 0 2px 0 rgb(255 226 190/.36),0 -6px 14px rgb(0 0 0/.42)}.w::before{content:"";position:absolute;left:50%;top:11px;width:112px;height:30px;margin-left:-56px;border-radius:4px;background:#f6efdf;border:3px solid #b99355;box-shadow:0 2px 3px rgb(0 0 0/.4)}.w span{position:absolute;left:50%;top:14px;width:106px;margin-left:-53px;color:#3a2a18;font-size:14px;font-weight:700;line-height:24px;text-align:center;font-variant-numeric:tabular-nums}
.f{display:flex;justify-content:space-between;align-items:center;margin-top:8px}`,
  html: `<div class="o" role="slider" tabindex="0" aria-label="索引卡" aria-valuemin="1"><div class="s"></div><div class="w"><span></span></div></div><div class="f"><button class="x" type="button" aria-label="上一張">${Curio.icon('prev')}</button><small>左右拖，翻找卡片</small><button class="x" type="button" aria-label="下一張">${Curio.icon('next')}</button></div>`,
  mount() {
    const D = this.items || [['留白', '不是空著，是讓重點有地方站。', '#f0b45e'], ['節奏', '間距一致，眼睛才知道哪些是一組。', '#8fc7a0'], ['對比', '大小差一點點，看起來只會像沒對齊。', '#e58d7b'], ['材質', '光從哪裡來，陰影就往哪裡去。', '#8fb4e0'], ['手感', '放手之後的那半秒，決定像不像真的。', '#c3a1dd'], ['語氣', '按鈕上的字，寫會發生什麼事。', '#e3c25c'], ['取捨', '拿掉它，意思有沒有變少？', '#86c5c9']];
    const o = this.$('.o'), box = this.$('.s'), last = Math.max(0, D.length - 1), speed = Curio.fling(), esc = Curio.esc, [prev, next] = this.$$('.x'); let from = 0;
    box.innerHTML = D.map((d, i) => `<div class="c" data-i="${i}" style="--n:${i % 3}"><u>${esc(d[0])}</u><b>${esc(d[0])}</b><p>${esc(d[1] ?? '')}</p></div>`).join(''); const cards = [...box.children]; cards.forEach((c, i) => c.style.setProperty('--c', Curio.tone(D[i][2], '#d9c08a')));
    const paint = x => cards.forEach((c, i) => {
      const d = i - x, gone = Curio.clamp(-d); c.style.zIndex = 100 - i; c.style.visibility = d < -1.02 || d > 4.6 ? 'hidden' : '';
      // 翻過的往前倒；選中的立起來抬高；後面的一張比一張遠
      c.style.transform = d < 0 ? `translate3d(0,${gone * 46}px,${gone * 40}px) rotateX(${-gone * 84}deg)` : `translate3d(0,${-14 + Math.min(1, d) * 13 - d * 12}px,${-d * 36}px) rotateX(${Math.min(1, d) * 7}deg)`; c.style.filter = d > 0 ? `brightness(${1 - Math.min(.3, d * .06)})` : '';
    });
    const s = this.s = Curio.spring(this, paint, { k: 180, c: 23, rest: .002 });
    const mark = i => { const d = D[i]; o.setAttribute('aria-valuemax', D.length); o.setAttribute('aria-valuenow', d ? i + 1 : 0); o.setAttribute('aria-valuetext', d ? `${d[0]}，${d[1] ?? ''}` : '沒有卡片'); this.$('.w span').textContent = `${d ? i + 1 : 0} / ${D.length}`; prev.disabled = i <= 0; next.disabled = i >= last; };
    this.go = (i, how = 'to', v) => { i = Curio.clamp(i, 0, last); s[how](i, v); mark(i); if (i !== this.p('value')) { this.setAttribute('value', i); this.emit('change', { index: i, name: D[i]?.[0] }); } };
    prev.onclick = () => this.go(s.goal - 1); next.onclick = () => this.go(s.goal + 1);
    Curio.drag(o, {
      start: () => { from = s.x; s.set(from); speed.start(from); }, move: (e, dx) => { const x = Curio.rubber(from - dx / 62, 0, last, .5); speed.add(x); s.set(x); },
      end: (e, dx, dy) => { if (Math.hypot(dx, dy) < 5) { const hit = this.root.elementFromPoint(e.clientX, e.clientY)?.closest?.('.c'); return this.go(hit ? +hit.dataset.i : s.goal); } const v = Math.abs(speed.v) < 1 ? 0 : speed.v; this.go(Math.round(s.x + v * .2), 'to', v); }, cancel: () => this.go(this.p('value'))
    });
    o.onkeydown = e => { const i = { ArrowRight: s.goal + 1, ArrowDown: s.goal + 1, ArrowLeft: s.goal - 1, ArrowUp: s.goal - 1, Home: 0, End: last }[e.key]; if (i !== undefined) { e.preventDefault(); this.go(i, 'set'); } };
    const i0 = Curio.clamp(Math.round(this.p('value')), 0, last); s.set(i0); mark(i0);
  },
  update() { const i = Math.round(this.p('value')); if (this.s && i !== this.s.goal && this.mounted) this.go(i); }
});
