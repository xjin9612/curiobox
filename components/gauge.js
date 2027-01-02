// <curio-gauge value="68" min="0" max="100" unit="%" label="系統負載" kind="arc|ticks|needle" fill></curio-gauge>  弧形量表；開口 90 度朝下，支援 arc／ticks／needle 三種模式與分段區間（el.data = [[起, 訖, 'ok|warn|bad'], …]），role="meter"，方向鍵讀各區間；無資料顯示空狀態，超範圍停端點但照實顯示數字
(() => {
  const DEMO_VAL = 68;
  const DEMO_UNIT = '%';
  const DEMO_ZONES = [[0, 60, 'ok'], [60, 85, 'warn'], [85, 100, 'bad']];
  const TONE = {
    ok: { color: 'light-dark(#12824a,#5ad89c)', label: '正常', icon: 'm5 12 4.5 4.5L19 7' },
    warn: { color: 'light-dark(#96600a,#f6be58)', label: '注意', icon: 'M12 4 3 20h18zM12 10v4.5M12 17h.01' },
    bad: { color: 'var(--bad)', label: '警示', icon: 'M8 3h8l5 5v8l-5 5H8l-5-5V8zM12 8v5M12 16h.01' }
  };
  const CX = 120, CY = 118, R = 82, SW = 14, START = 135, SWEEP = 270, TOTAL_TICKS = 40;
  const CAP_DEG = (SW / 2) / R * (180 / Math.PI);
  const rad = d => d * Math.PI / 180;
  const pt = (cx, cy, r, deg) => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];
  const arcD = (cx, cy, r, a0, a1) => {
    const span = a1 - a0;
    if (!(span > 0.05)) return '';
    const [x0, y0] = pt(cx, cy, r, a0), [x1, y1] = pt(cx, cy, r, a1);
    return `M${x0.toFixed(2)},${y0.toFixed(2)}A${r},${r} 0 ${span > 180 ? 1 : 0} 1 ${x1.toFixed(2)},${y1.toFixed(2)}`;
  };
  const fmtMain = n => Math.abs(n) >= 1e5 ? Curio.short(n) : Curio.num(n);

  Curio.ui('gauge', {
    props: { value: '', min: 0, max: 100, unit: '', label: '系統負載', kind: 'arc', fill: false },
    css: `:host{max-width:var(--w,100%);container-type:inline-size}
:host([plain]) .hd{display:none}:host([fill]){height:100%;display:flex;flex-direction:column}
.wrap{display:flex;flex-direction:column;gap:12px;width:100%;height:100%;min-width:0}
.hd{display:flex;align-items:baseline;justify-content:space-between;gap:8px;min-width:0}
.title{font-size:15px;font-weight:650;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub{font-size:13px;color:var(--mu);white-space:nowrap}
.stage{position:relative;flex:1;display:grid;place-items:center;min-height:176px;width:100%}
:host([fill]) .stage{flex:1 1 0;align-self:center;width:auto;max-width:100%;min-height:0;aspect-ratio:240/212}:host([fill]) svg.dial{height:100%;max-width:none!important}
svg.dial{width:100%;max-width:280px;max-height:100%;height:auto;display:block;overflow:visible}
.track{fill:none;stroke:color-mix(in srgb,var(--tint) 12%,transparent);stroke-width:${SW};stroke-linecap:round}
.track-in{fill:none;stroke:color-mix(in srgb,var(--tint) 8%,transparent);stroke-width:1}
.zone-seg{fill:none;stroke-width:4;stroke-linecap:butt;opacity:.42;transition:opacity .2s var(--ez),stroke-width .2s var(--ez)}
.zone-seg.lit{opacity:.95;stroke-width:5.5}
.val-arc{fill:none;stroke:var(--ac);stroke-width:${SW};stroke-linecap:round;transition:opacity .18s var(--ez),stroke .2s var(--ez)}
.val-arc.glow{filter:drop-shadow(0 0 8px color-mix(in srgb,var(--ac) 60%,transparent))}
.tk{stroke:color-mix(in srgb,var(--tint) 20%,transparent);stroke-linecap:round;transition:stroke .16s var(--ez),opacity .16s var(--ez)}
.tk.on{stroke:var(--ac)}
.tk.tip{stroke:var(--ac);filter:drop-shadow(0 0 6px color-mix(in srgb,var(--ac) 65%,transparent))}
.tk-lbl{font-size:calc(13px*var(--z,1));fill:var(--mu);font-variant-numeric:tabular-nums;text-anchor:middle;dominant-baseline:central}
.bound{font-size:calc(13px*var(--z,1));fill:var(--mu);font-variant-numeric:tabular-nums}
.needle-g{will-change:transform}
.center{position:absolute;left:50%;top:55%;transform:translate(-50%,-42%);display:flex;flex-direction:column;align-items:center;gap:4px;max-width:62%;pointer-events:none;text-align:center}
.center.needle-mode{top:81%;transform:translate(-50%,-50%);max-width:56%}
.center.needle-mode .num-main{font-size:clamp(20px,8.5cqi,28px);font-size:round(down,clamp(20px,8.5cqi,28px),4px)}
.center.needle-mode .state-tag{margin-top:0;padding:0 7px;font-size:13px}
.num-main{font-size:clamp(24px,11cqi,36px);font-size:round(down,clamp(24px,11cqi,36px),4px);font-weight:750;line-height:1.1;letter-spacing:-.02em;color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap}
.num-unit{font-size:13px;font-weight:500;color:var(--mu);margin-left:4px}
.state-tag{display:inline-flex;align-items:center;gap:4px;margin-top:4px;padding:4px 8px;border-radius:99px;font-size:13px;font-weight:650;line-height:1.4;background:color-mix(in srgb,var(--tint) 8%,transparent);white-space:nowrap}
.state-tag svg.i{width:13px;height:13px}
.zones{display:flex;flex-wrap:wrap;justify-content:center;gap:12px 8px;padding-block:8px}.zbtn{position:relative}
/* 外觀 32 高，能點的有 44 */
.zbtn::after{content:"";position:absolute;inset:-7px 0}
.zbtn{display:inline-flex;align-items:center;gap:4px;min-height:32px;padding:4px 8px;border:1px solid var(--ln);border-radius:99px;background:var(--sf);color:var(--mu);font-size:13px;line-height:1.3;font-variant-numeric:tabular-nums;transition:border-color .18s,color .18s,background-color .18s}
.zbtn i{width:7px;height:7px;border-radius:50%;flex:none}
.zbtn.on,.zbtn:hover{color:var(--ink);border-color:color-mix(in srgb,var(--zc) 75%,var(--ln));background:color-mix(in srgb,var(--zc) 14%,transparent)}
.empty{display:grid;place-items:center;gap:8px;min-height:150px;padding:16px;text-align:center;color:var(--mu);font-size:14px}
.empty svg.i{width:28px;height:28px;opacity:.65}
@container(max-width:300px){.stage{min-height:154px}.num-main{font-size:24px}.zbtn{padding:4px 7px;font-size:13px}.sub{display:none}}`,
    html: `<div class="wrap"><div class="hd"><span class="title"></span><span class="sub"></span></div><div class="stage" role="meter"><svg class="dial" viewBox="0 0 240 212" aria-hidden="true"></svg><div class="center"><div class="num-main"><span class="nv"></span><span class="num-unit"></span></div><span class="state-tag" hidden></span></div></div><div class="zones" role="group" aria-label="區間分段" hidden></div><div class="empty" hidden>${Curio.icon('M12 4a8 8 0 1 0 8 8M4 12h4M12 12l4-4')}<span>目前沒有資料</span></div><span class="sr" role="status" aria-live="polite"></span></div>`,
    mount() {
      // 覆寫實例 data setter，換資料原地更新並跑彈簧過渡，不觸發整棵重畫
      Object.defineProperty(this, 'data', {
        configurable: true,
        get() { return this._data; },
        set(v) { this._data = v; if (this.mounted) this.update(); }
      });
      const svg = this.$('svg.dial'), zonesEl = this.$('.zones');
      this.curKind = '';
      this.focusIdx = -1;
      this.zoneKey = this.btnKey = '';
      this.lastRatio = 0;
      const paintArc = ratio => {
        const arc = svg.querySelector('.val-arc');
        if (!arc) return;
        const t = Curio.clamp(ratio, 0, 1);
        arc.setAttribute('data-ratio', t.toFixed(4));
        arc.setAttribute('data-sweep', (t * SWEEP).toFixed(2));
        if (t <= 0.0005) { arc.setAttribute('d', ''); arc.style.opacity = '0'; return; }
        const a0 = START + CAP_DEG, usable = SWEEP - 2 * CAP_DEG;
        arc.setAttribute('d', arcD(CX, CY, R, a0, a0 + t * usable));
        arc.style.opacity = '1';
      };
      const paintTicks = ratio => {
        const t = Curio.clamp(ratio, 0, 1), list = svg.querySelectorAll('.tk');
        const activeCount = t <= 0 ? 0 : Math.min(TOTAL_TICKS + 1, Math.floor(t * TOTAL_TICKS + 1e-6) + 1);
        let tip = -1;
        list.forEach((el, i) => {
          const on = t > 0 && i / TOTAL_TICKS <= t + 1e-6;
          el.classList.toggle('on', on);
          el.classList.remove('tip');
          if (on) tip = i;
        });
        if (tip >= 0) list[tip].classList.add('tip');
        svg.setAttribute('data-active-ticks', String(activeCount));
        svg.setAttribute('data-ratio', t.toFixed(4));
      };
      const paintNeedle = ratio => {
        const ng = svg.querySelector('.needle-g');
        if (!ng) return;
        const deg = -135 + ratio * SWEEP;
        ng.setAttribute('transform', `rotate(${deg.toFixed(2)} ${CX} ${CY})`);
        ng.setAttribute('data-angle', deg.toFixed(2));
        ng.setAttribute('data-ratio', ratio.toFixed(4));
      };
      this.paintGeom = ratio => {
        this.lastRatio = ratio;
        if (this.curKind === 'needle') paintNeedle(ratio);
        else if (this.curKind === 'ticks') paintTicks(ratio);
        else paintArc(ratio);
      };
      // 阻尼比約 0.76，超調約 2.5%（小於 4%），有儀表慣性但不亂晃
      this.spr = Curio.spring(this, r => this.paintGeom(r), { x: 0, k: 190, c: 21, rest: 0.0005 });
      const ro = new ResizeObserver(() => {
        const w = this.clientWidth;
        if (w > 0 && svg.style) svg.style.maxWidth = `${Math.max(170, Math.min(310, w - 16))}px`;
      });
      ro.observe(this);
      this.ends.push(() => ro.disconnect());
      // 內圈的字比畫面寬度的五分之一還寬就會互相擠到，只留兩端
      this.roomy = () => { const l = [...svg.querySelectorAll('.tk-lbl')], long = Math.max(0, ...l.map(t => t.textContent.length)) * 7 > svg.clientWidth * .2; l.forEach(t => { t.style.display = long ? 'none' : ''; }); };
      Curio.legible(this, svg, this.roomy);
      zonesEl.addEventListener('pointerleave', () => { this.focusIdx = -1; this.syncReadout(); });
      zonesEl.addEventListener('focusout', e => { if (!zonesEl.contains(e.relatedTarget)) { this.focusIdx = -1; this.syncReadout(); } });
      zonesEl.addEventListener('keydown', e => {
        const btns = [...zonesEl.querySelectorAll('.zbtn')];
        if (!btns.length) return;
        const i = btns.indexOf(this.root.activeElement);
        const n = Curio.step(e, i < 0 ? 0 : i, btns.length);
        if (n !== undefined) { btns[n].focus(); this.focusIdx = n; this.syncReadout(); }
      });
    },
    update() {
      const svg = this.$('svg.dial'), stage = this.$('.stage'), empty = this.$('.empty'), zonesEl = this.$('.zones');
      const rawKind = this.p('kind'), kind = ['arc', 'ticks', 'needle'].includes(rawKind) ? rawKind : 'arc';
      const label = this.p('label') || '系統負載';
      this.$('.title').textContent = label;
      const minRaw = this.p('min'), maxRaw = this.p('max');
      const lo = Number.isFinite(minRaw) ? minRaw : 0, hi = Number.isFinite(maxRaw) && maxRaw > lo ? maxRaw : lo + 100;
      const hasValAttr = this.hasAttribute('value');
      const valAttr = this.getAttribute('value');
      const hasDataProp = this.data !== undefined;
      const unit = Curio.unit(this.p('unit') || (!hasValAttr && !hasDataProp ? DEMO_UNIT : ''));
      // 判斷示範 vs 空狀態：有設 data 但空陣列／null／全無效且沒給 value，或 value 明確設為無效值，即顯示空狀態
      let zones = [];
      if (!hasDataProp && !hasValAttr) zones = DEMO_ZONES.slice();
      else if (Array.isArray(this.data)) {
        zones = this.data
          .map(z => {
            if (!Array.isArray(z) || z.length < 2) return null;
            const a = parseFloat(z[0]), b = parseFloat(z[1]), t = TONE[z[2]] ? z[2] : 'ok';
            return Number.isFinite(a) && Number.isFinite(b) && b > a ? [a, b, t] : null;
          })
          .filter(Boolean);
      }
      const parsedVal = hasValAttr ? (valAttr === '' || valAttr === null ? NaN : Number(valAttr)) : (!hasDataProp ? DEMO_VAL : (zones.length ? zones[0][0] : NaN));
      const isEmpty = !Number.isFinite(parsedVal) || (hasDataProp && !hasValAttr && (!Array.isArray(this.data) || !zones.length));
      stage.hidden = isEmpty;
      zonesEl.hidden = isEmpty || !zones.length;
      empty.hidden = !isEmpty;
      this.$('.sub').textContent = isEmpty ? '' : `${Curio.short(lo)}–${Curio.short(hi)}${unit}`;
      if (isEmpty) {
        stage.removeAttribute('aria-valuenow');
        stage.setAttribute('aria-label', `${label}，目前沒有資料`);
        stage.setAttribute('aria-valuetext', '目前沒有資料');
        this.$('.sr').textContent = `${label}，目前沒有資料`;
        return;
      }
      const ratio = Curio.clamp((parsedVal - lo) / (hi - lo), 0, 1);
      const hitZone = zones.find(z => parsedVal >= z[0] && parsedVal <= z[1]) || (parsedVal > hi ? zones.at(-1) : zones[0]) || null;
      const accent = hitZone ? TONE[hitZone[2]].color : '';
      this.curState = { val: parsedVal, lo, hi, unit, label, ratio, zones, hitZone, accent };
      const uid = this.uid ||= 'g' + Math.random().toString(36).slice(2, 7);
      // 切換 kind 或分段改變時才重建 SVG 結構
      const zKey = JSON.stringify([kind, lo, hi, zones]);
      if (this.zoneKey !== zKey || !svg.childElementCount) {
        this.zoneKey = zKey;
        this.curKind = kind;
        const zoneSvg = zones.map(([a, b, tone], i) => {
          const za = START + Curio.clamp((a - lo) / (hi - lo), 0, 1) * SWEEP;
          const zb = START + Curio.clamp((b - lo) / (hi - lo), 0, 1) * SWEEP;
          const gap = zones.length > 1 ? 1.4 : 0;
          const d = arcD(CX, CY, R + 13, za + (i ? gap / 2 : 0), zb - (i < zones.length - 1 ? gap / 2 : 0));
          return d ? `<path class="zone-seg" data-zi="${i}" d="${d}" stroke="${TONE[tone].color}"/>` : '';
        }).join('');
        const [minX, minY] = pt(CX, CY, R + 14, START), [maxX, maxY] = pt(CX, CY, R + 14, START + SWEEP);
        const bounds = `<text class="bound" x="${minX.toFixed(1)}" y="${(minY + 18).toFixed(1)}" text-anchor="middle">${Curio.esc(Curio.short(lo))}</text><text class="bound" x="${maxX.toFixed(1)}" y="${(maxY + 18).toFixed(1)}" text-anchor="middle">${Curio.esc(Curio.short(hi))}</text>`;
        const innerRing = `<path class="track-in" d="${arcD(CX, CY, R - 13, START, START + SWEEP)}"/>`;
        let body = '';
        if (kind === 'arc') {
          body = `<path class="track" d="${arcD(CX, CY, R, START + CAP_DEG, START + SWEEP - CAP_DEG)}"/>${innerRing}<path class="val-arc glow" d="" data-ratio="0" data-sweep="0"/>`;
        } else if (kind === 'ticks') {
          body = innerRing + Array.from({ length: TOTAL_TICKS + 1 }, (_, i) => {
            const major = i % 5 === 0, deg = START + (i / TOTAL_TICKS) * SWEEP;
            const [x0, y0] = pt(CX, CY, major ? R - 12 : R - 5, deg);
            const [x1, y1] = pt(CX, CY, major ? R + 6 : R + 3, deg);
            return `<line class="tk" x1="${x0.toFixed(2)}" y1="${y0.toFixed(2)}" x2="${x1.toFixed(2)}" y2="${y1.toFixed(2)}" stroke-width="${major ? 2.6 : 1.4}"/>`;
          }).join('');
        } else {
          const tickLines = Array.from({ length: TOTAL_TICKS + 1 }, (_, i) => {
            const major = i % 5 === 0, deg = START + (i / TOTAL_TICKS) * SWEEP;
            const [x0, y0] = pt(CX, CY, major ? R - 12 : R - 5, deg);
            const [x1, y1] = pt(CX, CY, R + 4, deg);
            return `<line class="tk" x1="${x0.toFixed(2)}" y1="${y0.toFixed(2)}" x2="${x1.toFixed(2)}" y2="${y1.toFixed(2)}" stroke-width="${major ? 2.2 : 1.1}"/>`;
          }).join('');
          // 端點已由外圍 bound 標註，內圈只畫 25/50/75 避免與底部中央讀數重疊
          const majors = [0.25, 0.5, 0.75].map(f => {
            const [lx, ly] = pt(CX, CY, R - 23, START + f * SWEEP);
            return `<text class="tk-lbl" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}">${Curio.esc(Curio.short(lo + f * (hi - lo)))}</text>`;
          }).join('');
          body = `<defs><linearGradient id="${uid}-ng" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#dce4f2"/><stop offset="100%" stop-color="#9aa7bd"/></linearGradient><radialGradient id="${uid}-cap" cx="35%" cy="30%"><stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#4e5869"/><stop offset="100%" stop-color="#171b24"/></radialGradient></defs>${innerRing}${tickLines}${majors}<g class="needle-g" transform="rotate(-135 ${CX} ${CY})" data-angle="-135" data-ratio="0"><polygon points="${CX},${CY - 69} ${CX - 3.6},${CY + 6} ${CX - 5.2},${CY + 20} ${CX + 5.2},${CY + 20} ${CX + 3.6},${CY + 6}" fill="url(#${uid}-ng)" stroke="rgb(0 0 0/.35)" stroke-width=".6"/><line x1="${CX}" y1="${CY - 65}" x2="${CX}" y2="${CY - 8}" stroke="rgb(255 255 255/.9)" stroke-width=".8"/><circle cx="${CX}" cy="${CY}" r="10.5" fill="#12161e" stroke="rgb(255 255 255/.28)" stroke-width="1"/><circle cx="${CX}" cy="${CY}" r="7" fill="url(#${uid}-cap)"/><circle cx="${CX}" cy="${CY}" r="2.2" fill="#f3f7fd"/></g>`;
        }
        svg.innerHTML = zoneSvg + body + bounds;
        this.roomy();
      }
      // 重建分段互動列
      const btnKey = JSON.stringify(zones);
      if (this.btnKey !== btnKey) {
        this.btnKey = btnKey;
        zonesEl.innerHTML = zones.map(([a, b, tone], i) => `<button class="zbtn" type="button" data-zi="${i}" style="--zc:${TONE[tone].color}"><i style="background:${TONE[tone].color}"></i><span>${TONE[tone].label}</span><span>${Curio.esc(Curio.short(a))}–${Curio.esc(Curio.short(b))}</span></button>`).join('');
        zonesEl.querySelectorAll('.zbtn').forEach((btn, i) => {
          btn.addEventListener('pointerenter', () => { this.focusIdx = i; this.syncReadout(); });
          btn.addEventListener('focus', () => { this.focusIdx = i; this.syncReadout(); });
        });
      }
      this.syncReadout = () => {
        const st = this.curState;
        if (!st) return;
        const zi = this.focusIdx, activeZone = zi >= 0 ? st.zones[zi] : st.hitZone;
        const zColor = activeZone ? TONE[activeZone[2]].color : st.accent;
        svg.style.setProperty('--ac', zColor);
        svg.querySelectorAll('.zone-seg').forEach((el, i) => el.classList.toggle('lit', zi >= 0 ? i === zi : activeZone === st.zones[i]));
        zonesEl.querySelectorAll('.zbtn').forEach((el, i) => el.classList.toggle('on', zi >= 0 ? i === zi : activeZone === st.zones[i]));
        const nv = this.$('.nv'), nu = this.$('.num-unit'), tag = this.$('.state-tag');
        if (zi >= 0 && st.zones[zi]) {
          const [za, zb, tone] = st.zones[zi];
          nv.textContent = `${Curio.short(za)}–${Curio.short(zb)}`;
          nu.textContent = st.unit;
          tag.hidden = false;
          tag.style.color = TONE[tone].color;
          tag.innerHTML = `${Curio.icon(TONE[tone].icon)}<span>${TONE[tone].label}</span>`;
        } else {
          nv.textContent = fmtMain(st.val);
          nv.title = `${Curio.num(st.val)}${st.unit}`;
          nu.textContent = st.unit;
          if (st.hitZone) {
            const info = TONE[st.hitZone[2]];
            tag.hidden = false;
            tag.style.color = info.color;
            tag.innerHTML = `${Curio.icon(info.icon)}<span>${info.label}</span>`;
          } else tag.hidden = true;
        }
      };
      this.$('.center').classList.toggle('needle-mode', kind === 'needle');
      this.$('.center').style.top = kind === 'needle' ? '81%' : '56%';
      this.syncReadout();
      const overText = parsedVal > hi ? '，超出上限' : parsedVal < lo ? '，低於下限' : '';
      const zoneText = hitZone ? `，處於${TONE[hitZone[2]].label}區間` : '';
      const summary = `${label}，目前 ${Curio.num(parsedVal)}${unit}，範圍 ${Curio.num(lo)} 到 ${Curio.num(hi)}${unit}${zoneText}${overText}`;
      stage.setAttribute('aria-label', label);
      stage.setAttribute('aria-valuemin', String(lo));
      stage.setAttribute('aria-valuemax', String(hi));
      stage.setAttribute('aria-valuenow', String(parsedVal));
      stage.setAttribute('aria-valuetext', summary);
      this.$('.sr').textContent = summary;
      this.spr.to(ratio);
      if (kind !== 'needle') this.paintGeom(ratio);
    }
  });
})();
