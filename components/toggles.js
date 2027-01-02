// <curio-toggles mode="single" options="靠左,置中,靠右" value="置中" label="對齊方式">  按鈕群組與切換群組；相連共用邊線，支援單選與多選，左右鍵移動焦點；事件 change（detail: { value, values }）；el.items = [文字 | [文字, 圖示], …]
Curio.ui('toggles', {
  form: el => { const L = el.p('value').split(',').map(s => s.trim()).filter(Boolean); return el.p('mode') === 'multi' ? L : L[0] ?? null; },
  props: { mode: 'single', options: '靠左,置中,靠右', value: '置中', label: '對齊方式', disabled: false },
  css: `:host{--w:340px;--tg-bg:var(--sf);--tg-bd:var(--ed);--tg-on-bg:var(--ac);--tg-on-ink:var(--on)}
.w{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}
.lbl{color:var(--mu);font-size:14px}
.grp{display:inline-flex;flex-wrap:wrap;row-gap:4px;max-width:100%;width:fit-content;border-radius:12px;overflow:visible}
.btn span{min-width:0;overflow:hidden;text-overflow:ellipsis}.btn{position:relative;max-width:100%;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:44px;min-height:44px;padding:0 16px;border:1px solid var(--tg-bd);border-radius:0;background:var(--tg-bg);color:var(--ink);font-weight:550;white-space:nowrap;transition:background .16s var(--ez),color .16s var(--ez),border-color .16s var(--ez),transform .1s var(--ez)}
.btn + .btn{margin-inline-start:-1px}
.btn:first-child{border-start-start-radius:13px;border-end-start-radius:13px}
.btn:last-child{border-start-end-radius:13px;border-end-end-radius:13px}
.btn:only-child{border-radius:12px}
@media(hover:hover) and (pointer:fine){.btn:hover:enabled:not([aria-checked=true],[aria-pressed=true]){background:var(--sf2);z-index:1}}
.btn:active:enabled{transform:scale(.97)}
.btn[aria-checked=true],.btn[aria-pressed=true]{background:var(--tg-on-bg);border-color:var(--tg-on-bg);color:var(--tg-on-ink);-webkit-text-stroke:.35px;z-index:2}
.btn:focus-visible{z-index:3;outline-offset:2px}
.btn:disabled{opacity:.42;cursor:not-allowed}
.empty{color:var(--mu);font-size:14px;padding:12px 0}`,
  html: el => {
    const raw = el.items ?? el.p('options').split(',').map(s => s.trim()).filter(Boolean);
    const list = raw.map(item => Array.isArray(item) ? [String(item[0] ?? ''), String(item[1] ?? '')] : [String(item ?? ''), '']).filter(([t]) => t);
    const esc = Curio.esc;
    return `<div class="w">
      <small class="lbl"></small>
      <div class="grp">
        ${list.length ? list.map(([text, icon]) => `<button class="btn" type="button" data-v="${esc(text)}">${icon ? Curio.icon(icon) : ''}<span>${esc(text)}</span></button>`).join('') : '<span class="empty">尚無選項</span>'}
      </div>
    </div>`;
  },
  mount() {
    const grp = this.$('.grp');
    let focusIdx = 0;

    const getMode = () => this.p('mode') === 'multi' ? 'multi' : 'single';
    const parseVals = () => this.p('value').split(',').map(s => s.trim()).filter(Boolean);
    const btns = () => this.$$('.btn');

    const applyState = () => {
      const mode = getMode();
      const dis = this.p('disabled');
      const list = btns();
      const chosen = new Set(parseVals());
      if (mode === 'single' && list.length && !list.some(b => chosen.has(b.dataset.v))) {
        chosen.clear();
        chosen.add(list[0].dataset.v);
      }
      grp.setAttribute('role', mode === 'multi' ? 'group' : 'radiogroup');
      grp.setAttribute('aria-label', this.p('label'));
      this.$('.lbl').textContent = this.p('label');
      if (focusIdx >= list.length) focusIdx = Math.max(0, list.length - 1);
      list.forEach((b, i) => {
        const on = chosen.has(b.dataset.v);
        b.disabled = dis;
        b.setAttribute('role', mode === 'multi' ? 'button' : 'radio');
        if (mode === 'multi') {
          b.setAttribute('aria-pressed', String(on));
          b.removeAttribute('aria-checked');
        } else {
          b.setAttribute('aria-checked', String(on));
          b.removeAttribute('aria-pressed');
        }
        b.tabIndex = i === focusIdx ? 0 : -1;
      });
    };

    const toggle = (btn, moveFocus = false) => {
      if (this.p('disabled') || !btn) return;
      const list = btns();
      focusIdx = Math.max(0, list.indexOf(btn));
      const mode = getMode();
      const v = btn.dataset.v;
      let next;
      if (mode === 'multi') {
        const set = new Set(parseVals());
        if (set.has(v)) set.delete(v); else set.add(v);
        next = [...set];
      } else {
        next = [v];
      }
      this.setAttribute('value', next.join(','));
      applyState();
      if (moveFocus) btn.focus();
      this.emit('change', { value: mode === 'multi' ? next : (next[0] || ''), values: next });
    };

    grp.onclick = e => {
      const b = e.target.closest('.btn');
      if (b) toggle(b);
    };

    grp.onkeydown = e => {
      const list = btns();
      if (!list.length || this.p('disabled')) return;
      const cur = Math.max(0, list.indexOf(this.root.activeElement));
      const next = Curio.step(e, cur, list.length);
      if (next !== undefined) {
        focusIdx = next;
        if (getMode() === 'single') {
          toggle(list[next], true);
        } else {
          applyState();
          list[next].focus();
        }
        return;
      }
      if ((e.key === ' ' || e.key === 'Enter') && getMode() === 'multi') {
        const b = e.target.closest('.btn');
        if (b) { e.preventDefault(); toggle(b, true); }
      }
    };

    this.applyState = applyState;
    this.wasOpts = this.items ? null : this.p('options');
  },
  update() {
    if (!this.items && this.p('options') !== this.wasOpts) {
      this.wasOpts = this.p('options');
      const list = this.p('options').split(',').map(s => s.trim()).filter(Boolean);
      this.$('.grp').innerHTML = list.length
        ? list.map(t => `<button class="btn" type="button" data-v="${Curio.esc(t)}"><span>${Curio.esc(t)}</span></button>`).join('')
        : '<span class="empty">尚無選項</span>';
    }
    this.applyState();
  }
});
