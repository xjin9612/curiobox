// <curio-theme>  主題與配色切換器；深色/淺色/系統切換加主色色票，下方即時預覽；props: mode、accent；el.items = [[名稱, 色碼], …]；在事件 change 裡換掉頁面的顏色：document.documentElement.style.setProperty('--curio-scheme', e.detail.dark ? 'dark' : 'light') 就會把所有元件換成深色或淺色；深淺改變時會從按下的按鈕擴散開來；detail 有 mode、accent、dark
Curio.ui('theme', {
  form: el => ({ mode: el.p('mode'), accent: el.p('accent') }),
  props: { mode: 'dark', accent: '#6fa8ff' },
  css: `:host{--w:340px}.seg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:3px;border:1px solid var(--ln);border-radius:12px;background:var(--sf);margin-bottom:12px}.seg button{min-height:44px;padding:0 8px;border:0;border-radius:8px;background:none;color:var(--mu);font-size:14px}.seg button[aria-checked=true]{background:var(--ac);color:var(--on);-webkit-text-stroke:.35px}
.sws{display:flex;justify-content:space-between;gap:8px;margin-bottom:12px}.sws button{width:44px;height:44px;border-radius:50%;border:2px solid transparent;background:none;padding:4px;display:grid;place-items:center}.sws button i{width:100%;height:100%;border-radius:50%;background:var(--c);display:block;box-shadow:inset 0 1px 0 rgb(255 255 255/.4)}.sws button[aria-pressed=true]{border-color:var(--ink)}
.pv{padding:16px;border-radius:12px;border:1px solid rgb(128 128 128/.26);background:var(--pv-bg);color:var(--pv-ink);transition:background .25s,color .25s;display:grid;gap:8px}.pv .r{display:flex;justify-content:space-between;align-items:center;gap:8px}.pv b{font-size:15px}.pv small{color:var(--pv-mu);font-size:13px}.pv .chip{padding:4px 12px;border-radius:99px;font-size:12px;font-weight:700;background:var(--pv-ac);color:var(--pv-on)}`,
  html: `<div class="seg" role="radiogroup" aria-label="外觀模式"><button type="button" role="radio" data-m="dark">深色</button><button type="button" role="radio" data-m="light">淺色</button><button type="button" role="radio" data-m="system">系統</button></div><div class="sws" role="group" aria-label="主色選擇"></div><div class="pv" aria-live="polite"><div class="r"><b>介面配色預覽</b><span class="chip">主色</span></div><small class="st"></small></div>`,
  mount() {
    this.fill = v => { this.setAttribute('mode', v?.mode ?? 'dark'); if (v?.accent) this.setAttribute('accent', v.accent); };
    const P = (this.items || [
      ['海藍', '#6fa8ff'],
      ['青綠', '#3ec9a7'],
      ['琥珀', '#f5a623'],
      ['珊瑚', '#ff7b72'],
      ['靛紫', '#a78bfa']
    ]).filter(d => /^#[0-9a-f]{3,8}$/i.test(d[1]));
    let mode = ['dark', 'light', 'system'].includes(this.p('mode')) ? this.p('mode') : 'dark';
    let accent = /^#[0-9a-f]{3,8}$/i.test(this.p('accent')) ? this.p('accent') : (P[0]?.[1] || '#6fa8ff');
    const sws = this.$('.sws'), pv = this.$('.pv'), st = this.$('.st'), esc = Curio.esc;
    sws.innerHTML = P.map(([n, c]) => `<button type="button" data-c="${c}" aria-label="${esc(n)}" aria-pressed="false"><i></i></button>`).join('');
    this.$$('.sws button').forEach(b => b.querySelector('i').style.setProperty('--c', b.dataset.c));
    const darkMq = matchMedia('(prefers-color-scheme: dark)');
    const onColor = hex => { const [r, g, b] = Curio.rgb(hex); return (r * 0.299 + g * 0.587 + b * 0.114) > 0.58 ? '#101318' : '#ffffff'; };
    const isNow = () => mode === 'dark' || (mode === 'system' && darkMq.matches);
    const draw = (fire) => {
      const isDark = isNow();
      this.$$('.seg button').forEach(b => b.setAttribute('aria-checked', b.dataset.m === mode));
      this.$$('.sws button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c.toLowerCase() === accent.toLowerCase()));
      pv.style.setProperty('--pv-bg', isDark ? '#141720' : '#f6f7fa');
      pv.style.setProperty('--pv-ink', isDark ? '#f3f5f9' : '#181c24');
      pv.style.setProperty('--pv-mu', isDark ? '#aab2c2' : '#525b6c');
      pv.style.setProperty('--pv-ac', accent);
      pv.style.setProperty('--pv-on', onColor(accent));
      const label = mode === 'dark' ? '深色' : mode === 'light' ? '淺色' : `系統（${isDark ? '深' : '淺'}）`;
      st.innerHTML = `<span class="sr">目前：${label}，</span>主色 ${accent.toUpperCase()}`;
      if (fire) { this.setAttribute('mode', mode); this.setAttribute('accent', accent); this.emit('change', { mode, accent, dark: isDark }); }
    };
    // 深淺真的變了才擴散；圓心在按下的那顆，鍵盤切換也一樣
    const pick = b => { const was = isNow(); mode = b.dataset.m; if (isNow() === was) draw(true); else Curio.reveal(b, () => draw(true)); };
    this.$('.seg').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.m === mode) return; pick(b); };
    this.$('.seg').onkeydown = e => {
      const btns = this.$$('.seg button'), i = btns.findIndex(b => b.dataset.m === mode);
      const next = Curio.step(e, i, btns.length);
      if (next !== undefined) { btns[next].focus(); pick(btns[next]); }
    };
    sws.onclick = e => { const b = e.target.closest('button'); if (!b) return; accent = b.dataset.c; draw(true); };
    this.listen(darkMq, 'change', () => draw(false));
    this.follow = () => { const m = this.p('mode'), a = this.p('accent'); if (m === mode && a === accent) return; if (['dark', 'light', 'system'].includes(m)) mode = m; if (/^#[0-9a-f]{3,8}$/i.test(a)) accent = a; draw(false); };
    draw(false);
  },
  update() { this.follow(); }
});
