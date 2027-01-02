// <curio-alerts>  告警列；層級篩選、展開詳情、確認與靜音，支援復原；el.items = [[層級('crit'|'warn'|'info'), 標題, 來源服務, 時間, 詳情], …]；事件 change，detail 有 action、index、active
Curio.ui('alerts', {
  css: `:host{--w:560px;container-type:inline-size}@container(max-width:330px){.tm{grid-column:2;max-width:none!important}}.top{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:12px}.f{min-height:44px;padding:0 12px;border:1px solid var(--ln);border-radius:99px;background:var(--sf);color:var(--ink);font-size:13px;display:inline-flex;align-items:center;gap:8px}.f[aria-pressed=true]{background:var(--ac);border-color:var(--ac);color:var(--on);-webkit-text-stroke:.35px}.f em{font-style:normal;opacity:.75;font-variant-numeric:tabular-nums}.rst{margin-inline-start:auto;min-height:44px;padding:0 12px;border:1px solid var(--ln);border-radius:10px;background:none;color:var(--ink);font-size:13px}.rst:hover:not(:disabled){background:var(--sf2)}.rst:disabled{opacity:.4;cursor:default}
ul{display:grid;gap:8px}.al{border:1px solid color-mix(in srgb,var(--c) 42%,transparent);border-radius:12px;background:color-mix(in srgb,var(--c) 9%,var(--sf));overflow:hidden;transition:opacity .2s}.al[data-s=ack],.al[data-s=mute]{opacity:.62}.hd{width:100%;min-height:52px;padding:12px 12px;border:0;background:none;color:var(--ink);text-align:start;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:baseline;align-content:center;gap:8px 12px}.lv .i{width:14px;height:14px;stroke-width:2.6}.lv{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:700;padding:4px 8px;border-radius:99px;background:color-mix(in srgb,var(--c) 22%,transparent);color:light-dark(oklch(from var(--c) min(l,.44) c h),color-mix(in srgb,var(--c) 34%,#fff));white-space:nowrap;line-height:1.25}.hd b{font-size:14px;display:block}.hd small{font-size:12px;color:var(--mu)}.tm{max-width:88px;overflow:hidden;text-overflow:ellipsis;font-size:12px;color:var(--mu);font-variant-numeric:tabular-nums;white-space:nowrap}
.det{padding:0 12px 12px;display:grid;gap:8px;border-top:1px solid var(--ln);padding-top:12px}.det p{font-size:13px;color:var(--ink)}.acts{display:flex;flex-wrap:wrap;gap:8px}.acts button{min-height:44px;padding:0 12px;border:1px solid var(--ln);border-radius:10px;background:var(--sf);color:var(--ink);font-size:13px}.acts button:hover{background:var(--sf2)}.empty{padding:16px;text-align:center;color:var(--mu);border:1px dashed var(--ln);border-radius:12px;font-size:14px}`,
  html: `<div class="top" role="group" aria-label="告警篩選"><button class="f" type="button" data-l="all" aria-pressed="true">全部 <em>0</em></button><button class="f" type="button" data-l="crit" aria-pressed="false">嚴重 <em>0</em></button><button class="f" type="button" data-l="warn" aria-pressed="false">警告 <em>0</em></button><button class="f" type="button" data-l="info" aria-pressed="false">資訊 <em>0</em></button><button class="rst" type="button" disabled>復原全部</button></div><ul></ul>`,
  mount() {
    const D = this.items || [
      ['crit', '付款服務錯誤率飆升至 6.4%', 'billing-api', '2 分鐘前', '逾時錯誤集中於 asia-east1，建議先檢查資料庫連線池上限。'],
      ['warn', '憑證將於 7 天後到期', 'edge-proxy', '18 分鐘前', '自動續期排程尚未完成驗證，請確認 DNS TXT 紀錄。'],
      ['warn', '磁碟使用率超過 82%', 'logs-node-03', '1 小時前', '舊日誌輪替將於每日 03:00 執行，或手動清理封存。'],
      ['info', '已完成例行快照備份', 'db-primary', '3 小時前', '共備份 14.2 GB，校驗碼比對一致。']
    ];
    const META = { crit: [Curio.icon('close') + '嚴重', '#ff7b72'], warn: [Curio.icon('M12 4.5l8.5 15h-17zM12 10v4M12 16.8v.2') + '警告', '#ffbe55'], info: [Curio.icon('M12 7v.2M12 11v6') + '資訊', '#6fa8ff'] };
    const ul = this.$('ul'), rst = this.$('.rst'), esc = Curio.esc;
    let level = 'all', openIdx = -1;
    const states = D.map(() => 'open');
    const draw = () => {
      const was = ul.contains(this.root.activeElement) ? this.root.activeElement : null, on = was?.closest('li').dataset.i, what = was?.dataset.a;
      const counts = { all: 0, crit: 0, warn: 0, info: 0 };
      let changed = 0;
      D.forEach((d, i) => {
        if (states[i] !== 'open') { changed++; return; }
        counts.all++;
        if (counts[d[0]] !== undefined) counts[d[0]]++;
      });
      this.$$('.f').forEach(b => {
        b.setAttribute('aria-pressed', b.dataset.l === level);
        b.querySelector('em').textContent = counts[b.dataset.l] ?? 0;
      });
      rst.disabled = changed === 0;
      const rows = D.map((d, i) => ({ d, i })).filter(({ d }) => level === 'all' || d[0] === level);
      if (!rows.length) {
        ul.innerHTML = `<li class="empty">${D.length ? '這個層級目前沒有告警' : '目前沒有告警'}</li>`; return;
      }
      ul.innerHTML = rows.map(({ d, i }) => {
        const [lbl, col] = META[d[0]] || META.info, st = states[i], isOpen = openIdx === i;
        const stTxt = st === 'ack' ? '（已確認）' : st === 'mute' ? '（已靜音）' : '';
        return `<li class="al" data-i="${i}" data-s="${st}" style="--c:${col}"><button class="hd" type="button" data-tog="${i}" aria-expanded="${isOpen}"><span class="lv">${lbl}</span><span><b>${esc(d[1])}${stTxt}</b><small>${esc(d[2] || '')}</small></span><span class="tm">${esc(d[3] || '')}</span></button><div class="det" ${isOpen ? '' : 'hidden'}><p>${esc(d[4] || '無額外詳情')}</p><div class="acts">${st === 'open' ? `<button type="button" data-a="ack" data-i="${i}">確認告警</button><button type="button" data-a="mute" data-i="${i}">靜音 1 小時</button>` : `<button type="button" data-a="open" data-i="${i}">復原為未處理</button>`}</div></div></li>`;
      }).join('');
      if (was) (ul.querySelector(`[data-a="${what}"][data-i="${on}"]`) || ul.querySelector(`[data-tog="${on}"]`))?.focus({ preventScroll: true });
    };
    this.$('.top').onclick = e => {
      const f = e.target.closest('.f');
      if (f) { level = f.dataset.l; draw(); return; }
      if (e.target.closest('.rst')) {
        states.fill('open'); draw();
        this.emit('change', { action: 'reset', index: -1, active: D.length });
      }
    };
    ul.onclick = e => {
      const tog = e.target.closest('[data-tog]');
      if (tog) { const i = Number(tog.dataset.tog); openIdx = openIdx === i ? -1 : i; draw(); return; }
      const act = e.target.closest('[data-a]');
      if (act) {
        const i = Number(act.dataset.i), a = act.dataset.a;
        states[i] = a; draw();
        this.emit('change', { action: a, index: i, active: states.filter(s => s === 'open').length });
      }
    };
    draw();
  }
});
