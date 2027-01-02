// <curio-speeddial label="快速操作" direction="up" open fixed>  右下浮動操作鈕；直排展開多個附文字標籤的動作（與扇形 radial 不同），支援 fixed 長駐頁面角落；事件 open、close、select；el.items = [[名稱, 圖示], …]
Curio.ui('speeddial', {
  props: { label: '快速操作', direction: 'up', open: false, fixed: false },
  css: `:host{--w:300px}
.stage{position:relative;height:230px;border-radius:12px;border:1px solid var(--ln);background:var(--sf);overflow:hidden}
.hint{position:absolute;left:14px;top:14px;right:74px;font-size:14px;color:var(--mu);line-height:1.5;transition:opacity .16s var(--ez)}
.stage.open .hint{opacity:0;pointer-events:none}
.dial{position:absolute;right:14px;bottom:14px;display:flex;flex-direction:column;align-items:flex-end;gap:12px;z-index:5}
.dial.down{top:14px;bottom:auto;flex-direction:column-reverse}
:host([fixed]) .stage{height:auto;border:0;background:transparent;overflow:visible}
:host([fixed]) .hint{display:none}
:host([fixed]) .dial{position:fixed;right:calc(20px + var(--safe-r));bottom:calc(20px + var(--safe-b));z-index:40}:host([fixed]) .fab{position:relative}:host([fixed]) .fab::after{content:"";position:absolute;inset:-9px -21px -21px -9px}:host([fixed]) .dial.down .fab::after{inset:-21px -21px -9px -9px}:host([fixed]) .dial.down{top:calc(20px + var(--safe-t));bottom:auto}:host([fixed])::before{display:none}
.list{display:flex;flex-direction:column;align-items:flex-end;gap:8px;visibility:hidden;pointer-events:none;transition:visibility 0s linear .22s}
.dial.down .list{flex-direction:column-reverse}
.dial.open .list{visibility:visible;pointer-events:auto;transition:visibility 0s}
.item{display:inline-flex;align-items:center;gap:12px;min-height:44px;padding:0 12px 0 16px;border:1px solid var(--ed);border-radius:99px;background:var(--tip);color:var(--ink);font-size:14px;font-weight:600;white-space:nowrap;box-shadow:var(--rim),var(--lift);opacity:0;transform:translateY(10px) scale(.94);transition:opacity .18s var(--ez),transform .22s var(--ez);transition-delay:calc(var(--sd-i,0) * 25ms)}
.dial.down .item{transform:translateY(-10px) scale(.94)}
.dial.open .item{opacity:1;transform:none}
@media(hover:hover) and (pointer:fine){.item:hover{background:light-dark(#fff,rgb(44 48 62/.98));border-color:var(--ac)}}
.item svg{color:var(--ac)}
.empty{padding:8px 12px;border-radius:12px;background:var(--tip);border:1px solid var(--ln);color:var(--mu);font-size:13px;white-space:nowrap}
.fab{display:grid;place-items:center;width:48px;height:48px;min-width:48px;min-height:48px;padding:0;border-radius:50%;border:1px solid color-mix(in srgb,var(--tint) 75%,transparent);background:linear-gradient(180deg,color-mix(in srgb,var(--tint) 72%,transparent),color-mix(in srgb,var(--tint) 18%,transparent) 52%,color-mix(in srgb,var(--tint) 34%,transparent)),var(--ac);color:var(--on);box-shadow:var(--rim),var(--drop);transition:transform .18s var(--ez),box-shadow .16s var(--ez)}
.fab svg{width:22px;height:22px;transition:rotate .18s var(--ez)}
.dial.open .fab svg{rotate:45deg}
.st{display:block;margin-top:8px;min-height:21px;font-size:14px;color:var(--mu)}`,
  html: el => {
    const D = el.items ?? [
      ['新增筆記', 'edit'],
      ['上傳檔案', 'upload'],
      ['分享連結', 'link']
    ];
    const esc = Curio.esc;
    const rows = D.length
      ? D.map((entry, i) => {
          const [name, ic] = Array.isArray(entry) ? entry : [entry, 'dot'];
          return `<button type="button" class="item" role="menuitem" data-i="${i}" style="--sd-i:${D.length - 1 - i}"><span>${esc(String(name ?? ''))}</span>${Curio.icon(ic || 'dot')}</button>`;
        }).join('')
      : `<div class="empty">沒有可用動作</div>`;
    return `<div class="stage">
      <p class="hint">按右下角的圓鈕</p>
      <div class="dial">
        <div class="list" role="menu" aria-label="快捷動作清單" inert>${rows}</div>
        <button type="button" class="fab" aria-haspopup="menu" aria-expanded="false">${Curio.icon('plus')}</button>
      </div>
    </div>
    <small class="st" role="status" aria-live="polite"></small>`;
  },
  mount() {
    // 外層的模糊會讓固定定位失效
    if (this.p('fixed')) this.classList.remove('pane');
    const stage = this.$('.stage'), dial = this.$('.dial'), list = this.$('.list'), fab = this.$('.fab'), st = this.$('.st');
    const btns = () => this.$$('.item');
    let isOpen = false;

    const setOpen = (next, focusBack = false, fromEvent = true) => {
      if (isOpen === next) return;
      isOpen = next;
      stage.classList.toggle('open', isOpen);
      dial.classList.toggle('open', isOpen);
      fab.setAttribute('aria-expanded', String(isOpen));
      list.toggleAttribute('inert', !isOpen);
      if (isOpen) {
        this.setAttribute('open', '');
        if (fromEvent) this.emit('open', { open: true });
      } else {
        this.removeAttribute('open');
        if (focusBack) fab.focus({ preventScroll: true });
        if (fromEvent) this.emit('close', { open: false });
      }
    };

    fab.onclick = () => {
      const next = !isOpen;
      setOpen(next, false, true);
      if (next) btns()[0]?.focus({ preventScroll: true });
    };

    list.onclick = e => {
      const b = e.target.closest('.item');
      if (!b) return;
      const idx = +b.dataset.i;
      const label = b.querySelector('span')?.textContent || '';
      st.textContent = `已執行：${label}`;
      setOpen(false, true, true);
      this.emit('select', { label, index: idx });
    };

    dial.onkeydown = e => {
      if (!isOpen) {
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          setOpen(true, false, true);
          btns()[0]?.focus({ preventScroll: true });
        }
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false, true, true);
        return;
      }
      const arr = btns();
      if (!arr.length) return;
      const idx = arr.indexOf(this.root.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
        const next = Curio.step(e, Math.max(0, idx), arr.length);
        if (next !== undefined) arr[next]?.focus();
      }
    };

    this.listen(document, 'pointerdown', e => {
      if (!isOpen) return;
      const path = e.composedPath();
      if (!path.includes(dial)) setOpen(false, false, true);
    });

    this.sync = () => {
      const dir = this.p('direction') === 'down' ? 'down' : 'up';
      dial.classList.toggle('down', dir === 'down');
      fab.setAttribute('aria-label', this.p('label'));
      const want = this.p('open');
      if (want !== isOpen) setOpen(want, false, false);
    };
  },
  update() { this.sync(); }
});
