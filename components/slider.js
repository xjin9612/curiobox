// <curio-slider value="40" min="0" max="100" unit="%">音量</curio-slider>  單值滑桿；look 選款式（looks/slider/），文字寫在標籤裡或 label，step 每格多少，ticks 畫幾道刻度，bare 只留軌道；點軌道會滑過去，可以接著拖；方向鍵一格、Shift 或 PageUp 十格，有焦點時滾輪也能調；事件 change，detail.value
(() => {
  // 沒有選款式時的外觀
  const PLAIN = `.k{--tw:26px;transition:--at .2s var(--ez)}.hd{font-weight:600}.rail{height:10px;border-radius:99px;background:light-dark(rgb(18 28 56/.13),rgb(0 0 0/.3));box-shadow:inset 0 2px 4px light-dark(rgb(18 28 56/.18),rgb(0 0 0/.4)),0 1px 0 rgb(255 255 255/.14)}.fill{border-radius:99px;background:linear-gradient(90deg,color-mix(in oklab,var(--ac) 55%,transparent),var(--ac))}.th{height:26px;border-radius:50%;background:linear-gradient(180deg,#fff,#d6dce8);box-shadow:var(--lift);scale:calc(1 + var(--dn,0)*.16);transition:scale .16s var(--ez)}.down .th{--dn:1}.tk i{height:5px;margin-top:12px;background:var(--ed)}.k[aria-disabled=true]{opacity:.5}`;
  Curio.ui('slider', {
    form: el => el.now ?? el.p('value'),
    words: true,
    props: { label: '音量', value: 40, min: 0, max: 100, step: 1, unit: '%', ticks: 0, bare: false, disabled: false },
    // --at 是目前位置（0～1），--tw 是滑塊寬度；滑塊貼齊兩端，不會超出軌道
    css: `:host([look]){display:inline-block;width:100%;max-width:var(--w,340px)}.k{--at:0;--vx:0;--ov:0;--tw:22px}.hd{display:flex;justify-content:space-between;align-items:baseline;gap:16px;font-size:16px;line-height:1.4}.v{font-variant-numeric:tabular-nums;white-space:nowrap}.ar{position:relative;height:44px;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none}.free{transition:none!important}.down .ar{cursor:grabbing}.hand .th{outline:0!important}.rail{position:absolute;left:0;right:0;top:50%;translate:0 -50%;height:6px}.fill{position:absolute;inset:0 auto 0 0;width:calc(var(--at)*(100% - var(--tw)) + var(--tw)/2)}.th{position:absolute;z-index:1;left:calc(var(--at)*(100% - var(--tw)));top:50%;translate:0 -50%;width:var(--tw);height:22px;outline-offset:3px}.tk{position:absolute;inset:0 calc(var(--tw)/2);pointer-events:none}.tk i{position:absolute;top:50%;left:calc(var(--i)*100%);width:1px;height:8px;margin-left:-.5px;background:currentColor}.k[aria-disabled=true] .ar{cursor:not-allowed}`,
    html: el => `${el.skin ? '' : `<style>${PLAIN}</style>`}<div class="k"><div class="hd"><span class="t"><slot><span class="n"></span></slot></span><span class="v" aria-hidden="true"></span></div><div class="ar"><div class="rail"><div class="fill"></div></div><div class="tk" aria-hidden="true"></div><div class="th" role="slider" tabindex="0"></div></div></div>`,
    mount() {
      const k = this.$('.k'), ar = this.$('.ar'), th = this.$('.th'), speed = Curio.fling(); let x0 = 0, from = 0, live = false, was = 0, quiet = 0;
      const box = () => { const a = this.p('min'), b = Math.max(a + 1e-6, this.p('max')), s = Math.max(1e-6, this.p('step')), fix = Math.min(6, (String(s).split('.')[1] || '').length); return { a, b, s, near: n => +Curio.clamp(a + Math.round((n - a) / s) * s, a, b).toFixed(fix) }; };
      const go = n => { const { near, a, b } = box(); n = near(n); if (n === this.now) return false; this.now = n; this.setAttribute('value', n); if (n === a || n === b) navigator.vibrate?.(6); this.emit('change', { value: n }); return true; };
      const over = Curio.spring(this, x => k.style.setProperty('--ov', x), { k: 380, c: 22, rest: .004 });
      const run = () => Math.max(1, ar.clientWidth - th.offsetWidth), still = () => k.style.setProperty('--vx', 0), drop = () => { k.classList.remove('free', 'down'); clearTimeout(quiet); still(); over.to(0); this.tap = false; this.update(); };
      this.box = box;
      // 手指先按住再決定：直向滑動是捲頁面，不能讓數值跳走
      Curio.drag(ar, {
        start: e => {
          if (this.p('disabled')) return false; const r = ar.getBoundingClientRect(), t = th.getBoundingClientRect(), on = e.clientX >= t.left - 8 && e.clientX <= t.right + 8, { a, b } = box();
          live = false; was = this.now; x0 = e.clientX; from = on ? (this.now - a) / (b - a) : Curio.clamp((e.clientX - r.left - t.width / 2) / run(), 0, 1); th.focus({ preventScroll: true }); speed.start(e.clientX);
          this.tap = !on; k.classList.add('down', 'hand'); if (!on && e.pointerType !== 'touch') { this.tap = false; go(a + from * (b - a)); }
        },
        move: e => {
          const dx = e.clientX - x0; if (!live) { if (Math.abs(dx) < 3) return; live = true; this.tap = false; }
          const { a, b } = box(), raw = from + dx / run(), past = raw < 0 ? raw : raw > 1 ? raw - 1 : 0, px = past * run(), cells = (b - a) / box().s;
          // 格子很細時滑塊貼著手指，格子粗時一格一格卡上去
          k.classList.toggle('free', cells >= run() / 6); if (cells >= run() / 6) k.style.setProperty('--at', Curio.clamp(raw, 0, 1)); go(a + raw * (b - a));
          over.set(Math.sign(px) * (1 - 1 / (Math.abs(px) / 60 + 1))); speed.add(e.clientX); k.style.setProperty('--vx', Curio.clamp(speed.v / 1400, -1, 1)); clearTimeout(quiet); quiet = this.later(still, 70);
        },
        end: () => { if (this.tap) { const { a, b } = box(); go(a + from * (b - a)); } drop(); }, cancel: () => { go(was); drop(); }, lock: drop
      });
      th.onblur = () => k.classList.remove('hand');
      th.onkeydown = e => {
        k.classList.remove('hand');
        if (this.p('disabled')) return; const { a, b, s } = box(), big = Math.max(s, (b - a) / 10), d = e.shiftKey ? big : s;
        const n = { ArrowRight: this.now + d, ArrowUp: this.now + d, ArrowLeft: this.now - d, ArrowDown: this.now - d, PageUp: this.now + big, PageDown: this.now - big, Home: a, End: b }[e.key]; if (n === undefined) return; e.preventDefault(); if (go(n)) return;
        if (n < a || n > b) over.push(n < a ? -.35 : .35);
      };
      Curio.notch(ar, () => !this.p('disabled') && this.root.activeElement === th, way => go(this.now - way * box().s));
    },
    update() {
      const { a, b, near } = this.box(), k = this.$('.k'), th = this.$('.th'), n = near(this.p('value')), text = `${Curio.num(n)}${this.p('unit')}`, ticks = Math.min(60, this.p('ticks')); this.now = n;
      if (!k.classList.contains('free')) k.style.setProperty('--at', (n - a) / (b - a));
      this.$('.n').textContent = this.p('label'); this.$('.v').textContent = text; this.$('.hd').hidden = this.p('bare'); k.setAttribute('aria-disabled', this.p('disabled'));
      const name = this.textContent.trim() || this.p('label'); for (const [key, v] of [['aria-label', name], ['aria-valuemin', a], ['aria-valuemax', b], ['aria-valuenow', n], ['aria-valuetext', text], ['aria-disabled', this.p('disabled')]]) th.setAttribute(key, v); th.tabIndex = this.p('disabled') ? -1 : 0;
      const tk = this.$('.tk'); if (tk.childElementCount !== (ticks > 1 ? ticks : 0)) tk.innerHTML = ticks > 1 ? Array.from({ length: ticks }, (_, i) => `<i style="--i:${i / (ticks - 1)}"></i>`).join('') : ''; [...tk.children].forEach((t, i) => t.classList.toggle('on', i / (ticks - 1) <= (n - a) / (b - a) + 1e-6));
    }
  });
})();
