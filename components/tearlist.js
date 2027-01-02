// <curio-tearlist>  可撕便條待辦；向右拖曳或點擊撕下完成，保留左側齒孔並提供復原；el.items = [[標題, 備註, 色碼], …]；事件 tear、undo
Curio.ui('tearlist', {
  css: `:host{--w:560px}.top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px}.top small{font-variant-numeric:tabular-nums}.top small{flex:1;min-width:0;overflow-wrap:anywhere}.undo{flex:none;width:164px;min-height:44px;padding:0 12px;border:1px solid var(--ln);border-radius:12px;background:none;color:var(--ink);font-size:13px}.undo:hover:not(:disabled){background:var(--sf2)}.undo:disabled{opacity:.4;cursor:default}
ul{display:grid;gap:8px}.row{position:relative;display:flex;align-items:stretch;border-radius:12px;overflow:visible}.stub{flex:0 0 18px;border-radius:12px 0 0 12px;background:var(--tc);border-right:2px dashed color-mix(in srgb,var(--tint) 55%,transparent)}.note{position:relative;flex:1;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 12px 12px 16px;border:1px solid var(--ln);border-left:0;border-radius:0 12px 12px 0;background:linear-gradient(135deg,color-mix(in srgb,var(--tint) 12%,transparent),color-mix(in srgb,var(--tint) 4%,transparent)),var(--sf);cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none;transition:transform .25s var(--ez),opacity .25s}.note:active{cursor:grabbing}.note.drag{transition:none}.note b{display:block;font-size:15px}.note small{display:block;font-size:12px;color:var(--mu)}.tear{flex:none;min-height:44px;padding:0 12px;border:1px solid var(--ln);border-radius:10px;background:none;color:var(--ink);font-size:13px}.tear:hover{background:var(--sf2)}.empty{padding:16px;text-align:center;color:var(--mu);border:1px dashed var(--ln);border-radius:12px}`,
  html: `<div class="top"><small class="st" role="status"></small><button class="undo" type="button" disabled>貼回上一張</button></div><ul></ul>`,
  mount() {
    const D = this.items || [
      ['整理設計風格色票', '檢查淺色底文字對比 ≥ 4.5:1', '#4b7bec'],
      ['調整滑桿磁吸手感', '靠近四分位時柔和停留', '#20bf6b'],
      ['補齊拉繩燈物理阻尼', '放開後自然擺動兩下', '#fa8231'],
      ['寫好發布說明摘要', '精簡到十行以內', '#a55eea']
    ];
    const ul = this.$('ul'), st = this.$('.st'), undoBtn = this.$('.undo'), esc = Curio.esc;
    const safeHex = c => /^#[0-9a-f]{3,8}$/i.test(c) ? c : '#5c7cfa';
    let alive = D.map((d, i) => ({ id: i, title: d[0], desc: d[1] || '', color: safeHex(d[2]) }));
    const torn = [];
    const render = () => {
      st.textContent = alive.length ? torn.length ? `剩餘 ${alive.length} 張` : `剩餘 ${alive.length} 張・往右撕下` : `全部撕完（共完成 ${torn.length} 張）`;
      undoBtn.disabled = torn.length === 0; undoBtn.innerHTML = `<span class="cut" style="display:block">${torn.length ? `貼回「${esc(torn.at(-1).title)}」` : '貼回上一張'}</span>`;
      if (!alive.length) { ul.innerHTML = `<li class="empty">${D.length ? '全部便條都已完成！' : '目前沒有便條'}</li>`; return; }
      ul.innerHTML = alive.map(it => `<li class="row" data-id="${it.id}"><span class="stub" aria-hidden="true"></span><div class="note"><div><b>${esc(it.title)}</b>${it.desc ? `<small>${esc(it.desc)}</small>` : ''}</div><button class="tear" type="button" aria-label="撕下 ${esc(it.title)}">撕下</button></div></li>`).join('');
      alive.forEach((it, idx) => {
        const row = ul.children[idx], note = row.querySelector('.note');
        row.querySelector('.stub').style.setProperty('--tc', it.color);
        const back = () => { note.style.transform = ''; note.style.opacity = ''; };
        Curio.drag(note, {
          start: e => { if (e.target.closest('.tear')) return false; note.classList.add('drag'); },
          move: (_, dx) => {
            const x = Math.max(-10, dx), rot = x * 0.04;
            note.style.transform = `translateX(${x}px) rotate(${rot}deg)`;
            note.style.opacity = String(Math.max(0.3, 1 - x / 220));
          },
          end: (_, dx) => {
            note.classList.remove('drag');
            if (dx > 88) tearOff(it.id, note);
            else back();
          },
          cancel: () => { note.classList.remove('drag'); back(); }
        });
      });
    };
    const tearOff = (id, noteEl) => {
      const idx = alive.findIndex(x => x.id === id); if (idx < 0) return;
      const item = alive.splice(idx, 1)[0], held = ul.contains(this.root.activeElement);
      torn.push(item);
      const finish = () => { render(); if (held) (ul.children[idx]?.querySelector('.tear') || undoBtn).focus({ preventScroll: true }); this.emit('tear', { title: item.title, left: alive.length }); };
      if (noteEl && !Curio.calm.matches) {
        noteEl.animate([{ transform: noteEl.style.transform || 'none', opacity: 1 }, { transform: 'translateX(140%) rotate(10deg)', opacity: 0 }], { duration: 240, easing: 'ease-in', fill: 'forwards' }).onfinish = finish;
      } else finish();
    };
    ul.onclick = e => {
      const b = e.target.closest('.tear'); if (!b) return;
      const row = b.closest('.row'); tearOff(Number(row.dataset.id), row.querySelector('.note'));
    };
    undoBtn.onclick = () => {
      if (!torn.length) return;
      const item = torn.pop(); alive.push(item); alive.sort((a, b) => a.id - b.id); render(); const back = ul.querySelector(`[data-id="${item.id}"]`); Curio.found([back]); if (undoBtn.disabled) back.querySelector('.tear').focus({ preventScroll: true });
      this.emit('undo', { title: item.title, left: alive.length });
    };
    render();
  }
});
