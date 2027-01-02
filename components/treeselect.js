// <curio-treeselect label="負責部門" placeholder="請選擇項目" value="">  樹狀下拉；可搜尋、父子連動勾選、半選狀態、已選項目收成標籤；事件 change（detail: { values, labels }）；el.items = [[名稱, [子項, …]], …]
Curio.ui('treeselect', {
  form: el => el.p('value').split(',').map(s => s.trim()).filter(Boolean),
  props: { label: '負責部門', placeholder: '請選擇項目', value: '' },
  css: `:host{--w:340px}
.w{display:grid;gap:8px}
.lbl{color:var(--mu);font-size:14px}
.trig{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:46px;padding:4px 12px 4px 12px;border:1px solid var(--ed);border-radius:12px;background:var(--sf);text-align:start;cursor:pointer}
.trig:focus-visible{border-color:var(--ac);outline-offset:1px}
.chips{display:flex;flex-wrap:wrap;gap:8px;flex:1;min-width:0;align-items:center}
.ph{color:var(--mu);font-size:15px}
.chip{display:inline-flex;align-items:center;gap:4px;max-width:100%;min-height:30px;padding:0 4px 0 8px;border-radius:99px;background:var(--sf2);border:1px solid var(--ln);font-size:13px;color:var(--ink)}
.chip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chip button{position:relative;display:grid;place-items:center;width:24px;height:24px;border:0;border-radius:50%;background:transparent;color:var(--mu);padding:0}
.chip button::after{content:"";position:absolute;inset:-10px}
.chip button:hover{color:var(--ink);background:color-mix(in srgb,var(--tint) 14%,transparent)}
.more{font-size:13px;color:var(--mu);font-variant-numeric:tabular-nums}
.trig>svg{flex:none;color:var(--mu);transition:rotate .18s var(--ez)}
.trig[aria-expanded=true]>svg{rotate:180deg}
.pop{width:min(340px,calc(100vw - 16px));padding:8px;max-height:320px;overflow:hidden;display:flex;flex-direction:column;gap:8px}
.pop:not(:popover-open){display:none}
.q{width:100%;min-height:44px;padding:0 12px;border:1px solid var(--ln);border-radius:10px;background:var(--deep);color:var(--ink)}
.tree{flex:1;min-height:0;max-height:228px;overflow-y:auto;display:grid;gap:4px}
.row{display:flex;align-items:center;gap:4px;min-height:44px;padding-right:8px;border-radius:10px}
@media(hover:hover) and (pointer:fine){.row:hover{background:var(--sf2)}}
.exp{width:34px;min-width:34px;height:44px;border:0;border-radius:8px;background:transparent;color:var(--mu);display:grid;place-items:center;padding:0}
.exp svg{width:16px;height:16px;transition:rotate .18s var(--ez)}
.exp[aria-expanded=true] svg{rotate:90deg}
.spc{width:34px;flex:none}
.ck{flex:1;min-width:0;display:flex;align-items:center;gap:8px;min-height:44px;cursor:pointer}
.ck input{width:18px;height:18px;accent-color:var(--ac);flex:none;cursor:pointer}
.ck span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.empty{padding:20px 12px;text-align:center;color:var(--mu);font-size:14px}`,
  html: () => `<div class="w">
    <span class="lbl" id="ts-l"></span>
    <div class="trig" role="combobox" tabindex="0" aria-haspopup="tree" aria-expanded="false" aria-labelledby="ts-l">
      <div class="chips"></div>
      ${Curio.icon('m6 9 6 6 6-6')}
    </div>
  </div>
  <div class="pop" popover="auto" role="dialog" aria-label="樹狀選項">
    <input class="q" type="search" placeholder="搜尋節點" aria-label="搜尋節點">
    <ul class="tree" role="tree" aria-multiselectable="true"></ul>
  </div>`,
  mount() {
    const D = this.items ?? [
      ['產品部', [['互動設計', ['元件規格', '介面稽核']], ['前端工程']]],
      ['營運部', [['客服支援', ['電話組', '線上組']], ['內容編輯']]],
      ['資訊部', [['基礎設施'], ['資安稽核']]]
    ];
    let seq = 0;
    const flat = [];
    const build = (arr, parent = null, depth = 0) => (Array.isArray(arr) ? arr : []).map(entry => {
      const name = String(Array.isArray(entry) ? (entry[0] ?? '') : (entry ?? ''));
      if (!name) return null;
      const kidsRaw = Array.isArray(entry) && Array.isArray(entry[1]) ? entry[1] : null;
      const node = { id: `n${++seq}`, name, parent, depth, children: [] };
      flat.push(node);
      if (kidsRaw) node.children = build(kidsRaw, node, depth + 1);
      return node;
    }).filter(Boolean);
    const roots = build(D);

    const lbl = this.$('.lbl'), trig = this.$('.trig'), chipsEl = this.$('.chips');
    const pop = this.$('.pop'), q = this.$('.q'), treeEl = this.$('.tree');
    const esc = Curio.esc;

    const checked = new Set();
    const expanded = new Set(roots.map(r => r.id));
    if (roots[0]?.children[0]) expanded.add(roots[0].children[0].id);
    let kw = '', composing = false, wasOpen = false, known = null;

    const leavesOf = node => node.children.length ? node.children.flatMap(leavesOf) : [node];
    const checkState = node => {
      if (!node.children.length) return checked.has(node.id) ? 'checked' : 'unchecked';
      const leaves = leavesOf(node);
      const count = leaves.filter(l => checked.has(l.id)).length;
      if (count === 0) return 'unchecked';
      if (count === leaves.length) return 'checked';
      return 'mixed';
    };

    const setBranch = (node, on) => {
      leavesOf(node).forEach(l => { if (on) checked.add(l.id); else checked.delete(l.id); });
    };

    const matchesFilter = node => {
      if (!kw) return true;
      if (node.name.toLowerCase().includes(kw)) return true;
      return node.children.some(matchesFilter);
    };

    const selectedNodes = () => flat.filter(n => !n.children.length && checked.has(n.id));

    const emitChange = () => {
      const sel = selectedNodes();
      known = sel.map(n => n.name).join(',');
      this.setAttribute('value', known);
      this.emit('change', { values: sel.map(n => n.id), labels: sel.map(n => n.name) });
    };

    const renderChips = () => {
      const sel = selectedNodes();
      if (!sel.length) {
        chipsEl.innerHTML = `<span class="ph">${esc(this.p('placeholder'))}</span>`;
        return;
      }
      const shown = sel.slice(0, 3);
      const rest = sel.length - shown.length;
      chipsEl.innerHTML = shown.map(n =>
        `<span class="chip"><span>${esc(n.name)}</span><button type="button" data-rm="${esc(n.id)}" aria-label="移除 ${esc(n.name)}">×</button></span>`
      ).join('') + (rest > 0 ? `<span class="more">+${rest}</span>` : '');
    };

    const renderTree = () => {
      treeEl.replaceChildren();
      if (!roots.length) {
        treeEl.innerHTML = `<li class="empty">目前沒有項目</li>`;
        return;
      }
      const rows = [];
      const walk = nodes => {
        nodes.forEach(node => {
          if (!matchesFilter(node)) return;
          const hasKids = node.children.length > 0;
          const isOpen = kw ? true : expanded.has(node.id);
          const state = checkState(node);
          const li = document.createElement('li');
          li.setAttribute('role', 'treeitem');
          li.setAttribute('aria-checked', state);
          li.setAttribute('aria-level', node.depth + 1);
          if (hasKids) li.setAttribute('aria-expanded', String(isOpen));
          li.dataset.id = node.id;
          li.innerHTML = `<div class="row" style="padding-left:${node.depth * 18}px">
            ${hasKids ? `<button type="button" class="exp" data-exp="${esc(node.id)}" aria-expanded="${isOpen}" aria-label="${isOpen ? '收合' : '展開'} ${esc(node.name)}">${Curio.icon('m9 6 6 6-6 6')}</button>` : '<span class="spc" aria-hidden="true"></span>'}
            <label class="ck"><input type="checkbox" data-ck="${esc(node.id)}"><span>${esc(node.name)}</span></label>
          </div>`;
          const cb = li.querySelector('input');
          cb.checked = state === 'checked';
          cb.indeterminate = state === 'mixed';
          rows.push(li);
          if (hasKids && isOpen) walk(node.children);
        });
      };
      walk(roots);
      if (!rows.length) {
        treeEl.innerHTML = `<li class="empty">找不到符合的項目</li>`;
        return;
      }
      rows.forEach(r => treeEl.append(r));
    };

    const renderAll = () => { renderChips(); renderTree(); };

    const openPop = () => {
      renderTree();
      Curio.place(trig, pop, true);
      trig.setAttribute('aria-expanded', 'true');
      q.focus({ preventScroll: true });
    };
    const closePop = (restore = true) => {
      if (pop.matches(':popover-open')) pop.hidePopover();
      trig.setAttribute('aria-expanded', 'false');
      if (restore) trig.focus({ preventScroll: true });
    };

    trig.onpointerdown = e => {
      if (e.target.closest('[data-rm]')) return;
      wasOpen = pop.matches(':popover-open');
    };
    trig.onclick = e => {
      const rm = e.target.closest('[data-rm]');
      if (rm) {
        e.stopPropagation();
        checked.delete(rm.dataset.rm);
        renderAll();
        emitChange();
        trig.focus({ preventScroll: true });
        return;
      }
      const had = wasOpen; wasOpen = false;
      if (pop.matches(':popover-open')) closePop(true);
      else if (!had) openPop();
    };
    trig.onkeydown = e => {
      if (e.target !== trig) return;
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openPop();
      }
    };

    treeEl.onclick = e => {
      const expBtn = e.target.closest('[data-exp]');
      if (expBtn) {
        const id = expBtn.dataset.exp;
        if (expanded.has(id)) expanded.delete(id); else expanded.add(id);
        renderTree();
        treeEl.querySelector(`[data-exp="${id}"]`)?.focus({ preventScroll: true });
        return;
      }
      const ck = e.target.closest('[data-ck]');
      if (ck) {
        const node = flat.find(n => n.id === ck.dataset.ck);
        if (!node) return;
        const turnOn = checkState(node) !== 'checked';
        setBranch(node, turnOn);
        renderAll();
        emitChange();
        treeEl.querySelector(`input[data-ck="${node.id}"]`)?.focus({ preventScroll: true });
      }
    };

    q.addEventListener('compositionstart', () => { composing = true; });
    q.addEventListener('compositionend', () => { composing = false; kw = q.value.trim().toLowerCase(); renderTree(); });
    q.oninput = () => {
      if (composing) return;
      kw = q.value.trim().toLowerCase();
      renderTree();
    };

    pop.onkeydown = e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closePop(true);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const inputs = [...treeEl.querySelectorAll('input[type=checkbox]')];
        if (!inputs.length) return;
        const idx = inputs.indexOf(this.root.activeElement);
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          inputs[idx < 0 ? 0 : (idx + 1) % inputs.length]?.focus();
        } else if (e.key === 'ArrowUp' && idx >= 0) {
          e.preventDefault();
          if (idx === 0) q.focus();
          else inputs[idx - 1]?.focus();
        }
      }
    };

    pop.addEventListener('toggle', e => {
      trig.setAttribute('aria-expanded', String(e.newState === 'open'));
    });

    this.sync = () => {
      lbl.textContent = this.p('label');
      // 只有外部改了 value 才重新解析
      if (known !== this.p('value')) {
        known = this.p('value');
        checked.clear();
        const names = known.split(',').map(s => s.trim()).filter(Boolean);
        names.forEach(name => {
          const hit = flat.find(n => n.name === name);
          if (hit) setBranch(hit, true);
        });
      }
      renderAll();
    };
  },
  update() { this.sync(); }
});
