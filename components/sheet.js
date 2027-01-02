// <curio-sheet side="right" label="開啟側邊面板" heading="專案設定" size="360" recede="main" open>  側邊面板；recede 選用，寫要跟著縮小的那一塊；支援左、右、上滑出，固定頁首頁尾，可拖邊調寬（或調高）並支援鍵盤與手勢甩關；事件 open、close、resize（detail: { size }）；el.items = [[欄位, 數值], …]
// 內容放進標籤裡。還有下一步時在同一個框裡換頁，不要再疊一個：<section data-page="通知">…<button data-go="寄到哪裡">…</section>，data-back 返回、data-done 套用並關上；填過的內容會留著，Esc 先回上一頁；加 guard 時，改過還沒套用就要關會先問；pages 看示範；事件 page（detail.page）
// 由別的元件打開時加 bare，不顯示自己的按鈕，用 open 屬性開關
Curio.ui('sheet', {
  props: { side: 'right', label: '開啟側邊面板', heading: '專案設定', size: 360, open: false, bare: false, pages: false, guard: false },
  css: `:host{text-align:center;--sh-size:360px}
dialog{position:fixed;margin:0;padding:0;max-width:none;max-height:none;border:1px solid color-mix(in srgb,var(--tint) 26%,transparent);overflow:visible;text-align:start;will-change:transform}
dialog[open]{display:flex;flex-direction:column}
/* 貼著螢幕的那幾邊讓開瀏海與手勢區 */
dialog{--on-t:var(--safe-t)}dialog:not([data-side=top]){--on-b:var(--safe-b)}dialog[data-side=right]{padding-right:var(--safe-r)}dialog[data-side=left]{padding-left:var(--safe-l)}
dialog[data-side=right]{inset:0 0 0 auto;width:min(var(--sh-size),100vw);height:100dvh;border-radius:24px 0 0 24px;border-right:0}
dialog[data-side=left]{inset:0 auto 0 0;width:min(var(--sh-size),100vw);height:100dvh;border-radius:0 24px 24px 0;border-left:0}
dialog[data-side=top]{inset:0 0 auto 0;width:100vw;height:min(var(--sh-size),90dvh);border-radius:0 0 24px 24px;border-top:0}
.hd{flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:calc(16px + var(--on-t,0px)) 12px 16px 20px;border-bottom:1px solid var(--ln)}
.shut{position:relative}/* 關閉鈕貼著螢幕角落時，滑鼠甩到最邊緣也點得到 */
dialog:not([data-side=left]) .shut::after{content:"";position:absolute;inset:-16px -12px 0 0}
.hd h3{flex:1;min-width:0;font-size:19px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bd{flex:1;min-height:0;overflow:auto;padding:20px 20px}
${Curio.pages.css}
.hd .bk{margin-inline-start:-8px}
.kv{margin:0;display:grid;gap:12px}
.kv>div{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:12px 12px;border-radius:12px;background:var(--sf);border:1px solid var(--ln)}
.kv dt{color:var(--mu);font-size:14px;flex:none}
.kv dd{margin:0;color:var(--ink);font-weight:600;text-align:end;overflow-wrap:anywhere}
.empty{color:var(--mu);padding:16px 0}
.ft{flex:none;display:flex;justify-content:flex-end;gap:12px;padding:12px 20px calc(16px + var(--on-b,0px));border-top:1px solid var(--ln)}
.edge{position:absolute;z-index:4;border:0;padding:0;background:transparent;display:grid;place-items:center;touch-action:none}
.edge::before{content:"";border-radius:99px;background:var(--ed);opacity:.6;transition:opacity .15s,background .15s}
.edge:hover::before,.edge:focus-visible::before,.edge.drag::before{opacity:1;background:var(--ac)}
.edge:focus-visible{outline-offset:-4px}
dialog[data-side=right] .edge{left:-22px;top:50%;transform:translateY(-50%);width:44px;height:120px;cursor:ew-resize}
dialog[data-side=left] .edge{right:-22px;top:50%;transform:translateY(-50%);width:44px;height:120px;cursor:ew-resize}
dialog[data-side=right] .edge::before,dialog[data-side=left] .edge::before{width:5px;height:48px}
dialog[data-side=top] .edge{bottom:-22px;left:50%;transform:translateX(-50%);width:120px;height:44px;cursor:ns-resize}
dialog[data-side=top] .edge::before{width:48px;height:5px}
.st{display:block;margin-top:8px;min-height:21px}:host([bare]){position:absolute;width:0;height:0;padding:0;border:0;background:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}:host([bare]) :is(.go,.st),:host([bare])::before{display:none}`,
  html: el => {
    const D = el.items ?? [
      ['執行區域', '亞太東區'],
      ['自動備份', '每日 03:00'],
      ['保留天數', '30 天'],
      ['通知管道', '電子郵件與站內'],
      ['版本標記', 'v2.4']
    ];
    const esc = Curio.esc;
    const body = D.length
      ? `<dl class="kv">${D.map(row => {
          const [k, v] = Array.isArray(row) ? row : [row, ''];
          return `<div><dt>${esc(k ?? '')}</dt><dd>${esc(v ?? '')}</dd></div>`;
        }).join('')}</dl>`
      : `<p class="empty">尚無設定項目</p>`;
    return `<button class="b go" type="button"></button>
      <small class="st" role="status"></small>
      <dialog data-side="right" aria-labelledby="sh-t">
        <div class="hd">
          <button class="x bk" type="button" aria-label="返回" hidden>${Curio.icon('left')}</button>
          <h3 id="sh-t"></h3>
          <button class="x shut" type="button" aria-label="關閉面板">${Curio.icon('close')}</button>
        </div>
        <div class="bd pgs" tabindex="0"><slot>${el.p('pages') ? Curio.pages.demo : body}</slot></div>
        <div class="ft">
          <button class="b q cancel" type="button">取消</button>
          <button class="b ok" type="button">套用</button>
        </div>
        <button class="edge" type="button" role="separator" aria-label="調整面板大小，方向鍵調整，Esc 關閉"></button>
      </dialog>`;
  },
  mount() {
    const d = this.$('dialog'), go = this.$('.go'), edge = this.$('.edge'), st = this.$('.st');
    const MIN = 240;
    let curSize = 360, closing = false, why = '', late;
    const getSide = () => ['left', 'right', 'top'].includes(this.p('side')) ? this.p('side') : 'right';
    const maxSize = () => getSide() === 'top' ? Math.max(MIN, Math.round(innerHeight * 0.85)) : Math.max(MIN, Math.round(innerWidth * 0.92));
    const clampSize = n => Curio.clamp(Math.round(n), MIN, maxSize());
    const setSize = n => {
      curSize = clampSize(n);
      d.style.setProperty('--sh-size', curSize + 'px');
      edge.setAttribute('aria-valuemin', MIN);
      edge.setAttribute('aria-valuemax', maxSize());
      edge.setAttribute('aria-valuenow', curSize);
    };
    const tf = offset => {
      const side = getSide();
      if (side === 'right') return `translateX(${offset}px)`;
      if (side === 'left') return `translateX(${-offset}px)`;
      return `translateY(${-offset}px)`;
    };
    // 滑出畫面就關，不等彈簧停住；畫面卡頓時最慢 450 毫秒，頁面才不會被看不見的面板擋住
    const shut = () => {
      if (!closing) return;
      closing = false; back(0); clearTimeout(late); slide.set(dim());
      if (d.open) d.close();
      d.style.removeProperty('transform'); d.style.removeProperty('--p');
      this.removeAttribute('open');
      if (!this.p('bare')) go.focus({ preventScroll: true });
      this.emit('close', { side: getSide(), size: curSize, reason: why });
    };
    const back = Curio.recede(this), slide = Curio.spring(this, x => {
      d.style.transform = tf(x); const p = Curio.clamp(1 - x / dim(), 0, 1); d.style.setProperty('--p', p); if (d.open) back(p);
      if (closing && x >= slide.goal * .985) shut();
    }, { k: 420, c: 40, rest: .5 });
    const sizeSpring = Curio.spring(this, n => {
      d.style.setProperty('--sh-size', Math.max(120, n) + 'px');
      edge.setAttribute('aria-valuenow', clampSize(n));
    }, { k: 320, c: 34, rest: .5 });

    const dim = () => getSide() === 'top' ? (d.offsetHeight || curSize) : (d.offsetWidth || curSize);

    const openSheet = () => {
      closing = false;
      if (!d.open) {
        setSize(this.p('size'));
        pg.reset(); box.mark(); d.showModal();
        slide.set(dim());
      }
      if (Curio.keyed()) slide.set(0); else slide.to(0);
      this.setAttribute('open', '');
      this.$('.shut').focus({ preventScroll: true });
      this.emit('open', { side: getSide(), size: curSize });
    };

    const slot = this.$('slot'), box = Curio.guard(this, slot), pg = Curio.pages(this, slot, { bk: this.$('.bk'), title: t => { this.$('#sh-t').textContent = t || this.p('heading'); }, done: () => closeSheet('apply'), scroll: this.$('.bd') });
    const closeSheet = async (reason = 'cancel') => {
      if (!d.open || closing) return;
      if (reason !== 'apply' && reason !== 'attr' && this.hasAttribute('guard') && !await box.leave()) { slide.to(0); return; }
      closing = true; why = reason;
      st.textContent = reason === 'apply' ? '已套用設定' : '';
      if (Curio.keyed()) return shut();
      slide.to(dim(), undefined, 3);
      clearTimeout(late); late = this.later(shut, 450);
    };

    go.onclick = openSheet; Curio.thru(d, { closing: () => closing, done: shut, src: () => go, again: openSheet });
    this.$('.shut').onclick = () => closeSheet('close');
    this.$('.cancel').onclick = () => closeSheet('cancel');
    this.$('.ok').onclick = () => closeSheet('apply');
    Curio.escape(d, () => { if (!pg.back()) closeSheet('esc'); });
    d.onclick = e => {
      if (e.target !== d) return;
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeSheet('backdrop');
    };

    const spd = Curio.fling();
    let startSize = 360;
    Curio.drag(edge, {
      start: () => {
        if (!d.open) return false;
        closing = false;
        slide.set(0);
        startSize = curSize;
        sizeSpring.set(curSize);
        spd.start(curSize);
        edge.classList.add('drag');
      },
      move: (e, dx, dy) => {
        const side = getSide();
        const delta = side === 'right' ? -dx : side === 'left' ? dx : dy;
        const raw = startSize + delta;
        spd.add(raw);
        const rubbered = Curio.rubber(raw, MIN, maxSize(), 36);
        d.style.setProperty('--sh-size', Math.max(120, rubbered) + 'px');
        edge.setAttribute('aria-valuenow', clampSize(raw));
      },
      end: (e, dx, dy) => {
        edge.classList.remove('drag');
        const side = getSide();
        const delta = side === 'right' ? -dx : side === 'left' ? dx : dy;
        const v = spd.v;
        const next = startSize + delta;
        if (next < MIN - 64 || v < -650) {
          closeSheet('drag');
          return;
        }
        const target = clampSize(next + (Math.abs(v) > 80 ? v * 0.08 : 0));
        curSize = target;
        sizeSpring.set(Math.max(120, Curio.rubber(next, MIN, maxSize(), 36)));
        sizeSpring.to(target, v);
        this.setAttribute('size', String(target));
        this.emit('resize', { size: target, side });
      },
      cancel: (e, dx, dy) => { edge.classList.remove('drag'); const side = getSide(); sizeSpring.set(startSize + (side === 'right' ? -dx : side === 'left' ? dx : dy)); sizeSpring.to(startSize); }
    });

    edge.onkeydown = e => {
      const side = getSide();
      const step = e.shiftKey ? 64 : 24;
      let next = null;
      if (e.key === 'Home') next = MIN;
      else if (e.key === 'End') next = maxSize();
      else if (side === 'top') {
        if (e.key === 'ArrowDown') next = curSize + step;
        if (e.key === 'ArrowUp') next = curSize - step;
      } else {
        const grow = side === 'left' ? 'ArrowRight' : 'ArrowLeft';
        const shrink = side === 'left' ? 'ArrowLeft' : 'ArrowRight';
        if (e.key === grow) next = curSize + step;
        if (e.key === shrink) next = curSize - step;
      }
      if (next === null) return;
      e.preventDefault();
      setSize(next);
      this.setAttribute('size', String(curSize));
      this.emit('resize', { size: curSize, side });
    };

    this.sync = () => {
      const side = getSide();
      d.dataset.side = side;
      edge.setAttribute('aria-orientation', side === 'top' ? 'horizontal' : 'vertical');
      go.textContent = this.p('label');
      if (this.$('.bk').hidden) this.$('#sh-t').textContent = this.p('heading');
      setSize(this.p('size'));
      if (this.p('open') && !d.open) openSheet();
      else if (!this.p('open') && d.open && !closing) closeSheet('attr');
    };
  },
  update() { if (this.p('pages') !== this.paged && this.paged !== undefined) { this.paged = undefined; return this.redraw(); } this.paged = this.p('pages'); this.sync(); }
});
