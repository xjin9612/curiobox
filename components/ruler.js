// <curio-ruler value="62.5" min="30" max="120" step="0.5" unit="公斤" label="體重">  刻度尺；拖動尺面，指針附近的刻度會站起來，甩出去會滑行再對齊；事件 change
Curio.ui('ruler', {
  form: el => el.p('value'),
  props: { value: 62.5, min: 30, max: 120, step: .5, unit: '公斤', label: '體重' },
  css: `:host{--w:380px}.l{display:block;text-align:center}.h{display:flex;align-items:baseline;justify-content:center;gap:8px}.h b{font-size:44px;line-height:1.1;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.r{position:relative;height:96px;margin-top:8px;overflow:hidden;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none;border-radius:12px;-webkit-mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent);mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)}.r:active{cursor:grabbing}.o{position:relative;border-radius:12px}.o:has(.r:focus-visible){outline:2px solid var(--ac);outline-offset:3px}.r:focus-visible{outline:none}
.r i{position:absolute;left:50%;bottom:30px;width:2px;height:18px;margin-left:-1px;border-radius:2px;background:var(--ink);transform-origin:50% 100%}.r i.m{height:28px}.r span{position:absolute;left:50%;bottom:2px;width:60px;margin-left:-30px;text-align:center;font-size:14px;color:var(--mu);font-variant-numeric:tabular-nums}
.n{position:absolute;left:50%;bottom:26px;width:4px;height:66px;margin-left:-2px;border-radius:4px;background:linear-gradient(180deg,#ffc98f,#ff7f9f);box-shadow:0 0 14px rgb(255 140 150/.75);pointer-events:none}`,
  html: `<small class="l"></small><div class="h"><b></b><small></small></div><div class="o"><div class="r" role="slider" tabindex="0"></div><div class="n" aria-hidden="true"></div></div>`,
  mount() {
    const r = this.$('.r'), out = this.$('.h b'), GAP = 11, speed = Curio.fling(), step = () => Math.abs(this.p('step')) || 1, count = () => Math.max(0, Math.round((this.p('max') - this.p('min')) / step())), deci = () => (`${step()}`.split('.')[1] || '').length, at = i => (this.p('min') + i * step()).toFixed(deci());
    let pool = [], near = -1, from = 0;
    const paint = x => {
      const half = Math.ceil(r.clientWidth / 2 / GAP) + 1, first = Math.floor(x) - half, need = half * 2 + 2;
      while (pool.length < need) { const t = document.createElement('i'), n = document.createElement('span'); r.append(t, n); pool.push([t, n]); }
      pool.forEach(([t, n], k) => {
        const i = first + k, on = k < need && i >= 0 && i <= count(), d = (i - x) * GAP, big = i % 10 === 0; t.hidden = !on; n.hidden = !on || !big; if (!on) return;
        const up = Math.exp(-((d / 30) ** 2)); t.classList.toggle('m', big); t.style.transform = `translateX(${d}px) scaleY(${1 + up * (big ? .75 : 1.3)})`; t.style.opacity = (big ? .8 : .45) + up * .4;
        if (big) { n.style.transform = `translateX(${d}px)`; n.textContent = at(i).replace(/\.0+$/, ''); }
      });
      const i = Curio.clamp(Math.round(x), 0, count()); if (i !== near) { if (near >= 0 && s.busy) navigator.vibrate?.(3); near = i; out.textContent = at(i); }
    };
    const s = this.s = Curio.spring(this, paint, { k: 170, c: 26, rest: .004 });
    this.index = () => Curio.clamp(Math.round((this.p('value') - this.p('min')) / step()), 0, count());
    const go = (i, v) => { i = Curio.clamp(i, 0, count()); if (v === undefined) s.set(i); else s.to(i, v); const value = +at(i); if (value !== this.p('value')) { this.setAttribute('value', value); this.emit('change', { value }); } };
    Curio.drag(r, {
      start: () => { from = s.x; s.set(from); speed.start(from); r.focus({ preventScroll: true }); },
      move: (e, dx) => { const x = Curio.rubber(from - dx / GAP, 0, count(), 6); speed.add(x); s.set(x); },
      end: () => { const v = Math.abs(speed.v) < 12 ? 0 : speed.v; go(Math.round(s.x + v * .28), v); }, cancel: () => s.to(this.index(), 0),
      tap: e => { const b = r.getBoundingClientRect(); go(Math.round(s.x + (e.clientX - b.left - b.width / 2) / GAP), 0); }
    });
    r.onkeydown = e => { const i = s.goal, to = { ArrowRight: i + 1, ArrowUp: i + 1, ArrowLeft: i - 1, ArrowDown: i - 1, PageUp: i + 10, PageDown: i - 10, Home: 0, End: count() }[e.key]; if (to !== undefined) { e.preventDefault(); go(to); } };
    Curio.notch(r, () => this.root.activeElement === r, way => { const to = Curio.clamp(s.goal + way, 0, count()); if (to === s.goal) return false; go(to, 0); return true; });
    const ro = new ResizeObserver(() => paint(s.x)); ro.observe(r); this.ends.push(() => ro.disconnect());
    this.fresh = true;
  },
  update() {
    const i = this.index(), r = this.$('.r'); if (this.fresh) this.s.set(i); else if (i !== this.s.goal) this.s.to(i); this.fresh = false;
    this.$('.l').textContent = this.p('label'); this.$('.h small').textContent = this.p('unit');
    for (const [k, v] of [['label', this.p('label')], ['valuemin', this.p('min')], ['valuemax', this.p('max')], ['valuenow', this.p('value')], ['valuetext', `${this.p('value')} ${this.p('unit')}`]]) r.setAttribute('aria-' + k, v);
  }
});
