// <curio-stamp>  實體印章確認；選擇章別後壓蓋至文件卡上，帶微傾角度與印記時間；el.items = [[章文, 色碼, 副標], …]，el.labels = [文件標題, 說明]；事件 stamp，detail 有 label、angle
Curio.ui('stamp', {
  css: `:host{--w:340px}.doc{position:relative;min-height:164px;padding:20px;border-radius:12px;border:1px solid var(--ln);background:linear-gradient(180deg,rgb(248 245 236/.96),rgb(236 230 216/.96));color:#231f1b;overflow:hidden;box-shadow:var(--lift)}.doc b{font-size:16px;display:block}.doc small{display:block;font-size:13px;color:#5a5248;margin-top:4px}.lines{display:grid;gap:8px;margin-top:16px}.lines i{height:7px;border-radius:99px;background:rgb(35 31 27/.14)}.lines i:nth-child(2){width:82%}.lines i:nth-child(3){width:64%}
.mark{position:absolute;right:18px;bottom:18px;padding:8px 16px;border:3px solid var(--sc,#b8322a);border-radius:10px;color:var(--sc,#b8322a);font-weight:900;letter-spacing:.12em;text-align:center;box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--sc,#b8322a) 28%,transparent);opacity:0;transform:rotate(var(--ang,-4deg)) scale(1.65);pointer-events:none;background:color-mix(in srgb,var(--tint) 16%,transparent)}.mark span{display:block;font-size:18px;line-height:1.15}.mark em{display:block;font-style:normal;font-size:11px;letter-spacing:.04em;margin-top:4px;font-variant-numeric:tabular-nums}.mark.on{opacity:.9;transform:rotate(var(--ang,-4deg)) scale(1)}
.picks{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.picks button{flex:1;min-height:44px;padding:0 12px;border:1px solid var(--ln);border-radius:12px;background:var(--sf);color:var(--ink);font-size:13px;font-weight:600}.picks button[aria-pressed=true]{border-color:var(--sc);background:color-mix(in srgb,var(--sc) 20%,var(--sf))}.acts{display:flex;gap:8px;margin-top:8px}.acts .b{flex:1;min-height:44px;font-size:14px}`,
  html: el => { const [title, note] = el.labels || ['第 14 號設計審閱單', '元件規格與無障礙檢查已完成']; return `<div class="doc"><b>${Curio.esc(title || '')}</b><small>${Curio.esc(note || '')}</small><div class="lines" aria-hidden="true"><i></i><i></i><i></i></div><div class="mark" role="status"><span></span><em></em></div></div><div class="picks" role="group" aria-label="選擇印章"></div><div class="acts"><button class="b go" type="button">蓋章確認</button><button class="b q clr" type="button">清除</button></div>`; },
  mount() {
    const D = (this.items || [
      ['已核准', '#b8322a', 'APPROVED'],
      ['已歸檔', '#224a8c', 'ARCHIVED'],
      ['加急處理', '#1d6b4b', 'PRIORITY']
    ]).filter(d => d && d[0]);
    const picks = this.$('.picks'), mark = this.$('.mark'), go = this.$('.go'), clr = this.$('.clr'), esc = Curio.esc;
    if (!D.length) { go.disabled = true; return; }
    let sel = 0;
    const safeHex = c => /^#[0-9a-f]{3,8}$/i.test(c) ? c : '#b8322a';
    picks.innerHTML = D.map((d, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${esc(d[0])}</button>`).join('');
    D.forEach((d, i) => picks.children[i].style.setProperty('--sc', safeHex(d[1])));
    const pad = n => String(n).padStart(2, '0');
    const syncPick = () => [...picks.children].forEach((b, i) => b.setAttribute('aria-pressed', i === sel));
    picks.onclick = e => { const b = e.target.closest('button'); if (!b) return; sel = Number(b.dataset.i); syncPick(); };
    go.onclick = () => {
      const item = D[sel], color = safeHex(item[1]), now = new Date();
      const ang = Math.round(((Math.random() - 0.5) * 10) * 10) / 10;
      mark.style.setProperty('--sc', color);
      mark.style.setProperty('--ang', `${ang}deg`);
      mark.querySelector('span').textContent = item[0];
      mark.querySelector('em').textContent = `${item[2] ? item[2] + ' · ' : ''}${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      mark.classList.add('on');
      if (!Curio.calm.matches) mark.animate([
        { opacity: 0, transform: `rotate(${ang}deg) scale(1.9) translateY(-18px)` },
        { opacity: .94, transform: `rotate(${ang}deg) scale(.94) translateY(0)`, offset: 0.55 },
        { opacity: .9, transform: `rotate(${ang}deg) scale(1)` }
      ], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1)' });
      this.emit('stamp', { label: item[0], angle: ang });
    };
    clr.onclick = () => { mark.classList.remove('on'); mark.querySelector('span').textContent = ''; mark.querySelector('em').textContent = ''; };
  }
});
