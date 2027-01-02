// <curio-inputgroup label="服務網址" prefix="" suffix=".app" options="https://,http://,wss://" value="api" action="檢查" placeholder="輸入子網域">  複合輸入框；下拉、前後綴與動作按鈕無縫相接，聚焦時整組一起亮；事件 input、change、action；el.items = [選項, …]，el.labels = { label, prefix, suffix, action, placeholder }
Curio.ui('inputgroup', {
  form: el => el.read(),
  props: { label: '服務網址', prefix: '', suffix: '.app', options: 'https://,http://,wss://', value: 'api', action: '檢查', placeholder: '輸入子網域' },
  css: `:host{--w:460px;container-type:inline-size;--ig-bd:var(--ln);--ig-hi:var(--ac)}
.w{display:grid;gap:8px}
.lbl{color:var(--mu);font-size:14px}
.grp{display:flex;align-items:stretch;width:100%;min-height:44px;border:1px solid var(--ig-bd);border-radius:12px;background:var(--sf);overflow:hidden;transition:border-color .18s var(--ez),box-shadow .18s var(--ez)}
.grp:focus-within,.grp.lit{border-color:var(--ig-hi);box-shadow:0 0 0 2px color-mix(in srgb,var(--ig-hi) 38%,transparent)}
.aff{display:block;max-width:30%;padding:0 12px;background:color-mix(in srgb,var(--tint) 6%,transparent);color:var(--mu);font-size:14px;line-height:42px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:0 1 auto}
.pre{border-right:1px solid var(--ln)}
.suf{border-left:1px solid var(--ln)}
.sel{min-height:44px;max-width:96px;padding:0 8px 0 12px;border:0;border-right:1px solid var(--ln);background:color-mix(in srgb,var(--tint) 7%,transparent);color:var(--ink);font-size:14px;cursor:pointer;flex:none}
.sel option{background:light-dark(#fff,#181a20);color:var(--ink)}
.inp{flex:1 0 76px;width:0;min-width:0;text-overflow:ellipsis;min-height:44px;padding:0 12px;border:0;background:transparent;color:var(--ink);font-size:15px}
.inp:focus-visible,.sel:focus-visible,.act:focus-visible{outline-offset:-3px}
.act{min-height:44px;min-width:44px;max-width:36%;overflow:hidden;text-overflow:ellipsis;padding:0 16px;border:0;border-left:1px solid var(--ln);background:var(--ac);color:var(--on);font-size:14px;font-weight:650;white-space:nowrap;flex:0 1 auto;transition:opacity .15s var(--ez)}
@media(hover:hover) and (pointer:fine){.act:hover{opacity:.9}}
.act:active{opacity:.78}
.st{display:block;min-height:21px;font-size:14px;color:var(--mu);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@container (max-width:380px){.sel{max-width:78px;padding:0 4px 0 8px;font-size:13px}.aff{padding:0 8px;font-size:13px}.inp{padding:0 8px;font-size:14px}.act{padding:0 12px;font-size:13px}}
/* 字小於 16px 時，iPhone 點下去會放大整頁 */
@media(pointer:coarse){.sel,.inp{font-size:16px!important}}`,
  html: `<div class="w">
    <label class="lbl" for="ig-i"></label>
    <div class="grp">
      <select class="sel" aria-label="前置選項"></select>
      <span class="aff pre"></span>
      <input id="ig-i" enterkeyhint="go" class="inp" type="text" autocomplete="off">
      <span class="aff suf"></span>
      <button class="act" type="button"></button>
    </div>
    <small class="st" role="status" aria-live="polite"></small>
  </div>`,
  mount() {
    const grp = this.$('.grp'), sel = this.$('.sel'), pre = this.$('.pre');
    const inp = this.$('.inp'), suf = this.$('.suf'), act = this.$('.act'), st = this.$('.st');
    let wasOpts = null, editing = false;

    const fullValue = () => {
      const s = sel.hidden ? '' : sel.value;
      const p = pre.hidden ? '' : pre.textContent;
      const u = suf.hidden ? '' : suf.textContent;
      return `${s}${p}${inp.value}${u}`;
    };

    this.read = () => inp.value.trim() ? fullValue() : '';
    // 可以寫整串，也可以只寫中間那一段
    this.fill = v => { let s = String(v ?? ''); const top = [...sel.options].find(o => o.value && s.startsWith(o.value)); if (top && !sel.hidden) { sel.value = top.value; s = s.slice(top.value.length); } if (!pre.hidden && s.startsWith(pre.textContent)) s = s.slice(pre.textContent.length); if (!suf.hidden && suf.textContent && s.endsWith(suf.textContent)) s = s.slice(0, -suf.textContent.length); inp.value = s; this.setAttribute('value', s); };
    this.listen(grp, 'focusin', () => grp.classList.add('lit'));
    this.listen(grp, 'focusout', e => {
      if (!grp.contains(e.relatedTarget)) {
        grp.classList.remove('lit');
        editing = false;
      }
    });
    this.listen(inp, 'focusin', () => { editing = true; });

    inp.oninput = () => {
      editing = true;
      this.emit('input', { value: inp.value, full: fullValue(), select: sel.hidden ? '' : sel.value });
    };
    inp.onchange = () => {
      this.setAttribute('value', inp.value);
      this.emit('change', { value: inp.value, full: fullValue(), select: sel.hidden ? '' : sel.value });
    };
    inp.onkeydown = e => {
      if (e.key === 'Enter' && !Curio.typing(e) && !act.hidden) {
        e.preventDefault();
        act.click();
      }
    };
    sel.onchange = () => {
      this.emit('change', { value: inp.value, full: fullValue(), select: sel.value });
    };
    act.onclick = () => {
      const full = fullValue();
      st.textContent = `已送出：${full}`;
      this.emit('action', { value: inp.value, full, select: sel.hidden ? '' : sel.value });
    };

    this.sync = () => {
      const lb = this.labels || {};
      const title = lb.label ?? this.p('label');
      const prefix = lb.prefix ?? this.p('prefix');
      const suffix = lb.suffix ?? this.p('suffix');
      const action = lb.action ?? this.p('action');
      const ph = lb.placeholder ?? this.p('placeholder');
      this.$('.lbl').textContent = title;
      pre.textContent = prefix;
      pre.hidden = !prefix;
      suf.textContent = suffix;
      suf.hidden = !suffix;
      act.textContent = action;
      act.hidden = !action;
      inp.placeholder = ph;
      const list = Array.isArray(this.items)
        ? this.items.map(String).filter(Boolean)
        : this.p('options').split(',').map(s => s.trim()).filter(Boolean);
      const key = JSON.stringify(list);
      if (key !== wasOpts) {
        const prev = sel.value;
        wasOpts = key;
        sel.hidden = list.length === 0;
        sel.innerHTML = list.map(o => `<option value="${Curio.esc(o)}">${Curio.esc(o)}</option>`).join('');
        if (list.includes(prev)) sel.value = prev;
      }
      if (!editing && this.root.activeElement !== inp) {
        inp.value = this.p('value');
      }
    };
    inp.value = this.p('value');
  },
  update() { this.sync(); }
});
