// <curio-inline value="年度設計系統規格" label="文件標題" placeholder="點擊輸入內容">  就地編輯；點文字變輸入框，Enter 儲存、Esc 還原，存檔失敗保留輸入內容且版面不跳動；事件 save、cancel、error；可設 el.save = async value => true/false；el.text 設初始文字
Curio.ui('inline', {
  form: el => el.read(),
  props: { value: '年度設計系統規格', label: '文件標題', placeholder: '點擊輸入內容', fail: false },
  css: `:host{--w:340px;--in-h:48px}
.wrap{display:grid;gap:8px}
.lbl{color:var(--mu);font-size:14px}
.slot{position:relative;height:var(--in-h)}
.view,.edit{position:absolute;inset:0;width:100%;height:var(--in-h);display:flex;align-items:center;border-radius:12px}
.view{justify-content:space-between;gap:12px;padding:0 16px;border:1px solid var(--ln);background:var(--sf);text-align:start;transition:border-color .16s var(--ez),background .16s var(--ez)}
@media(hover:hover) and (pointer:fine){.view:hover{border-color:var(--ed);background:var(--sf2)}}
.view .txt{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:550;color:var(--ink)}
.view .txt.ph{color:var(--mu);font-weight:400}
.view svg{color:var(--mu);flex:none}
.edit{gap:8px;padding:0 4px 0 0;border:1.5px solid var(--ac);background:var(--deep);box-shadow:0 0 0 2px color-mix(in srgb,var(--ac) 25%,transparent)}
.edit.err{border-color:var(--bad);box-shadow:0 0 0 2px color-mix(in srgb,var(--bad) 25%,transparent)}
.edit input{flex:1;min-width:0;height:100%;padding:0 12px;border:0;border-radius:12px;background:transparent;outline:0;font-weight:550}
.edit .x{width:40px;height:40px;min-width:44px;min-height:44px;border-radius:12px;flex:none}
.st{display:block;min-height:22px;line-height:22px;font-size:14px;color:var(--mu);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.st.err{color:var(--bad)}`,
  html: el => {
    const val = el.text ?? el.p('value');
    const esc = Curio.esc;
    return `<div class="wrap">
      <small class="lbl"></small>
      <div class="slot">
        <button class="view" type="button">
          <span class="txt">${esc(val || el.p('placeholder'))}</span>
          ${Curio.icon('edit')}
        </button>
        <div class="edit" hidden>
          <input type="text" autocomplete="off">
          <button class="x ok" type="button" aria-label="儲存變更">${Curio.icon('check')}</button>
          <button class="x no" type="button" aria-label="取消編輯">${Curio.icon('close')}</button>
        </div>
      </div>
      <small class="st" role="status" aria-live="polite"></small>
    </div>`;
  },
  mount() {
    const view = this.$('.view'), txt = this.$('.txt'), edit = this.$('.edit');
    const inp = this.$('input'), okBtn = this.$('.ok'), noBtn = this.$('.no'), st = this.$('.st');
    let committed = this.text ?? this.p('value');
    let editing = false, saving = false;
    this.read = () => committed;
    this.fill = v => { committed = String(v ?? ''); this.setAttribute('value', committed); renderView(); };

    const showStatus = (msg, isErr = false) => {
      st.textContent = msg;
      st.classList.toggle('err', isErr);
      edit.classList.toggle('err', isErr);
      inp.setAttribute('aria-invalid', String(isErr));
    };

    const renderView = () => {
      const ph = this.p('placeholder');
      txt.textContent = committed || ph;
      txt.classList.toggle('ph', !committed);
      view.setAttribute('aria-label', `${this.p('label')}：${committed || ph}，點擊編輯`);
      inp.setAttribute('aria-label', this.p('label'));
      inp.placeholder = ph;
    };

    const enter = () => {
      if (editing) return;
      editing = true;
      inp.value = committed;
      view.hidden = true;
      edit.hidden = false;
      showStatus('按 Enter 儲存，Esc 還原');
      inp.focus();
      inp.select();
    };

    const cancel = () => {
      if (saving) return;
      editing = false;
      inp.value = committed;
      edit.hidden = true;
      view.hidden = false;
      showStatus('已還原為原內容');
      view.focus({ preventScroll: true });
      this.emit('cancel', { value: committed });
    };

    const commit = async () => {
      if (!editing || saving) return;
      const next = inp.value;
      saving = true;
      // 用 readOnly，停用會讓輸入框失去焦點
      inp.readOnly = okBtn.disabled = noBtn.disabled = true;
      showStatus('儲存中…');
      try {
        let ok = true;
        if (typeof this.save === 'function') {
          const res = await this.save(next);
          if (res === false) ok = false;
        } else if (this.p('fail')) {
          await new Promise(r => setTimeout(r, 80));
          ok = false;
        }
        if (!ok) throw new Error('無法連線，已保留你的輸入');
        committed = next;
        if (this.text !== undefined) this._text = next;
        this.setAttribute('value', committed);
        editing = false;
        edit.hidden = true;
        view.hidden = false;
        renderView();
        showStatus('已儲存');
        view.focus({ preventScroll: true });
        this.emit('save', { value: committed });
      } catch (err) {
        const msg = err?.message || '儲存失敗，已保留輸入內容';
        showStatus(msg, true);
        this.emit('error', { value: next, error: err });
        inp.focus();
      } finally {
        saving = false;
        inp.readOnly = okBtn.disabled = noBtn.disabled = false;
      }
    };

    view.onclick = enter;
    okBtn.onclick = commit;
    noBtn.onclick = cancel;
    inp.onkeydown = e => {
      if (e.key === 'Enter' && !Curio.typing(e)) { e.preventDefault(); commit(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancel(); }
    };

    this.sync = () => {
      this.$('.lbl').textContent = this.p('label');
      if (!editing) {
        const nextVal = this.text !== undefined ? this.text : this.p('value');
        if (nextVal !== committed) committed = nextVal;
        renderView();
      } else {
        inp.setAttribute('aria-label', this.p('label'));
        inp.placeholder = this.p('placeholder');
      }
    };
  },
  update() { this.sync(); }
});
