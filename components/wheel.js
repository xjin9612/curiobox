// <curio-wheel label="提醒時間" value="上午,9,30">  滾輪選擇器；甩得越快轉得越遠，停下時對齊格子；事件 change，detail.value 是各欄的值；el.items = [[欄名, [選項, …]], …]；loop 讓九個以上的欄位轉到底接回開頭；左右鍵換欄，也可以直接打數字
Curio.ui('wheel', {
  form: el => el.cols.map(c => c.text()).join(','),
  props: { label: '提醒時間', value: '上午,9,30', loop: false },
  css: `:host{--w:320px}.l{display:block;margin-bottom:8px}.l:empty{display:none}.o{position:relative;display:flex;height:196px;border-radius:12px;overflow:hidden;background:linear-gradient(180deg,color-mix(in srgb,var(--well) 42%,transparent),color-mix(in srgb,var(--well) 12%,transparent) 50%,color-mix(in srgb,var(--well) 42%,transparent));box-shadow:inset 0 2px 8px light-dark(rgb(18 28 56/.23),rgb(0 0 0/.5)),0 1px 0 rgb(255 255 255/.16)}
.o::before{content:"";position:absolute;inset:50% 8px auto;height:42px;margin-top:-21px;border-radius:12px;background:linear-gradient(180deg,color-mix(in srgb,var(--tint) 24%,transparent),color-mix(in srgb,var(--tint) 10%,transparent));box-shadow:var(--rim)}
.c{position:relative;flex:1;min-width:0;perspective:640px;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;border-radius:12px}.c:active{cursor:grabbing}.c:focus-visible{outline-offset:-4px}
.c ul{position:absolute;inset:0;transform-style:preserve-3d;transform:translateZ(-109px)}.c li{position:absolute;inset:50% 0 auto;height:38px;margin-top:-19px;padding:0 8px;line-height:38px;text-align:center;overflow:hidden;text-overflow:ellipsis;font-size:21px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;backface-visibility:hidden}`,
  html: `<small class="l"></small><div class="o" role="group"></div>`,
  mount() {
    const D = this.items || [['時段', ['上午', '下午']], ['時', Array.from({ length: 12 }, (_, i) => `${i + 1}`)], ['分', Array.from({ length: 12 }, (_, i) => `${i * 5}`.padStart(2, '0'))]];
    const ROW = 38, TURN = 20, R = 109, esc = Curio.esc;
    this.$('.o').innerHTML = D.map(([name, list]) => `<div class="c" role="spinbutton" tabindex="0" aria-label="${esc(name)}" aria-valuemin="0" aria-valuemax="${Math.max(0, (list || []).length - 1)}"><ul aria-hidden="true">${(list || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`).join('');
    const say = () => { const value = this.cols.map(c => c.text()).join(','); if (value === this.getAttribute('value')) return; this.setAttribute('value', value); this.emit('change', { value: this.cols.map(c => c.text()) }); };
    this.cols = this.$$('.c').map((el, n) => {
      const L = (D[n][1] || []).map(String), rows = [...el.querySelectorAll('li')], N = L.length, end = Math.max(0, N - 1), speed = Curio.fling(), round = this.p('loop') && N >= 9, mod = i => ((Math.round(i) % N) + N) % N, fit = i => round ? i : Curio.clamp(i, 0, end); let typed = '', wait;
      let near = -1, from = 0;
      const paint = x => {
        rows.forEach((r, i) => { let k = i - x; if (round) k = ((k + N / 2) % N + N) % N - N / 2; const a = k * TURN, on = Math.abs(a) < 82; r.style.visibility = on ? '' : 'hidden'; if (on) { r.style.transform = `rotateX(${-a}deg) translateZ(${R}px)`; r.style.opacity = Math.cos(a * Math.PI / 180) ** 1.6; } });
        const i = Math.round(x); if (i !== near) { if (near >= 0 && s.busy) navigator.vibrate?.(3); near = i; }
      };
      const s = Curio.spring(this, paint, { k: 190, c: 25, rest: .002 });
      const go = (i, v) => { i = fit(i); s.to(i, v); mark(i); say(); };
      // 繞圈時挑離現在最近的那一圈
      const near2 = i => round ? i + N * Math.round((s.goal - i) / N) : i;
      const mark = i => { if (round) i = mod(i); el.setAttribute('aria-valuenow', i); el.setAttribute('aria-valuetext', L[i] ?? ''); };
      Curio.drag(el, {
        start: () => { from = s.x; s.set(from); speed.start(from); el.focus({ preventScroll: true }); },
        move: (e, dx, dy) => { const x = round ? from - dy / ROW : Curio.rubber(from - dy / ROW, 0, end, 2); speed.add(x); s.set(x); },
        end: (e, dx, dy) => {
          const v = Math.abs(speed.v) < 3 ? 0 : speed.v; if (Math.abs(dy) > 4) return go(Math.round(s.x + v * .24), v);
          const r = el.getBoundingClientRect(), y = Curio.clamp((e.clientY - r.top - r.height / 2) / R, -1, 1);
          go(Math.round(s.x + Math.asin(y) * 180 / Math.PI / TURN));
        },
        cancel: () => this.cols[n].pick((this.p('value').split(',')[n] ?? '').trim())
      });
      el.onkeydown = e => {
        const side = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (side) { e.preventDefault(); this.$$('.c')[n + side]?.focus(); return; }
        if (/^\d$/.test(e.key)) { e.preventDefault(); clearTimeout(wait); wait = this.later(() => { typed = ''; }, 900); const find = t => L.findIndex(x => x === t || x === t.padStart(2, '0')); let i = find(typed + e.key); if (i >= 0) typed += e.key; else { typed = e.key; i = find(typed); } if (i >= 0) go(near2(i)); return; }
        const i = { ArrowUp: s.goal - 1, ArrowDown: s.goal + 1, PageUp: s.goal - 5, PageDown: s.goal + 5, Home: 0, End: end }[e.key]; if (i === undefined) return; e.preventDefault(); const to = fit(i); s.set(to); mark(to); say(); };
      Curio.notch(el, () => this.root.activeElement === el, way => { const to = fit(s.goal + way); if (to === s.goal) return false; go(to); return true; });
      return { text: () => L[round ? mod(s.goal) : Math.round(s.goal)] ?? '', pick(t, first) { const i = near2(Math.max(0, L.indexOf(t))); if (first) s.set(i); else if (i !== s.goal) s.to(i); mark(i); } };
    });
    this.fresh = true;
  },
  update() { this.$('.l').textContent = this.p('label'); this.$('.o').setAttribute('aria-label', this.p('label') || this.getAttribute('aria-label') || '滾輪'); const v = this.p('value').split(','); this.cols.forEach((c, i) => c.pick((v[i] ?? '').trim(), this.fresh)); this.fresh = false; }
});
