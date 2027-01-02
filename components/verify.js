// <curio-verify kind="face" label="確認是你本人">  身分驗證；kind 是 face 臉、finger 指紋、code 掃碼，掃描、成功、失敗三種狀態共用；el.task = 非同步函式，回傳 true 就成功，回傳 false 或丟出錯誤就失敗，錯誤的中文訊息會顯示出來
// 事件 done（成功）、fail（detail.tries 是第幾次）、other（按了「改用密碼」）；屬性 other 是那顆按鈕的字，留空就不顯示。這是畫面，真正的比對要由你的 task 做
(() => {
const FACE = '<path class="ln" d="M60 30c-19 0-31 14-31 34 0 23 13 42 31 42s31-19 31-42c0-20-12-34-31-34z"/><path class="ln" d="M46 60v5M74 60v5M61 62v13l-5 3M51 88c6 2.500 12 2.500 18 0"/>';
const FINGER = ['M38 88c-5-9-7-17-7-26a29 29 0 0 1 58 0c0 9-1 17-3 24', 'M47 95c-5-10-8-21-8-32a21 21 0 0 1 42 0c0 12-2 23-6 32', 'M58 99c-6-11-11-23-11-36a13 13 0 0 1 26 0c0 13-2 24-6 35', 'M67 86c1-7 1-14 1-23a8 8 0 0 0-16 0c0 9 2 18 6 27', 'M60 62c0 8 1 15 1 22'].map(d => `<path class="ln" pathLength="1" d="${d}"/>`).join('');
// 示範用的圖樣，不是真的條碼
const CODE = (() => { let s = 7, o = ''; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) { const eye = (x < 4 && y < 4) || (x > 8 && y < 4) || (x < 4 && y > 8); if (!eye && rnd() > .52) o += `<path d="M${34 + x * 4} ${34 + y * 4}h4v4h-4z"/>`; } return `<g class="qr">${o}${[[34, 34], [74, 34], [34, 74]].map(([x, y]) => `<path fill-rule="evenodd" d="M${x} ${y}h12v12h-12zM${x + 2.5} ${y + 2.5}v7h7v-7zM${x + 4.5} ${y + 4.5}h3v3h-3z"/>`).join('')}</g>`; })();
const SAY = { face: ['看著螢幕', '正在認你的臉', '認不出來，靠近一點再試'], finger: ['按住感應區', '正在讀指紋', '讀不清楚，擦一下手指再試'], code: ['把條碼放進框裡', '正在讀條碼', '讀不到，把螢幕調亮一點'] };
Curio.ui('verify', {
  props: { kind: 'face', label: '確認是你本人', other: '改用密碼' },
  css: `:host{--w:300px;text-align:center}.o{position:relative;width:152px;margin:0 auto}svg.d{display:block;width:100%;overflow:visible}.ln{fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;transition:opacity .2s}.qr{fill:currentColor;transition:opacity .2s}.fr{fill:none;stroke:color-mix(in srgb,var(--tint) 52%,transparent);stroke-width:3;stroke-linecap:round;transition:d .26s var(--ez),stroke .2s}.ring{fill:none;stroke:var(--ac);stroke-width:4;stroke-linecap:round;stroke-dasharray:0 1;transform:rotate(-90deg);transform-origin:60px 60px;opacity:0}.mark{fill:none;stroke-width:6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1}
.beam{position:absolute;left:14%;right:14%;top:20%;height:34%;opacity:0;pointer-events:none;border-bottom:2px solid var(--ac);background:linear-gradient(transparent,color-mix(in srgb,var(--ac) 26%,transparent));border-radius:8px 8px 0 0}.scan .beam{opacity:1;animation:v 1.5s ease-in-out infinite alternate}@keyframes v{from{transform:translateY(-40%)}to{transform:translateY(100%)}}.scan .ring{opacity:0}
.finger .beam{display:none}.finger.scan .ln:not(.mark){stroke-dasharray:1;animation:f 1.2s ease-in-out infinite alternate;animation-delay:calc(var(--n)*-.18s)}@keyframes f{from{stroke-dashoffset:.72;opacity:.45}to{stroke-dashoffset:0;opacity:1}}
.ok .ln:not(.mark),.ok .qr,.bad .ln:not(.mark),.bad .qr{opacity:.12}.ok .y,.bad .n{stroke-dashoffset:0;transition:stroke-dashoffset .3s var(--ez)}.y{stroke:var(--ok)}.n{stroke:var(--bad)}.ok .fr{stroke:var(--ok)}.bad .fr{stroke:var(--bad)}.bad .o{animation:s .34s}@keyframes s{25%{transform:translateX(-7px)}50%{transform:translateX(6px)}75%{transform:translateX(-3px)}}
.t{display:block;margin-top:12px;font-size:18px}.m{display:block;min-height:22px;margin-top:4px}.ok .m{color:var(--ok)}.bad .m{color:var(--bad)}.a{display:grid;gap:8px;margin-top:16px}`,
  html: el => { const k = SAY[el.p('kind')] ? el.p('kind') : 'face'; return `<div class="w ${k}"><div class="o"><svg class="d" viewBox="0 0 120 120" aria-hidden="true"><path class="fr" d="M10 34V22a12 12 0 0 1 12-12h12M86 10h12a12 12 0 0 1 12 12v12M110 86v12a12 12 0 0 1-12 12H86M34 110H22a12 12 0 0 1-12-12V86"/>${{ face: FACE, finger: FINGER, code: CODE }[k]}<path class="mark y ln" pathLength="1" d="m40 62 14 14 27-30"/><path class="mark n ln" pathLength="1" d="M60 38v28M60 80v.5"/></svg><i class="beam"></i></div><b class="t"></b><small class="m" role="status"></small><div class="a"><button class="b go" type="button">開始</button><button class="b q alt" type="button"></button></div></div>`; },
  mount() {
    const w = this.$('.w'), msg = this.$('.m'), go = this.$('.go'), alt = this.$('.alt'), k = SAY[this.p('kind')] ? this.p('kind') : 'face'; let tries = 0, turn = 0; this.$$('.finger .ln').forEach((p, i) => p.style.setProperty('--n', i)); Curio.steady(go, '取消', '再試一次', '再驗一次'); msg.textContent = SAY[k][0];
    const state = (s, text, key) => { w.className = `w ${k}${s ? ' ' + s : ''}`; if (text) msg.textContent = text; go.textContent = key; };
    this.reset = () => { turn++; tries = 0; this.wait?.stop(); this.wait = null; state('', SAY[k][0], '開始'); };
    this.start = async () => {
      if (w.classList.contains('scan')) return this.reset(); const id = ++turn; state('scan', '', '取消'); this.wait = Curio.waiting(this, msg, SAY[k][1]); let ok = false, why = '';
      try { ok = await (this.task ? this.task() : new Promise(r => this.later(() => r(tries > 0), 1700))); } catch (e) { why = /[\u4e00-\u9fff]/.test(e?.message) ? e.message : ''; }
      if (id !== turn) return; this.wait?.stop(); this.wait = null; if (ok) { navigator.vibrate?.(12); state('ok', '確認好了', '再驗一次'); tries = 0; return this.emit('done', { kind: k }); }
      tries++; navigator.vibrate?.([8, 60, 8]); state('bad', why || (tries > 2 ? `試了 ${tries} 次都不行${this.p('other') ? `，可以${this.p('other')}` : ''}` : SAY[k][2]), '再試一次'); this.emit('fail', { kind: k, tries });
    };
    go.onclick = this.start; alt.onclick = () => { this.reset(); this.emit('other'); };
  },
  update() { const k = SAY[this.p('kind')] ? this.p('kind') : 'face'; if (!this.$('.w').classList.contains(k)) return this.redraw(); this.$('.t').textContent = this.p('label'); const alt = this.$('.alt'); alt.textContent = this.p('other'); alt.hidden = !this.p('other'); }
});
})();
