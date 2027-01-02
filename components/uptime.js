// <curio-uptime days="90">  服務狀態條；一天一格，滑過或用左右鍵看那天停了多久；el.items = [[服務名稱, [那天停了幾分鐘或 null, …], [那天的說明, …]], …]，最後一格是今天，null 是還沒開始記錄
// 窄的時候只畫放得下的最近幾天；事件 select，detail 有 name、date、minutes
Curio.ui('uptime', {
  props: { days: 90, end: '' },
  css: `:host{--w:640px}.s+.s{margin-top:20px}.h{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px}.h b{flex:1;min-width:120px;font-size:16px}.h .st{display:inline-flex;align-items:center;gap:8px;font-size:14px;color:var(--ok)}.h .st svg.i{width:16px;height:16px;stroke-width:2.4}.h .st.w{color:var(--warn)}.h .st.ng{color:var(--bad)}
.g{position:relative;display:flex;gap:var(--g,2px);height:40px;margin-top:8px;border-radius:4px;cursor:pointer;touch-action:pan-y}.g:focus-visible{outline-offset:4px}.g i{flex:1;min-width:0;border-radius:3px;background:linear-gradient(to top,var(--c) var(--k,100%),color-mix(in srgb,var(--c) 34%,transparent) 0);transform-origin:50% 100%;transition:transform .12s var(--ez),filter .12s}.g i.no{background:color-mix(in srgb,var(--tint) 12%,transparent)}.g i.at{transform:scaleY(1.2);filter:brightness(1.3)}
.f{display:flex;justify-content:space-between;gap:12px;margin-top:8px;font-size:13px;color:var(--mu)}.f span:nth-child(2){font-variant-numeric:tabular-nums}.tp{position:absolute;z-index:4;left:0;top:0;max-width:min(260px,100%);padding:8px 12px;border:1px solid var(--ln);border-radius:12px;background:var(--tip);box-shadow:var(--rim),var(--drop);font-size:14px;line-height:1.5;pointer-events:none;opacity:0;visibility:hidden;transition:opacity .1s,visibility .1s}.tp.on{opacity:1;visibility:visible}.tp b,.tp span{display:block}.tp span{color:var(--mu)}.o{position:relative}`,
  html: `<div class="o"><div class="l"></div><div class="tp" role="status"></div></div>`,
  mount() {
    const esc = Curio.esc, l = this.$('.l'), tp = this.$('.tp'), o = this.$('.o'), N = Math.max(1, Math.round(this.p('days'))), day = 864e5;
    const seed = (n, bad) => Array.from({ length: 90 }, (_, i) => bad[i] ?? 0), D = this.items || [['網站', seed(0, { 23: 4, 61: 47 }), { 23: '主機重新開機', 61: '資料庫滿了，清掉舊紀錄後恢復' }], ['付款', seed(1, { 8: 12, 44: 380, 45: 65 }), { 44: '合作銀行維護延長', 45: '補跑前一天的扣款' }]], last = new Date(this.p('end') || Date.now()); last.setHours(0, 0, 0, 0);
    const label = d => `${d.getMonth() + 1} 月 ${d.getDate()} 日（${'日一二三四五六'[d.getDay()]}）`, down = m => m >= 60 ? `停了 ${Curio.lasted(m * 6e4)}` : `停了 ${Curio.num(m)} 分鐘`;
    if (!D.length) { l.innerHTML = '<small>目前沒有服務</small>'; return; }
    // 顏色分三段：正常、停了一下、停很久；停越久，底部的實色越高，不只靠顏色分
    const tone = m => m === null || m === undefined || !Number.isFinite(+m) ? null : m <= 0 ? ['#5fcf93', 100] : m < 60 ? ['#ffcf6b', 78] : ['#ff8f85', 100];
    l.innerHTML = D.map(([name], i) => `<div class="s"><div class="h"><b class="cut">${esc(name)}</b><span class="st"></span></div><div class="g" tabindex="0" role="slider" data-i="${i}" aria-label="${esc(name)}，每天停了多久"></div><div class="f"><span class="a"></span><span class="p"></span><span>今天</span></div></div>`).join('');
    const S = this.$$('.s').map((s, i) => ({ s, g: s.querySelector('.g'), v: (D[i][1] || []).slice(-N), note: D[i][2] || {}, off: Math.max(0, (D[i][1] || []).length - N), name: String(D[i][0]), at: null, from: 0 }));
    const when = (x, k) => new Date(+last - (x.v.length - 1 - k) * day);
    const draw = () => S.forEach(x => {
      // 一格最少 4px，放不下就只畫最近幾天
      const W = x.g.clientWidth; if (!W) return; const fit = Math.max(7, Math.min(x.v.length, Math.floor(W / 6))), gap = W / fit > 7 ? 2 : 1; if (x.fit === fit && x.W === W) return; x.fit = fit; x.W = W; x.from = Math.max(0, x.v.length - fit); x.g.style.setProperty('--g', gap + 'px');
      x.g.innerHTML = x.v.slice(x.from).map(m => { const t = tone(m); return t ? `<i style="--c:${t[0]};--k:${t[1]}%"></i>` : '<i class="no"></i>'; }).join(''); x.g.setAttribute('aria-valuemin', 1); x.g.setAttribute('aria-valuemax', x.v.length - x.from); if (x.at === null || x.at < x.from) mark(x, x.v.length - 1, false);
      const seen = x.v.slice(x.from).filter(m => tone(m)), lost = seen.reduce((s, m) => s + Math.min(1440, Math.max(0, +m)), 0), rate = seen.length ? 100 - lost / (seen.length * 1440) * 100 : null, now = tone(x.v.at(-1)), st = x.s.querySelector('.st'), bad = now && x.v.at(-1) > 0;
      x.s.querySelector('.a').textContent = x.v.length ? `${x.v.length - x.from} 天前` : ''; x.s.querySelector('.p').textContent = rate === null ? '還沒有紀錄' : `${rate === 100 ? '100' : (Math.floor(rate * 100) / 100).toFixed(2)}% 正常`; st.className = `st${!now ? '' : bad ? x.v.at(-1) < 60 ? ' w' : ' ng' : ''}`; st.innerHTML = `${Curio.icon(!now ? 'dot' : bad ? 'M12 7v6M12 17v.01' : 'check')}${!now ? '沒有紀錄' : bad ? '今天停過' : '正常'}`;
    });
    const words = (x, k) => { const m = x.v[k], t = tone(m), note = x.note[k + x.off]; return [label(when(x, k)), !t ? '這天沒有紀錄' : m > 0 ? down(+m) : '整天正常', note ? String(note) : '']; };
    const mark = (x, k, show = true) => {
      x.at = Curio.clamp(k, x.from, x.v.length - 1); if (!x.v.length) return; const I = x.g.children, w = words(x, x.at); [...I].forEach((e, n) => e.classList.toggle('at', show && n === x.at - x.from)); x.g.setAttribute('aria-valuenow', x.at - x.from + 1); x.g.setAttribute('aria-valuetext', w.filter(Boolean).join('，')); if (!show) return;
      tp.innerHTML = `<b>${esc(w[0])}</b>${esc(w[1])}${w[2] ? `<span>${esc(w[2])}</span>` : ''}`; const a = I[x.at - x.from].getBoundingClientRect(), b = o.getBoundingClientRect(), up = a.top - b.top - tp.offsetHeight - 12; tp.style.transform = `translate(${Curio.clamp(a.left + a.width / 2 - b.left - tp.offsetWidth / 2, 0, b.width - tp.offsetWidth)}px,${up >= -12 ? up : a.bottom - b.top + 12}px)`; tp.classList.add('on');
    }, hide = x => { if (this.root.activeElement === x.g && x.g.matches(':focus-visible')) return; [...x.g.children].forEach(e => e.classList.remove('at')); tp.classList.remove('on'); };
    S.forEach(x => {
      const find = e => { const r = x.g.getBoundingClientRect(); return x.from + Math.floor(Curio.clamp((e.clientX - r.left) / r.width, 0, .9999) * (x.v.length - x.from)); }, tell = () => { if (x.v.length) this.emit('select', { name: x.name, date: when(x, x.at), minutes: x.v[x.at] ?? null }); };
      x.g.onpointermove = e => { if (x.v.length) mark(x, find(e)); }; x.g.onpointerdown = e => { if (x.v.length) { mark(x, find(e)); tell(); } }; x.g.onpointerleave = e => { if (e.pointerType !== 'touch') hide(x); }; x.g.onfocus = () => { if (x.g.matches(':focus-visible') && x.v.length) mark(x, x.at); }; x.g.onblur = () => { [...x.g.children].forEach(e => e.classList.remove('at')); tp.classList.remove('on'); };
      // Page Up、Page Down 跳到前後一次停機
      x.g.onkeydown = e => { if (!x.v.length) return; const jump = d => { for (let k = x.at + d; k >= x.from && k < x.v.length; k += d) if (x.v[k] > 0) return k; return x.at; }, k = { ArrowLeft: x.at - 1, ArrowDown: x.at - 1, ArrowRight: x.at + 1, ArrowUp: x.at + 1, Home: x.from, End: x.v.length - 1, PageUp: jump(1), PageDown: jump(-1) }[e.key]; if (k !== undefined) { e.preventDefault(); mark(x, k); tell(); } if (e.key === 'Escape') { tp.classList.remove('on'); } };
    });
    this.listen(window, 'pointerdown', e => { if (!e.composedPath().includes(o)) tp.classList.remove('on'); }, true);
    const ro = new ResizeObserver(draw); ro.observe(l); this.ends.push(() => ro.disconnect()); draw();
  }
});
