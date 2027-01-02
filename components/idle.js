// <curio-idle minutes="15" warn="60" keep="form">  閒置登出；停手 minutes 分鐘前的最後 warn 秒會問「還在嗎」，用實際時間算，分頁睡著再醒來也準；同一個網站開好幾個分頁時，只要一個有動作就全部延長；keep 寫要先存草稿的表單，存在這台裝置
// 事件 ask、stay、expire（detail.saved 是有沒有存到草稿）；el.save = async () => 自己存草稿，el.draft() 讀回上次的草稿並清掉，el.poke() 等於有動作；name 用來分開同一網站裡不同的登入。沒寫 minutes 時是示範，按按鈕才會問
Curio.ui('idle', {
  props: { minutes: 0, warn: 60, keep: '', name: 'main' },
  css: `:host([minutes]){display:contents}:host([minutes]) .demo{display:none}.demo{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:16px}.demo .go{justify-self:start}.demo>:is(.say){grid-column:1/-1;min-height:21px}.demo p{color:var(--mu)}.demo b:not(.num){font-size:18px}.demo .ring{width:92px;height:92px}.demo .ring b{font-size:30px}
dialog{width:min(340px,calc(100vw - 32px));padding:24px 15px 15px;border-radius:28px;text-align:center}dialog[open]{display:grid;justify-items:center;gap:16px;animation:in .24s var(--ez)}@keyframes in{from{opacity:0;transform:translateY(16px) scale(.97)}}
.ring{position:relative;display:grid;place-items:center;width:116px;height:116px}.ring svg{position:absolute;inset:0;width:100%;height:100%;rotate:-90deg;fill:none;stroke-width:6;stroke:color-mix(in srgb,var(--tint) 16%,transparent)}.ring circle+circle{stroke:var(--ac);stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--at));transition:stroke-dashoffset 1s linear,stroke .3s}.last circle+circle{stroke:var(--warn)}.ring b{font-size:38px;font-weight:650;line-height:1}
h3{font-size:22px}p{margin:0}.r{display:grid;gap:8px;width:100%}dialog p{color:var(--mu)}`,
  html: `<div class="demo"><div><b>離開太久會先問一聲</b><p>停手一陣子，才會出現倒數。</p></div><div class="ring" style="--at:.72" aria-hidden="true"><svg viewBox="0 0 116 116"><circle cx="58" cy="58" r="54"/><circle cx="58" cy="58" r="54" pathLength="1"/></svg><b class="num">43</b></div><button class="b go" type="button">假裝離開了 15 分鐘</button><small class="say" role="status"></small></div>
<dialog aria-labelledby="h" aria-describedby="d"><div class="ring" aria-hidden="true"><svg viewBox="0 0 116 116"><circle cx="58" cy="58" r="54"/><circle cx="58" cy="58" r="54" pathLength="1"/></svg><b class="num"></b></div><h3 id="h">還在嗎？</h3><p id="d"></p><div class="r"><button class="b stay" type="button">我還在</button><button class="b q bye" type="button">先登出</button></div><span class="sr" role="alert"></span></dialog>`,
  mount() {
    const d = this.$('dialog'), n = this.$('dialog .ring b'), ring = this.$('dialog .ring'), sr = this.$('.sr'), say = this.$('.say'), demo = !this.hasAttribute('minutes'), KEY = `curiobox-idle:${this.p('name')}`, DRAFT = `curiobox-draft:${this.p('name')}`;
    const read = () => { try { return +localStorage.getItem(KEY) || 0; } catch { return 0; } }, write = t => { try { localStorage.setItem(KEY, t); } catch {} };
    let last = Date.now(), told = 0, over = false, wrote = 0; const limit = () => demo ? 20e3 : this.p('minutes') * 60e3, warn = () => Math.min(demo ? 20 : this.p('warn'), limit() / 1000), left = () => (Math.max(last, demo ? 0 : read()) + limit() - Date.now()) / 1000;
    // 一秒最多寫一次，其他分頁讀到就跟著延長
    const poke = () => { if (over) return; last = Date.now(); told = 0; if (!demo && last - wrote > 1000) { wrote = last; write(last); } if (d.open) { d.close(); this.emit('stay', {}); } };
    this.poke = poke; this.draft = () => { try { const s = localStorage.getItem(DRAFT); localStorage.removeItem(DRAFT); return s ? JSON.parse(s) : null; } catch { return null; } };
    // 密碼與檔案不存
    const keep = async () => { if (this.save) { try { await this.save(); return true; } catch { return false; } } let f; try { f = this.p('keep') && document.querySelector(this.p('keep')); } catch {} if (!f) return false; const secret = new Set([...f.querySelectorAll('[type=password],[type=file],curio-password,curio-otp')].map(e => e.getAttribute('name'))), D = [...new FormData(f)].filter(([k, v]) => typeof v === 'string' && !secret.has(k)); try { localStorage.setItem(DRAFT, JSON.stringify(D)); return true; } catch { return false; } };
    const expire = async () => { if (over) return; over = true; const saved = await keep(); d.close(); if (demo) { say.textContent = '已登出，寫到一半的內容留著'; over = false; stop(); return; } this.emit('expire', { saved }); };
    const tick = () => {
      if (over) return; const s = left(); if (s <= 0) return expire(); if (s > warn()) { if (d.open) { d.close(); this.emit('stay', {}); } return; }
      if (!d.open) { d.style.animation = Curio.keyed() ? 'none' : ''; d.showModal(); this.$('.stay').focus({ preventScroll: true }); this.emit('ask', { left: Math.ceil(s) }); }
      const c = Math.ceil(s); n.textContent = c; ring.style.setProperty('--at', Math.max(0, (s - 1) / warn())); ring.classList.toggle('last', c <= 10); this.$('#d').textContent = c > 60 ? `再 ${Math.ceil(c / 60)} 分鐘會自動登出，寫到一半的內容會先存起來。` : '時間到會自動登出，寫到一半的內容會先存起來。';
      const mark = [10, 30, 60].find(m => c <= m && warn() >= m); if (mark && mark !== told) { told = mark; sr.textContent = `還有 ${c} 秒會自動登出`; }
    };
    let t = 0; const start = () => { clearInterval(t); t = setInterval(tick, 1000); tick(); }, stop = () => clearInterval(t); this.ends.push(stop);
    this.$('.stay').onclick = () => { poke(); if (demo) { stop(); say.textContent = '好，繼續用'; } }; this.$('.bye').onclick = expire; d.oncancel = e => { e.preventDefault(); this.$('.stay').click(); };
    if (demo) { this.$('.go').onclick = () => { last = Date.now(); told = 0; say.textContent = ''; start(); }; return; }
    // 已經在倒數時，滑鼠晃過不算，要真的按下去
    const act = () => { if (!d.open) poke(); }; for (const k of ['pointerdown', 'keydown', 'wheel', 'touchmove']) this.listen(window, k, act, { passive: true, capture: true }); let mx = 0; this.listen(window, 'pointermove', e => { if (Math.abs(e.clientX - mx) > 4) { mx = e.clientX; act(); } }, { passive: true });
    // 睡著的分頁計時器會停，一醒來就用實際時間重算
    for (const k of ['visibilitychange', 'resume']) this.listen(document, k, tick); for (const k of ['focus', 'pageshow', 'storage']) this.listen(window, k, tick); last = Math.max(read(), 0) && left() > 0 ? read() : Date.now(); write(Math.max(last, read() && left() > 0 ? read() : 0) || Date.now()); start();
  }
});
