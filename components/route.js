// <curio-route>  頂部換頁進度條；短於 delay 毫秒不出現以避免閃爍，提供 start()/finish() 方法；props: delay；事件 done，detail 有 elapsed、shown
Curio.ui('route', {
  props: { delay: 150 },
  css: `:host{--w:560px}.barwrap{position:relative;height:6px;border-radius:99px;background:var(--sf);overflow:hidden;margin-bottom:16px}.bar{position:absolute;inset:0 auto 0 0;width:100%;background:linear-gradient(90deg,var(--ac),#9fd3ff);transform-origin:left;transform:scaleX(0);opacity:0;transition:opacity .18s,transform .18s ease-out}.bar.on{opacity:1}.acts{display:flex;flex-wrap:wrap;gap:8px}.acts .b{min-height:44px;padding:0 16px;font-size:14px}small{display:block;margin-top:12px;color:var(--mu);font-variant-numeric:tabular-nums}`,
  html: el => `<div class="barwrap" role="progressbar" aria-label="換頁載入進度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="bar"></div></div><div class="acts"><button class="b q" type="button" data-ms="80">快速 80ms</button><button class="b q" type="button" data-ms="900">一般 900ms</button><button class="b q" type="button" data-ms="2000">慢速 2s</button></div><small class="st" role="status">延遲門檻 ${Math.round(el.p('delay'))}ms：載入夠快就不閃出進度條</small>`,
  mount() {
    const bar = this.$('.bar'), wrap = this.$('.barwrap'), st = this.$('.st');
    const delay = Math.max(0, this.p('delay'));
    let tShow = 0, tTick = 0, tEnd = 0, pct = 0, shown = false, startAt = 0;
    const set = v => { pct = v; bar.style.transform = `scaleX(${v / 100})`; wrap.setAttribute('aria-valuenow', Math.round(v)); };
    const clear = () => { clearTimeout(tShow); clearInterval(tTick); clearTimeout(tEnd); this.jobs.delete(tShow); this.jobs.delete(tEnd); };
    this.start = () => {
      clear(); shown = false; startAt = performance.now(); set(0); bar.classList.remove('on');
      st.textContent = `載入中（${delay}ms 內完成則不顯示）…`;
      tShow = this.later(() => {
        shown = true; bar.classList.add('on'); set(18);
        tTick = setInterval(() => set(Math.min(92, pct + (92 - pct) * 0.16)), 120);
        this.ends.push(() => clearInterval(tTick));
      }, delay);
    };
    this.finish = () => {
      const elapsed = Math.round(performance.now() - startAt);
      clear();
      if (!shown) {
        st.textContent = `完成（${elapsed}ms）：未超過 ${delay}ms 門檻，已略過顯示`;
        this.emit('done', { elapsed, shown: false }); return;
      }
      set(100);
      st.textContent = `完成（${elapsed}ms）：進度條已補滿並淡出`;
      tEnd = this.later(() => { bar.classList.remove('on'); this.later(() => set(0), 200); }, 180);
      this.emit('done', { elapsed, shown: true });
    };
    this.$('.acts').onclick = e => {
      const b = e.target.closest('[data-ms]'); if (!b) return;
      const ms = Number(b.dataset.ms); this.start(); this.later(() => this.finish(), ms);
    };
  }
});
