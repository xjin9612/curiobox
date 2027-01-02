// <curio-progress value="64" left="12" step="上傳圖片">備份進度</curio-progress>  進度條；顯示還要多久，卡住時說卡在哪一步；look 選款式（looks/progress/），文字寫在標籤裡或 label，bare 只留進度條；el.set(百分比, 剩餘秒數, 步驟, 卡住嗎)，也可以用屬性 value、left、step、stuck；有款式時不給 value 就是「不知道還要多久」；做完時送出事件 done
Curio.ui('progress', {
  words: true,
  props: { value: '', left: '', step: '', stuck: false, label: '備份進度', bare: false },
  css: `.h{display:flex;justify-content:space-between;align-items:baseline}.h b{font-size:34px;line-height:1.2}.w .t{position:relative;height:16px;border-radius:8px;background:color-mix(in srgb,var(--well) 28%,transparent);box-shadow:inset 0 2px 5px light-dark(rgb(18 28 56/.18),rgb(0 0 0/.4)),0 1px 0 rgb(255 255 255/.15);overflow:hidden;margin:12px 0}.w .t i{position:absolute;inset:0 auto 0 0;border-radius:8px;background:linear-gradient(180deg,color-mix(in srgb,var(--tint) 75%,transparent),transparent 60%),var(--ac);box-shadow:0 0 22px var(--ac);transition:width .3s}.w .t i::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,color-mix(in srgb,var(--tint) 80%,transparent) 50%,transparent 70%);background-size:220px 100%;background-repeat:no-repeat;animation:g 1.7s linear infinite}@keyframes g{from{background-position:-220px 0}to{background-position:420px 0}}.st .t i{--ac:#ffcf6b}.st .t i::after{display:none}.b{margin-top:12px}[hidden]{display:none}
/* 有款式時的骨架：--at 是做到哪（0～1）；.un 不知道還要多久，.slow 卡住，.done 做完。用 :where 讓款式只寫類別名就能蓋過 */
:host([look]){display:inline-block;width:100%;max-width:var(--w,340px)}.k{--at:0;transition:--at .4s cubic-bezier(.3,.7,.3,1)}:where(.k) .hd{display:flex;justify-content:space-between;align-items:baseline;gap:16px;font-size:16px;line-height:1.4}:where(.k) .v{font-variant-numeric:tabular-nums;white-space:nowrap}:where(.k) .tr{position:relative;height:8px;margin:12px 0;overflow:hidden}:where(.k) .fl{position:absolute;inset:0 auto 0 0;width:calc(var(--at)*100%)}:where(.k) .ft{display:flex;justify-content:space-between;gap:16px;min-height:21px;font-size:14px;line-height:1.5}:where(.k) .r{font-variant-numeric:tabular-nums;white-space:nowrap}
@media(prefers-reduced-motion:reduce){.k.un .fl{left:0!important;width:100%!important;transform:none!important;opacity:.5}}`,
  html: el => el.skin
    ? `<div class="k"><div class="hd"><span class="t"><slot><span class="n"></span></slot></span><span class="v" aria-hidden="true"></span></div><div class="tr" role="progressbar" aria-valuemin="0" aria-valuemax="100"><div class="fl"></div></div><div class="ft"><span class="s" role="status"></span><span class="r"></span></div></div>`
    : `<div class="w"><div class="h"><b class="num"></b><span class="num"></span></div><div class="t" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div><small role="status"></small><br><button class="b q" type="button">重新開始</button></div>`,
  mount() {
    if (this.skin) {
      const k = this.$('.k'), tr = this.$('.tr'), text = (q, t) => { const e = this.$(q); if (e.textContent !== t) e.textContent = t; }; let was = null;
      this.set = (v, left, step, slow) => {
        const known = v !== null && v !== '' && Number.isFinite(+v), n = known ? Curio.clamp(+v, 0, 100) : 0, done = known && n >= 100;
        k.classList.toggle('un', !known); k.classList.toggle('slow', !!slow && !done); k.classList.toggle('done', done); k.style.setProperty('--at', n / 100);
        if (known) tr.setAttribute('aria-valuenow', Math.round(n)); else tr.removeAttribute('aria-valuenow');
        text('.v', known ? Math.round(n) + '%' : ''); text('.s', step || (done ? '完成' : '')); text('.r', done ? '' : slow ? '比預期久' : left || left === 0 ? `還要 ${left} 秒` : '');
        if (done && was !== null && was < 100) this.emit('done', {}); was = known ? n : was;
      };
      return;
    }
    let p = 0, stuck = 0, t; const show = (v, left, step, slow) => { this.$('.h b').textContent = Math.round(v) + '%'; this.$('.h span').textContent = v >= 100 ? '完成' : slow ? '比預期久' : left || left === 0 ? `還要 ${left} 秒` : ''; this.$('i').style.width = v + '%'; this.$('.t').setAttribute('aria-valuenow', Math.round(v)); this.$('.w').classList.toggle('st', !!slow); if (this.$('small').textContent !== step) this.$('small').textContent = step; };
    // 自己給數字之後，示範就停掉
    let was = null; this.set = (v, left, step, slow) => { clearInterval(t); this.$('.b').hidden = true; const n = Curio.clamp(+v || 0, 0, 100); show(n, left, step || '', slow); if (n >= 100 && was !== null && was < 100) this.emit('done', {}); was = n; };
    const go = () => { clearInterval(t); p = 0; stuck = 0; const tick = () => { if (p >= 62 && stuck < 32) { stuck++; if (stuck > 7) return show(p, 0, '卡在「上傳圖片」，網路比較慢，會繼續重試', true); } else p = Math.min(100, p + .9); show(p, Math.ceil((100 - p) / 9), p < 30 ? '整理檔案' : p < 85 ? '上傳圖片' : p < 100 ? '檢查結果' : '備份完成'); if (p >= 100) clearInterval(t); }; tick(); t = this.every(tick, 100); }; this.$('.b').onclick = go; if (!this.hasAttribute('value')) go();
  },
  update() {
    if (this.skin) { this.$('.n').textContent = this.p('label'); this.$('.tr').setAttribute('aria-label', this.textContent.trim() || this.p('label')); this.$('.hd').hidden = this.$('.ft').hidden = this.p('bare'); return this.set(this.p('value'), this.p('left'), this.p('step'), this.p('stuck')); }
    this.$('.t').setAttribute('aria-label', this.textContent.trim() || this.p('label')); this.$('.h').hidden = this.$('small').hidden = this.p('bare'); if (this.hasAttribute('value')) this.set(Curio.clamp(parseFloat(this.p('value')) || 0, 0, 100), this.p('left'), this.p('step'), this.p('stuck'));
  }
});
