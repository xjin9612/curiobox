// <curio-deploy>  部署流程；階段管線切換檢視終端日誌，支援執行部署、模擬失敗重試與二次確認回滾；el.items = [[階段名, 耗時, 'done'|'run'|'wait'|'fail', [日誌行, …]], …]；事件 deploy、rollback
Curio.ui('deploy', {
  css: `:host{--w:560px}.top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px}:is(.st,.badge) .i{width:14px;height:14px;stroke-width:2.8}[data-s=run] .i,.badge.run .i{fill:currentColor}.top small{font-variant-numeric:tabular-nums}.badge{display:inline-flex;align-items:center;gap:8px;padding:4px 8px;border-radius:99px;font-size:12px;font-weight:700;background:var(--sf2);color:var(--ink);line-height:1.25}.badge.done{background:rgb(87 209 159/.18);color:var(--ok)}.badge.run{background:color-mix(in srgb,var(--ac) 22%,transparent);color:var(--ac)}.badge.fail{background:rgb(255 123 114/.2);color:var(--bad)}
.pipe{display:grid;grid-template-columns:repeat(auto-fit,minmax(108px,1fr));gap:8px;margin-bottom:12px}.st{position:relative;min-height:68px;align-content:center;padding:12px;border:1px solid var(--ln);border-radius:12px;background:var(--sf);color:var(--ink);text-align:start;display:grid;gap:4px;transition:border-color .16s,background .16s}.st:hover{background:var(--sf2)}.st[aria-pressed=true]{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 14%,var(--sf))}.st b{font-size:14px}.st small{font-size:12px;color:var(--mu);font-variant-numeric:tabular-nums}.st .r{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0 8px}.st em{display:flex;align-items:center;gap:4px;font-style:normal;font-size:12px;font-weight:650}.st[data-s=run] em{color:var(--ac)}.st[data-s=fail] em{color:var(--bad)}.st:is([data-s=done],[data-s=wait]) em{color:var(--mu);font-weight:400}
pre{margin:0;padding:12px;border-radius:12px;background:var(--deep);border:1px solid var(--ln);font:13px/1.55 ui-monospace,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;max-height:112px;overflow:auto;color:var(--ink)}.acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.acts .b{min-height:44px;padding:0 16px;font-size:14px}.empty{padding:16px;text-align:center;color:var(--mu);border:1px dashed var(--ln);border-radius:12px}`,
  html: `<div class="top"><span class="badge done" role="status">就緒</span><small class="sum"></small></div><div class="pipe" role="group" aria-label="部署階段"></div><pre class="log" tabindex="0"></pre><div class="acts"><button class="b go" type="button">執行部署</button><button class="b q fail" type="button">模擬失敗</button><button class="b q rb" type="button">回滾上一版</button></div>`,
  mount() {
    const base = this.items || [
      ['建置映像', '42s', 'done', ['[00:01] 讀取 Dockerfile', '[00:19] 打包靜態資源 1.2 MB', '[00:42] 映像推播完成']],
      ['執行測試', '18s', 'done', ['[00:00] 啟動單元測試', '[00:12] 48 項全部通過', '[00:18] 覆蓋率檢查通過']],
      ['預覽環境', '11s', 'done', ['[00:00] 建立預覽容器', '[00:08] 健康檢查 200 OK', '[00:11] 預覽站已就緒']],
      ['正式發布', '9s', 'done', ['[00:00] 切換 100% 流量', '[00:06] 清除邊緣快取', '[00:09] 版本 v2.4.1 已上線']]
    ];
    const pipe = this.$('.pipe'), log = this.$('.log'), badge = this.$('.badge'), sum = this.$('.sum');
    const go = this.$('.go'), failBtn = this.$('.fail'), rb = this.$('.rb'), esc = Curio.esc;
    if (!base.length) {
      pipe.innerHTML = `<div class="empty" style="grid-column:1/-1">目前沒有部署階段</div>`;
      log.textContent = ''; badge.textContent = '無資料'; badge.className = 'badge';
      go.disabled = failBtn.disabled = rb.disabled = true; return;
    }
    const mark = { done: Curio.icon('M5 12.5l4.5 4.5L19 7.5'), run: Curio.icon('M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8z'), fail: Curio.icon('close') }, label = { done: '完成', run: mark.run + '進行中', wait: '等待中', fail: mark.fail + '失敗' };
    let stages = base.map(d => ({ name: d[0], time: d[1] || '—', state: d[2] || 'wait', logs: Array.isArray(d[3]) ? d[3] : [] }));
    let sel = Math.max(0, stages.findIndex(s => s.state === 'fail'));
    if (stages.every(s => s.state !== 'fail')) sel = 0;
    let busy = false, confirmRb = false, rbTimer = 0, wait = null;

    const render = () => {
      const doneN = stages.filter(s => s.state === 'done').length;
      const hasFail = stages.some(s => s.state === 'fail');
      const hasRun = stages.some(s => s.state === 'run');
      const at = pipe.contains(this.root.activeElement) ? this.root.activeElement.dataset.i : null;
      pipe.innerHTML = stages.map((s, i) => `<button class="st" type="button" data-i="${i}" data-s="${esc(s.state)}" aria-pressed="${i === sel}"><b>${esc(s.name)}</b><span class="r"><small>${esc(s.time)}</small><em${doneN === stages.length ? ' class="sr"' : ''}>${label[s.state] || label.wait}</em></span></button>`).join(''); if (at !== null) pipe.querySelector(`[data-i="${at}"]`)?.focus({ preventScroll: true });
      const cur = stages[sel];
      log.textContent = cur ? (cur.logs.length ? cur.logs.join('\n') : `// ${cur.name} 尚無輸出日誌`) : '';
      sum.textContent = doneN === stages.length ? `共 ${stages.length} 個階段` : `${doneN} / ${stages.length} 階段`;
      badge.className = 'badge ' + (hasFail ? 'fail' : hasRun ? 'run' : doneN === stages.length ? 'done' : '');
      badge.innerHTML = hasFail ? mark.fail + '部署失敗' : hasRun ? mark.run + '<span class="now"></span>' : doneN === stages.length ? mark.done + '全部完成' : '待機中';
      const now = !hasFail && stages.find(s => s.state === 'run'); wait?.stop(); wait = now ? Curio.waiting(this, badge.querySelector('.now'), `正在${now.name}`) : null;
      go.disabled = failBtn.disabled = busy;
      rb.disabled = busy;
      go.textContent = hasFail ? '重試部署' : '執行部署';
    };

    const runFlow = (shouldFail) => {
      if (busy) return;
      busy = true; confirmRb = false; clearTimeout(rbTimer); rb.textContent = '回滾上一版';
      stages = stages.map(s => ({ ...s, state: 'wait' }));
      const failAt = shouldFail ? Math.min(stages.length - 1, Math.max(0, Math.floor(stages.length / 2))) : -1;
      let i = 0;
      const step = () => {
        if (i >= stages.length) {
          busy = false; render();
          this.emit('deploy', { ok: true, stages: stages.length }); return;
        }
        stages[i].state = 'run'; sel = i; render();
        this.later(() => {
          if (i === failAt) {
            stages[i].state = 'fail'; busy = false; render();
            this.emit('deploy', { ok: false, failedAt: stages[i].name }); return;
          }
          stages[i].state = 'done'; i++; step();
        }, Curio.calm.matches ? 20 : 280);
      };
      step();
    };

    pipe.onclick = e => {
      const b = e.target.closest('.st'); if (!b) return;
      sel = Number(b.dataset.i); render();
    };
    go.onclick = () => runFlow(false);
    failBtn.onclick = () => runFlow(true);
    rb.onclick = () => {
      if (busy) return;
      if (!confirmRb) {
        confirmRb = true; rb.style.minWidth = `${Math.max(rb.offsetWidth, 120)}px`;
        rb.textContent = '再按一次回滾';
        rbTimer = this.later(() => { confirmRb = false; rb.textContent = '回滾上一版'; }, 2500);
        return;
      }
      confirmRb = false; clearTimeout(rbTimer);
      stages = stages.map(s => ({ ...s, state: 'done' }));
      sel = stages.length - 1;
      rb.textContent = '已回滾'; render();
      badge.className = 'badge run'; badge.textContent = '↺ 已回滾上一版';
      this.emit('rollback', { ok: true });
      this.later(() => { rb.textContent = '回滾上一版'; }, 1600);
    };
    render();
  }
});
