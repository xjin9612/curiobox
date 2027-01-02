// <curio-countdown>  倒數與截止標章；等寬四格倒數，低於門檻自動切換警示態；props: seconds、warn、label；事件 done
Curio.ui('countdown', {
  props: { seconds: 95, warn: 30, label: '距離限時截止' },
  css: `:host{--w:340px;text-align:center}.top{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:24px;margin-bottom:12px}.top small{color:var(--mu)}.st:empty{display:none}.st{font-size:12px;font-weight:700;padding:4px 8px;border-radius:99px;background:var(--sf2);color:var(--ink);line-height:1.25}.st.warn{background:rgb(255 166 158/.2);color:var(--bad)}.st.done{background:color-mix(in srgb,var(--ac) 24%,transparent);color:var(--ac)}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.cell{padding:12px 8px;border:1px solid var(--ln);border-radius:12px;background:var(--sf)}.cell b{display:block;font-size:26px;line-height:1.15;font-variant-numeric:tabular-nums}.cell span{display:block;font-size:12px;color:var(--mu);margin-top:4px}.warn .cell{border-color:color-mix(in srgb,var(--bad) 55%,transparent)}.warn .cell b{color:var(--bad)}
.acts{display:flex;justify-content:center;gap:8px;margin-top:12px}.acts .b{min-height:44px;padding:0 16px;font-size:14px}`,
  html: el => `<div class="top"><small>${Curio.esc(el.p('label'))}</small><span class="st" role="status">進行中</span></div><div class="grid" aria-live="off"><div class="cell"><b class="d">00</b><span>天</span></div><div class="cell"><b class="h">00</b><span>時</span></div><div class="cell"><b class="m">00</b><span>分</span></div><div class="cell"><b class="s">00</b><span>秒</span></div></div><div class="acts"><button class="b q tg" type="button">暫停</button><button class="b q rs" type="button">重設</button></div>`,
  mount() {
    const startSec = Math.max(0, Math.round(this.p('seconds'))), warnSec = Math.max(0, Math.round(this.p('warn')));
    let left = startSec, running = left > 0;
    const grid = this.$('.grid'), st = this.$('.st'), tg = this.$('.tg'), rs = this.$('.rs');
    const pad = n => String(n).padStart(2, '0');
    const render = () => {
      const d = Math.floor(left / 86400), h = Math.floor((left % 86400) / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
      this.$('.d').textContent = pad(d); this.$('.h').textContent = pad(h); this.$('.m').textContent = pad(m); this.$('.s').textContent = pad(s);
      const isDone = left === 0, isWarn = !isDone && left <= warnSec;
      grid.classList.toggle('warn', isWarn);
      st.className = 'st' + (isDone ? ' done' : isWarn ? ' warn' : '');
      st.textContent = isDone ? '已截止' : isWarn ? '▲ 即將截止' : running ? '' : '已暫停';
      tg.textContent = isDone ? '已完成' : running ? '暫停' : '繼續';
      tg.disabled = isDone;
    };
    this.every(() => {
      if (!running || left <= 0) return;
      left = Math.max(0, left - 1);
      render();
      if (left === 0) { running = false; render(); this.emit('done', { elapsed: startSec }); }
    }, 1000);
    tg.onclick = () => { if (left <= 0) return; running = !running; render(); };
    rs.onclick = () => { left = startSec; running = left > 0; render(); };
    render();
  }
});
