// <curio-scrollarea axis="both" height="210" label="自訂捲動區">  自訂捲動區；保留原生捲動與滾輪，捲動時浮現細軌、靜止後淡隱，拇指可拖曳並延續手勢速度；用手指或拇指拉過頭會拉開再彈回；事件 scroll（detail: { x, y, maxX, maxY }）；el.items = [[標題, 說明], …]
Curio.ui('scrollarea', {
  props: { axis: 'both', height: 210, label: '自訂捲動區' },
  css: `:host{--w:420px;--sa-h:210px;--sa-track:light-dark(rgb(18 28 56/.08),rgb(255 255 255/.1));--sa-thumb:light-dark(rgb(18 28 56/.4),rgb(255 255 255/.52));--sa-thumb-hi:light-dark(rgb(18 28 56/.7),rgb(255 255 255/.88))}
.sa{position:relative;height:var(--sa-h);border-radius:12px;background:var(--sf);border:1px solid var(--ln);overflow:hidden}
.vp{width:100%;height:100%;overflow:auto;scrollbar-width:none;padding:12px 20px 20px 16px;-webkit-overflow-scrolling:touch}
.vp::-webkit-scrollbar{display:none}
.vp:focus-visible{outline-offset:-3px;border-radius:11px}
:host([axis=y]) .vp{overflow-x:hidden;overflow-y:auto}
:host([axis=x]) .vp{overflow-x:auto;overflow-y:hidden}
.list{display:flex;flex-direction:column;gap:8px;min-width:460px}
:host([axis=y]) .list{min-width:0}
:host([axis=x]) .list{flex-direction:row;min-width:max-content;height:100%;align-items:stretch}
.row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 16px;border-radius:12px;background:color-mix(in srgb,var(--tint) 6%,transparent);border:1px solid color-mix(in srgb,var(--tint) 9%,transparent);white-space:nowrap}
:host([axis=y]) .row{white-space:normal}:host([axis=y]) .row b{flex:none;max-width:60%}.sa{container-type:inline-size}@container(max-width:400px){:host([axis=y]) .row{display:grid;justify-content:start;gap:4px}:host([axis=y]) .row b{max-width:none}}
:host([axis=x]) .row{flex-direction:column;justify-content:center;align-items:flex-start;min-width:168px}
.row b{font-weight:600;color:var(--ink)}
.row span{color:var(--mu);font-size:14px}
:host([axis=x]) .in{height:100%}
.empty{padding:36px 16px;text-align:center;color:var(--mu)}
.tk{position:absolute;z-index:2;border-radius:99px;background:var(--sa-track);opacity:0;pointer-events:none;transition:opacity .28s var(--ez)}
.tk.on{opacity:1;pointer-events:auto}
.tk.off{display:none}
.tk-y{top:8px;right:4px;bottom:14px;width:6px}
.tk-x{left:8px;right:14px;bottom:4px;height:6px}
.th{position:relative;display:block;border:0;padding:0;border-radius:99px;background:var(--sa-thumb);cursor:grab;touch-action:none;transition:background .15s}
.th::after{content:"";position:absolute;inset:-19px}
.th:hover,.th.drag{background:var(--sa-thumb-hi)}
.th:active{cursor:grabbing}
.tk-y .th{width:100%;min-height:28px}
.tk-x .th{height:100%;min-width:28px}
.tk.drag{opacity:1;pointer-events:auto}`,
  html: el => {
    const D = el.items ?? [
      ['觀測站日誌 #01', '感測器校準完成・溫度 21.4°C・延遲 12ms'],
      ['觀測站日誌 #02', '北風陣風 6.2 m/s・能見度 18.5 公里'],
      ['觀測站日誌 #03', '太陽能板充電功率 420W・電量 92%'],
      ['觀測站日誌 #04', '備份快照已上傳至異地節點・共 48 MB'],
      ['觀測站日誌 #05', '資料庫索引重整結束・查詢耗時下降 24%'],
      ['觀測站日誌 #06', '夜間模式自動切換・亮度降為 35%'],
      ['觀測站日誌 #07', '衛星訊號鎖定 11 顆・誤差小於 1.2 公尺'],
      ['觀測站日誌 #08', '佇列無積壓項目・每秒處理 184 筆事件'],
      ['觀測站日誌 #09', '磁碟剩餘空間 68%・預計可使用 142 天'],
      ['觀測站日誌 #10', '例行健康檢查通過・所有服務運作正常']
    ];
    const esc = Curio.esc;
    const body = D.length
      ? `<div class="list">${D.map(item => {
          const [t, s] = Array.isArray(item) ? item : [item, ''];
          return `<div class="row"><b>${esc(t ?? '')}</b>${s ? `<span>${esc(s)}</span>` : ''}</div>`;
        }).join('')}</div>`
      : `<div class="empty">目前沒有內容</div>`;
    return `<div class="sa">
      <div class="vp" tabindex="0" role="region"><div class="in"><slot>${body}</slot></div></div>
      <div class="tk tk-y" aria-hidden="true"><div class="th th-y"></div></div>
      <div class="tk tk-x" aria-hidden="true"><div class="th th-x"></div></div>
    </div>`;
  },
  mount() {
    const sa = this.$('.sa'), vp = this.$('.vp');
    const tkY = this.$('.tk-y'), thY = this.$('.th-y');
    const tkX = this.$('.tk-x'), thX = this.$('.th-x');
    let fadeTimer = null, dragging = '';

    const show = () => {
      clearTimeout(fadeTimer);
      tkY.classList.add('on');
      tkX.classList.add('on');
      if (!dragging) {
        fadeTimer = this.later(() => {
          tkY.classList.remove('on');
          tkX.classList.remove('on');
        }, 1000);
      }
    };

    const maxY = () => Math.max(0, vp.scrollHeight - vp.clientHeight);
    const maxX = () => Math.max(0, vp.scrollWidth - vp.clientWidth);

    const sync = () => {
      const axis = this.p('axis');
      const mY = axis === 'x' ? 0 : maxY();
      const mX = axis === 'y' ? 0 : maxX();
      tkY.classList.toggle('off', mY <= 1);
      tkX.classList.toggle('off', mX <= 1);
      if (mY > 1) {
        const trackH = tkY.clientHeight;
        const sizeY = Math.max(28, Math.round(trackH * vp.clientHeight / vp.scrollHeight));
        const posY = Math.round((vp.scrollTop / mY) * Math.max(0, trackH - sizeY));
        thY.style.height = sizeY + 'px';
        thY.style.transform = `translateY(${posY}px)`;
      }
      if (mX > 1) {
        const trackW = tkX.clientWidth;
        const sizeX = Math.max(28, Math.round(trackW * vp.clientWidth / vp.scrollWidth));
        const posX = Math.round((vp.scrollLeft / mX) * Math.max(0, trackW - sizeX));
        thX.style.width = sizeX + 'px';
        thX.style.transform = `translateX(${posX}px)`;
      }
    };

    const spY = Curio.spring(this, y => { vp.scrollTop = y; }, { k: 220, c: 30, rest: .5 });
    const spX = Curio.spring(this, x => { vp.scrollLeft = x; }, { k: 220, c: 30, rest: .5 });
    const stopSprings = () => {
      if (spY.busy) spY.set(vp.scrollTop);
      if (spX.busy) spX.set(vp.scrollLeft);
    };

    this.listen(vp, 'wheel', stopSprings, { passive: true });
    this.listen(vp, 'touchstart', stopSprings, { passive: true });
    this.listen(vp, 'pointerdown', stopSprings, { passive: true });
    this.listen(sa, 'pointerenter', show, { passive: true });
    this.listen(vp, 'scroll', () => {
      sync();
      show();
      this.emit('scroll', { x: Math.round(vp.scrollLeft), y: Math.round(vp.scrollTop), maxX: maxX(), maxY: maxY() });
    }, { passive: true });

    // 拉過頭：越拉越重，最多 60px，放手彈回；滾輪、鍵盤與內容比外框短時都不動
    const inner = this.$('.in'), pullY = Curio.spring(this, () => lean(), { k: 420, c: 40, rest: .3 }), pullX = Curio.spring(this, () => lean(), { k: 420, c: 40, rest: .3 });
    const lean = () => { const x = pullX.x, y = pullY.x; inner.style.transform = x || y ? `translate(${x}px,${y}px)` : ''; };
    const over = (sp, by) => sp.set(-Curio.rubber(by, 0, 0, 60)), back = () => { pullY.to(0); pullX.to(0); };
    // iOS 本來就會回彈，不再加一次
    if (!CSS.supports('-webkit-touch-callout', 'none')) {
      let g = null;
      this.listen(vp, 'touchstart', e => { const t = e.touches[0]; g = e.touches.length > 1 ? null : { x: t.clientX, y: t.clientY, top: vp.scrollTop, left: vp.scrollLeft, edge: null }; }, { passive: true });
      this.listen(vp, 'touchmove', e => {
        if (!g) return; const t = e.touches[0], dx = g.x - t.clientX, dy = g.y - t.clientY, vert = Math.abs(dy) >= Math.abs(dx);
        // 一開始就在邊上往外拉，是要捲動整頁，不攔
        g.free ??= vert ? (dy < 0 ? g.top <= 0 : g.top >= maxY() - 1) : (dx < 0 ? g.left <= 0 : g.left >= maxX() - 1); if (g.free) return;
        const far = (sp, max, from, d) => { if (max <= 1) return; const want = from + d, by = want < 0 ? want : want > max ? want - max : 0; if (by || sp.x) over(sp, by); };
        if (this.p('axis') !== 'x') far(pullY, maxY(), g.top, dy); if (this.p('axis') !== 'y') far(pullX, maxX(), g.left, dx);
      }, { passive: true });
      for (const type of ['touchend', 'touchcancel']) this.listen(vp, type, () => { g = null; back(); }, { passive: true });
    }

    const bindThumb = (tk, th, isY) => {
      const sp = isY ? spY : spX;
      const spd = Curio.fling();
      let from = 0;
      const range = () => isY
        ? Math.max(1, tk.clientHeight - th.offsetHeight)
        : Math.max(1, tk.clientWidth - th.offsetWidth);
      const maxS = () => isY ? maxY() : maxX();
      const cur = () => isY ? vp.scrollTop : vp.scrollLeft;

      const drop = () => { dragging = ''; back(); th.classList.remove('drag'); tk.classList.remove('drag'); show(); };

      Curio.drag(th, {
        start: () => {
          stopSprings();
          dragging = isY ? 'y' : 'x';
          from = cur();
          spd.start(from);
          th.classList.add('drag');
          tk.classList.add('drag', 'on');
          clearTimeout(fadeTimer);
        },
        move: (e, dx, dy) => {
          const delta = (isY ? dy : dx) / range() * maxS();
          const next = Curio.clamp(from + delta, 0, maxS());
          over(isY ? pullY : pullX, from + delta - next);
          spd.add(next);
          if (isY) vp.scrollTop = next; else vp.scrollLeft = next;
          sync();
        },
        cancel: drop,
        end: () => {
          drop();
          const v = spd.v;
          if (Math.abs(v) > 120) {
            sp.set(cur());
            sp.to(Curio.clamp(cur() + v * 0.22, 0, maxS()), v);
          }
        }
      });

      this.listen(tk, 'pointerdown', e => {
        if (e.target === th) return;
        stopSprings();
        const r = tk.getBoundingClientRect();
        const ratio = isY
          ? Curio.clamp((e.clientY - r.top - th.offsetHeight / 2) / range(), 0, 1)
          : Curio.clamp((e.clientX - r.left - th.offsetWidth / 2) / range(), 0, 1);
        const goal = ratio * maxS();
        if (Curio.calm.matches) {
          if (isY) vp.scrollTop = goal; else vp.scrollLeft = goal;
        } else {
          vp.scrollTo({
            top: isY ? goal : vp.scrollTop,
            left: isY ? vp.scrollLeft : goal,
            behavior: 'smooth'
          });
        }
        show();
      });
    };

    bindThumb(tkY, thY, true);
    bindThumb(tkX, thX, false);

    const ro = new ResizeObserver(sync);
    ro.observe(vp);
    const slot = this.$('slot');
    this.listen(slot, 'slotchange', sync);
    this.ends.push(() => { ro.disconnect(); clearTimeout(fadeTimer); });
    this.sync = sync;
  },
  update() {
    const h = Math.max(96, this.p('height'));
    const axis = ['x', 'y', 'both'].includes(this.p('axis')) ? this.p('axis') : 'both';
    if (this.getAttribute('axis') !== axis && this.hasAttribute('axis')) this.setAttribute('axis', axis);
    this.$('.sa').style.setProperty('--sa-h', h + 'px');
    this.$('.vp').setAttribute('aria-label', this.p('label'));
    this.sync();
  }
});
