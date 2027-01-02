// <curio-transfer left="可選欄位" right="已選欄位" search="搜尋項目">  穿梭框；左右兩欄搬移，支援多選、搜尋、全選與半選，搬移後焦點絕不掉落；事件 change（detail: { left, right, moved, direction }）；el.items = [[id, 名稱, 是否在右欄], …] 或 [名稱, …]
Curio.ui('transfer', {
  props: { left: '可選欄位', right: '已選欄位', search: '搜尋項目' },
  css: `:host{--w:580px;container-type:inline-size}
.grid{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:12px;align-items:center}
.pane{display:flex;flex-direction:column;border:1px solid var(--ln);border-radius:12px;background:var(--sf);overflow:hidden;min-width:0}
.hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px 8px 8px;border-bottom:1px solid var(--ln);background:color-mix(in srgb,var(--tint) 4%,transparent)}
.all{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 8px;cursor:pointer;font-weight:650;min-width:0}
.all span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cnt{font-size:13px;color:var(--mu);font-variant-numeric:tabular-nums;white-space:nowrap;flex:none}
.qwrap{padding:8px 8px 8px;border-bottom:1px solid var(--ln)}
.q{width:100%;min-height:44px;padding:0 12px;border:1px solid var(--ln);border-radius:10px;background:var(--deep);color:var(--ink)}
.q:focus-visible{border-color:var(--ac);outline-offset:-1px}
.list{height:184px;overflow-y:auto;padding:4px}
.row{display:flex;align-items:center;gap:12px;min-height:44px;padding:0 12px;border-radius:10px;cursor:pointer;transition:background .14s var(--ez)}
@media(hover:hover) and (pointer:fine){.row:hover{background:var(--sf2)}}
.row input,.all input{width:18px;height:18px;accent-color:var(--ac);flex:none;cursor:pointer}
.row span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.empty{padding:28px 12px;text-align:center;color:var(--mu);font-size:14px}
.mid{display:flex;flex-direction:column;gap:8px;justify-content:center}
.mid .b{width:44px;min-width:44px;height:44px;padding:0;border-radius:12px}
.st{display:block;margin-top:8px;min-height:21px;font-size:14px;color:var(--mu)}
@container (max-width:480px){.grid{grid-template-columns:minmax(0,1fr)}.mid{flex-direction:row}.mid .b svg{rotate:90deg}.list{height:144px}}`,
  html: () => `<div class="grid">
    <section class="pane" data-side="left" aria-labelledby="tf-lt">
      <div class="hd">
        <label class="all"><input type="checkbox" class="all-l" aria-label="全選左欄"><span id="tf-lt"></span></label>
        <span class="cnt cnt-l"></span>
      </div>
      <div class="qwrap"><input type="search" class="q q-l"></div>
      <ul class="list list-l" aria-labelledby="tf-lt"></ul>
    </section>
    <div class="mid">
      <button type="button" class="b to-r" aria-label="移至右欄">${Curio.icon('m9 6 6 6-6 6')}</button>
      <button type="button" class="b q to-l" aria-label="移至左欄">${Curio.icon('m15 6-6 6 6 6')}</button>
    </div>
    <section class="pane" data-side="right" aria-labelledby="tf-rt">
      <div class="hd">
        <label class="all"><input type="checkbox" class="all-r" aria-label="全選右欄"><span id="tf-rt"></span></label>
        <span class="cnt cnt-r"></span>
      </div>
      <div class="qwrap"><input type="search" class="q q-r"></div>
      <ul class="list list-r" aria-labelledby="tf-rt"></ul>
    </section>
  </div>
  <small class="st" role="status" aria-live="polite"></small>`,
  mount() {
    const raw = this.items ?? [
      ['name', '專案名稱', false],
      ['owner', '負責人', false],
      ['status', '目前狀態', true],
      ['due', '預計完成日', true],
      ['priority', '優先順序', false],
      ['budget', '預算金額', false],
      ['region', '服務區域', false]
    ];
    const pool = (Array.isArray(raw) ? raw : []).map((entry, idx) => {
      if (Array.isArray(entry)) {
        return { id: String(entry[0] ?? idx), label: String(entry[1] ?? entry[0] ?? ''), side: entry[2] ? 'right' : 'left' };
      }
      const txt = String(entry ?? '');
      return { id: `${idx}-${txt}`, label: txt, side: 'left' };
    });
    const checked = new Set();
    const filter = { left: '', right: '' };
    const esc = Curio.esc;

    const allL = this.$('.all-l'), allR = this.$('.all-r');
    const cntL = this.$('.cnt-l'), cntR = this.$('.cnt-r');
    const qL = this.$('.q-l'), qR = this.$('.q-r');
    const listL = this.$('.list-l'), listR = this.$('.list-r');
    const btnR = this.$('.to-r'), btnL = this.$('.to-l'), st = this.$('.st');

    const visibleOf = side => {
      const kw = filter[side].trim().toLowerCase();
      return pool.filter(x => x.side === side && (!kw || x.label.toLowerCase().includes(kw)));
    };

    const renderSide = (side, listEl, allEl, cntEl) => {
      const total = pool.filter(x => x.side === side);
      const vis = visibleOf(side);
      const visSel = vis.filter(x => checked.has(x.id)).length;
      const totSel = total.filter(x => checked.has(x.id)).length;
      cntEl.textContent = `${totSel} / ${total.length}`;
      allEl.disabled = vis.length === 0;
      allEl.checked = vis.length > 0 && visSel === vis.length;
      allEl.indeterminate = visSel > 0 && visSel < vis.length;
      listEl.innerHTML = vis.length
        ? vis.map(x => `<li><label class="row"><input type="checkbox" data-key="${esc(x.id)}" ${checked.has(x.id) ? 'checked' : ''}><span>${esc(x.label)}</span></label></li>`).join('')
        : `<li class="empty">${pool.length ? '沒有符合項目' : '目前沒有項目'}</li>`;
      return totSel;
    };

    const render = () => {
      const selL = renderSide('left', listL, allL, cntL);
      const selR = renderSide('right', listR, allR, cntR);
      btnR.disabled = selL === 0;
      btnL.disabled = selR === 0;
    };

    const move = (from, to) => {
      const moved = pool.filter(x => x.side === from && checked.has(x.id));
      if (!moved.length) return;
      moved.forEach(x => { x.side = to; checked.delete(x.id); });
      render();
      // 搬移後若原按鈕變 disabled，把焦點移到來源欄剩餘項目、搜尋欄或另一顆按鈕
      const srcBtn = from === 'left' ? btnR : btnL;
      const othBtn = from === 'left' ? btnL : btnR;
      const srcList = from === 'left' ? listL : listR;
      const srcQ = from === 'left' ? qL : qR;
      if (!srcBtn.disabled) srcBtn.focus({ preventScroll: true });
      else {
        const nextChk = srcList.querySelector('input[type=checkbox]');
        if (nextChk) nextChk.focus({ preventScroll: true });
        else if (!othBtn.disabled) othBtn.focus({ preventScroll: true });
        else srcQ.focus({ preventScroll: true });
      }
      st.textContent = `已將 ${moved.length} 項移至${to === 'right' ? this.p('right') : this.p('left')}`;
      this.emit('change', {
        left: pool.filter(x => x.side === 'left').map(x => x.id),
        right: pool.filter(x => x.side === 'right').map(x => x.id),
        moved: moved.map(x => x.id),
        direction: to
      });
    };

    const bindList = listEl => {
      listEl.onchange = e => {
        const cb = e.target;
        if (!cb.dataset.key) return;
        const { key } = cb.dataset;
        if (cb.checked) checked.add(key); else checked.delete(key);
        render();
        // 清單重畫後節點換新，把焦點放回同一項
        [...listEl.querySelectorAll('input')].find(x => x.dataset.key === key)?.focus({ preventScroll: true });
      };
    };
    const bindAll = (allEl, side) => {
      allEl.onchange = () => {
        const vis = visibleOf(side);
        if (allEl.checked) vis.forEach(x => checked.add(x.id));
        else vis.forEach(x => checked.delete(x.id));
        render();
      };
    };

    bindList(listL);
    bindList(listR);
    bindAll(allL, 'left');
    bindAll(allR, 'right');

    qL.oninput = () => { filter.left = qL.value; render(); };
    qR.oninput = () => { filter.right = qR.value; render(); };
    btnR.onclick = () => move('left', 'right');
    btnL.onclick = () => move('right', 'left');

    this.sync = () => {
      const l = this.p('left'), r = this.p('right'), s = this.p('search');
      this.$('#tf-lt').textContent = l;
      this.$('#tf-rt').textContent = r;
      allL.setAttribute('aria-label', `全選${l}`);
      allR.setAttribute('aria-label', `全選${r}`);
      btnR.setAttribute('aria-label', `移至${r}`);
      btnL.setAttribute('aria-label', `移至${l}`);
      qL.placeholder = s;
      qR.placeholder = s;
      qL.setAttribute('aria-label', `${s}（${l}）`);
      qR.setAttribute('aria-label', `${s}（${r}）`);
    };
    render();
  },
  update() { this.sync(); }
});
