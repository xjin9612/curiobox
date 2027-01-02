// <curio-avatars>  頭像群組；疊在一起顯示成員與在線狀態，滑過、點一下或用鍵盤移過去就攤開並顯示名字，超出上限收入 +N 清單；props: limit；el.items = [[姓名, 職稱, 'on'|'busy'|'off', 色碼, 圖片網址], …]；事件 select，detail 有 name、index
Curio.ui('avatars', {
  props: { limit: 4 },
  // 頭像不佔排版位置，攤開時只有自己移動；--s0 是疊起來的間隔，--s1 是攤開的間隔，--dx 是放不下時往左讓多少
  css: `:host{--w:340px;--s0:34px;--s1:52px;--dx:0px}.row{position:relative;isolation:isolate;height:44px;width:calc(44px + (var(--n) - 1)*var(--s0))}.row.open{z-index:6}
.av{position:absolute;left:0;top:0;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:var(--c);color:#fff;font-weight:700;font-size:15px;display:grid;place-items:center;box-shadow:0 0 0 2px light-dark(#fff,#141720);transform:translateX(calc(var(--i)*var(--s0)));z-index:calc(99 - var(--i));transition:transform .18s var(--ez)}.av img{width:100%;height:100%;border-radius:50%;object-fit:cover}.open .av{transform:translateX(calc(var(--i)*var(--s1) + var(--dx)))}
.dot{position:absolute;right:0;bottom:0;width:11px;height:11px;border-radius:50%;box-shadow:0 0 0 2px light-dark(#fff,#141720);background:var(--s)}.row:not(.open) .more{padding-inline-start:8px}.more{background:light-dark(#dfe4f0,#3a3d49);color:var(--ink);font-size:13px}
.nm{position:absolute;top:calc(100% + 4px);left:50%;width:calc(var(--s1) - 4px);translate:-50% 0;color:var(--ink);font-size:12px;font-weight:400;line-height:16px;text-align:center;overflow-wrap:anywhere;opacity:0;transition:opacity .14s;pointer-events:none}.open .nm{opacity:1}
.pane-bg{position:absolute;left:-12px;top:-12px;width:calc(44px + (var(--n) - 1)*var(--s1) + 24px);height:calc(100% + 16px + var(--nh,20px) + 32px);border:1px solid color-mix(in srgb,var(--tint) 26%,transparent);border-radius:28px;background:linear-gradient(155deg,rgb(255 255 255/.12),rgb(255 255 255/.03) 45%),var(--tip);box-shadow:var(--rim),var(--float);opacity:0;visibility:hidden;transform:translateX(var(--dx));transition:opacity .16s,visibility 0s .16s}.open .pane-bg{opacity:1;visibility:visible;transition:opacity .16s}
.who{position:absolute;left:16px;right:16px;bottom:12px;overflow:hidden;color:var(--mu);font-size:13px;line-height:20px;text-overflow:ellipsis;white-space:nowrap}.now,.now *{transition:none!important}
.cap{margin-top:12px;font-size:14px;color:var(--mu)}
[popover]{width:240px}[popover] li button{width:100%;min-height:44px;padding:8px 12px;border:0;border-radius:12px;background:none;color:var(--ink);display:flex;align-items:center;gap:12px;text-align:start}[popover] li button:hover{background:var(--sf2)}[popover] small{display:block;font-size:12px;color:var(--mu)}[popover] i{width:8px;height:8px;border-radius:50%;background:var(--s);margin-inline-start:auto}`,
  html: `<div class="row" role="group" aria-label="團隊成員"></div><p class="cap"></p><div class="pop" popover><ul></ul></div>`,
  mount() {
    const D = this.items || [
      ['林小安', '前端架構', 'on', '#3a68d8'],
      ['陳品妤', '介面設計', 'on', '#8e47d3'],
      ['張宇軒', '系統維運', 'busy', '#b5551a'],
      ['周子晴', '產品規劃', 'on', '#148049'],
      ['黃冠廷', '資料分析', 'off', '#5f7285'],
      ['吳佳穎', '測試工程', 'on', '#c92f4d']
    ];
    const limit = Math.max(1, Math.round(this.p('limit'))), row = this.$('.row'), cap = this.$('.cap'), pop = this.$('.pop'), ul = this.$('.pop ul'), esc = Curio.esc;
    if (!D.length) { cap.textContent = '目前沒有成員'; row.hidden = true; return; }
    const stCol = s => s === 'on' ? '#57d19f' : s === 'busy' ? '#ffab4a' : '#8e96a6';
    const stTxt = s => s === 'on' ? '在線' : s === 'busy' ? '忙碌' : '離線';
    // 名字超過六個字就截短；完整的名字在 aria-label、下方說明與 title
    const brief = t => { const c = [...String(t)]; return c.length > 6 ? c.slice(0, 6).join('') + '…' : String(t); };
    const shown = D.slice(0, limit), rest = D.slice(limit), n = shown.length + (rest.length ? 1 : 0);
    row.style.setProperty('--n', n);
    row.innerHTML = `<div class="pane-bg"><p class="who" aria-hidden="true"></p></div>` + shown.map((d, i) => `<button class="av" type="button" data-i="${i}" aria-label="${esc(d[0])}${d[1] ? '，' + esc(d[1]) : ''}（${stTxt(d[2])}）" title="${esc(d[0])}">${Curio.pic(d[4], d[0], esc([...String(d[0])][0] || '?'))}<i class="dot"></i><span class="nm" aria-hidden="true">${esc(brief(d[0]))}</span></button>`).join('') + (rest.length ? `<button class="av more" type="button" aria-label="還有 ${rest.length} 位成員" aria-haspopup="true">+${rest.length}</button>` : '');
    const B = this.$$('.av'), who = this.$('.who'); B.forEach((b, i) => b.style.setProperty('--i', i));
    shown.forEach((d, i) => {
      B[i].style.setProperty('--c', /^#[0-9a-f]{3,8}$/i.test(d[3]) ? d[3] : '#4a68e0');
      B[i].querySelector('.dot').style.setProperty('--s', stCol(d[2]));
    });
    ul.innerHTML = D.map((d, i) => `<li><button type="button" data-i="${i}"><span>${esc(d[0])}<small>${esc(d[1] || stTxt(d[2]))}</small></span><i></i></button></li>`).join('');
    D.forEach((d, i) => ul.children[i].querySelector('i').style.setProperty('--s', stCol(d[2])));
    cap.textContent = `共 ${D.length} 位成員`;
    const say = i => { who.textContent = i < 0 ? cap.textContent : [D[i][0], D[i][1], stTxt(D[i][2])].filter(Boolean).join('・'); };
    // 看得到的範圍：畫面，再扣掉會裁切內容的外層；兩側各留面板的邊
    const edges = () => { let L = 0, R = document.documentElement.clientWidth; for (let e = this; (e = e.assignedSlot || e.parentElement || e.getRootNode().host) && e !== document.body;) if (getComputedStyle(e).overflowX !== 'visible') { const r = e.getBoundingClientRect(); L = Math.max(L, r.left); R = Math.min(R, r.right); } return [L + 20, R - 20]; };
    say(-1); let open = false, t = 0;
    const put = (on, now = false) => {
      clearTimeout(t); if (on === open) return; open = on; row.classList.toggle('now', now);
      if (on) {
        // 先往右攤；右邊放不下就往左讓，再不夠就縮小間隔
        const x = row.getBoundingClientRect().left, [L, R] = edges(), step = Math.min(52, (R - L - 44) / Math.max(1, n - 1)), wide = 44 + (n - 1) * step;
        row.style.setProperty('--s1', step + 'px'); row.style.setProperty('--dx', Math.max(L - x, Math.min(0, R - wide - x)) + 'px'); row.style.setProperty('--nh', Math.max(...this.$$('.nm').map(e => e.offsetHeight), 16) + 'px');
      }
      else say(-1);
      row.classList.toggle('open', on);
    };
    let touch = false;
    row.onpointerenter = e => { touch = e.pointerType === 'touch'; if (!touch) put(true); };
    row.onpointerleave = e => { if (e.pointerType !== 'touch') { clearTimeout(t); t = this.later(() => { if (!row.matches(':has(:focus-visible)')) put(false); }, 120); } };
    row.onpointerdown = e => { touch = e.pointerType === 'touch'; };
    row.onpointerover = row.onfocusin = e => { const b = e.target.closest?.('.av'); if (b) say(b.dataset.i === undefined ? -1 : +b.dataset.i); };
    row.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) put(true, true); });
    row.addEventListener('focusout', e => { if (!row.contains(e.relatedTarget)) put(false, true); });
    row.onkeydown = e => { if (e.key === 'Escape' && open) { e.stopPropagation(); put(false, true); } };
    this.listen(window, 'pointerdown', e => { if (!e.composedPath().includes(row)) put(false); }, { capture: true });
    row.onclick = e => {
      // 手指點第一下先攤開，看清楚是誰再選
      const b = e.target.closest('.av'); if (!b) return; if (touch && !open) { put(true); return; }
      if (b.matches('.more')) { Curio.place(b, pop); return; }
      const i = +b.dataset.i; say(i); this.emit('select', { index: i, name: D[i][0] });
    };
    ul.onclick = e => {
      const b = e.target.closest('[data-i]'); if (!b) return;
      const i = +b.dataset.i; say(i); pop.hidePopover(); this.emit('select', { index: i, name: D[i][0] });
    };
  }
});
