// <curio-welcome done="開始使用">  手機引導；幾屏之間是同一組圖形接續變化，左右滑或按「下一步」，隨時能跳過；el.items = [[標題, 說明, 圖形], …]，圖形是 start、plan、share、ready 其中一個；事件 change（detail.index）、finish（detail.skipped）
(() => {
// 六塊圖形在每一屏的位置：[左, 上, 寬, 高, 圓角, 顏色]，單位是舞台的百分比；同一塊從這一屏走到下一屏
const A = '#7fa2ff', B = '#ffd08a', C = '#8fe0c4', D = '#f4f6fc', E = '#ff9f8a', F = '#c9b4ff';
const SHAPE = {
  start: [[30, 18, 40, 64, 50, A], [44, 30, 12, 19, 50, B], [12, 60, 10, 16, 50, C], [78, 24, 8, 13, 50, E], [84, 66, 6, 10, 50, D], [18, 16, 6, 10, 50, F]],
  plan: [[24, 12, 52, 76, 10, D], [30, 22, 26, 9, 40, A], [30, 38, 40, 9, 40, C], [30, 54, 34, 9, 40, B], [30, 70, 18, 9, 40, E], [64, 66, 7, 11, 50, F]],
  share: [[39, 32, 22, 35, 50, A], [14, 14, 16, 25, 50, B], [70, 14, 16, 25, 50, C], [14, 62, 16, 25, 50, E], [70, 62, 16, 25, 50, F], [46.500, 44, 7, 11, 50, D]],
  ready: [[28, 14, 44, 70, 50, C], [37, 50, 18, 9, 40, D], [44, 42, 26, 9, 40, D], [20, 20, 5, 8, 50, B], [76, 22, 6, 9, 50, E], [80, 70, 5, 8, 50, F]]
}, KEYS = Object.keys(SHAPE), TURN = { ready: [0, 45, -52, 0, 0, 0] };
Curio.ui('welcome', {
  props: { value: 0, done: '開始使用', skip: '跳過' },
  css: `:host{--w:340px}.o{display:grid;gap:16px;touch-action:pan-y;user-select:none;-webkit-user-select:none}.top{display:flex;align-items:center;justify-content:space-between;min-height:44px;margin:-4px -8px -8px 0}.top .x{width:auto;padding:0 12px;color:var(--mu);font-size:15px}.st{position:relative;aspect-ratio:1/.63;border-radius:20px;overflow:hidden;background:radial-gradient(80% 90% at 80% 0,color-mix(in srgb,var(--tint) 14%,transparent),transparent),color-mix(in srgb,var(--well) 20%,transparent)}.st i{position:absolute;left:var(--l);top:var(--t);width:var(--wd);height:var(--ht);border-radius:var(--r);background:var(--c);rotate:var(--a,0deg);box-shadow:inset 0 1px 0 rgb(255 255 255/.5),0 8px 20px -6px rgb(0 0 0/.35);transition:left .5s var(--ez),top .5s var(--ez),width .5s var(--ez),height .5s var(--ez),border-radius .5s var(--ez),background-color .4s,rotate .5s var(--ez);transition-delay:calc(var(--n)*24ms)}.still .st i{transition:none}
.tx h3{font-size:22px;line-height:1.35;outline:0}.tx p{margin-top:8px;color:var(--mu)}
.ft{display:flex;align-items:center;gap:12px}.dots{flex:1;display:flex;gap:8px}.dots i{width:8px;height:8px;border-radius:4px;background:color-mix(in srgb,var(--tint) 30%,transparent);transition:width .26s var(--ez),background-color .2s}.dots i.on{width:26px;background:var(--ac)}`,
  html: el => `<div class="o" role="group" aria-roledescription="引導" tabindex="-1"><div class="top"><small class="ct"></small><button class="x sk" type="button"></button></div><div class="st" aria-hidden="true">${'<i></i>'.repeat(6)}</div><div class="tx"></div><div class="ft"><div class="dots" aria-hidden="true"></div><button class="b q bk" type="button">上一步</button><button class="b nx" type="button">下一步</button></div></div>`,
  mount() {
    const o = this.$('.o'), tx = this.$('.tx'), I = this.$$('.st i'), nx = this.$('.nx'), bk = this.$('.bk'), sk = this.$('.sk'), dots = this.$('.dots'), esc = Curio.esc, L = (this.items?.length ? this.items : [['把想做的事丟進來', '一句話就好，之後再慢慢整理。', 'start'], ['自動排成清單', '有日期的排在前面，重複的會合在一起。', 'plan'], ['找人一起做', '傳一個連結，對方不用註冊就能勾選。', 'share'], ['都準備好了', '隨時可以在設定裡再看一次這段說明。', 'ready']]).map(([t, s, k], i) => [String(t ?? ''), String(s ?? ''), SHAPE[k] ? k : KEYS[i % KEYS.length]]), N = L.length; let at = -1, pages;
    tx.innerHTML = L.map(([t, s]) => `<div><h3 tabindex="-1">${esc(t)}</h3><p>${esc(s)}</p></div>`).join(''); pages = Curio.turn(this, tx); dots.innerHTML = N > 8 ? '' : L.map(() => '<i></i>').join(''); sk.textContent = this.p('skip'); Curio.steady(nx, '下一步', this.p('done'));
    this.show = i => {
      i = Curio.clamp(Math.round(i) || 0, 0, N - 1); if (i === at) return; const was = at; at = i; o.classList.toggle('still', was < 0 || Curio.keyed()); pages.go(i);
      [...dots.children].forEach((e, k) => e.classList.toggle('on', k === i));
      SHAPE[L[i][2]].forEach(([l, t, w, h, r, c], k) => { const s = I[k].style; [['l', l + '%'], ['t', t + '%'], ['wd', w + '%'], ['ht', h + '%'], ['r', r > 40 ? '50%' : r + 'px'], ['c', c], ['n', k], ['a', (TURN[L[i][2]]?.[k] || 0) + 'deg']].forEach(([n, v]) => s.setProperty('--' + n, v)); });
      this.$('.ct').textContent = `${i + 1} / ${N}`; bk.hidden = i === 0; sk.hidden = i === N - 1; nx.textContent = i === N - 1 ? this.p('done') : '下一步';
    };
    const go = (i, focus) => { if (i < 0) return; if (i >= N) return this.emit('finish', { skipped: false }); this.setAttribute('value', i); this.emit('change', { index: i }); if (focus) tx.children[i].firstElementChild.focus({ preventScroll: true }); };
    nx.onclick = () => go(at + 1, at + 1 < N && Curio.keyed()); bk.onclick = () => go(at - 1, true); sk.onclick = () => this.emit('finish', { skipped: true, index: at });
    o.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && at + d >= 0 && at + d < N) { e.preventDefault(); go(at + d); } };
    Curio.drag(o, { start: e => { if (e.target.closest('button')) return false; }, end: (e, dx, dy) => { if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) { const i = at + (dx < 0 ? 1 : -1); if (i >= 0 && i < N) go(i); } }, cancel() {} });
  },
  update() { this.show(this.p('value')); }
});
})();
