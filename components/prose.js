// <curio-prose>  閱讀控制列；即時調整字級、欄寬與字體並顯示閱讀進度條；props: size、measure(narrow/mid/wide)、serif；el.text 為內文；事件 change，detail 有 size、measure、serif
Curio.ui('prose', {
  props: { size: 16, measure: 'mid', serif: false },
  css: `:host{--w:820px}.bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:12px}.grp{display:inline-flex;align-items:center;border:1px solid var(--ln);border-radius:12px;background:var(--sf);padding:4px}.grp button{min-width:44px;min-height:44px;padding:0 12px;border:0;border-radius:8px;background:none;color:var(--mu);font-size:14px}.grp button[aria-pressed=true]{background:var(--ac);color:var(--on);-webkit-text-stroke:.35px}.sz{min-width:42px;text-align:center;font-size:14px;font-variant-numeric:tabular-nums}.meta{margin-inline-start:auto;font-size:13px;color:var(--mu);font-variant-numeric:tabular-nums}
.prog{height:3px;border-radius:99px;background:var(--sf);overflow:hidden;margin-bottom:12px}.prog i{display:block;height:100%;background:var(--ac);transform-origin:left;transform:scaleX(var(--p,0))}
.doc{max-height:176px;overflow-y:auto;padding:16px 16px;border:1px solid var(--ln);border-radius:12px;background:var(--sf)}.body{margin:0 auto;font-size:var(--fs,16px);line-height:1.75;color:var(--ink)}.body.serif{font-family:"Noto Serif TC","PMingLiU",Georgia,serif}/* 1ic 是一個中文字寬；中等欄寬一行 34 到 40 個字，字級變了也一樣 */.body.narrow{max-width:26ic}.body.mid{max-width:37ic}.body.wide{max-width:100%}.body p+p{margin-top:16px}`,
  html: `<div class="bar"><div class="grp" role="group" aria-label="字級"><button type="button" data-a="dec" aria-label="A− 縮小字級">A−</button><span class="sz"></span><button type="button" data-a="inc" aria-label="A＋ 放大字級">A＋</button></div><div class="grp mw" role="group" aria-label="欄寬"><button type="button" data-m="narrow">窄</button><button type="button" data-m="mid">中</button><button type="button" data-m="wide">寬</button></div><div class="grp" role="group" aria-label="字體"><button type="button" data-f="sans">黑體</button><button type="button" data-f="serif">襯線</button></div><span class="meta"></span></div><div class="prog" aria-hidden="true"><i></i></div><div class="doc" tabindex="0"><div class="body"></div></div>`,
  mount() {
    const raw = this.text || '好的閱讀排版像一間安靜的書房。行寬太寬，視線換行時容易迷路；行高太擠，文字會黏成一團。\n\n把字級、欄寬與字體選擇權交還給讀者，同時保留清楚的段落節奏，長篇文章就能一口氣讀完。\n\n捲動這段預覽文字時，上方的細進度條會即時反映目前閱讀位置，幫助掌握剩餘篇幅。';
    let size = Curio.clamp(Math.round(this.p('size')), 13, 24);
    let measure = ['narrow', 'mid', 'wide'].includes(this.p('measure')) ? this.p('measure') : 'mid';
    let serif = Boolean(this.p('serif'));
    const body = this.$('.body'), doc = this.$('.doc'), prog = this.$('.prog'), sz = this.$('.sz'), meta = this.$('.meta'), esc = Curio.esc;
    body.innerHTML = raw.split(/\n{2,}/).map(p => `<p>${esc(p)}</p>`).join('');
    const chars = raw.replace(/\s+/g, '').length;
    meta.textContent = `約 ${Math.max(1, Math.ceil(chars / 350))} 分鐘讀完`;
    const draw = (fire) => {
      sz.textContent = `${size}`;
      body.style.setProperty('--fs', `${size}px`);
      body.className = `body ${measure}${serif ? ' serif' : ''}`;
      this.$$('.mw button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === measure));
      this.$$('[data-f]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.f === 'serif') === serif));
      if (fire) this.emit('change', { size, measure, serif });
    };
    const syncScroll = () => {
      const max = doc.scrollHeight - doc.clientHeight;
      prog.style.setProperty('--p', max > 0 ? Math.min(1, doc.scrollTop / max).toFixed(3) : '1');
    };
    this.$('.bar').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'dec') size = Math.max(13, size - 1);
      else if (b.dataset.a === 'inc') size = Math.min(24, size + 1);
      else if (b.dataset.m) measure = b.dataset.m;
      else if (b.dataset.f) serif = b.dataset.f === 'serif';
      else return;
      draw(true); syncScroll();
    };
    doc.onscroll = syncScroll;
    draw(false); syncScroll();
  }
});
