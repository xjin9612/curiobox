// <curio-range>  雙頭範圍滑桿；雙滑塊防交叉並支援拖曳與方向鍵；props: min、max、low、high、step、unit；事件 change，detail 有 low、high；el.data = [數量, …] 在滑桿上方畫分布圖，從 min 到 max 平均分成這麼多格，看得出哪一段最多；空陣列就不畫
Curio.ui('range', {
  form: el => el.read(),
  props: { min: 0, max: 1000, low: 200, high: 750, step: 10, unit: '元' },
  css: `:host{--w:340px}.hd{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:16px}.hd b{font-size:17px;font-variant-numeric:tabular-nums}.hd small{color:var(--mu);font-variant-numeric:tabular-nums}
.wrap{position:relative;height:44px;display:flex;align-items:center;touch-action:pan-y}.rail{position:relative;width:100%;height:8px;border-radius:99px;background:var(--sf2)}.fill{position:absolute;top:0;bottom:0;border-radius:99px;background:var(--ac)}
.th{position:absolute;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;padding:0;border:0;background:none;display:grid;place-items:center;cursor:grab;border-radius:50%}.th:active{cursor:grabbing}.th::before{content:"";width:24px;height:24px;border-radius:50%;background:#fff;border:2px solid var(--ac);box-shadow:var(--lift);transition:transform .15s}.th:hover::before,.th:focus-visible::before{transform:scale(1.12)}
.dist{display:flex;align-items:flex-end;gap:2px;height:64px;margin-bottom:-18px}.dist[hidden]{display:none}.dist i{position:relative;flex:1;min-width:0;height:max(2px,calc(var(--h)*100%));border-radius:4px 4px 0 0;background:color-mix(in srgb,var(--tint) 16%,transparent);transition:height .3s var(--ez)}.dist i::before{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(180deg,var(--ac),color-mix(in srgb,var(--ac) 45%,transparent));clip-path:inset(0 calc(100% - var(--b,0)*100%) 0 calc(var(--a,0)*100%))}.ends{display:flex;justify-content:space-between;font-size:13px;color:var(--mu);font-variant-numeric:tabular-nums;margin-top:4px}`,
  html: `<div class="hd"><b class="val" role="status"></b><small>拖曳或用方向鍵</small></div><div class="dist" aria-hidden="true"></div><div class="wrap"><div class="rail"><div class="fill"></div></div><button class="th lo" type="button" role="slider" aria-label="最小值"></button><button class="th hi" type="button" role="slider" aria-label="最大值"></button></div><div class="ends"><span class="mn"></span><span class="mx"></span></div>`,
  mount() {
    const min = this.p('min'), max = Math.max(min + 1, this.p('max')), step = Math.max(0.01, this.p('step')), unit = this.p('unit');
    const snap = v => Math.round((Curio.clamp(v, min, max) - min) / step) * step + min;
    let lo = snap(this.p('low')), hi = snap(this.p('high'));
    if (lo > hi) [lo, hi] = [hi, lo];
    const rail = this.$('.rail'), fill = this.$('.fill'), bLo = this.$('.lo'), bHi = this.$('.hi'), val = this.$('.val');
    this.$('.mn').textContent = `${Curio.num(min)} ${unit}`;
    this.$('.mx').textContent = `${Curio.num(max)} ${unit}`;
    const fmt = n => `${Curio.num(n)} ${unit}`;
    this.read = () => ({ low: lo, high: hi });
    this.fill = v => { const [x, y] = !v ? [min, max] : typeof v === 'string' ? v.split(',').map(Number) : [v.low, v.high]; lo = snap(Math.min(x, y)); hi = snap(Math.max(x, y)); draw(false); };
    // 分布圖每一格代表一小段數值；只選到半格時，那一格只亮一半，數量也照比例算
    const V = (this.data || (this.real ? [] : [4, 9, 16, 28, 41, 52, 48, 37, 30, 22, 17, 14, 9, 7, 5, 3, 4, 2, 1, 1])).map(v => Math.max(0, Number(v) || 0)), dist = this.$('.dist'), most = Math.max(1, ...V), I = V.map(v => { const i = document.createElement('i'); i.style.setProperty('--h', v / most); return i; }); dist.replaceChildren(...I); dist.hidden = !V.length; const tip = this.$('.hd small');
    const draw = (fire) => {
      const p1 = (lo - min) / (max - min) * 100, p2 = (hi - min) / (max - min) * 100;
      fill.style.left = `${p1}%`; fill.style.width = `${p2 - p1}%`;
      bLo.style.left = `${p1}%`; bHi.style.left = `${p2}%`; bLo.style.zIndex = lo - min > max - hi ? 1 : 0;
      bLo.setAttribute('aria-valuemin', min); bLo.setAttribute('aria-valuemax', hi); bLo.setAttribute('aria-valuenow', lo); bLo.setAttribute('aria-valuetext', fmt(lo));
      bHi.setAttribute('aria-valuemin', lo); bHi.setAttribute('aria-valuemax', max); bHi.setAttribute('aria-valuenow', hi); bHi.setAttribute('aria-valuetext', fmt(hi));
      val.textContent = `${Curio.num(lo)} – ${Curio.num(hi)} ${unit}`;
      let sum = 0; I.forEach((i, n) => { const x = Curio.clamp((lo - min) / (max - min) * V.length - n, 0, 1), y = Curio.clamp((hi - min) / (max - min) * V.length - n, 0, 1); i.style.setProperty('--a', x); i.style.setProperty('--b', y); sum += V[n] * (y - x); }); if (V.length) tip.textContent = `約 ${Curio.num(Math.round(sum))} 筆`;
      if (fire) this.emit('change', { low: lo, high: hi });
    };
    // 點軌道時，離那裡比較近的一頭過去
    this.$('.wrap').addEventListener('click', e => { if (e.target.closest('.th')) return; const b = rail.getBoundingClientRect(), v = snap(min + (e.clientX - b.left) / b.width * (max - min)), low = Math.abs(v - lo) < Math.abs(v - hi) || v < lo; if (low) lo = v; else hi = v; draw(true); (low ? bLo : bHi).focus({ preventScroll: true }); });
    const bind = (btn, isLow) => {
      let startVal = 0;
      Curio.drag(btn, {
        start: () => { startVal = isLow ? lo : hi; btn.focus(); }, cancel: () => { if (isLow) lo = startVal; else hi = startVal; draw(true); }, lock: () => {},
        move: (_, dx) => {
          const w = Math.max(1, rail.clientWidth), v = snap(startVal + dx / w * (max - min));
          if (isLow) lo = Math.min(v, hi); else hi = Math.max(v, lo);
          draw(true);
        }
      });
      btn.onkeydown = e => {
        const mult = e.key === 'PageUp' || e.key === 'PageDown' ? 5 : 1;
        let next = isLow ? lo : hi;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'PageUp') next += step * mult;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === 'PageDown') next -= step * mult;
        else if (e.key === 'Home') next = isLow ? min : lo;
        else if (e.key === 'End') next = isLow ? hi : max;
        else return;
        e.preventDefault(); next = snap(next);
        if (isLow) lo = Math.min(next, hi); else hi = Math.max(next, lo);
        draw(true);
      };
    };
    bind(bLo, true); bind(bHi, false);
    draw(false);
  }
});
