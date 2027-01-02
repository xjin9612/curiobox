// <curio-funnel label="轉換漏斗" unit="人" fill></curio-funnel>  轉換漏斗；el.data = [['造訪', 12480], ['加入購物車', 8960], …]；寬版以直線多邊形斜面畫出往下收的通道，窄版（小於 440px）改為直排一列一步，自動標出掉最多的那一段，支援方向鍵與點擊；事件 select（detail: { name, value, index, share, drop }）
(() => {
  const DEMO = [['造訪', 12480], ['加入購物車', 8960], ['前往結帳', 4120], ['完成付款', 2980]];
  const WARN_COLOR = '#f6be58';
  const WARN_ICON = 'M12 4 3 20h18zM12 10v4.5M12 17h.01';
  const pctStr = n => Number.isFinite(n) ? (Math.abs(n) >= 10 || n === 0 ? Math.round(n) : +n.toFixed(1)) + '%' : '—';

  Curio.ui('funnel', {
    props: { label: '轉換漏斗', unit: '', fill: false },
    css: `:host{max-width:var(--w,100%);container-type:inline-size}
:host([plain]) .title{display:none}:host([fill]){height:100%;display:flex;flex-direction:column}
.wrap{display:flex;flex-direction:column;gap:12px;width:100%;height:100%;min-width:0}
.hd{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px 12px;min-width:0}
.title{font-size:15px;font-weight:650;color:var(--ink)}
.readout{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;font-size:14px;color:var(--mu);font-variant-numeric:tabular-nums;min-height:22px}
.readout b{color:var(--ink);font-weight:650}
.badge{display:inline-flex;align-items:center;gap:4px;padding:4px 8px;border-radius:99px;font-size:13px;font-weight:650;line-height:1.25;color:#1b1304;background:${WARN_COLOR};white-space:nowrap}
.badge svg.i{width:12px;height:12px}
.board{position:relative;flex:1;min-height:170px;width:100%;min-width:0;overflow:hidden}
:host([fill]) .board{min-height:140px}
svg.ch{width:100%;height:100%;display:block;overflow:visible}
.pillar{cursor:pointer;transition:opacity .2s var(--ez),fill .2s var(--ez)}
.pillar:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
.chute{pointer-events:none;transition:opacity .2s var(--ez)}
.lbl-n{font-size:13px;fill:var(--ink);font-weight:600;text-anchor:middle}
.lbl-v{font-size:14px;fill:var(--ink);font-weight:700;font-variant-numeric:tabular-nums;text-anchor:middle}
.lbl-p{font-size:13px;fill:var(--mu);font-variant-numeric:tabular-nums;text-anchor:middle}
.lbl-w{font-size:13px;fill:var(--warn);font-weight:700;text-anchor:middle}
.vlist{display:flex;flex-direction:column;gap:0;width:100%;min-width:0}
:host([fill]) .vlist{flex:1}:host([fill]) .vrow{flex:2 0 auto;align-content:center}:host([fill]) .vlink{flex:1 0 12px}
.vrow{display:grid;gap:8px;width:100%;padding:8px 12px;border:1px solid var(--ln);border-radius:12px;background:var(--sf);color:var(--ink);text-align:start;transition:border-color .18s var(--ez),background-color .18s var(--ez),opacity .18s var(--ez)}
.vrow.on,.vrow:hover{border-color:color-mix(in srgb,var(--ac) 72%,transparent);background:color-mix(in srgb,var(--ac) 12%,transparent)}
.vrow.dim{opacity:.58}
.vrow.worst{border-color:color-mix(in srgb,${WARN_COLOR} 62%,var(--ln))}
.vtop{display:flex;align-items:baseline;justify-content:space-between;gap:8px;min-width:0}
.vname{font-size:14px;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.vval{font-size:14px;font-weight:750;font-variant-numeric:tabular-nums;white-space:nowrap;flex:none}
.vbar-bg{position:relative;height:8px;border-radius:99px;background:color-mix(in srgb,var(--tint) 8%,transparent);overflow:hidden}
.vbar-fl{display:block;height:100%;border-radius:99px;transition:width .35s var(--ez),background-color .2s var(--ez)}
.vmeta{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 8px;font-size:13px;color:var(--mu);font-variant-numeric:tabular-nums}
.vlink{height:12px;width:100%;display:block}
.empty{display:grid;place-items:center;gap:8px;min-height:150px;padding:16px;text-align:center;color:var(--mu);font-size:14px}
.empty svg.i{width:28px;height:28px;opacity:.65}`,
    html: `<div class="wrap"><div class="hd"><span class="title"></span><span class="readout" aria-live="polite"></span></div><div class="board" hidden><svg class="ch" role="group" aria-label="各步驟"></svg></div><div class="vlist" role="group" aria-label="各步驟" hidden></div><div class="empty" hidden>${Curio.icon('M4 6h16l-6 7v5l-4 2v-7z')}<span>目前沒有資料</span></div><span class="sr" role="status" aria-live="polite"></span></div>`,
    mount() {
      Object.defineProperty(this, 'data', {
        configurable: true,
        get() { return this._data; },
        set(v) { this._data = v; if (this.mounted) this.update(); }
      });
      this.activeIdx = -1;
      this.narrow = false;
      // 放在固定高度的格子裡時，直排會太高，所以每一步還放得下就維持橫的
      this.tight = w => w < (this.p('fill') ? Math.max(240, (this.steps?.length || 4) * 74) : 440);
      this.lastW = this.lastH = 0;
      const syncMode = () => {
        const w = this.clientWidth || 480, h = this.p('fill') ? this.clientHeight : 0;
        const isNarrow = this.tight(w);
        if (Math.abs(w - this.lastW) > 6 || Math.abs(h - this.lastH) > 6 || isNarrow !== this.narrow) {
          this.lastW = w;
          this.lastH = h;
          this.narrow = isNarrow;
          if (this.mounted) this.render();
        }
      };
      const ro = new ResizeObserver(syncMode);
      ro.observe(this);
      this.ends.push(() => ro.disconnect());
      const onKey = e => {
        const steps = this.steps || [];
        if (!steps.length) return;
        const list = this.narrow ? this.$$('.vrow') : this.$$('.pillar');
        const cur = list.indexOf(this.root.activeElement);
        if (e.key === 'Enter' || e.key === ' ') {
          if (cur >= 0) { e.preventDefault(); this.pick(cur); }
          return;
        }
        const next = Curio.step(e, cur < 0 ? 0 : cur, list.length);
        if (next !== undefined) { list[next].focus(); this.activeIdx = next; this.syncFocus(); }
      };
      this.$('.board').addEventListener('keydown', onKey);
      this.$('.vlist').addEventListener('keydown', onKey);
      this.$('.board').addEventListener('pointerleave', () => { this.activeIdx = -1; this.syncFocus(); });
      this.$('.vlist').addEventListener('pointerleave', () => { this.activeIdx = -1; this.syncFocus(); });
      this.pick = i => {
        const st = this.steps?.[i];
        if (!st) return;
        this.activeIdx = i;
        this.syncFocus();
        this.emit('select', { name: st.name, value: st.value, index: i, share: st.share, drop: st.dropPct });
      };
      this.syncFocus = () => {
        const steps = this.steps || [], idx = this.activeIdx, readout = this.$('.readout');
        const hi = idx >= 0 ? steps[idx] : (steps.find(s => s.isWorst) || steps[0]);
        const fill = (node, hi) => {
          const valText = hi.value === null ? '—' : `${this.fmt(hi.value)}${this.unitStr}`;
          const diffText = hi.index === 0 ? '起始步驟' : hi.diffText;
          node.innerHTML = `<b>${Curio.esc(hi.name)}</b><span>${Curio.esc(valText)}</span><span>佔首步 ${pctStr(hi.share)}</span><span>${Curio.esc(diffText)}</span>`;
        };
        if (readout.of !== steps) { readout.of = steps; Curio.room(this, this.$('.hd'), ...steps.map(s => g => fill(g.querySelector('.readout'), s))); }
        if (hi) fill(readout, hi); else readout.textContent = '';
        this.$$('.pillar').forEach((el, i) => {
          const active = idx >= 0 ? i === idx : steps[i]?.isWorst;
          el.style.opacity = idx >= 0 ? (i === idx ? '1' : '0.42') : (steps[i]?.isWorst ? '1' : '0.88');
          el.setAttribute('aria-current', active ? 'true' : 'false');
        });
        this.$$('.chute').forEach(el => { el.style.opacity = idx >= 0 ? '0.48' : '0.9'; });
        this.$$('.vrow').forEach((el, i) => {
          el.classList.toggle('on', i === idx);
          el.classList.toggle('dim', idx >= 0 && i !== idx);
        });
      };
      this.render = () => {
        const board = this.$('.board'), vlist = this.$('.vlist'), empty = this.$('.empty');
        const steps = this.steps || [];
        if (!steps.length) {
          board.hidden = true; vlist.hidden = true; empty.hidden = false;
          this.$('.readout').textContent = '';
          this.$('.sr').textContent = `${this.labelStr}，目前沒有資料`;
          return;
        }
        empty.hidden = true;
        this.narrow = this.tight(this.clientWidth || 480);
        board.hidden = this.narrow;
        vlist.hidden = !this.narrow;
        const unit = this.unitStr;
        const uid = this.uid ||= 'f' + Math.random().toString(36).slice(2, 7);
        if (this.narrow) {
          vlist.innerHTML = steps.map((s, i) => {
            const fillColor = `color-mix(in srgb,var(--ac) ${Math.round(92 - (i / Math.max(1, steps.length - 1)) * 46)}%,light-dark(#e3e9f6,rgb(20 26 38)))`;
            const conn = i < steps.length - 1 ? (() => {
              const w0 = Math.max(2, s.ratio * 100), w1 = Math.max(2, steps[i + 1].ratio * 100);
              return `<svg class="vlink" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,0 ${w0.toFixed(2)},0 ${w1.toFixed(2)},12 0,12" fill="url(#${uid}-vg)" stroke="light-dark(rgb(18 28 56/.1),rgb(255 255 255/.12))" stroke-width=".4"/></svg>`;
            })() : '';
            return `<button class="vrow ${s.isWorst ? 'worst' : ''}" type="button" data-i="${i}" data-ratio="${s.ratio.toFixed(4)}"><div class="vtop"><span class="vname">${Curio.esc(s.name)}</span><span class="vval">${Curio.esc(s.value === null ? '—' : this.fmt(s.value) + unit)}</span></div><div class="vbar-bg"><span class="vbar-fl" style="width:${(s.ratio * 100).toFixed(2)}%;background:${fillColor}"></span></div><div class="vmeta"><span>佔首步 ${pctStr(s.share)}・${Curio.esc(s.index === 0 ? '起始步驟' : s.diffText)}</span>${s.isWorst ? `<span class="badge">${Curio.icon(WARN_ICON)}掉最多</span>` : ''}</div></button>${conn}`;
          }).join('') + `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="${uid}-vg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="light-dark(rgb(18 28 56/.12),rgb(255 255 255/.16))"/><stop offset="100%" stop-color="light-dark(rgb(18 28 56/.04),rgb(255 255 255/.05))"/></linearGradient></defs></svg>`;
          vlist.querySelectorAll('.vrow').forEach((btn, i) => {
            btn.addEventListener('pointerenter', () => { this.activeIdx = i; this.syncFocus(); });
            btn.addEventListener('focus', () => { this.activeIdx = i; this.syncFocus(); });
            btn.addEventListener('click', () => this.pick(i));
          });
        } else {
          const n = steps.length;
          const W = Math.max(200, Math.round(board.clientWidth || this.clientWidth || 560));
          const H = this.p('fill') ? Math.max(140, Math.round(board.clientHeight || 220)) : 228;
          const padX = 18, padTop = 30, padBot = 52;
          const usableW = Math.max(120, W - padX * 2);
          const maxBarH = Math.max(60, H - padTop - padBot);
          const midY = padTop + maxBarH / 2;
          const slotW = usableW / n;
          const barW = Math.max(8, Math.min(88, slotW * (n <= 6 ? 0.56 : n <= 14 ? 0.66 : 0.78)));
          const stepGap = slotW - barW;
          const showAllLbl = n <= 8;
          const lblEvery = showAllLbl ? 1 : Math.max(1, Math.ceil(n / 6));
          const bars = steps.map((s, i) => {
            const x = padX + i * slotW + stepGap / 2;
            const h = Math.max(0, s.ratio) * maxBarH;
            const y = midY - h / 2;
            return { s, x, y, w: barW, h, cx: x + barW / 2 };
          });
          const defs = `<defs><linearGradient id="${uid}-ch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="light-dark(rgb(18 28 56/.16),rgb(255 255 255/.24))"/><stop offset="48%" stop-color="light-dark(rgb(18 28 56/.07),rgb(255 255 255/.09))"/><stop offset="100%" stop-color="light-dark(rgb(18 28 56/.03),rgb(0 0 0/.22))"/></linearGradient><linearGradient id="${uid}-chw" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="rgb(246 190 88/.48)"/><stop offset="50%" stop-color="rgb(246 190 88/.22)"/><stop offset="100%" stop-color="rgb(112 72 10/.35)"/></linearGradient></defs>`;
          const chutes = bars.slice(0, -1).map((b, i) => {
            const nx = bars[i + 1];
            const pts = `${(b.x + b.w).toFixed(2)},${b.y.toFixed(2)} ${nx.x.toFixed(2)},${nx.y.toFixed(2)} ${nx.x.toFixed(2)},${(nx.y + nx.h).toFixed(2)} ${(b.x + b.w).toFixed(2)},${(b.y + b.h).toFixed(2)}`;
            const grad = nx.s.isWorst ? `url(#${uid}-chw)` : `url(#${uid}-ch)`;
            return `<polygon class="chute" data-ci="${i}" points="${pts}" fill="${grad}" stroke="light-dark(rgb(18 28 56/.1),rgb(255 255 255/.12))" stroke-width=".8"/>`;
          }).join('');
          const rects = bars.map((b, i) => {
            const shade = Math.round(96 - (i / Math.max(1, n - 1)) * 46);
            const fill = `color-mix(in srgb,var(--ac) ${shade}%,light-dark(#e3e9f6,rgb(18 24 36)))`;
            const shouldLbl = showAllLbl || i === 0 || i === n - 1 || b.s.isWorst || i % lblEvery === 0;
            const labelSvg = shouldLbl ? `<text class="lbl-v" x="${b.cx.toFixed(1)}" y="${(padTop - 10).toFixed(1)}">${Curio.esc(b.s.value === null ? '—' : this.fmt(b.s.value))}</text><text class="lbl-n" x="${b.cx.toFixed(1)}" y="${(H - 31).toFixed(1)}">${Curio.esc(b.s.name)}</text><text class="lbl-p" x="${b.cx.toFixed(1)}" y="${(H - 16).toFixed(1)}">${pctStr(b.s.share)}${b.s.index > 0 && showAllLbl && slotW >= 80 ? '・' + Curio.esc(b.s.shortDiff) : ''}</text>${b.s.isWorst ? `<text class="lbl-w" x="${b.cx.toFixed(1)}" y="${(H - 2).toFixed(1)}">▲ 掉最多</text>` : ''}` : '';
            // 圖上看得到的字要原樣出現在名稱裡，用語音控制的人才叫得到
            const seen = labelSvg.replace(/<[^>]+>/g, '');
            return `<g class="pillar" role="button" tabindex="${i === 0 ? 0 : -1}" data-i="${i}" data-ratio="${b.s.ratio.toFixed(4)}" data-h="${b.h.toFixed(2)}" aria-label="${seen}${seen ? '，' : ''}${Curio.esc(`${b.s.name}，${b.s.value === null ? '無資料' : Curio.num(b.s.value) + unit}，佔首步 ${pctStr(b.s.share)}${b.s.isWorst ? '，流失最多' : ''}`)}"><rect x="${b.x.toFixed(2)}" y="${b.y.toFixed(2)}" width="${b.w.toFixed(2)}" height="${b.h.toFixed(2)}" rx="${Math.min(5, b.w / 4).toFixed(1)}" fill="${fill}" stroke="${b.s.isWorst ? WARN_COLOR : 'light-dark(rgb(18 28 56/.2),rgb(255 255 255/.26))'}" stroke-width="${b.s.isWorst ? 1.4 : .9}"/>${labelSvg}</g>`;
          }).join('');
          const svg = this.$('svg.ch');
          svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
          svg.innerHTML = defs + chutes + rects;
          // 念出來的名稱要包含看得到的字，截短後一起換
          svg.querySelectorAll('.pillar').forEach(g => { const seen = () => [...g.querySelectorAll('text')].map(t => t.textContent).join(''), was = seen(), n = g.querySelector('.lbl-n'); if (!n) return; Curio.clip(n, slotW - 8); g.setAttribute('aria-label', seen() + g.getAttribute('aria-label').slice(was.length)); });
          svg.querySelectorAll('.pillar').forEach((el, i) => {
            el.addEventListener('pointerenter', () => { this.activeIdx = i; this.syncFocus(); });
            el.addEventListener('focus', () => { this.activeIdx = i; this.syncFocus(); });
            el.addEventListener('click', () => this.pick(i));
          });
        }
        const worst = steps.find(s => s.isWorst);
        const summary = `${this.labelStr}，共 ${steps.length} 步，第一步 ${steps[0].name} ${steps[0].value === null ? '無資料' : Curio.num(steps[0].value) + unit}，最後一步 ${steps.at(-1).name} ${steps.at(-1).value === null ? '無資料' : Curio.num(steps.at(-1).value) + unit}${worst ? `，掉最多為「${worst.name}」（${worst.diffText}）` : ''}`;
        this.$('.sr').textContent = summary;
        this.syncFocus();
      };
    },
    update() {
      this.labelStr = this.p('label') || '轉換漏斗';
      this.unitStr = Curio.unit(this.p('unit'));
      this.$('.title').textContent = this.labelStr;
      const raw = this.data === undefined ? DEMO : this.data;
      const rows = Array.isArray(raw) ? raw.map((d, i) => {
        if (Array.isArray(d)) return [String(d[0] ?? `步驟 ${i + 1}`), d[1] === null || d[1] === undefined || d[1] === '' ? null : Number(d[1])];
        if (d && typeof d === 'object') return [String(d.name ?? `步驟 ${i + 1}`), d.value === null || d.value === undefined || d.value === '' ? null : Number(d.value)];
        return null;
      }).filter(Boolean).map(([name, val]) => [name, Number.isFinite(val) ? val : null]) : [];
      const posVals = rows.map(r => r[1]).filter(v => v !== null && v > 0);
      if (!posVals.length) {
        this.steps = [];
        this.render?.();
        return;
      }
      // 每一步的格子放得下完整數字就寫完整的，放不下就整張圖都縮寫
      const slot = this.tight(this.clientWidth || 480) ? 200 : (Math.max(360, this.clientWidth || 480) - 36) / rows.length, full = Math.max(...posVals.map(v => Curio.num(v).length)) * 8.6 < slot - 8;
      this.fmt = full ? Curio.num : Curio.short;
      const base = rows[0][1] !== null && rows[0][1] > 0 ? rows[0][1] : Math.max(...posVals);
      const scaleMax = Math.max(base, ...posVals);
      let worstIdx = -1, worstAbs = 0;
      const steps = rows.map(([name, val], i) => {
        const clamped = val !== null && val > 0 ? val : 0;
        const ratio = scaleMax > 0 ? clamped / scaleMax : 0;
        const share = base > 0 && val !== null ? (val / base) * 100 : NaN;
        let dropPct = NaN, diffText = '無前一步比較', shortDiff = '';
        if (i > 0 && rows[i - 1][1] !== null && rows[i - 1][1] > 0 && val !== null) {
          const prev = rows[i - 1][1], delta = val - prev;
          dropPct = ((prev - val) / prev) * 100;
          diffText = delta < 0 ? `較上步少 ${this.fmt(-delta)}（−${pctStr(dropPct)}）` : delta > 0 ? `較上步多 ${this.fmt(delta)}（+${pctStr(-dropPct)}）` : '與上步持平';
          shortDiff = delta < 0 ? `−${pctStr(dropPct)}` : delta > 0 ? `+${pctStr(-dropPct)}` : '0%';
          // 看流失的人數，不看比例：最後 1 人變 0 人是 −100%，卻不是最該修的一步
          if (prev - val > worstAbs) {
            worstAbs = prev - val; worstIdx = i;
          }
        }
        return { name, value: val, index: i, ratio, share, dropPct, diffText, shortDiff, isWorst: false };
      });
      if (worstIdx >= 0) steps[worstIdx].isWorst = true;
      this.steps = steps;
      if (this.activeIdx >= steps.length) this.activeIdx = -1;
      this.render?.();
    }
  });
})();
