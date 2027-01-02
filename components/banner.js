// <curio-banner interval="5000" dismissible storage="">  頁頂公告條；多則輪播可暫停、滑過或聚焦暫停、可關閉並透過 localStorage（storage 屬性指定鍵名）記住、支援倒數與連結；事件 change、dismiss；el.items = [{ text, link?, linkText?, countdown? }, …]
Curio.ui('banner', {
  props: { interval: 5000, dismissible: true, paused: false, storage: '' },
  css: `:host{--w:680px;container-type:inline-size;--bn-bg:linear-gradient(90deg,light-dark(#dfe8fb,rgb(52 62 96/.82)),light-dark(#f2f5fc,rgb(34 38 54/.86)))}
.bar{display:flex;align-items:center;gap:8px;min-height:48px;padding:8px 8px 8px 16px;border:1px solid color-mix(in srgb,var(--tint) 24%,transparent);border-radius:12px;background:var(--bn-bg);box-shadow:var(--rim),var(--lift);color:var(--ink)}
.body{flex:1;min-width:0;display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;font-size:14px;line-height:1.45}
.msg{min-width:0;overflow-wrap:anywhere}
.cd{display:inline-flex;align-items:center;padding:4px 8px;border-radius:99px;background:color-mix(in srgb,var(--tint) 14%,transparent);font-variant-numeric:tabular-nums;font-size:13px;font-weight:650;white-space:nowrap;line-height:1.25}
.lnk{color:var(--ink);font-weight:650;text-decoration:underline;text-underline-offset:3px;min-height:44px;display:inline-flex;align-items:center;padding-inline:4px}
.ctl{display:flex;align-items:center;gap:4px;flex:none}
.ctl .x{width:44px;height:44px;min-width:44px;min-height:44px;border-radius:10px;color:var(--ink)}
.idx{font-size:12px;color:var(--mu);font-variant-numeric:tabular-nums;white-space:nowrap;padding-inline:4px}
.closed{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 12px 8px 16px;border:1px dashed var(--ln);border-radius:12px;background:var(--sf);font-size:14px;color:var(--mu)}
.closed .b{min-height:44px;padding:0 16px;font-size:14px}
@container (max-width:500px){.bar{flex-wrap:wrap;padding:12px 12px 8px}.body{flex:1 0 100%}.ctl{margin-inline-start:auto}}`,
  html: () => `<div class="bar" role="region" aria-label="系統公告">
    <div class="body" aria-live="polite">
      <span class="msg"></span>
      <span class="cd" role="timer" aria-live="off" hidden></span>
      <a class="lnk" hidden></a>
    </div>
    <div class="ctl">
      <button type="button" class="x prev" aria-label="上一則公告">${Curio.icon('m15 6-6 6 6 6')}</button>
      <span class="idx"></span>
      <button type="button" class="x next" aria-label="下一則公告">${Curio.icon('m9 6 6 6-6 6')}</button>
      <button type="button" class="x pp" aria-label="暫停輪播"></button>
      <button type="button" class="x shut" aria-label="關閉公告">${Curio.icon('close')}</button>
    </div>
  </div>
  <div class="closed" hidden>
    <span>已關閉此公告</span>
    <button type="button" class="b q reopen">重新顯示</button>
  </div>`,
  mount() {
    const raw = this.items ?? [
      { text: '今晚 23:00 例行維護，約暫停 20 分鐘。', link: '#notice', linkText: '查看說明', countdown: 185 },
      { text: '報表匯出變快了，大檔案不用再等。', link: '#changelog', linkText: '閱讀細節', countdown: 0 },
      { text: '鍵盤也能快速切換，按問號鍵看說明。', link: '', linkText: '', countdown: 0 }
    ];
    const list = (Array.isArray(raw) ? raw : []).map(entry => {
      if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
        return {
          text: String(entry.text ?? ''),
          link: String(entry.link ?? ''),
          linkText: String(entry.linkText ?? ''),
          countdown: Math.max(0, Number(entry.countdown) || 0)
        };
      }
      if (Array.isArray(entry)) {
        return {
          text: String(entry[0] ?? ''),
          linkText: String(entry[1] ?? ''),
          countdown: Math.max(0, Number(entry[2]) || 0),
          link: String(entry[3] ?? '')
        };
      }
      return { text: String(entry ?? ''), link: '', linkText: '', countdown: 0 };
    });

    const began = Date.now(), left = c => Math.max(0, Math.ceil(c.countdown - (Date.now() - began) / 1000));
    const bar = this.$('.bar'), msg = this.$('.msg'), cd = this.$('.cd'), lnk = this.$('.lnk');
    const prev = this.$('.prev'), next = this.$('.next'), idxEl = this.$('.idx');
    const pp = this.$('.pp'), shut = this.$('.shut'), closedBox = this.$('.closed'), reopen = this.$('.reopen');

    const safeHref = u => {
      if (!u) return '';
      const s = u.trim();
      if (s.startsWith('#') || s.startsWith('/')) return s;
      try {
        const parsed = new URL(s, location.href);
        return ['http:', 'https:'].includes(parsed.protocol) ? s : '';
      } catch {
        return '';
      }
    };
    const fmtTime = sec => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

    const readStored = key => {
      if (!key) return false;
      try { return localStorage.getItem(key) === '1'; } catch { return false; }
    };
    const writeStored = (key, val) => {
      if (!key) return;
      try { if (val) localStorage.setItem(key, '1'); else localStorage.removeItem(key); } catch {}
    };

    let at = 0, hoverHold = false, focusHold = false, dismissed = false, tickAccum = 0;

    const isPaused = () => this.p('paused') || hoverHold || focusHold;

    const render = () => {
      bar.hidden = dismissed;
      closedBox.hidden = !dismissed;
      shut.hidden = !this.p('dismissible');
      // 滑過與聚焦只是暫時停住，按鈕顯示使用者自己的設定
      const paused = this.p('paused');
      pp.setAttribute('aria-label', paused ? '繼續輪播' : '暫停輪播');
      pp.setAttribute('aria-pressed', String(paused));
      // 狀態沒變就不換圖示；聚焦也會重畫，換掉正在按的節點會讓點擊落空
      if (pp.dataset.s !== String(paused)) { pp.dataset.s = paused; pp.innerHTML = Curio.icon(paused ? 'play' : 'M8 5h3v14H8zM13 5h3v14h-3z'); }

      if (!list.length) {
        msg.textContent = '目前沒有公告';
        cd.hidden = true;
        lnk.hidden = true;
        prev.hidden = next.hidden = pp.hidden = idxEl.hidden = true;
        return;
      }
      const multi = list.length > 1;
      prev.hidden = next.hidden = pp.hidden = idxEl.hidden = !multi;
      at = ((at % list.length) + list.length) % list.length;
      const cur = list[at];
      msg.textContent = cur.text;
      idxEl.textContent = `${at + 1}/${list.length}`;
      cd.hidden = !left(cur);
      cd.textContent = fmtTime(left(cur));
      const href = safeHref(cur.link);
      if (href && cur.linkText) {
        lnk.hidden = false;
        lnk.href = href;
        lnk.textContent = cur.linkText;
      } else {
        lnk.hidden = true;
      }
    };

    // 每一則長短不同，先照最長的那一則留好高度，換過去時頁面不會上下跳
    if (list.length > 1) Curio.room(this, this.$('.body'), ...list.map(c => g => { g.querySelector('.msg').textContent = c.text; const t = g.querySelector('.cd'), a = g.querySelector('.lnk'); t.hidden = !c.countdown; t.textContent = fmtTime(c.countdown); a.hidden = !(safeHref(c.link) && c.linkText); a.textContent = c.linkText; }));
    const go = delta => {
      if (list.length < 2) return;
      at = (at + delta + list.length) % list.length;
      tickAccum = 0;
      render();
      this.emit('change', { index: at, total: list.length });
    };

    prev.onclick = () => go(-1);
    next.onclick = () => go(1);
    pp.onclick = () => {
      const nextPaused = !this.p('paused');
      this.toggleAttribute('paused', nextPaused);
      render();
    };
    shut.onclick = () => {
      dismissed = true;
      const key = this.p('storage');
      writeStored(key, true);
      render();
      reopen.focus({ preventScroll: true });
      this.emit('dismiss', { storage: key });
    };
    reopen.onclick = () => {
      dismissed = false;
      const key = this.p('storage');
      writeStored(key, false);
      render();
      (list.length > 1 ? next : shut).focus({ preventScroll: true });
    };

    this.listen(bar, 'pointerenter', () => { hoverHold = true; render(); });
    this.listen(bar, 'pointerleave', () => { hoverHold = false; render(); });
    this.listen(bar, 'focusin', () => { focusHold = true; render(); });
    this.listen(bar, 'focusout', e => {
      if (!bar.contains(e.relatedTarget)) { focusHold = false; render(); }
    });

    this.every(() => {
      if (dismissed || !list.length) return;
      const cur = list[at];
      cd.hidden = !left(cur);
      cd.textContent = fmtTime(left(cur));
      if (list.length > 1 && !isPaused() && !Curio.calm.matches) {
        const iv = Math.max(1000, this.p('interval'));
        tickAccum += 1000;
        if (tickAccum >= iv) go(1);
      }
    }, 1000);

    let initStorage = false;
    this.sync = () => {
      const key = this.p('storage');
      if (!initStorage && key) {
        initStorage = true;
        dismissed = readStored(key);
      }
      render();
    };
  },
  update() { this.sync(); }
});
