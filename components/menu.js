// <curio-menu label="專案操作">  選單；look 選款式（looks/menu/）；el.items = [[名稱, 圖示, 右側小字, 狀態], …]，狀態可以是 danger 或 off，'-' 是分隔線，單獨一個字串是分組標題；只要名稱時用 options="甲,乙"；pick 改成挑一個值，按鈕顯示目前的 value；inline 直接攤開不收起，這時 value 是目前所在的項目，會一直亮著；事件 select，detail.value
(() => {
  // 沒有選款式時的外觀
  const PLAIN = `.k{padding:0 16px 0 16px;border:1px solid light-dark(rgb(18 28 56/.18),rgb(255 255 255/.3));border-radius:12px;background:linear-gradient(180deg,light-dark(rgb(255 255 255/.9),rgb(255 255 255/.2)),light-dark(rgb(255 255 255/.3),rgb(255 255 255/.06))),light-dark(rgb(236 240 248/.86),rgb(40 42 50/.72));box-shadow:var(--rim),var(--lift);font-weight:600}.m{--from:translateY(-6px) scale(.98);padding:7px;border:1px solid light-dark(rgb(18 28 56/.14),rgb(255 255 255/.26));border-radius:12px;background:linear-gradient(155deg,rgb(255 255 255/.16),rgb(255 255 255/.03) 45%),light-dark(rgb(250 251 255/.94),rgb(24 25 31/.88));-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);box-shadow:var(--rim),var(--float)}.hl{border-radius:12px;background:var(--sf2)}.r{padding:0 12px}.r.danger{color:var(--bad)}.g{padding:8px 12px 4px;color:var(--mu)}.h{color:var(--mu)}.r.off{opacity:.45}.sep{height:1px;margin:8px 12px;background:var(--ln)}`;
  Curio.ui('menu', {
    props: { label: '專案操作', icon: '', options: '', value: '', pick: false, inline: false, disabled: false },
    // .hl 是目前指到哪一列的底，位置由元件寫在 --y、--h，款式訂它怎麼移動；--from 是展開前的樣子，--in、--out 是展開與收起的時間
    css: `:host([look]){display:inline-block;width:auto;max-width:100%;vertical-align:middle}:host([inline][look]){width:100%;max-width:var(--w,260px)}.k{display:inline-flex;align-items:center;justify-content:space-between;gap:12px;min-width:44px;max-width:100%;min-height:44px;padding:0 16px;border:0;background:none;font-size:16px;line-height:1.3;text-align:start;user-select:none;-webkit-user-select:none}.k .c{display:inline-flex;align-items:center;gap:8px;min-width:0}.k .c:empty{display:none}.k svg.i{width:18px;height:18px}.k .cv{transition:rotate .18s cubic-bezier(.2,.8,.2,1)}.k[aria-expanded=true] .cv{rotate:180deg}.k:disabled{cursor:not-allowed}
.m{--from:translateY(calc(-6px*var(--dir,1)));--in:.16s;--out:.1s;isolation:isolate;position:relative;min-width:208px;color:inherit}.m[popover]{position:fixed;overflow:visible;max-height:none;opacity:0;transform:var(--from);pointer-events:none;animation:none;transition:opacity var(--out),transform var(--out),clip-path var(--out),overlay var(--out) allow-discrete,display var(--out) allow-discrete}.m[popover]:popover-open{opacity:1;transform:none;pointer-events:auto;animation:none;transition-duration:var(--in);transition-timing-function:var(--ease,cubic-bezier(.2,.8,.2,1))}@starting-style{.m[popover]:popover-open{opacity:0;transform:var(--from)}}
.in{position:relative;max-height:min(340px,70vh);overflow:auto;overscroll-behavior:contain}.hl{position:absolute;z-index:-1;left:0;right:0;top:0;height:var(--h,0);transform:translateY(var(--y,0));opacity:0;pointer-events:none}.hl.on{opacity:1}
.r{position:relative;display:flex;align-items:center;gap:12px;width:100%;min-height:44px;padding:0 12px;border:0;background:none;font-size:15.5px;line-height:1.35;text-align:start;cursor:pointer;user-select:none;-webkit-user-select:none}.r svg.i{width:18px;height:18px}.r .w{flex:1;min-width:0}.r .h{font-size:13.5px;white-space:nowrap}.r .ok{visibility:hidden;display:grid}.r[aria-selected=true] .ok{visibility:visible}.r[aria-disabled=true]{cursor:not-allowed}.r:focus{outline:0}.g{font-size:13.5px;line-height:1.5}`,
    html: el => `${el.skin ? '' : `<style>${PLAIN}</style>`}${el.p('inline') ? '' : `<button class="k" type="button" aria-expanded="false" aria-controls="m"><span class="c"></span><span class="cv" aria-hidden="true">${Curio.icon('m6 9 6 6 6-6')}</span></button>`}<div class="m" id="m" ${el.p('inline') ? '' : 'popover="manual"'}><div class="in"><div class="hl" aria-hidden="true"></div><div class="l"></div></div></div>`,
    mount() {
      const k = this.$('.k'), m = this.$('.m'), box = this.$('.in'), list = this.$('.l'), hl = this.$('.hl'); let typed = '', clear = 0, press = null;
      const rows = () => [...list.querySelectorAll('.r')], live = () => rows().filter(r => r.getAttribute('aria-disabled') !== 'true'), mo = k && !this.skin ? Curio.morph(this, m, { k: 480, c: 38 }) : null, shown = () => !k || m.matches(':popover-open') && !mo?.shutting;
      const mark = r => {
        r ||= !k && rows().find(x => x.dataset.v === this.p('value')); rows().forEach(x => x.classList.toggle('on', x === (r || null))); if (!r) return hl.classList.remove('on');
        // 從沒有到有的那一次直接出現在該列，不從最上面滑下來
        const fresh = !hl.classList.contains('on'); if (fresh) hl.style.transition = 'none'; hl.style.setProperty('--y', r.offsetTop + 'px'); hl.style.setProperty('--h', r.offsetHeight + 'px'); hl.classList.toggle('bad', r.classList.contains('danger')); if (fresh) { hl.offsetHeight; hl.style.transition = ''; } hl.classList.add('on');
      };
      const focus = r => { if (!r) return; rows().forEach(x => { x.tabIndex = x === r ? 0 : -1; }); r.focus({ preventScroll: true }); mark(r); const a = r.getBoundingClientRect(), b = box.getBoundingClientRect(); if (a.top < b.top) box.scrollTop -= b.top - a.top; else if (a.bottom > b.bottom) box.scrollTop += a.bottom - b.bottom; };
      const close = back => { if (!k || !shown()) return; if (mo) mo.shut(() => m.hidePopover()); else m.hidePopover(); k.setAttribute('aria-expanded', false); mark(null); if (back) k.focus({ preventScroll: true }); };
      const open = first => { if (shown() || k.disabled) return; if (this.p('pick')) m.style.minWidth = k.offsetWidth + 'px'; Curio.place(k, m); mo?.open(k); k.setAttribute('aria-expanded', true); const L = live(); focus(first === 'last' ? L.at(-1) : L.find(r => r.getAttribute('aria-selected') === 'true') || L[0]); if (!first) mark(this.p('pick') ? L.find(r => r.getAttribute('aria-selected') === 'true') : null); };
      const choose = r => { if (!r || r.getAttribute('aria-disabled') === 'true') return; const value = r.dataset.v; if (this.p('pick') || (!k && this.hasAttribute('value'))) this.setAttribute('value', value); close(true); this.emit('select', { value }); };
      this.mark = mark;
      if (k) {
        // 滑鼠按下就展開，可以不放手直接滑到選項上放開；手指要點完才展開，直向滑動仍是捲頁面
        k.onpointerdown = e => { if (e.pointerType !== 'mouse' || e.button || k.disabled) return; press = { was: shown(), t: performance.now(), x: e.clientX, y: e.clientY }; Curio.grip(k, e.pointerId, () => { press = null; close(false); }); if (!press.was) { e.preventDefault(); open(); } };
        k.onclick = e => { const p = press; press = null; if (p ? p.was : shown()) close(true); else open(e.detail ? '' : 'first'); };
        // 在按鈕上放開就只是打開：電腦慢的時候，選單還疊在按鈕上
        this.listen(window, 'pointerup', e => { const p = press, b = k.getBoundingClientRect(); if (!p || p.was || !shown() || e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom) return; const r = e.composedPath().find(n => n.classList?.contains('r')); if (r && (performance.now() - p.t > 200 || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 24)) { press = null; choose(r); } });
        k.onkeydown = e => { const way = { ArrowDown: 'first', ArrowUp: 'last' }[e.key]; if (way) { e.preventDefault(); open(way); } };
        this.listen(window, 'pointerdown', e => { if (!e.composedPath().includes(this)) close(false); }, true);
        // 瀏覽器自己關掉時（例如按鈕捲出畫面），狀態要一起回來
        m.addEventListener('toggle', e => { if (e.newState === 'closed' && !shown()) { k.setAttribute('aria-expanded', false); mark(null); } });
      }
      list.onpointermove = e => { if (e.pointerType === 'touch') return; const r = e.target.closest('.r'), ok = r && r.getAttribute('aria-disabled') !== 'true'; if (ok && !r.classList.contains('on')) k ? focus(r) : mark(r); else if (!ok) mark(null); };
      m.onpointerleave = () => mark(null);
      list.addEventListener('focusin', e => { const r = e.target.closest('.r'); if (r?.matches(':focus-visible')) mark(r); });
      list.onclick = e => choose(e.target.closest('.r'));
      m.onkeydown = e => {
        const L = live(), i = L.indexOf(this.root.activeElement); if (!L.length) return;
        if (e.key === 'Escape' || e.key === 'Tab') { if (k) { if (e.key === 'Escape') e.preventDefault(); close(true); } return; }
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return choose(L[i]); }
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { typed += e.key.toLowerCase(); clearTimeout(clear); clear = this.later(() => { typed = ''; }, 600); return focus(L.find(r => r.dataset.v.toLowerCase().startsWith(typed))); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') return; const n = Curio.step(e, i, L.length); if (n !== undefined) focus(L[n]);
      };
    },
    update() {
      const k = this.$('.k'), m = this.$('.m'), list = this.$('.l'), pick = this.p('pick'), names = this.p('options').split(',').map(s => s.trim()).filter(Boolean), esc = Curio.esc;
      const items = this.items || (names.length ? names.map(n => [n]) : pick ? [['每天'], ['每個工作日'], ['每週一'], ['每月 1 日'], ['不重複']] : [['重新命名', 'edit', 'R'], ['建立副本', 'copy', 'D'], ['移到封存', 'folder', '', 'off'], '-', ['刪除專案', 'trash', '', 'danger']]);
      const first = items.find(Array.isArray)?.[0] ?? '', value = items.some(i => Array.isArray(i) && i[0] === this.p('value')) ? this.p('value') : first, key = JSON.stringify([items, pick]);
      if (key !== this.key || !list.childElementCount) {
        this.key = key; list.setAttribute('role', pick ? 'listbox' : 'menu');
        list.innerHTML = items.map(i => i === '-' ? '<div class="sep" role="presentation"></div>' : !Array.isArray(i) ? `<div class="g" role="presentation">${esc(i)}</div>` : `<div class="r ${i[3] === 'danger' ? 'danger' : i[3] === 'off' ? 'off' : ''}" role="${pick ? 'option' : 'menuitem'}" tabindex="-1" data-v="${esc(i[0])}" ${i[3] === 'off' ? 'aria-disabled="true"' : ''}>${i[1] ? Curio.icon(i[1]) : ''}<span class="w">${esc(i[0])}</span>${i[2] ? `<span class="h">${esc(i[2])}</span>` : ''}${pick ? `<span class="ok">${Curio.icon('m5 12 5 5L20 7')}</span>` : ''}</div>`).join('');
      }
      list.setAttribute('aria-label', this.p('label')); const rows = [...list.querySelectorAll('.r')]; if (pick) rows.forEach(r => r.setAttribute('aria-selected', r.dataset.v === value));
      if (!rows.some(r => r.tabIndex === 0)) { const r = rows.find(x => x.getAttribute('aria-disabled') !== 'true'); if (r) r.tabIndex = 0; }
      if (!k) { if (!pick) rows.forEach(r => { if (r.dataset.v === this.p('value')) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current'); }); if (!this.matches(':hover')) this.mark(null); return; }
      const icon = this.p('icon'); k.disabled = this.p('disabled'); k.setAttribute('aria-haspopup', pick ? 'listbox' : 'menu');
      this.$('.c').innerHTML = `${icon ? Curio.icon(icon) : ''}<span>${esc(pick ? value : this.p('label'))}</span>`; if (pick) k.setAttribute('aria-label', `${this.p('label')}：${value}`); else k.removeAttribute('aria-label');
    }
  });
})();
