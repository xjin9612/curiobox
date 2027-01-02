// <curio-result status="success" heading="申請已送出" desc="審核約 3 個工作天，結果會寄到你的信箱。" code="REQ-2026-0418" primary="返回清單" secondary="查看明細">  結果頁；支援成功、部分成功、等待審核三態（失敗已有 errorpage），附下一步動作與單號複製；事件 action、copy；el.text 換說明，el.items = [[項目, 狀態], …]
Curio.ui('result', {
  props: {
    status: 'success',
    heading: '申請已送出',
    desc: '審核約 3 個工作天，結果會寄到你的信箱。',
    code: 'REQ-2026-0418',
    primary: '返回清單',
    secondary: '查看明細'
  },
  css: `:host{--w:380px;--rs-tone:light-dark(#12824a,#7fe3b8)}
.box{display:grid;justify-items:center;text-align:center;gap:12px}
.ic{width:56px;height:56px;display:grid;place-items:center;border-radius:50%;border:2px solid var(--rs-tone);background:color-mix(in srgb,var(--rs-tone) 16%,transparent);color:var(--rs-tone)}
.ic svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.box[data-s=partial]{--rs-tone:light-dark(#8a5700,#f6c56d)}
.box[data-s=pending]{--rs-tone:light-dark(#1d5fc7,#9bc4ff)}
.tag{display:inline-flex;align-items:center;padding:4px 12px;border-radius:99px;font-size:13px;font-weight:650;color:light-dark(#fff,#101319);background:var(--rs-tone);line-height:1.25}
h3{font-size:21px;font-weight:750;line-height:1.3}
.desc{font-size:15px;color:var(--mu);line-height:1.6;max-width:20ic;text-wrap:balance}
.code-row{display:flex;align-items:center;justify-content:center;gap:8px;max-width:100%;padding:4px 4px 4px 12px;border:1px solid var(--ln);border-radius:12px;background:var(--sf)}
.code-row code{font-family:ui-monospace,Consolas,monospace;font-size:14px;color:var(--ink);user-select:all;overflow-wrap:anywhere}
.code-row .b{border-radius:7px;min-height:44px;padding:0 12px;font-size:14px;flex:none}
.list{width:100%;display:grid;gap:8px;text-align:start}
.list li{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 12px;border-radius:10px;background:color-mix(in srgb,var(--tint) 6%,transparent);border:1px solid color-mix(in srgb,var(--tint) 8%,transparent);font-size:14px}
.list span{color:var(--mu)}
.acts{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;width:100%;margin-top:4px}
.acts .b{min-height:44px;padding:0 20px}
.st{display:block;min-height:21px;font-size:13px;color:var(--mu)}`,
  html: el => {
    const D = el.items ?? [
      ['基本資料檢核', '已完成'],
      ['附件格式驗證', '已完成']
    ];
    const esc = Curio.esc;
    return `<div class="box" data-s="success">
      <div class="ic" aria-hidden="true"></div>
      <span class="tag"></span>
      <h3 class="hd"></h3>
      <p class="desc"></p>
      <div class="code-row">
        <code class="code"></code>
        <button type="button" class="b q cp">複製單號</button>
      </div>
      ${D.length ? `<ul class="list">${D.map(row => {
        const [k, v] = Array.isArray(row) ? row : [row, ''];
        return `<li><b>${esc(String(k ?? ''))}</b><span>${esc(String(v ?? ''))}</span></li>`;
      }).join('')}</ul>` : ''}
      <div class="acts">
        <button type="button" class="b q sec"></button>
        <button type="button" class="b pri"></button>
      </div>
      <small class="st" role="status" aria-live="polite"></small>
    </div>`;
  },
  mount() {
    const META = {
      success: { tag: '已完成', icon: '<svg viewBox="0 0 24 24"><path d="m5 12 5 5L20 7"/></svg>' },
      partial: { tag: '部分成功', icon: '<svg viewBox="0 0 24 24"><path d="M12 7v6M12 17h.01M12 3 2 20h20z"/></svg>' },
      pending: { tag: '等待審核', icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>' }
    };
    const box = this.$('.box'), ic = this.$('.ic'), tag = this.$('.tag');
    const hd = this.$('.hd'), desc = this.$('.desc');
    const codeRow = this.$('.code-row'), codeEl = this.$('.code'), cp = this.$('.cp');
    const pri = this.$('.pri'), sec = this.$('.sec'), st = this.$('.st');

    cp.onclick = async () => {
      const code = this.p('code');
      if (!code) return;
      cp.style.minWidth = Math.max(cp.offsetWidth, parseFloat(cp.style.minWidth) || 0) + 'px';
      let ok = true;
      try {
        await navigator.clipboard.writeText(code);
      } catch {
        ok = false;
        const sel = getSelection();
        const range = document.createRange();
        range.selectNodeContents(codeEl);
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      cp.textContent = ok ? '已複製' : '複製失敗';
      st.textContent = ok ? `已複製單號 ${code}` : '無法自動複製，已選取單號';
      this.emit('copy', { code, ok });
      this.later(() => { cp.textContent = '複製單號'; }, 1600);
    };

    pri.onclick = () => {
      const label = pri.textContent;
      st.textContent = `已觸發：${label}`;
      this.emit('action', { kind: 'primary', label });
    };
    sec.onclick = () => {
      const label = sec.textContent;
      st.textContent = `已觸發：${label}`;
      this.emit('action', { kind: 'secondary', label });
    };

    this.sync = () => {
      const status = META[this.p('status')] ? this.p('status') : 'success';
      const meta = META[status];
      box.dataset.s = status;
      ic.innerHTML = meta.icon;
      tag.textContent = meta.tag;
      hd.textContent = this.p('heading');
      desc.textContent = this.text !== undefined ? this.text : this.p('desc');
      const code = this.p('code');
      codeRow.hidden = !code;
      codeEl.textContent = code;
      const pTxt = this.p('primary'), sTxt = this.p('secondary');
      pri.textContent = pTxt;
      pri.hidden = !pTxt;
      sec.textContent = sTxt;
      sec.hidden = !sTxt;
    };
  },
  update() { this.sync(); }
});
