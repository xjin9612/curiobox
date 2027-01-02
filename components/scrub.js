// <curio-scrub>  變速精密滑桿；向下拖離軌道越遠精度越細（1× → 1/2× → 1/4× → 1/10×），靠近四分位輕微磁吸；props: min、max、value、unit；事件 change，detail 有 value、rate
Curio.ui('scrub', {
  form: el => el.read(),
  props: { min: 0, max: 1000, value: 420, unit: 'ms' },
  css: `:host{--w:560px}.top{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:12px}.val{font-size:28px;font-weight:750;line-height:1.15;font-variant-numeric:tabular-nums}.val small{font-size:15px;font-weight:500;color:var(--mu);margin-inline-start:4px}.rate{font-size:13px;font-weight:650;padding:4px 12px;border-radius:99px;background:var(--sf);border:1px solid var(--ln);color:var(--mu);font-variant-numeric:tabular-nums;transition:background .2s,color .2s,border-color .2s}.rate.fine{background:color-mix(in srgb,var(--ac) 20%,transparent);border-color:var(--ac);color:var(--ac)}
.area{position:relative;padding:12px 0 36px;touch-action:pan-y;user-select:none;-webkit-user-select:none}.rail{position:relative;height:12px;border-radius:99px;background:var(--sf2);box-shadow:inset 0 1px 3px light-dark(rgb(18 28 56/.16),rgb(0 0 0/.35))}.rail::before{content:"";position:absolute;inset:-16px 0}.fill{position:absolute;inset:0 auto 0 0;border-radius:99px;background:linear-gradient(90deg,color-mix(in srgb,var(--ac) 75%,#8ab8ff),var(--ac))}.ticks{position:absolute;inset:0;pointer-events:none}.ticks i{position:absolute;top:50%;width:2px;height:18px;margin:-9px 0 0 -1px;border-radius:1px;background:color-mix(in srgb,var(--tint) 26%,transparent)}
.thumb{position:absolute;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;padding:0;border:0;background:none;display:grid;place-items:center;cursor:grab;touch-action:none;border-radius:50%}.thumb:active{cursor:grabbing}.thumb::before{content:"";width:26px;height:26px;border-radius:50%;background:#fff;border:2.5px solid var(--ac);box-shadow:var(--lift);transition:transform .16s var(--ez)}.thumb:hover::before,.thumb:focus-visible::before{transform:scale(1.12)}.thumb.snap::before{transform:scale(1.22);border-color:var(--ok)}
.guide{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:8px}.guide span{font-size:12px;text-align:center;padding:4px 0;border-radius:12px;color:var(--mu);background:var(--sf);border:1px solid transparent;transition:color .2s,border-color .2s,background .2s}.guide span.on{color:var(--ac);border-color:color-mix(in srgb,var(--ac) 50%,transparent);background:color-mix(in srgb,var(--ac) 14%,transparent)}`,
  html: `<div class="top"><div class="val" role="status"><b></b><small></small></div><span class="rate">1× 一般</span></div><div class="area"><div class="rail"><div class="fill"></div><div class="ticks" aria-hidden="true"><i style="left:25%"></i><i style="left:50%"></i><i style="left:75%"></i></div><button class="thumb" type="button" role="slider" aria-label="變速精密滑桿"></button></div></div><div class="guide" aria-hidden="true"><span data-r="1" class="on">1× 一般</span><span data-r="0.5">½× 細調</span><span data-r="0.25">¼× 微調</span><span data-r="0.1">⅒× 極細</span></div>`,
  mount() {
    const min = this.p('min'), max = Math.max(min + 1, this.p('max')), unit = this.p('unit'), span = max - min;
    let val = Curio.clamp(this.p('value'), min, max), rate = 1;
    const fill = this.$('.fill'), thumb = this.$('.thumb'), rail = this.$('.rail'), num = this.$('.val b'), u = this.$('.val small'), rateEl = this.$('.rate'), guides = this.$$('.guide span');
    const SNAPS = [min + span * 0.25, min + span * 0.5, min + span * 0.75];
    u.textContent = unit;
    const draw = (fire, snapped) => {
      const pct = (val - min) / span * 100, shown = Math.round(val);
      fill.style.width = `${pct}%`; thumb.style.left = `${pct}%`; num.textContent = Curio.num(shown);
      thumb.setAttribute('aria-valuemin', min); thumb.setAttribute('aria-valuemax', max); thumb.setAttribute('aria-valuenow', shown); thumb.setAttribute('aria-valuetext', `${shown} ${unit}`);
      thumb.classList.toggle('snap', !!snapped);
      const label = rate === 1 ? '1× 一般' : rate === 0.5 ? '½× 細調' : rate === 0.25 ? '¼× 微調' : '⅒× 極細';
      rateEl.textContent = snapped ? `◎ 已吸附・${label}` : label;
      rateEl.classList.toggle('fine', rate < 1 || !!snapped);
      guides.forEach(g => g.classList.toggle('on', Number(g.dataset.r) === rate));
      if (fire) this.emit('change', { value: shown, rate });
    };
    this.read = () => Math.round(val);
    this.fill = v => { val = Curio.clamp(Number(v) || 0, min, max); draw(false); };
    let anchorX = 0, anchorV = val;
    Curio.drag(thumb, {
      start: e => { anchorX = e.clientX; anchorV = val; thumb.focus(); },
      move: (e, _dx, dy) => {
        const dist = Math.max(0, Math.abs(dy));
        const nextRate = dist < 34 ? 1 : dist < 76 ? 0.5 : dist < 126 ? 0.25 : 0.1;
        if (nextRate !== rate) { rate = nextRate; anchorX = e.clientX; anchorV = val; }
        const w = Math.max(1, rail.clientWidth);
        let next = Curio.clamp(anchorV + (e.clientX - anchorX) / w * span * rate, min, max);
        let snapped = false;
        if (rate === 1) for (const s of SNAPS) if (Math.abs(next - s) < span * 0.016) { next = s; snapped = true; break; }
        val = next; draw(true, snapped);
      },
      end: () => { rate = 1; draw(false, false); }
    });
    // 點軌道直接到那裡
    rail.addEventListener('click', e => { if (thumb.contains(e.target)) return; const b = rail.getBoundingClientRect(); val = Curio.clamp(min + (e.clientX - b.left) / b.width * span, min, max); draw(true); thumb.focus({ preventScroll: true }); });
    thumb.onkeydown = e => {
      const step = e.shiftKey ? Math.max(1, span * 0.002) : Math.max(1, span * 0.02);
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') val = Math.min(max, val + step);
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') val = Math.max(min, val - step);
      else if (e.key === 'Home') val = min;
      else if (e.key === 'End') val = max;
      else return;
      e.preventDefault(); rate = e.shiftKey ? 0.1 : 1; draw(true, false);
    };
    draw(false, false);
  }
});
