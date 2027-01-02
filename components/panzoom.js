// <curio-panzoom label="平面圖" height="360" max="4" size="960"><img …></curio-panzoom>  平移縮放檢視；大圖、平面圖、關係圖放在標籤裡，拖曳平移，滾輪與雙指以游標或手指的位置縮放，拖不出邊界；右下角有放大、縮小、看全部
// size 是內容原本多寬（px），不寫就照內容自己的寬度；max 是最多放大幾倍。頁面往下捲時不會被攔住：點一下進去或按住 Ctrl 才用滾輪縮放，點外面或按 Esc 離開。鍵盤：方向鍵平移、+ 與 - 縮放、0 看全部
// 圖直接放進來時，換成另一張會留在原來的倍率與位置；外面還包一層的話，那一層要自己留好高度
// el.fit() 看全部，el.zoom(倍數) 以畫面中心縮放；事件 change，detail 有 scale、x、y
Curio.ui('panzoom', {
  props: { label: '關係圖', height: 360, max: 4, size: 0 },
  css: `:host{--w:720px}.v{position:relative;height:var(--h);overflow:clip;border-radius:12px;background:var(--sf);cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none}.v.tall{touch-action:none}.v.in{box-shadow:inset 0 0 0 2px var(--ac)}.v.drag{cursor:grabbing}.v:focus-visible{outline-offset:-2px}.c{position:absolute;left:0;top:0;width:max-content;transform-origin:0 0}::slotted(img:only-child:not([hidden])){display:block}.v.soft .c{transition:transform .18s var(--ez)}.v.drag :is(.c,.c *),.v.drag ::slotted(*){pointer-events:none}
.r{display:flex;align-items:center;gap:8px;margin-top:12px}.r small{flex:1;min-width:0;line-height:1.5;min-height:42px;display:flex;align-items:center}.r output{min-width:52px;text-align:end;font-size:14px;color:var(--mu)}.r .x{flex:none;border:1px solid var(--ln)}.r [aria-disabled=true]{opacity:.4;cursor:default}.r .al{flex:none;padding:0 16px}@container(max-width:400px){.r{flex-wrap:wrap;justify-content:flex-end}.r small{flex:1 0 100%}}:host{container-type:inline-size}@media(prefers-reduced-motion:reduce){.v.soft .c{transition:none}}`,
  html: `<div class="v" tabindex="0" role="group" aria-describedby="s"><div class="c"><slot><curio-flow plain style="display:block;width:720px;padding:16px"></curio-flow></slot></div></div><div class="r"><small id="s"></small><output class="num" aria-live="polite"></output><button class="x mi" type="button" aria-label="縮小">${Curio.icon('M5 12h14')}</button><button class="x pl" type="button" aria-label="放大">${Curio.icon('plus')}</button><button class="b q al" type="button">看全部</button></div>`,
  mount() {
    const v = this.$('.v'), c = this.$('.c'), say = this.$('small'), out = this.$('output'), mi = this.$('.mi'), pl = this.$('.pl'), coarse = matchMedia('(pointer:coarse)').matches;
    const HINT = coarse ? '兩指縮放；放大之後，單指就能往各個方向拖' : '拖曳平移；點一下圖，或按住 Ctrl，滾輪才會縮放', INSIDE = '滾輪縮放中；按 Esc 或點外面離開';
    // goal 是要的倍率，null 是看全部；centred 是停在內容正中央，還沒移動過。大小改變時照這兩個重排
    let s = 1, x = 0, y = 0, cw = 1, ch = 1, w = 1, h = 1, known = false, empty = false, goal = null, centred = true, all = true, tall = false, inside = false, told = 0, last = 0;
    const tell = t => { if (say.textContent !== t) say.textContent = t; }, low = () => Math.min(1, w / cw, h / ch), high = () => Math.max(this.p('max'), low());
    // 換圖還在載入、藏起來的時候量不到，沿用上次的大小，操作照常；回傳現在能不能排
    const measure = () => { const a = v.clientWidth, b = v.clientHeight, m = c.offsetWidth, n = c.offsetHeight; if (!a || !b) return false; [w, h] = [a, b]; empty = !m || !n; if (!empty) { [cw, ch] = [m, n]; known = true; } return known; };
    // 比畫面小就置中，比畫面大就不讓邊緣離開畫面
    const keep = (at, size, room) => size <= room ? (room - size) / 2 : Curio.clamp(at, room - size, 0);
    // 內容是空的時候先放回視窗裡，延遲載入的圖進到畫面才會開始下載
    const draw = quiet => { s = Curio.clamp(s, low(), high()); all = s <= low() + 1e-4; x = keep(centred ? (w - cw * s) / 2 : x, cw * s, w); y = keep(centred ? (h - ch * s) / 2 : y, ch * s, h); tall = ch * s > h + 1; v.classList.toggle('tall', tall); c.style.transform = empty ? 'none' : `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${s.toFixed(4)})`; out.textContent = `${Math.round(s * 100)}%`; mi.setAttribute('aria-disabled', all); pl.setAttribute('aria-disabled', s >= high() - 1e-4); if (!quiet) { last = s; this.emit('change', { scale: +s.toFixed(3), x: Math.round(x), y: Math.round(y) }); } };
    // px、py 是畫面上不動的那一點，不給就是正中央
    const turn = (next, px, py, soft = false, quiet = false) => { const was = s, at = px !== undefined; if (all && !quiet) centred = true; px ??= w / 2; py ??= h / 2; v.classList.toggle('soft', soft); s = Curio.clamp(next, low(), high()); if (at && s !== was) centred = false; x = px - (px - x) * s / was; y = py - (py - y) * s / was; draw(quiet); };
    // 使用者自己縮放、移動；縮到最小就等於看全部
    const to = (next, ...a) => { if (!known) return; const n = Curio.clamp(next, low(), high()); goal = n <= low() + 1e-4 ? null : n; turn(n, ...a); if (all) centred = true; }, move = (dx, dy, soft) => { if (!known) return; const a = keep(x + dx, cw * s, w), b = keep(y + dy, ch * s, h); if (a !== x || b !== y) centred = false; x = a; y = b; v.classList.toggle('soft', !!soft); draw(); };
    const size = () => { const was = [cw, ch, w, h, empty, known].join(); if (!measure() || was === [cw, ch, w, h, empty, known].join()) return; turn(goal ?? low(), undefined, undefined, false, true); if (goal !== null && s !== last) draw(); };
    // 呼叫的當下先量一次；同一格裡內容可能又變回原樣，那時瀏覽器不會通知，重新觀察才一定會再核對。等到畫面更新前才做，在別人的尺寸通知裡呼叫也不會繞圈
    let raf = 0; const ro = new ResizeObserver(size), look = () => { raf = 0; for (const n of [v, c]) { ro.unobserve(n); ro.observe(n); } }, set = (n, whole) => { goal = n; if (whole) centred = true; measure(); if (known) turn(goal ?? low(), undefined, undefined, true); raf ||= requestAnimationFrame(look); };
    this.fit = () => set(null, true); this.zoom = n => set(+n || 1);
    const enter = on => { if (on === inside) return; inside = on; v.classList.toggle('in', on); tell(on ? INSIDE : HINT); }, spot = e => { const r = v.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    v.addEventListener('wheel', e => {
      if (!inside && !e.ctrlKey && !e.metaKey) { clearTimeout(told); tell(coarse ? HINT : '要縮放的話，先點一下圖，或按住 Ctrl 再滾'); told = this.later(() => { if (!inside) tell(HINT); }, 2400); return; }
      e.preventDefault(); const step = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 120 : 1); to(s * Math.exp(-Curio.clamp(step, -120, 120) * (e.ctrlKey && Math.abs(step) < 30 ? .01 : .002)), ...spot(e));
    }, { passive: false });
    // 一根手指或滑鼠拖曳，兩根手指縮放；移動超過 5px 才算拖，拖完那一下不算點到裡面的按鈕
    // 從輸入框、可以捲的區塊、正在拖的元件開始的單指不搶，第二根手指放上來才算縮放
    const inner = id => Curio.holding(id).filter(g => g.node !== v), own = e => { for (const n of e.composedPath()) { if (n === v) break; if (!(n instanceof Element)) continue; const c = getComputedStyle(n); if (n.matches('input,textarea,select,[contenteditable]') || c.touchAction === 'none' && !n.matches('a,button') && !inner(e.pointerId).length || e.pointerType !== 'mouse' && /auto|scroll/.test(c.overflowX + c.overflowY) && (n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1)) return []; } const G = inner(e.pointerId); return G.length ? G : null; };
    const P = new Map(), Q = new Map(); let far = 0, gap = 0, from = null; const mid = () => { const L = [...P.values()]; return [L.reduce((a, p) => a + p[0], 0) / L.length, L.reduce((a, p) => a + p[1], 0) / L.length]; }, span = () => { const [a, b] = [...P.values()]; return b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0; }, restart = () => { from = P.size ? mid() : null; gap = span(); };
    // 這一指拖過了，放手時不算點到裡面的東西；再按下就重新算
    const H = new Set(), hush = id => { if (!H.has(id)) { H.add(id); Curio.mute(this, id); } };
    // Q 記著還沒接手的那一指：裡面是誰在拖、現在的位置、按下的位置。整個元件停用時一起放掉
    const take = (id, at) => { for (const g of inner(id)) g.stop(); Q.delete(id); P.set(id, at); restart(); Curio.grip(v, id, () => { drop({ pointerId: id }); }); };
    v.addEventListener('pointerdown', e => { if (e.button) return; H.clear(); if (!P.size) far = 0; const who = !P.size && !Q.size && own(e); if (who) { Q.set(e.pointerId, [who, spot(e), spot(e)]); Curio.grip(v, e.pointerId, () => { Q.delete(e.pointerId); }); return; } for (const [id, [, at]] of [...Q]) take(id, at); take(e.pointerId, spot(e)); });
    const go = e => {
      // 裡面的放棄了（例如要長按才能拖的清單），這一指改成拖圖
      if (Q.has(e.pointerId)) { const [who, , was] = Q.get(e.pointerId), at = spot(e); if (who.length && !inner(e.pointerId).length && !who.some(g => g.cut)) take(e.pointerId, at); else { Q.set(e.pointerId, [who, at, was]); if (Math.hypot(at[0] - was[0], at[1] - was[1]) >= 5 && inner(e.pointerId).some(g => g.host === this)) hush(e.pointerId); } } if (!P.has(e.pointerId)) return; P.set(e.pointerId, spot(e)); const [mx, my] = mid(), dx = mx - from[0], dy = my - from[1], now = span(); far = Math.max(far, Math.hypot(dx, dy), Math.abs(now - gap)); if (far < 5) return;
      hush(e.pointerId); v.classList.add('drag'); v.setPointerCapture?.(e.pointerId); if (gap && now) to(s * now / gap, mx, my); move(dx, dy); from = [mx, my]; gap = now;
    }, drop = e => { Q.delete(e.pointerId); if (!P.delete(e.pointerId)) return; restart(); if (P.size) return; v.classList.remove('drag'); if (e.type === 'pointerup' && far < 5 && e.pointerType !== 'touch') enter(true); };
    // Safari 會搶走手勢去捲頁或縮放整頁：兩指一放上來、或圖比畫面高時在拖圖，就由這裡處理。上下都看得到時，單指照常捲頁
    const mine = e => { if (e.cancelable && (e.touches.length > 1 || e.type === 'touchmove' && tall && P.size)) e.preventDefault(); };
    for (const t of ['touchstart', 'touchmove']) v.addEventListener(t, mine, { passive: false }); for (const t of ['gesturestart', 'gesturechange']) v.addEventListener(t, e => e.preventDefault(), { passive: false });
    // 從框邊拖或一下甩出去時，第一次移動就已經在框外，聽 window 才接得到；用 capture，外層擋下事件也照樣收得到
    this.listen(window, 'pointermove', go, true); for (const t of ['pointerup', 'pointercancel']) this.listen(window, t, drop, true); v.addEventListener('dragstart', e => e.preventDefault());
    this.listen(window, 'pointerdown', e => { if (!e.composedPath().includes(v)) enter(false); }, { capture: true });
    // 裡面的元件自己用得到的按鍵不搶，焦點在圖本身才平移
    v.addEventListener('keydown', e => {
      if (e.key === 'Escape' && inside && !e.defaultPrevented) { e.stopPropagation(); return enter(false); } if (e.target !== v || e.ctrlKey || e.metaKey || e.altKey) return; const d = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], n = e.shiftKey ? 160 : 48;
      if (d) move(d[0] * n, d[1] * n, true); else if (e.key === '+' || e.key === '=') to(s * 1.25, undefined, undefined, true); else if (e.key === '-' || e.key === '_') to(s / 1.25, undefined, undefined, true); else if (e.key === '0') { if (known) this.fit(); } else return; e.preventDefault();
    });
    // 用 Tab 走到畫面外的東西時，把它帶進來
    c.addEventListener('focusin', e => { if (P.size || !e.target.matches(':focus-visible, :focus-within')) return; let t = e.composedPath()[0]; const a = v.getBoundingClientRect(), b = t.getBoundingClientRect(), dx = b.left < a.left ? a.left - b.left + 16 : b.right > a.right ? a.right - b.right - 16 : 0, dy = b.top < a.top ? a.top - b.top + 16 : b.bottom > a.bottom ? a.bottom - b.bottom - 16 : 0; if (dx || dy) move(dx, dy, true); });
    pl.onclick = () => { if (pl.getAttribute('aria-disabled') !== 'true') to(s * 1.4, undefined, undefined, true); }; mi.onclick = () => { if (mi.getAttribute('aria-disabled') !== 'true') to(s / 1.4, undefined, undefined, true); }; this.$('.al').onclick = () => { if (known) this.fit(); };
    look(); this.ends.push(() => { cancelAnimationFrame(raf); ro.disconnect(); }); out.textContent = '100%'; for (const b of [mi, pl]) b.setAttribute('aria-disabled', true); tell(HINT);
  },
  update() { this.$('.v').style.setProperty('--h', `${Curio.clamp(this.p('height'), 120, 2000)}px`); this.$('.v').setAttribute('aria-label', this.p('label')); this.$('.c').style.width = this.p('size') > 0 ? this.p('size') + 'px' : ''; }
});
