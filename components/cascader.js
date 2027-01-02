// <curio-cascader label="選擇地區" placeholder="請選擇層級項目" separator=" / " value="">  級聯選單；多欄展開且斜角移動不誤切，窄螢幕自動改為原地換頁；事件 change、select（detail: { path, value }）；el.items = [[名稱, [子項, …]], …]
Curio.ui('cascader', {
  form: el => el.p('value'),
  props: { label: '選擇地區', placeholder: '請選擇層級項目', separator: ' / ', value: '' },
  css: `:host{--w:340px;--ca-gap:6px}
.w{display:grid;gap:8px}
.lbl{color:var(--mu);font-size:14px}
.bar{display:flex;align-items:stretch;gap:0;border:1px solid var(--ed);border-radius:12px;background:var(--sf);overflow:hidden;min-height:46px}
.bar:focus-within{border-color:var(--ac);box-shadow:0 0 0 2px color-mix(in srgb,var(--ac) 32%,transparent)}
.trig{flex:1;min-width:0;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;padding:0 12px 0 16px;border:0;background:transparent;text-align:start;cursor:pointer}
.trig:focus-visible{outline-offset:-3px}
.val{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ink)}
.val.ph{color:var(--mu)}
.trig svg{flex:none;color:var(--mu);transition:rotate .18s var(--ez)}
.trig[aria-expanded=true] svg{rotate:180deg}
.clr{flex:none;width:44px;min-width:44px;height:44px;border:0;border-left:1px solid var(--ln);background:transparent;color:var(--mu);display:grid;place-items:center}
.clr:hover{color:var(--ink);background:var(--sf2)}
.clr:focus-visible{outline-offset:-3px}
.pop{padding:8px;max-width:calc(100vw - 16px);max-height:296px;overflow:hidden}
.cols{display:flex;align-items:stretch;gap:0;max-height:284px}
.col{min-width:156px;max-width:210px;max-height:284px;overflow-y:auto;display:flex;flex-direction:column;gap:4px}
.col + .col{border-left:1px solid var(--ln);margin-left:4px;padding-left:4px}
.col.paged{min-width:min(248px,calc(100vw - 32px));max-width:calc(100vw - 32px);border-left:0;margin-left:0;padding-left:0}
.opt,.bk{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:44px;padding:0 12px;border:0;border-radius:10px;background:transparent;color:var(--ink);text-align:start;white-space:nowrap}
.opt:hover,.opt.on,.opt:focus-visible,.bk:hover,.bk:focus-visible{background:var(--sf2);outline-offset:-2px}
.opt.sel{background:color-mix(in srgb,var(--ac) 20%,transparent);font-weight:650}
.opt span{overflow:hidden;text-overflow:ellipsis}
.bk{justify-content:flex-start;color:var(--mu);border-bottom:1px solid var(--ln);border-radius:10px 10px 0 0;margin-bottom:4px}
.empty{padding:20px 16px;color:var(--mu);font-size:14px;text-align:center}
.st{display:block;min-height:21px;font-size:14px;color:var(--mu)}`,
  html: () => `<div class="w">
    <span class="lbl" id="ca-l"></span>
    <div class="bar">
      <button class="trig" type="button" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="ca-l ca-v">
        <span class="val ph" id="ca-v"></span>
        ${Curio.icon('m6 9 6 6 6-6')}
      </button>
      <button class="clr" type="button" aria-label="清除選擇" hidden>${Curio.icon('close')}</button>
    </div>
    <small class="st" role="status" aria-live="polite"></small>
  </div>
  <div class="pop" popover="auto" role="dialog" aria-label="級聯選項">
    <div class="cols"></div>
  </div>`,
  mount() {
    const D = this.items ?? [
      ['北部', [['市中心', ['中正區', '大安區', '信義區']], ['港濱區', ['南港區', '內湖區']]]],
      ['中部', [['盆地區', ['西區', '北屯區']], ['海岸線', ['清水區', '沙鹿區']]]],
      ['南部', [['古都區', ['中西區', '安平區']], ['港灣區', ['鼓山區', '前鎮區']]]],
      ['東部', [['縱谷區', ['花東中段', '關山鎮']], ['海岸區', ['成功鎮']]]]
    ];
    const norm = arr => (Array.isArray(arr) ? arr : []).map(item => {
      if (Array.isArray(item)) {
        const name = String(item[0] ?? '');
        const children = Array.isArray(item[1]) ? norm(item[1]) : null;
        return { name, children: children && children.length ? children : null };
      }
      return { name: String(item ?? ''), children: null };
    }).filter(n => n.name);
    const tree = norm(D);

    const lbl = this.$('.lbl'), trig = this.$('.trig'), valEl = this.$('.val');
    const clr = this.$('.clr'), pop = this.$('.pop'), colsEl = this.$('.cols'), st = this.$('.st');
    const esc = Curio.esc;

    let selectedPath = [];
    let openPath = []; // array of indices for active branch at each depth
    let pageDepth = 0;
    let wasOpen = false;
    let known = null;
    let trail = [];
    let waitTimer = null;

    const getNodesAt = depth => {
      let cur = tree;
      for (let d = 0; d < depth; d++) {
        const idx = openPath[d];
        const node = cur?.[idx];
        if (!node?.children) return [];
        cur = node.children;
      }
      return cur || [];
    };

    const narrowMode = () => innerWidth < 600 || trig.getBoundingClientRect().left + 340 > innerWidth - 12;

    const displayText = () => {
      const sep = this.p('separator');
      return selectedPath.join(sep);
    };

    const syncTrigger = () => {
      const full = displayText();
      valEl.textContent = full || this.p('placeholder');
      valEl.classList.toggle('ph', !full);
      clr.hidden = !full;
      st.textContent = full ? `已選路徑：${full}` : '';
    };

    const closePop = (restore = true) => {
      clearTimeout(waitTimer);
      if (pop.matches(':popover-open')) pop.hidePopover();
      trig.setAttribute('aria-expanded', 'false');
      if (restore) trig.focus({ preventScroll: true });
    };

    const commitPath = path => {
      selectedPath = [...path];
      const full = displayText();
      known = full;
      this.setAttribute('value', full);
      syncTrigger();
      closePop(true);
      this.emit('select', { path: [...selectedPath], value: full });
      this.emit('change', { path: [...selectedPath], value: full });
    };

    const renderCols = (focusTarget = null) => {
      const held = colsEl.contains(this.root.activeElement) ? this.root.activeElement.dataset : null;
      if (!focusTarget && held?.idx) focusTarget = { depth: held.depth, idx: held.idx };
      colsEl.replaceChildren();
      if (!tree.length) {
        colsEl.innerHTML = `<div class="empty">目前沒有選項</div>`;
        return;
      }
      const isNarrow = narrowMode();
      const depths = [0];
      if (isNarrow) {
        pageDepth = Curio.clamp(pageDepth, 0, openPath.length);
        depths.length = 0;
        depths.push(pageDepth);
      } else {
        for (let d = 0; d < openPath.length; d++) {
          const kids = getNodesAt(d + 1);
          if (kids.length) depths.push(d + 1); else break;
        }
      }

      depths.forEach(depth => {
        const list = getNodesAt(depth);
        const col = document.createElement('div');
        col.className = `col${isNarrow ? ' paged' : ''}`;
        col.dataset.depth = String(depth);
        const box = document.createElement('div');
        box.setAttribute('role', 'listbox');
        box.setAttribute('aria-label', `第 ${depth + 1} 層選項`);

        if (isNarrow && depth > 0) {
          const parentName = getNodesAt(depth - 1)[openPath[depth - 1]]?.name || '上層';
          const bk = document.createElement('button');
          bk.type = 'button';
          bk.className = 'bk';
          bk.innerHTML = `${Curio.icon('m14 6-6 6 6 6')}<span>返回 ${esc(parentName)}</span>`;
          bk.onclick = () => {
            const prevIdx = openPath[depth - 1] ?? 0;
            openPath = openPath.slice(0, depth - 1);
            pageDepth = depth - 1;
            renderCols({ depth: pageDepth, idx: prevIdx });
            Curio.place(trig, pop);
          };
          col.append(bk);
        }

        list.forEach((node, idx) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'opt';
          b.dataset.depth = String(depth);
          b.dataset.idx = String(idx);
          b.setAttribute('role', 'option');
          const active = openPath[depth] === idx;
          if (active && node.children) b.classList.add('on');
          const nodePath = [];
          let cur = tree;
          for (let k = 0; k < depth; k++) {
            nodePath.push(cur[openPath[k]].name);
            cur = cur[openPath[k]].children;
          }
          nodePath.push(node.name);
          const isSel = !node.children && selectedPath.join('\0') === nodePath.join('\0');
          if (isSel) b.classList.add('sel');
          b.setAttribute('aria-selected', String(isSel || active));
          if (node.children) b.setAttribute('aria-haspopup', 'true');
          b.innerHTML = `<span>${esc(node.name)}</span>${node.children ? Curio.icon('m10 6 6 6-6 6') : (isSel ? Curio.icon('check') : '')}`;
          box.append(b);
        });
        col.append(box);
        colsEl.append(col);
      });

      if (pop.matches(':popover-open')) Curio.place(trig, pop);
      if (focusTarget) {
        const el = colsEl.querySelector(`.opt[data-depth="${focusTarget.depth}"][data-idx="${focusTarget.idx}"]`)
          || colsEl.querySelector(`.col[data-depth="${focusTarget.depth}"] .opt`);
        el?.focus({ preventScroll: true });
      }
    };

    const expandBranch = (depth, idx, focusChild = false) => {
      const list = getNodesAt(depth);
      const node = list[idx];
      if (!node || !node.children) return;
      openPath = [...openPath.slice(0, depth), idx];
      if (narrowMode()) {
        pageDepth = depth + 1;
        renderCols({ depth: pageDepth, idx: 0 });
      } else {
        renderCols(focusChild ? { depth: depth + 1, idx: 0 } : null);
      }
    };

    const getBranchNames = (depth, idx) => {
      const path = [];
      let cur = tree;
      for (let d = 0; d < depth; d++) {
        if (!cur[openPath[d]]) break;
        path.push(cur[openPath[d]].name);
        cur = cur[openPath[d]].children || [];
      }
      if (cur[idx]) path.push(cur[idx].name);
      return path;
    };

    const isHeadingToChild = (e, depth) => {
      if (narrowMode() || trail.length < 2) return false;
      const nextCol = colsEl.querySelector(`.col[data-depth="${depth + 1}"]`);
      if (!nextCol) return false;
      const r = nextCol.getBoundingClientRect();
      const p = trail[0];
      const dx = e.clientX - p.x;
      if (dx < 2) return false;
      const slope = (e.clientY - p.y) / dx;
      const yAtEdge = p.y + slope * (r.left - p.x);
      return yAtEdge > r.top - 24 && yAtEdge < r.bottom + 24;
    };

    colsEl.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || narrowMode()) return;
      trail.push({ x: e.clientX, y: e.clientY });
      if (trail.length > 5) trail.shift();
      const opt = e.target.closest('.opt');
      if (!opt) return;
      const depth = +opt.dataset.depth;
      const idx = +opt.dataset.idx;
      // 沒有下一層、也沒有要收起的欄位時不重建；選項被換掉會讓進行中的點擊落空
      if (openPath[depth] === idx || (!getNodesAt(depth)[idx]?.children && openPath.length <= depth)) { clearTimeout(waitTimer); return; }
      clearTimeout(waitTimer);
      const run = () => {
        const node = getNodesAt(depth)[idx];
        if (node?.children) expandBranch(depth, idx, false);
        else {
          openPath = openPath.slice(0, depth);
          renderCols();
        }
      };
      if (isHeadingToChild(e, depth)) waitTimer = this.later(run, 320);
      else run();
    });

    colsEl.onclick = e => {
      const opt = e.target.closest('.opt');
      if (!opt) return;
      const depth = +opt.dataset.depth;
      const idx = +opt.dataset.idx;
      const node = getNodesAt(depth)[idx];
      if (!node) return;
      if (node.children) expandBranch(depth, idx, narrowMode());
      else commitPath(getBranchNames(depth, idx));
    };

    colsEl.onkeydown = e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closePop(true);
        return;
      }
      const col = e.target.closest('.col');
      if (!col) return;
      const depth = +col.dataset.depth;
      const opts = [...col.querySelectorAll('.opt')];
      const activeIdx = opts.indexOf(this.root.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
        const next = Curio.step(e, Math.max(0, activeIdx), opts.length);
        if (next !== undefined) opts[next]?.focus();
        return;
      }
      if (e.key === 'ArrowRight') {
        const opt = opts[activeIdx];
        if (!opt) return;
        const idx = +opt.dataset.idx;
        if (getNodesAt(depth)[idx]?.children) {
          e.preventDefault();
          expandBranch(depth, idx, true);
        }
      } else if (e.key === 'ArrowLeft') {
        if (depth > 0) {
          e.preventDefault();
          const prevIdx = openPath[depth - 1] ?? 0;
          if (narrowMode()) {
            openPath = openPath.slice(0, depth - 1);
            pageDepth = depth - 1;
            renderCols({ depth: pageDepth, idx: prevIdx });
          } else {
            const target = colsEl.querySelector(`.opt[data-depth="${depth - 1}"][data-idx="${prevIdx}"]`);
            target?.focus();
          }
        }
      }
    };

    const openPop = () => {
      trail = [];
      pageDepth = 0;
      renderCols();
      Curio.place(trig, pop);
      trig.setAttribute('aria-expanded', 'true');
      colsEl.querySelector('.opt')?.focus({ preventScroll: true });
    };

    trig.onpointerdown = () => { wasOpen = pop.matches(':popover-open'); };
    trig.onclick = () => {
      const had = wasOpen; wasOpen = false;
      if (pop.matches(':popover-open')) closePop(true);
      else if (!had) openPop();
    };
    trig.onkeydown = e => {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        if (!pop.matches(':popover-open')) { e.preventDefault(); openPop(); }
      }
    };

    clr.onclick = () => {
      selectedPath = [];
      openPath = [];
      known = '';
      this.setAttribute('value', '');
      syncTrigger();
      trig.focus({ preventScroll: true });
      this.emit('select', { path: [], value: '' });
      this.emit('change', { path: [], value: '' });
    };

    pop.addEventListener('toggle', e => {
      const open = e.newState === 'open';
      trig.setAttribute('aria-expanded', String(open));
      if (!open) clearTimeout(waitTimer);
    });

    this.listen(window, 'resize', () => {
      if (pop.matches(':popover-open')) renderCols();
    }, { passive: true });

    this.sync = () => {
      lbl.textContent = this.p('label');
      // 只有外部改了 value 才重新解析，使用者選的結果不會被其他屬性蓋掉
      if (known !== this.p('value')) {
        known = this.p('value');
        const raw = known.trim();
        selectedPath = raw ? raw.split(this.p('separator')).map(s => s.trim()).filter(Boolean) : [];
      }
      syncTrigger();
      if (!pop.matches(':popover-open')) renderCols();
    };
  },
  update() { this.sync(); }
});
