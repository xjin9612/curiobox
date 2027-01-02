// <curio-popconfirm label="移除成員" message="確定要移除這名成員嗎？" ok="確定移除" cancel="取消" tone="danger">  氣泡確認；貼著觸發鈕展開，焦點先落在取消鈕，Esc 關閉並還原焦點；事件 confirm、cancel；el.text 換訊息，el.labels = { trigger, ok, cancel }
Curio.ui('popconfirm', {
  props: { label: '移除成員', message: '確定要移除這名成員嗎？', ok: '確定移除', cancel: '取消', tone: 'danger' },
  css: `:host{text-align:center}
.go,.acts .b{padding-block:8px;white-space:normal}.wrap{max-width:100%;display:inline-flex;flex-direction:column;align-items:center;gap:8px}
.pop{width:min(280px,calc(100vw - 16px));padding:15px;border-radius:28px;overflow:visible}
.msg{display:flex;align-items:flex-start;gap:12px;text-align:start;margin-bottom:16px;font-size:15px;line-height:1.5;color:var(--ink)}
.msg svg{flex:none;margin-top:4px;color:var(--bad)}
.pop.info .msg svg{color:var(--ac)}
.acts{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px}
.acts .b{min-height:44px;padding-inline:16px;font-size:14px}
.st{display:block;min-height:21px}`,
  html: el => {
    const esc = Curio.esc;
    const msg = el.text ?? el.p('message');
    return `<div class="wrap">
      <button class="b go" type="button" aria-haspopup="dialog" aria-expanded="false"></button>
      <small class="st" role="status" aria-live="polite"></small>
    </div>
    <div class="pop" popover="auto" role="alertdialog" aria-labelledby="pc-m">
      <p class="msg" id="pc-m">${Curio.icon('info')}<span>${esc(msg)}</span></p>
      <div class="acts">
        <button class="b q no" type="button"></button>
        <button class="b yes" type="button"></button>
      </div>
    </div>`;
  },
  mount() {
    const go = this.$('.go'), pop = this.$('.pop'), msg = this.$('.msg span');
    const no = this.$('.no'), yes = this.$('.yes'), st = this.$('.st');
    let settled = false, wasOpen = false;

    const closePop = (reason, restore = true) => {
      if (pop.matches(':popover-open')) pop.hidePopover();
      go.setAttribute('aria-expanded', 'false');
      if (restore) go.focus({ preventScroll: true });
      if (reason === 'cancel') {
        st.textContent = '已取消操作';
        this.emit('cancel', {});
      }
    };

    const openPop = () => {
      settled = false;
      Curio.place(go, pop, 240);
      go.setAttribute('aria-expanded', 'true');
      no.focus({ preventScroll: true });
    };

    // 用滑鼠按觸發鈕時，瀏覽器會先自動關掉氣泡，所以要記住按下那一刻是不是開著
    go.onpointerdown = () => { wasOpen = pop.matches(':popover-open'); };
    go.onclick = () => {
      const had = wasOpen; wasOpen = false;
      if (pop.matches(':popover-open')) closePop('cancel');
      else if (!had) openPop();
    };

    no.onclick = () => {
      settled = true;
      closePop('cancel', true);
    };

    yes.onclick = () => {
      settled = true;
      st.textContent = '已確認執行';
      closePop('confirm', true);
      this.emit('confirm', {});
    };

    pop.onkeydown = e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        settled = true;
        closePop('cancel', true);
      } else if (e.key === 'Tab') {
        e.preventDefault();
        (this.root.activeElement === no ? yes : no).focus();
      }
    };

    pop.addEventListener('toggle', e => {
      const open = e.newState === 'open';
      go.setAttribute('aria-expanded', String(open));
      if (!open && !settled) {
        settled = true;
        st.textContent = '已取消操作';
        this.emit('cancel', {});
      }
    });

    this.sync = () => {
      const lb = this.labels || {};
      const trigger = lb.trigger ?? this.p('label');
      const okTxt = lb.ok ?? this.p('ok');
      const cancelTxt = lb.cancel ?? this.p('cancel');
      const m = this.text !== undefined ? this.text : this.p('message');
      const isDanger = this.p('tone') === 'danger';
      go.textContent = trigger;
      go.classList.toggle('bad', isDanger);
      msg.textContent = m;
      no.textContent = cancelTxt;
      yes.textContent = okTxt;
      yes.classList.toggle('bad', isDanger);
      pop.classList.toggle('info', !isDanger);
    };
  },
  update() { this.sync(); }
});
