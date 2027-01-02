// <curio-cart heading="今天的選品" currency="元">  商品與購物車；按加入時商品縮小飛進購物車，數字跳一下；el.items = [[名稱, 價錢, 圖片網址], …]；可把 el.save 設成非同步函式，收到 { name, price }，丟出錯誤就把數字退回並說明原因；事件 add、fail、open，detail 有 name、price、count
// <curio-cart bare>  只要購物車按鈕，放在自己的頂欄；自己的商品呼叫 cart.add(商品圖, { name, price }, 按下的按鈕)
(() => {
  const PIC = [['M6 9h10v5a5 5 0 0 1-10 0zM16 10h2a2 2 0 0 1 0 5h-2M8 3v3M12 3v3', '#93806f,#4b3f37'], ['M8 4h8l-1.500 6a4 4 0 0 1 2.500 3.700V18a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-4.300A4 4 0 0 1 9.500 10z', '#6f8a86,#2f4644'], ['M5 11h14l-1.500 8h-11zM9 11V8a3 3 0 0 1 6 0v3', '#7f7798,#3b3652']];
  const WHY = '連線中斷，沒有加進去';
  Curio.ui('cart', {
    props: { heading: '今天的選品', currency: '元', count: 0, bare: false },
    css: `:host{--w:380px;container-type:inline-size}:host([bare]){container-type:normal}:host([bare]){width:max-content;--w:none}:host([bare])::before{display:none}.top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}h3{font-size:17px}
.go{position:relative;display:grid;place-items:center;width:52px;height:44px;padding:0;border:1px solid var(--ln);border-radius:12px;background:var(--sf);color:var(--ink);transition:background-color .15s}@media(hover:hover){.go:hover{background:var(--sf2)}}.go svg.i{width:22px;height:22px}
.n{position:absolute;right:-6px;top:-8px;display:grid;place-items:center;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:var(--ac);color:var(--on);font-size:13px;font-weight:700;line-height:1;overflow:hidden}.n[hidden]{display:none}
ul{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}li{display:flex;align-items:center;gap:12px;padding:7px;border:1px solid var(--ln);border-radius:12px;background:var(--sf)}li p{flex:1;min-width:0;line-height:1.4}li b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px}li .b{min-width:84px;padding:0 16px;border-radius:5px;font-size:15px}
.pic{display:grid;place-items:center;width:56px;height:56px;flex:none;border-radius:5px;background:linear-gradient(150deg,var(--c));overflow:hidden;color:#fff}.pic svg.i{width:28px;height:28px}.pic img{width:100%;height:100%;object-fit:cover}
@container (max-width:300px){li{gap:8px}.pic{width:48px;height:48px}li .b{min-width:72px;padding:0 12px}}
.m{display:flex;align-items:center;min-height:44px;margin-top:4px;color:var(--bad);font-size:14px}.m:empty{display:none}.m button{min-height:44px;padding:0 12px;border:0;background:none;color:var(--ink);font-weight:650;text-decoration:underline;text-underline-offset:4px}
:host([bare]) .m:not(:empty){position:absolute;z-index:3;right:0;top:calc(100% + 8px);width:max-content;max-width:min(320px,90vw);margin:0;padding-inline-start:16px;border:1px solid color-mix(in srgb,var(--tint) 24%,transparent);border-radius:16px;background:var(--tip);box-shadow:var(--float)}
/* 飛行中的商品放在最上層，不會被任何外框裁掉 */
.fly[popover]{inset:auto;width:auto;height:auto;padding:0;border:0;border-radius:5px;overflow:hidden;background:none;-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:var(--lift);pointer-events:none;animation:none;transform-origin:50% 50%}.fly>*{width:100%;height:100%;margin:0}`,
    html: el => {
      const e = Curio.esc, L = el.items || [['手沖濾杯', 680], ['磨豆罐', 420], ['帆布提袋', 350]], go = `<button class="go" type="button">${Curio.icon('cart')}<b class="n num" hidden></b></button><span class="sr" role="status"></span>`;
      if (el.p('bare')) return `${go}<div class="m" role="alert"></div>`;
      return `<div class="top"><h3>${e(el.p('heading'))}</h3>${go}</div>${L.length ? `<ul>${L.map(([n, p, src], i) => `<li><div class="pic" style="--c:${PIC[i % 3][1]}">${Curio.pic(src, n, Curio.icon(PIC[i % 3][0]))}</div><p><b>${e(n)}</b><small class="num">${Number.isFinite(p) ? `${Curio.num(p)} ${e(el.p('currency'))}` : e(p ?? '')}</small></p><button class="b" type="button" data-i="${i}" aria-label="把${e(n)}加入購物車">加入</button></li>`).join('')}</ul>` : '<p class="mu">目前沒有商品</p>'}<div class="m" role="alert"></div>`;
    },
    mount() {
      // 只有按鈕時不需要外面那塊玻璃
      if (this.p('bare')) this.classList.remove('pane');
      const L = this.items || [['手沖濾杯', 680], ['磨豆罐', 420], ['帆布提袋', 350]], go = this.$('.go'), tag = this.$('.n'), say = this.$('[role=status]'), note = this.$('.m'); let n = Math.max(0, Math.round(this.p('count'))), air = 0, told = 0, seen = null;
      const draw = way => {
        if (seen === n) return; seen = n; tag.textContent = n > 99 ? '99+' : n; tag.hidden = !n; go.setAttribute('aria-label', `購物車，${n} 件`); if (this.getAttribute('count') !== String(n)) this.setAttribute('count', n);
        if (way) { Curio.move(go, { scale: [1, 1.12, 1] }, { duration: 240 }); Curio.move(tag, { scale: [.6, 1.15, 1] }, { duration: 240 }); }
        // 連點時只唸最後的件數
        clearTimeout(told); told = this.later(() => { say.textContent = `購物車有 ${n} 件`; }, 350);
      };
      this.show = v => { if (v !== n) { n = v; draw(); } };
      const near = () => { const r = go.getBoundingClientRect(); return r.width && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth && (go.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) ?? true); };
      const fly = from => {
        const a = from.getBoundingClientRect(), z = go.getBoundingClientRect(), e = document.createElement('div'), copy = from.cloneNode(true); copy.removeAttribute('id'); if (from.getRootNode() !== this.root) { const c = getComputedStyle(from); copy.style.cssText += `;background:${c.background};border-radius:${c.borderRadius};color:${c.color}`; }
        e.className = 'fly'; e.popover = 'manual'; e.setAttribute('aria-hidden', 'true'); e.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`; e.append(copy); this.root.append(e); e.showPopover();
        const dx = z.left + z.width / 2 - a.left - a.width / 2, dy = z.top + z.height / 2 - a.top - a.height / 2, k = Math.min(1, 18 / Math.max(a.width, a.height)); air++;
        // 橫向先慢後快、縱向先快後慢，走出來是一道弧線
        const A = [e.animate({ translate: ['0 0', `${dx}px 0`] }, { duration: 420, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'both' }), e.animate({ transform: ['none', `translateY(${dy}px) scale(${k})`], opacity: [1, 1, .4] }, { duration: 420, easing: 'cubic-bezier(.3,.7,.6,1)', fill: 'both' })];
        const end = () => { air--; e.remove(); }; return Promise.all(A.map(x => x.finished)).then(end, end);
      };
      let keys = false; this.listen(window, 'keydown', () => { keys = true; }, true); this.listen(window, 'pointerdown', () => { keys = false; }, true);
      this.add = async (from, item = {}, button = null) => {
        note.replaceChildren(); let bad = null, put = false; const D = () => ({ name: item.name, price: item.price, count: n });
        const job = this.save ? Promise.resolve().then(() => this.save(item)).catch(e => { bad = e?.message || WHY; }) : null, here = near();
        // 減少動態、用鍵盤按、已經有三個在飛，都直接加
        if (from && here && !Curio.calm.matches && !keys && air < 3) await fly(from); else if (!here && button) { clearTimeout(button.wait); button.word ??= button.textContent; Curio.steady(button, '已加入'); button.textContent = '已加入'; button.wait = setTimeout(() => { button.textContent = button.word; }, 1600); }
        if (!bad) { n++; put = true; draw(true); this.emit('add', D()); }
        await job; if (!bad) return { ok: true, count: n };
        if (put) { n--; draw(); } if (button?.word) { clearTimeout(button.wait); button.textContent = button.word; } this.emit('fail', { ...D(), reason: bad });
        // 英文的錯誤訊息是給工程師看的，換成看得懂的說法
        note.innerHTML = `<span>${Curio.esc(/[^\x00-\x7f]/.test(bad) ? bad : WHY)}</span><button type="button">再試一次</button>`; note.lastChild.onclick = () => this.add(from, item, button); return { ok: false, count: n };
      };
      go.onclick = () => this.emit('open', { count: n });
      this.$$('[data-i]').forEach(b => { b.onclick = () => { const [name, price] = L[+b.dataset.i]; this.add(b.closest('li').querySelector('.pic'), { name, price }, b); }; }); draw();
    },
    update() { const k = this.p('heading') + this.p('currency') + this.p('bare'); this.was ??= k; if (this.was !== k) { this.was = k; return this.redraw(); } this.show?.(Math.max(0, Math.round(this.p('count')))); }
  });
})();
