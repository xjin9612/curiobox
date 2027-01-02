// <curio-notice kind="info|ok|warn|danger" heading="已同步" action="復原" seconds="6" closable>內文</curio-notice>  單則提示通知；look 選款式（looks/notice/），danger 用 role="alert" 其餘 role="status"，倒數於指標停留或焦點進入時暫停並更新 --at（1→0），支援橫滑關閉與彈回、busy、close(reason)／show()；事件 action、close（detail: { reason: 'button' | 'action' | 'swipe' | 'timeout' }）
(() => {
  const PLAIN = `.k{padding:12px 12px;border-radius:12px;border:1px solid var(--ln);background:var(--pane);box-shadow:var(--rim),var(--lift);overflow:hidden}
.k-ok .ic{color:var(--ok)}.k-warn .ic{color:var(--warn)}.k-danger .ic{color:var(--bad)}.k-info .ic{color:var(--info)}
.tt{font-size:15px;font-weight:650}.tx{font-size:13.5px;color:var(--mu)}.tm{font-size:12.5px;color:var(--mu);font-variant-numeric:tabular-nums}
.act,.cls{border:1px solid var(--ln);border-radius:10px;background:var(--sf2);color:var(--ink);padding:0 12px}.cls{width:44px;padding:0;background:transparent}
.bar{position:absolute;left:0;right:0;bottom:0;height:3px;background:light-dark(rgb(18 28 56/.1),rgb(255 255 255/.12))}.bf{display:block;height:100%;background:var(--ac);transform-origin:0 50%;transform:scaleX(var(--at,1))}`;
  const ICONS = {
    info: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 11v5M12 8h.01',
    ok: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM8.5 12.2l2.4 2.4 4.8-5',
    warn: 'M12 4 3 20h18zM12 10v4.5M12 17h.01',
    danger: 'M8 3h8l5 5v8l-5 5H8l-5-5V8zM12 8v5M12 16h.01'
  };
  const X_ICON = 'M7 7l10 10M17 7 7 17';

  Curio.ui('notice', {
    props: { kind: 'info', heading: '已同步 12 筆變更', action: '', seconds: 0, remain: '', closable: false, busy: false, paused: false, closed: false },
    css: `:host([look]){display:inline-block;width:100%;max-width:var(--w,360px);vertical-align:top}
:where(.k){--at:1;--dx:0px;--op:1;position:relative;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:12px;min-height:56px;padding:12px 12px;translate:var(--dx) 0;opacity:var(--op);animation:come .2s cubic-bezier(.2,.8,.2,1);touch-action:pan-y;user-select:none;-webkit-user-select:none}
:host([closed]){display:none}
/* 進場動作；款式用同名的 come 換掉 */
@keyframes come{from{opacity:0;transform:translateY(10px)}}
:where(.k) .deco{position:absolute;inset:0;pointer-events:none}
:where(.k) .ic{position:relative;z-index:1;display:grid;place-items:center;width:24px;height:24px;flex:none}
:where(.k) .ic svg.i{width:20px;height:20px}
:where(.k) .bd{position:relative;z-index:1;display:grid;gap:4px;min-width:0}
:where(.k) .hd{display:flex;align-items:baseline;justify-content:space-between;gap:8px;min-width:0}
:where(.k) .tt{font-size:15.5px;line-height:1.35;font-weight:700;min-width:0}
:where(.k) .tm{font-size:12.5px;line-height:1.3;font-variant-numeric:tabular-nums;white-space:nowrap;flex:none}
:where(.k) .tx{font-size:14px;line-height:1.45;min-width:0}
:where(.k) .acts{position:relative;z-index:1;display:flex;align-items:center;gap:4px;flex:none}
:where(.k) .act{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding:0 12px;border:0;background:transparent;font-size:14.5px;font-weight:650;white-space:nowrap;cursor:pointer}
:where(.k) .cls{display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;background:transparent;cursor:pointer}
:where(.k) .cls svg.i{width:18px;height:18px}
:where(.k) .act:focus-visible,:where(.k) .cls:focus-visible{outline-offset:2px}
:where(.k) .bar{position:absolute;left:0;right:0;bottom:0;height:3px;pointer-events:none;overflow:hidden}
:where(.k) .bf{display:block;width:100%;height:100%;transform-origin:0 50%;transform:scaleX(var(--at))}
:where(.k.busy) .sp{display:inline-block;width:16px;height:16px;border-radius:50%;border:2px solid currentColor;border-top-color:transparent;animation:curio-nt-spin .75s linear infinite}
@keyframes curio-nt-spin{to{transform:rotate(360deg)}}`,
    html: el => `${el.skin ? '' : `<style>${PLAIN}</style>`}<div class="k" role="status"><span class="deco" aria-hidden="true"></span><span class="ic" aria-hidden="true"></span><div class="bd"><div class="hd"><strong class="tt"></strong><span class="tm" aria-hidden="true" hidden></span></div><div class="tx"><slot></slot></div></div><div class="acts"><button class="act" type="button" hidden></button><button class="cls" type="button" aria-label="關閉通知" hidden>${Curio.icon(X_ICON)}</button></div><div class="bar" aria-hidden="true" hidden><i class="bf"></i></div></div>`,
    mount() {
      const k = this.$('.k'), act = this.$('.act'), cls = this.$('.cls'), speed = Curio.fling();
      let hovering = false, focused = false, from = null, raf = 0, last = 0, rem = 0, total = 0, liveDrag = false;
      const setDx = (x, fade = true) => {
        k.style.setProperty('--dx', `${x.toFixed(1)}px`);
        k.style.setProperty('--op', fade ? String(Curio.clamp(1 - Math.abs(x) / Math.max(180, k.offsetWidth * 0.9), 0.2, 1)) : '1');
      };
      const slide = Curio.spring(this, x => setDx(x), { k: 340, c: 28, rest: 0.4 });
      const stopTimer = () => { cancelAnimationFrame(raf); raf = 0; };
      const paintTime = () => {
        const tm = this.$('.tm'), bar = this.$('.bar');
        const active = total > 0;
        k.classList.toggle('has-t', active);
        tm.hidden = !active; bar.hidden = !active;
        if (!active) { k.style.setProperty('--at', '1'); return; }
        k.style.setProperty('--at', Curio.clamp(rem / total, 0, 1).toFixed(4));
        tm.textContent = `${Math.max(0, Math.ceil(rem))} 秒`;
      };
      const isHeld = () => hovering || focused || this.p('paused') || this.p('busy') || this.hasAttribute('data-idle') || this.p('closed');
      const tick = now => {
        raf = 0;
        if (total <= 0 || this.p('closed')) return;
        const dt = isHeld() ? 0 : Math.min(0.1, (now - last) / 1000);
        last = now;
        rem = Math.max(0, rem - dt);
        paintTime();
        if (rem <= 0) return this.close('timeout');
        if (!isHeld()) raf = requestAnimationFrame(tick);
      };
      const syncTimer = () => {
        k.classList.toggle('hold', total > 0 && (hovering || focused || this.p('paused') || this.p('busy')));
        if (total <= 0 || isHeld()) return stopTimer();
        if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
      };
      this.close = (reason = 'button') => {
        if (this.isClosed) return;
        this.isClosed = true;
        stopTimer();
        this.emit('close', { reason });
        // 先滑出，再把高度收掉，下面的內容才會平順補上來
        const x = parseFloat(k.style.getPropertyValue('--dx')) || 0, h = this.offsetHeight, side = x ? Math.sign(x) * (k.offsetWidth + 40) : 0;
        const go = Curio.move(k, [{ translate: `${x}px 0`, opacity: getComputedStyle(k).opacity }, { translate: side ? `${side}px 0` : '0 -6px', opacity: 0 }], { duration: 170, fill: 'forwards' });
        go.onfinish = () => {
          if (!this.isClosed) return go.cancel();
          const fold = Curio.move(this, [{ height: h + 'px' }, { height: 0 }], { duration: 160 }); this.style.overflow = 'hidden';
          fold.onfinish = () => { this.style.overflow = ''; go.cancel(); if (!this.isClosed) return; const held = this.root.activeElement; this.setAttribute('closed', ''); if (held && from?.isConnected) from.focus({ preventScroll: true }); };
        };
      };
      this.show = () => {
        this.isClosed = false;
        this.removeAttribute('closed');
        // 收到一半又打開：停掉離場，重播進場
        this.getAnimations().forEach(a => a.cancel()); this.style.overflow = ''; k.getAnimations().forEach(a => { a.cancel(); if (a instanceof CSSAnimation) a.play(); });
        slide.set(0); setDx(0, false);
        total = Math.max(0, this.p('seconds'));
        const r = this.getAttribute('remain');
        rem = r !== null && r !== '' && Number.isFinite(+r) ? Curio.clamp(+r, 0, total || +r) : total;
        paintTime(); syncTimer();
      };
      this.syncClock = (reset = false) => {
        const nextTotal = Math.max(0, this.p('seconds'));
        const rAttr = this.getAttribute('remain');
        const hasRemain = rAttr !== null && rAttr !== '' && Number.isFinite(+rAttr);
        if (reset || nextTotal !== total) {
          total = nextTotal;
          rem = hasRemain ? Curio.clamp(+rAttr, 0, total || +rAttr) : total;
        } else if (hasRemain && this.lastRemain !== rAttr) {
          rem = Curio.clamp(+rAttr, 0, total || +rAttr);
        }
        this.lastRemain = rAttr;
        paintTime(); syncTimer();
      };
      k.addEventListener('pointerenter', () => { hovering = true; syncTimer(); });
      k.addEventListener('pointerleave', () => { hovering = false; syncTimer(); });
      k.addEventListener('focusin', e => { if (e.relatedTarget && !k.contains(e.relatedTarget)) from = e.relatedTarget; focused = true; syncTimer(); });
      k.addEventListener('focusout', e => { if (!k.contains(e.relatedTarget)) { focused = false; syncTimer(); } });
      const mo = new MutationObserver(syncTimer);
      mo.observe(this, { attributes: true, attributeFilter: ['data-idle'] });
      this.ends.push(() => { stopTimer(); mo.disconnect(); });
      act.onclick = () => { if (this.p('busy')) return; this.emit('action', { kind: this.p('kind'), heading: this.p('heading') }); this.close('action'); };
      cls.onclick = () => this.close('button');
      Curio.drag(k, {
        start: e => {
          if (e.target.closest('button, a') || this.p('closed')) return false;
          liveDrag = false; speed.start(e.clientX);
        },
        move: (e, dx, dy) => {
          if (!liveDrag) {
            if (Math.abs(dx) < 6) return;
            if (Math.abs(dy) > Math.abs(dx)) return;
            liveDrag = true;
          }
          slide.set(dx); speed.add(e.clientX);
        },
        end: (e, dx) => {
          if (!liveDrag) return;
          liveDrag = false;
          const v = speed.v, limit = Math.max(72, k.offsetWidth * 0.34);
          if (e.type === 'pointercancel') { slide.to(0); return; }
          if (Math.abs(dx) >= limit || (Math.abs(dx) >= 48 && Math.abs(v) > 520 && Math.sign(v) === Math.sign(dx))) {
            this.close('swipe');
          } else {
            slide.to(0, v);
          }
        }
      });
    },
    update() {
      const k = this.$('.k'), rawKind = this.p('kind');
      const kind = ['info', 'ok', 'warn', 'danger'].includes(rawKind) ? rawKind : 'info';
      const busy = this.p('busy'), closed = this.p('closed'), action = this.p('action');
      if (closed) this.isClosed = true; else if (this.shut && this.isClosed) { this.shut = false; this.show(); } this.shut = closed;
      k.classList.toggle('k-info', kind === 'info');
      k.classList.toggle('k-ok', kind === 'ok');
      k.classList.toggle('k-warn', kind === 'warn');
      k.classList.toggle('k-danger', kind === 'danger');
      k.classList.toggle('busy', busy);
      k.setAttribute('role', kind === 'danger' ? 'alert' : 'status');
      k.setAttribute('aria-busy', String(busy));
      const ic = this.$('.ic');
      ic.innerHTML = busy ? '<span class="sp"></span>' : Curio.icon(ICONS[kind]);
      this.$('.tt').textContent = this.p('heading');
      const act = this.$('.act'), cls = this.$('.cls');
      act.hidden = !action; act.textContent = action; act.disabled = busy;
      cls.hidden = !this.p('closable');
      this.syncClock?.();
    }
  });
})();
