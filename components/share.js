// <curio-share kind="bar|ring" label="流量來源" unit="%" fill></curio-share>  佔比圖；el.data = [['搜尋', 44.2], ['直接', 24.8], …]；bar 為 2px 間隙分段條，ring 為帶厚度圓環且中央顯示總數；超過 6 項自動把最小項目併成「其他」並可點開收回明細，百分比四捨五入後加總恆為 100；支援方向鍵；事件 select（detail: { name, value, percent, isOther }）
(() => {
  const DEMO = [['搜尋', 5304], ['直接', 2976], ['社群', 1980], ['推薦', 1092], ['電子報', 648]];
  const SHADES = [
    'var(--ac)',
    'color-mix(in srgb,var(--ac) 74%,light-dark(#eef1f8,rgb(18 22 32)))',
    'color-mix(in srgb,var(--ac) 56%,light-dark(#eef1f8,rgb(18 22 32)))',
    'color-mix(in srgb,var(--ac) 40%,light-dark(#eef1f8,rgb(18 22 32)))',
    'color-mix(in srgb,var(--ac) 28%,light-dark(#eef1f8,rgb(18 22 32)))',
    'color-mix(in srgb,var(--ac) 19%,light-dark(#e6eaf4,rgb(28 34 46)))'
  ];
  const CX = 110, CY = 110, RO = 92, RI = 64, RM = (RO + RI) / 2;
  const rad = d => d * Math.PI / 180;
  const pt = (r, deg) => [CX + r * Math.cos(rad(deg)), CY + r * Math.sin(rad(deg))];
  // 環形扇區：用圓弧加直線收邊確保各段之間精確維持 2px 間隙
  const sectorD = (a0, a1) => {
    const span = a1 - a0;
    if (!(span > 0.05)) return '';
    if (span >= 359.9) {
      return `M${CX},${CY - RO}A${RO},${RO} 0 1 1 ${CX - 0.01},${CY - RO}ZM${CX},${CY - RI}A${RI},${RI} 0 1 0 ${CX - 0.01},${CY - RI}Z`;
    }
    const large = span > 180 ? 1 : 0;
    const [ox0, oy0] = pt(RO, a0), [ox1, oy1] = pt(RO, a1);
    const [ix1, iy1] = pt(RI, a1), [ix0, iy0] = pt(RI, a0);
    return `M${ox0.toFixed(2)},${oy0.toFixed(2)}A${RO},${RO} 0 ${large} 1 ${ox1.toFixed(2)},${oy1.toFixed(2)}L${ix1.toFixed(2)},${iy1.toFixed(2)}A${RI},${RI} 0 ${large} 0 ${ix0.toFixed(2)},${iy0.toFixed(2)}Z`;
  };
  const allocatePct = values => {
    const total = values.reduce((a, b) => a + b, 0);
    if (!(total > 0)) return values.map(() => 0);
    const exact = values.map(v => (v / total) * 100);
    const floors = exact.map(x => Math.floor(x));
    const rem = 100 - floors.reduce((a, b) => a + b, 0);
    const order = exact.map((x, i) => [x - floors[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    for (let k = 0; k < rem; k++) floors[order[k % order.length][1]]++;
    return floors;
  };

  Curio.ui('share', {
    props: { kind: 'bar', label: '流量來源', unit: '', fill: false },
    css: `:host{max-width:var(--w,100%);container-type:inline-size}
:host([plain]) .hd{display:none}:host([fill]){container-type:size;height:100%;display:flex;flex-direction:column}
.wrap{display:flex;flex-direction:column;gap:12px;width:100%;height:100%;min-width:0}
.hd{display:flex;align-items:baseline;justify-content:space-between;gap:8px;min-width:0}
.title{font-size:15px;font-weight:650;color:var(--ink)}
.total{font-size:14px;color:var(--mu);font-variant-numeric:tabular-nums;white-space:nowrap}
.bar-wrap{display:flex;flex-direction:column;gap:12px;flex:1;justify-content:center;min-width:0}
.bar{display:flex;gap:2px;width:100%;height:26px;min-width:0}
.seg{flex-basis:0;min-width:4px;border:0;padding:0;border-radius:3px;background:var(--sc);transition:opacity .18s var(--ez),transform .18s var(--ez),filter .18s var(--ez)}
.seg:first-child{border-top-left-radius:8px;border-bottom-left-radius:8px}
.seg:last-child{border-top-right-radius:8px;border-bottom-right-radius:8px}
.seg.on,.seg:hover{background:var(--ac);transform:scaleY(1.12);filter:drop-shadow(0 0 8px color-mix(in srgb,var(--ac) 45%,transparent))}
.seg.dim{opacity:.4}
.ring-wrap{display:flex;align-items:center;gap:16px;flex:1;min-width:0;min-height:0;justify-content:center}
.ring-wrap .legend{flex:1;display:flex;flex-direction:column;justify-content:center;gap:0;max-height:100%}
.ring-box{container-type:inline-size;position:relative;width:clamp(132px,42cqi,184px);aspect-ratio:1/1;flex:none;display:grid;place-items:center}
/* 直排時圖例優先，圓環讓出高度 */
@container(max-width:330px){.ring-wrap{flex-direction:column;gap:12px}.ring-wrap .legend{flex:0 1 auto;min-height:0}.ring-wrap .ring-box{width:clamp(118px,calc(100cqb - var(--n,5)*44px - 12px),184px)}}
@container(max-width:130px){.rc-lbl span{display:none}}
svg.ring{width:100%;height:100%;display:block;overflow:visible}
.arc-seg{cursor:pointer;stroke:color-mix(in srgb,var(--tint) 14%,transparent);stroke-width:.7;stroke-linejoin:round;transition:opacity .18s var(--ez),transform .18s var(--ez),fill .18s var(--ez);transform-origin:110px 110px}
.arc-seg.on,.arc-seg:hover{fill:var(--ac);transform:scale(1.03)}
.arc-seg.dim{opacity:.38}
.ring-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:0 28px;text-align:center;pointer-events:none}
.rc-num{font-size:min(22px,15cqw);font-size:round(down,min(22px,15cqw),2px);font-weight:750;line-height:1.1;color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap}
.rc-lbl{font-size:13px;color:var(--mu);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rc-sub{font-size:13px;color:var(--mu);font-variant-numeric:tabular-nums;white-space:nowrap}
.legend{display:grid;grid-template-columns:repeat(auto-fit,minmax(188px,1fr));gap:0 12px;width:100%;min-width:0}

/* 看起來 38 高，能點的是整格 44 */
.li{flex:0 1 44px;min-height:32px;height:44px;display:flex;align-items:center;gap:8px;padding:4px 8px;border:solid transparent;border-width:3px 1px;border-radius:12px;background:color-mix(in srgb,var(--tint) 4%,transparent) padding-box;color:var(--ink);font-size:14px;text-align:start;transition:border-color .18s,background-color .18s,opacity .18s;line-height:1.25}
.li.on,.li:hover{background:color-mix(in srgb,var(--ac) 20%,transparent) padding-box}
.li.dim{opacity:.52}
.li i{width:9px;height:9px;border-radius:3px;flex:none;background:var(--sc)}
.li.on i,.li:hover i{background:var(--ac)}
.li .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.li .vl{font-size:13px;color:var(--mu);font-variant-numeric:tabular-nums;white-space:nowrap}
.li .pc{font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap;min-width:34px;text-align:end}
.other-box{border:1px solid var(--ln);border-radius:12px;background:color-mix(in srgb,var(--tint) 4%,transparent);padding:12px 12px;display:grid;gap:8px}
.other-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;color:var(--mu)}
.other-close{min-height:30px;padding:0 12px;border:1px solid var(--ln);border-radius:8px;background:var(--sf);color:var(--ink);font-size:13px}
.other-list{display:grid;gap:4px}
.other-row{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:13px;font-variant-numeric:tabular-nums}
.other-row span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.other-row b{font-weight:650;white-space:nowrap}
.empty{display:grid;place-items:center;gap:8px;min-height:140px;padding:16px;text-align:center;color:var(--mu);font-size:14px}
.empty svg.i{width:28px;height:28px;opacity:.65}
@container(max-width:300px){.ring-box{width:154px;height:154px}.legend{grid-template-columns:minmax(0,1fr)}}
@container(max-width:460px) and (min-height:330px){.ring-wrap{flex-direction:column;gap:16px}.ring-box{width:clamp(118px,min(64cqw,calc(100cqh - var(--r,3)*44px - 16px)),240px)!important;height:auto}.ring-wrap .legend{flex:none;display:grid;width:100%;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 8px}.ring-wrap .vl{display:none}}
@container(max-width:330px) and (min-height:330px){.li{gap:4px;padding-inline:8px;font-size:13px}.li .pc{min-width:0}}`,
    html: `<div class="wrap"><div class="hd"><span class="title"></span><span class="total"></span></div><div class="bar-wrap" hidden><div class="bar" role="group" aria-label="各部分"></div></div><div class="ring-wrap" hidden><div class="ring-box"><svg class="ring" viewBox="0 0 220 220" role="group" aria-label="各部分"></svg><div class="ring-center" aria-hidden="true"><span class="rc-num"></span><span class="rc-lbl"></span><span class="rc-sub"></span></div></div><div class="legend l-ring" role="group" aria-label="明細"></div></div><div class="legend l-bar" role="group" aria-label="明細" hidden></div><div class="other-box" hidden><div class="other-hd"><span class="other-t">「其他」明細</span><button class="other-close" type="button">收合</button></div><div class="other-list"></div></div><div class="empty" hidden>${Curio.icon('M12 3a9 9 0 1 0 9 9h-9z')}<span>目前沒有資料</span></div><span class="sr" role="status" aria-live="polite"></span></div>`,
    mount() {
      Object.defineProperty(this, 'data', {
        configurable: true,
        get() { return this._data; },
        set(v) { this._data = v; if (this.mounted) this.update(); }
      });
      this.activeIdx = -1;
      this.otherOpen = false;
      this.$('.other-close').addEventListener('click', () => { this.otherOpen = false; this.syncOther(); });
      const clearLeave = () => { this.activeIdx = -1; this.syncFocus(); };
      for (const sel of ['.bar', '.ring', '.l-bar', '.l-ring']) {
        this.$(sel).addEventListener('pointerleave', clearLeave);
        this.$(sel).addEventListener('keydown', e => {
          const items = [...this.$(sel).querySelectorAll('[data-i]')];
          if (!items.length) return;
          const cur = items.indexOf(this.root.activeElement);
          if (e.key === 'Enter' || e.key === ' ') {
            if (cur >= 0) { e.preventDefault(); this.pick(cur); }
            return;
          }
          const n = Curio.step(e, cur < 0 ? 0 : cur, items.length);
          if (n !== undefined) { items[n].focus(); this.activeIdx = n; this.syncFocus(); }
        });
      }
      this.pick = i => {
        const s = this.segs?.[i];
        if (!s) return;
        this.activeIdx = i;
        if (s.isOther) { this.otherOpen = !this.otherOpen; this.syncOther(); }
        this.syncFocus();
        this.emit('select', { name: s.name, value: s.value, percent: s.pct, isOther: s.isOther });
      };
      this.syncOther = () => {
        const other = this.segs?.find(s => s.isOther);
        const box = this.$('.other-box');
        const show = Boolean(other && this.otherOpen);
        box.hidden = !show;
        this.$$('[data-other="true"]').forEach(el => el.setAttribute('aria-expanded', String(show)));
        if (show) {
          this.$('.other-t').textContent = `「其他」明細（${other.children.length} 項）`;
          this.$('.other-list').innerHTML = other.children.map(c => `<div class="other-row"><span>${Curio.esc(c.name)}</span><b>${Curio.esc(Curio.num(c.value))}${Curio.esc(this.unitStr)}・${c.exactPct}%</b></div>`).join('');
        }
      };
      this.syncFocus = () => {
        const segs = this.segs || [], idx = this.activeIdx;
        const focused = idx >= 0 ? segs[idx] : null;
        this.$$('.seg, .arc-seg, .li').forEach(el => {
          const i = Number(el.dataset.i);
          el.classList.toggle('on', i === idx);
          el.classList.toggle('dim', idx >= 0 && i !== idx);
        });
        if (focused) {
          this.$('.rc-num').textContent = `${focused.pct}%`;
          this.$('.rc-lbl').textContent = focused.name;
          this.$('.rc-sub').textContent = `${Curio.short(focused.value)}${this.unitStr}`;
        } else {
          this.$('.rc-num').textContent = Curio.short(this.totalVal || 0);
          this.$('.rc-lbl').innerHTML = this.unitStr ? `總計<span>（${Curio.esc(this.unitStr.trim())}）</span>` : '總計';
          this.$('.rc-sub').textContent = '';
        }
      };
    },
    update() {
      const kind = this.p('kind') === 'ring' ? 'ring' : 'bar';
      const label = this.p('label') || '流量來源';
      this.unitStr = Curio.unit(this.p('unit'));
      this.$('.title').textContent = label;
      const raw = this.data === undefined ? DEMO : this.data;
      const valid = Array.isArray(raw) ? raw.map((d, i) => {
        if (Array.isArray(d)) return [String(d[0] ?? `項目 ${i + 1}`), Number(d[1])];
        if (d && typeof d === 'object') return [String(d.name ?? `項目 ${i + 1}`), Number(d.value)];
        return null;
      }).filter(x => x && Number.isFinite(x[1]) && x[1] > 0) : [];
      const barWrap = this.$('.bar-wrap'), ringWrap = this.$('.ring-wrap'), lBar = this.$('.l-bar'), empty = this.$('.empty');
      if (!valid.length) {
        this.segs = []; this.totalVal = 0; this.otherOpen = false;
        barWrap.hidden = true; ringWrap.hidden = true; lBar.hidden = true; this.$('.other-box').hidden = true; empty.hidden = false;
        this.$('.total').textContent = '';
        this.$('.sr').textContent = `${label}，目前沒有資料`;
        return;
      }
      empty.hidden = true;
      const sorted = valid.slice().sort((a, b) => b[1] - a[1]);
      let grouped = sorted.map(([name, value]) => ({ name, value, isOther: false, children: [] }));
      if (grouped.length > 6) {
        const keep = grouped.slice(0, 5), rest = grouped.slice(5);
        const totalAll = sorted.reduce((a, b) => a + b[1], 0);
        const children = rest.map(c => ({ name: c.name, value: c.value, exactPct: +((c.value / totalAll) * 100).toFixed(1) }));
        grouped = [...keep, { name: '其他', value: rest.reduce((a, b) => a + b.value, 0), isOther: true, children }];
      }
      const total = grouped.reduce((a, b) => a + b.value, 0);
      const pcts = allocatePct(grouped.map(g => g.value));
      const segs = grouped.map((g, i) => ({ ...g, pct: pcts[i], ratio: g.value / total, color: SHADES[Math.min(i, SHADES.length - 1)] }));
      this.segs = segs;
      this.totalVal = total;
      if (this.activeIdx >= segs.length) this.activeIdx = -1;
      if (!segs.some(s => s.isOther)) this.otherOpen = false;
      this.$('.total').textContent = `總計 ${Curio.short(total)}${this.unitStr}`;
      this.style.setProperty('--n', segs.length); this.style.setProperty('--r', Math.ceil(segs.length / 2));
      const legendHtml = segs.map((s, i) => `<button class="li" type="button" title="${Curio.esc(`${s.name} ${Curio.num(s.value)}${this.unitStr}`)}" data-i="${i}" ${s.isOther ? `data-other="true" aria-expanded="${this.otherOpen}"` : ''} style="--sc:${s.color}"><i aria-hidden="true"></i><span class="nm">${Curio.esc(s.name)}${s.isOther ? ' ▾' : ''}</span><span class="vl">${Curio.esc(Curio.short(s.value))}${Curio.esc(this.unitStr)}</span><span class="pc">${s.pct}%</span></button>`).join('');
      const bindInteractive = root => {
        root.querySelectorAll('[data-i]').forEach((el, i) => {
          el.addEventListener('pointerenter', () => { this.activeIdx = i; this.syncFocus(); });
          el.addEventListener('focus', () => { this.activeIdx = i; this.syncFocus(); });
          el.addEventListener('click', () => this.pick(i));
        });
      };
      barWrap.hidden = kind !== 'bar';
      lBar.hidden = kind !== 'bar';
      ringWrap.hidden = kind !== 'ring';
      if (kind === 'bar') {
        const bar = this.$('.bar');
        bar.innerHTML = segs.map((s, i) => `<button class="seg" type="button"  data-i="${i}" data-ratio="${s.ratio.toFixed(4)}" data-pct="${s.pct}" ${s.isOther ? `data-other="true" aria-expanded="${this.otherOpen}"` : ''} style="flex-grow:${s.value};--sc:${s.color}" aria-label="${Curio.esc(`${s.name}，${Curio.num(s.value)}${this.unitStr}，${s.pct}%${s.isOther ? '，點開查看明細' : ''}`)}"></button>`).join('');
        lBar.innerHTML = legendHtml;
        bindInteractive(bar);
        bindInteractive(lBar);
      } else {
        const svg = this.$('svg.ring'), lRing = this.$('.l-ring');
        const uid = this.uid ||= 's' + Math.random().toString(36).slice(2, 7);
        const gapDeg = segs.length > 1 ? Math.min(3, (2 / RM) * (180 / Math.PI)) : 0;
        let angle = -90;
        const paths = segs.map((s, i) => {
          const sweep = s.ratio * 360;
          const g = segs.length > 1 ? Math.min(gapDeg, sweep * 0.35) : 0;
          const a0 = angle + g / 2, a1 = angle + sweep - g / 2;
          angle += sweep;
          return `<path class="arc-seg" role="button" tabindex="${i === 0 ? 0 : -1}" data-i="${i}" data-ratio="${s.ratio.toFixed(4)}" data-sweep="${sweep.toFixed(2)}" data-pct="${s.pct}" ${s.isOther ? `data-other="true" aria-expanded="${this.otherOpen}"` : ''} d="${sectorD(a0, a1)}" fill="${s.color}" aria-label="${Curio.esc(`${s.name}，${Curio.num(s.value)}${this.unitStr}，${s.pct}%${s.isOther ? '，點開查看明細' : ''}`)}"/>`;
        }).join('');
        svg.innerHTML = `<defs><filter id="${uid}-in" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#000" flood-opacity=".42"/></filter></defs><circle cx="${CX}" cy="${CY}" r="${RM}" fill="none" stroke="rgb(255 255 255/.06)" stroke-width="${RO - RI}"/><g filter="url(#${uid}-in)">${paths}</g><circle cx="${CX}" cy="${CY}" r="${RO - 1}" fill="none" stroke="rgb(255 255 255/.14)" stroke-width=".8"/><circle cx="${CX}" cy="${CY}" r="${RI - 1}" fill="none" stroke="rgb(255 255 255/.12)" stroke-width=".8"/>`;
        lRing.innerHTML = legendHtml;
        bindInteractive(svg);
        bindInteractive(lRing);
      }
      this.syncOther();
      this.syncFocus();
      this.$('.sr').textContent = `${label}，總計 ${Curio.num(total)}${this.unitStr}，${segs.map(s => `${s.name} ${s.pct}%`).join('、')}`;
    }
  });
})();
