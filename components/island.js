// <curio-island open>  動態島；收合時是一顆小藥丸，點一下撐開看細節，換內容時形狀跟著變；el.show(第幾筆) 切換；事件 change；el.items = [[圖示, 標題, 說明, 進度 0～1（可省略）], …]
Curio.ui('island', {
  props: { open: false },
  css: `:host{--w:380px;text-align:center}.o{position:relative;height:112px;filter:drop-shadow(0 2px 3px rgb(0 0 0/.4)) drop-shadow(0 14px 22px rgb(0 0 0/.45))}
.p{position:absolute;inset:0 0 auto;width:100%;max-width:330px;height:108px;margin:auto;padding:0;border:0;background:#050507;color:#f5f7fb;text-align:start;overflow:hidden}.p:focus-visible{outline:none}.o:has(:focus-visible){filter:drop-shadow(2px 0 0 var(--ac)) drop-shadow(-2px 0 0 var(--ac)) drop-shadow(0 2px 0 var(--ac)) drop-shadow(0 -2px 0 var(--ac)) drop-shadow(0 14px 22px rgb(0 0 0/.45))}
.v{position:absolute;inset:0;transition:opacity .2s,filter .2s,transform .32s var(--ez)}.v.off{opacity:0;filter:blur(7px);transform:scale(.92)}
.s{display:grid;place-items:center;height:44px;bottom:auto;font-weight:650;white-space:nowrap}.n{display:inline-flex;align-items:center;gap:8px;max-width:calc(100% - 40px)}.n span,.r .b span{min-width:0;overflow:hidden;text-overflow:ellipsis}.r .b{max-width:100%}.s svg.i{width:18px;height:18px}
.l{display:grid;grid-template-columns:52px 1fr;align-content:center;align-items:center;gap:0 16px;padding:0 28px}.l .q{display:grid;place-items:center;width:52px;height:52px;border-radius:12px;background:linear-gradient(180deg,color-mix(in srgb,var(--tint) 24%,transparent),color-mix(in srgb,var(--tint) 10%,transparent))}.l .q svg.i{width:25px;height:25px}.l b,.l em{display:block;font-style:normal;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.l b{font-size:17px}.l em{font-size:14px;color:#b4bac6}.l>div{min-width:0}
.g{height:5px;margin-top:8px;border-radius:5px;background:color-mix(in srgb,var(--tint) 18%,transparent);overflow:hidden}.g i{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,#8ab6ff,#d9a4ff);transform-origin:0 50%;transform:scaleX(var(--g))}
.r{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:12px}.r .b{padding:0 15px}.r [aria-pressed=true]{border-color:var(--ink)}`,
  html: `<div class="o"><button class="p" type="button"><div class="v s"></div><div class="v l off"></div></button></div><div class="r" role="group" aria-label="切換內容"></div><span class="sr" role="status"></span>`,
  mount() {
    const D = this.items || [['upload', '上傳中', '首頁設計稿，還剩 12 秒', .64], ['music', '玻璃風鈴', '正在播放'], ['check', '部署完成', '花了 42 秒，沒有錯誤']];
    const p = this.$('.p'), small = this.$('.s'), large = this.$('.l'), esc = Curio.esc, o = this.$('.o'), H = 108; let at = 0, W = 330;
    const size = { w: 120, h: 44 }, paint = () => { const w = Math.min(W, size.w), h = Math.min(H, size.h); p.style.clipPath = `inset(0 ${(W - w) / 2}px ${H - h}px round ${Math.min(h / 2, 30)}px)`; };
    const w = Curio.spring(this, x => { size.w = x; paint(); }, { x: 120, k: 340, c: 30, rest: .1 }), h = Curio.spring(this, x => { size.h = x; paint(); }, { x: 44, k: 340, c: 26, rest: .1 });
    // 藥丸的寬度跟著內容；先量再變形
    this.fit = now => { const open = this.p('open') && D.length > 0, inner = small.firstElementChild?.offsetWidth || 0, go = now ? 'set' : 'to'; w[go](open ? W - 8 : Math.min(W, Math.max(96, inner + 40))); h[go](open ? 100 : 44); };
    const fill = () => {
      const [icon, title, note, g] = D[at] || ['dot', '沒有活動', '']; small.innerHTML = `<span class="n">${Curio.icon(icon)}<span>${esc(title)}</span></span>`;
      large.innerHTML = `<span class="q">${Curio.icon(icon)}</span><div><b>${esc(title)}</b><em>${esc(note ?? '')}</em>${typeof g === 'number' ? '<div class="g"><i></i></div>' : ''}</div>`; large.querySelector('.g i')?.style.setProperty('--g', Curio.clamp(g));
      p.setAttribute('aria-label', [title, note].filter(Boolean).join('，')); this.$$('.r .b').forEach((b, i) => b.setAttribute('aria-pressed', i === at));
    };
    this.show = i => { if (!D[i]) return; at = i; fill(); this.fit(); this.$('.sr').textContent = `${D[i][1]}，${D[i][2] ?? ''}`; for (const v of [small, large]) if (!v.classList.contains('off')) Curio.move(v, [{ opacity: 0, filter: 'blur(7px)', transform: 'scale(.92)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 260 }); this.emit('change', { index: i }); };
    this.$('.r').innerHTML = D.map((d, i) => `<button class="b q" type="button" data-i="${i}"><span>${esc(d[1])}</span></button>`).join('');
    this.$('.r').onclick = e => { const b = e.target.closest('.b'); if (b) this.show(+b.dataset.i); };
    p.onclick = () => this.toggleAttribute('open'); fill(); this.fresh = true;
    const ro = new ResizeObserver(() => { const n = Math.min(330, o.clientWidth); if (n && n !== W) { W = n; this.fit(true); } }); ro.observe(o); this.ends.push(() => ro.disconnect());
  },
  update() { const open = this.p('open'); this.$('.p').setAttribute('aria-expanded', open); this.$('.s').classList.toggle('off', open); this.$('.l').classList.toggle('off', !open); this.fit(this.fresh); this.fresh = false; }
});
