// <curio-translate from="en" to="zh-Hant" show="譯文">  原文與譯文；原地切換，版面不跳，按住一段先看另一種；from、to 是語言代碼，讀螢幕軟體才會唸對；el.items = [[原文, 譯文], …]，一筆是一段
// 譯文留空並設 el.task = async 原文 => 譯文，就一段一段翻；事件 change（detail.show）、done（detail.items）
Curio.ui('translate', {
  props: { from: 'en', to: 'zh-Hant', show: '譯文' },
  css: `:host{--w:560px}.h{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;margin-bottom:12px}.h small{flex:1;min-width:120px}.g{position:relative;display:grid;grid-template-columns:1fr 1fr;padding:3px;border:1px solid var(--ln);border-radius:12px;background:color-mix(in srgb,var(--well) 24%,transparent)}.g i{position:absolute;inset:3px 50% 3px 3px;border-radius:8px;background:var(--ac);transition:transform .2s var(--ez)}.g:has(:last-child[aria-checked=true]) i{transform:translateX(100%)}.g button{position:relative;min-width:72px;min-height:44px;padding:0 16px;border:0;border-radius:8px;background:none;color:var(--mu);transition:color .16s}.g [aria-checked=true]{color:var(--on);-webkit-text-stroke:.35px}
.p{display:grid;margin:0 -8px;padding:8px;border-radius:12px;cursor:pointer;touch-action:pan-y;-webkit-touch-callout:none;transition:background-color .16s}.p>*{grid-area:1/1;line-height:1.75;opacity:1;clip-path:inset(-4px -4px -4px -4px);transition:opacity .2s var(--ez),clip-path .3s var(--ez)}.p>.a.off{opacity:0;clip-path:inset(-4px -4px -4px 100%)}.p>.z.off{opacity:0;clip-path:inset(-4px 100% -4px -4px)}.p>.off{user-select:none;-webkit-user-select:none}.p.peek{background:var(--sf2)}.p:focus-visible{outline-offset:-2px}@media(hover:hover){.p:hover{background:var(--sf)}}
.wait{border-radius:6px;color:transparent;background:linear-gradient(90deg,var(--sf),var(--sf2),var(--sf)) 0 0/300% 100%;-webkit-box-decoration-break:clone;box-decoration-break:clone;animation:sh 1.4s linear infinite}@keyframes sh{to{background-position:-150% 0}}.fail{color:var(--bad)}`,
  html: `<div class="h"><small role="status"></small><div class="g" role="radiogroup" aria-label="顯示哪一種"><i aria-hidden="true"></i><button type="button" role="radio" data-v="原文">原文</button><button type="button" role="radio" data-v="譯文">譯文</button></div></div><div class="o"></div>`,
  mount() {
    const o = this.$('.o'), say = this.$('small'), B = this.$$('.g button'), esc = Curio.esc, D = (this.items || [['The lake sits at 1,900 metres and stays frozen until late April.', '湖在海拔 1,900 公尺，要到四月底才會解凍。'], ['Bring layers: mornings are cold, but the ridge warms up quickly once the sun is over the trees.', '衣服多帶幾層。早上很冷，太陽一過樹梢，稜線上很快就熱起來。'], ['The last bus back leaves at 17:20.', '回程的末班車是 17:20。']]).map(x => [String(x?.[0] ?? ''), x?.[1] ? String(x[1]) : '']);
    // 兩種文字疊在同一格，高度取比較高的那個，切換時下面的內容不會動
    o.innerHTML = D.map(([a, b]) => `<div class="p" role="button" tabindex="0" aria-describedby="how"><p class="a" lang="${esc(this.p('from'))}">${esc(a)}</p><p class="z" lang="${esc(this.p('to'))}">${b ? esc(b) : `<span class="wait">${esc(a)}</span>`}</p></div>`).join(''); const P = this.$$('.p'); let held = null, t;
    this.draw = () => { const own = this.p('show') === '原文'; B.forEach(b => { const on = (b.dataset.v === '原文') === own; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }); P.forEach(p => { const a = p === held ? !own : own; [...p.children].forEach((e, i) => { const off = a === (i === 1); e.classList.toggle('off', off); if (off) e.setAttribute('aria-hidden', 'true'); else e.removeAttribute('aria-hidden'); }); }); };
    const set = v => { if (v === this.p('show')) return; this.setAttribute('show', v); this.emit('change', { show: v }); };
    B.forEach((b, i) => { b.onclick = () => set(b.dataset.v); b.onkeydown = e => { const n = Curio.step(e, i, 2); if (n !== undefined) { set(B[n].dataset.v); B[n].focus(); } }; });
    // 按住一段先看另一種，放開就換回來；手指直接滑動時照常捲頁
    const peek = p => { held?.classList.remove('peek'); held = p; p?.classList.add('peek'); this.draw(); }, stop = () => { clearTimeout(t); if (held) peek(null); };
    o.onpointerdown = e => { const p = e.target.closest('.p'); if (p && !e.button) Curio.grip(o, e.pointerId, stop); if (p && !e.button) t = this.later(() => peek(p), e.pointerType === 'touch' ? 180 : 0); }; for (const k of ['pointerup', 'pointercancel', 'blur']) this.listen(window, k, stop); o.oncontextmenu = e => { if (held) e.preventDefault(); };
    o.onkeydown = e => { const p = e.target.closest('.p'); if (p && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) peek(p); } }; o.onkeyup = stop; o.addEventListener('focusout', stop);
    const hint = '按住一段看另一種', rest = D.flatMap((d, i) => d[1] ? [] : [i]); say.textContent = D.length ? hint : '沒有要翻譯的內容'; say.id = 'how';
    // 還沒有譯文的一段一段翻；失敗的那段寫明原因，其他照樣繼續
    const run = async () => {
      const w = Curio.waiting(this, say, ''); let bad = 0;
      for (const [n, i] of rest.entries()) { w.say(`正在翻譯 ${n + 1}／${rest.length} 段`); const z = P[i].lastChild; try { const got = String(await this.task(D[i][0])); if (!z.isConnected) return w.stop(); z.textContent = D[i][1] = got; } catch { bad++; z.innerHTML = '<span class="fail">這一段沒有翻成功，按住先看原文</span>'; } }
      w.stop(bad ? `${bad} 段沒有翻成功` : hint); this.emit('done', { items: D.map(d => [...d]) });
    };
    if (rest.length && this.task) run(); this.draw();
  },
  update() { this.draw(); }
});
