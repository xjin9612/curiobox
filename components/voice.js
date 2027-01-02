// <curio-voice wait="2" review>  語音輸入；停頓時倒數，再開口就取消倒數；寫 review 時停止後不直接送，先處理、裁掉頭尾、聽過再送
// 按下開始會發 start，接上麥克風後把音量 0 到 1 寫進 el.level，並把 note 換成自己的說明；el.process = async () => 音檔網址，停止後等它做完，播放時就放這個檔案；事件 send，review 時 detail 有 from、to（秒）、seconds；事件 redo
Curio.ui('voice', {
  solid: true,
  props: { wait: 2, review: false, note: '波形是模擬的，沒有使用麥克風' },
  css: `:host{text-align:center}.card{padding:16px}.v{position:relative;height:72px}canvas{display:block;width:100%;height:100%}p{min-height:24px;margin:8px 0 12px}small{display:block;margin-top:8px}
.r{display:flex;align-items:center;justify-content:center;gap:12px;min-height:64px}.m{width:64px;height:64px;padding:0;border-radius:50%}.m svg.i{width:26px;height:26px}.m .swap svg:nth-child(2){fill:currentColor}.rec .m{--ac:var(--bad)}.side{min-width:88px;transition:opacity .16s,translate .18s var(--ez),visibility .18s}.card:not(.trim) .side{opacity:0;visibility:hidden}.card:not(.trim) .side:first-child{translate:24px}.card:not(.trim) .side:last-child{translate:-24px}
.hd{position:absolute;top:-4px;bottom:-4px;width:44px;margin-inline-start:-22px;padding:0;border:0;background:none;cursor:ew-resize;touch-action:none;visibility:hidden}.trim .hd{visibility:visible}.hd::before{content:"";position:absolute;left:20px;top:0;bottom:0;width:4px;border-radius:2px;background:var(--ac)}.hd::after{content:"";position:absolute;left:14px;top:50%;width:16px;height:24px;margin-top:-12px;border-radius:8px;background:var(--ac);box-shadow:var(--lift);transition:scale .16s var(--ez)}.hd:active::after{scale:1.15}.hd:focus-visible{outline-offset:-6px}`,
  html: `<div class="card"><div class="v"><canvas aria-hidden="true"></canvas><button class="hd" type="button" role="slider" aria-label="從哪裡開始"></button><button class="hd" type="button" role="slider" aria-label="到哪裡結束"></button></div><p role="status">按下開始</p><div class="r"><button class="b q side re" type="button">重錄</button><button class="b m" type="button" aria-label="開始說話">${Curio.swap([Curio.icon('mic'), Curio.icon('M7 7h10v10H7z'), Curio.icon('up')])}</button><button class="b q side pl" type="button">播放</button></div><small></small></div>`,
  mount() {
    const cv = this.$('canvas'), c = cv.getContext('2d'), say = this.$('p'), box = this.$('.card'), m = this.$('.m'), pl = this.$('.pl'), [ha, hb] = this.$$('.hd'), N = 44, STEP = .05, f = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    let mode = 'idle', bars = Array(N).fill(0), take = [], t0 = 0, quiet = 0, step = 0, turn = 0, a = 0, b = 1, head = null, wait = null, sound = null, whole = null, mix = 0;
    Curio.steady(pl, '停止'); const long = () => take.length * STEP, tell = x => { if (say.textContent !== x) say.textContent = x; };
    const set = (k, x) => { mode = k; box.className = `card ${k}`; const rec = k === 'rec', trim = k === 'trim'; m.setAttribute('aria-label', rec ? this.p('review') ? '停止錄音' : '停止並送出' : trim ? '送出這一段' : '開始說話'); m.disabled = k === 'busy'; Curio.swap(m.firstElementChild, rec ? 1 : trim ? 2 : 0); if (x !== undefined) tell(x); this.anim?.wake(); };
    const quietly = () => { head = null; sound?.pause(); pl.textContent = '播放'; };
    // 兩端最少留半秒，拖過頭時把手停住
    const cut = (x, y, how) => { const least = Math.min(1, .5 / (long() || 1)); a = Curio.clamp(x, 0, 1 - least); b = Curio.clamp(y, a + least, 1); if (how === 'b') a = Math.min(a, b - least); for (const [h, v] of [[ha, a], [hb, b]]) { h.style.insetInlineStart = `${v * 100}%`; h.setAttribute('aria-valuemin', 0); h.setAttribute('aria-valuemax', +long().toFixed(1)); h.setAttribute('aria-valuenow', +(v * long()).toFixed(1)); h.setAttribute('aria-valuetext', `${(v * long()).toFixed(1)} 秒`); } tell(`${((b - a) * long()).toFixed(1)} 秒${a > 0 || b < 1 ? `，原本 ${long().toFixed(1)} 秒` : '，拖兩端裁掉不要的'}`); this.anim?.wake(); };
    const send = () => { const d = this.p('review') ? { from: +(a * long()).toFixed(2), to: +(b * long()).toFixed(2), seconds: +((b - a) * long()).toFixed(2) } : {}; quietly(); set('idle', '已送出'); this.emit('send', d); };
    const start = () => { turn++; take = []; bars = Array(N).fill(0); t0 = quiet = step = 0; whole = null; sound = null; set('rec', '正在聽'); this.emit('start', {}); };
    // 錄完先把整段波形收進畫面，處理好再出現把手
    const stop = async () => {
      if (!this.p('review')) return send(); const id = ++turn; if (!take.length) return set('idle', '太短了，再說一次');
      whole = Array.from({ length: N }, (_, i) => { const x = Math.floor(i / N * take.length), y = Math.max(x + 1, Math.floor((i + 1) / N * take.length)); return Math.max(...take.slice(x, y)); }); mix = 0; set('busy'); wait = Curio.waiting(this, say, '正在處理錄音');
      try { const [url] = await Promise.all([this.process?.(), new Promise(r => this.later(r, 600))]); if (id !== turn) return; if (url) { sound = new Audio(url); sound.onended = quietly; } } catch { if (id === turn) { wait.stop(''); set('idle', '錄音沒有處理成功，再錄一次'); } return; }
      wait.stop(''); set('trim'); cut(0, 1); m.focus({ preventScroll: true });
    };
    m.onclick = () => mode === 'rec' ? stop() : mode === 'trim' ? send() : mode === 'idle' && start();
    this.$('.re').onclick = () => { quietly(); this.emit('redo', {}); start(); m.focus({ preventScroll: true }); };
    pl.onclick = () => { if (head !== null) return quietly(); head = a; pl.textContent = '停止'; if (sound) { sound.currentTime = a * long(); sound.play().catch(quietly); } this.anim.wake(); };
    [ha, hb].forEach((h, i) => { let from = 0; Curio.drag(h, { start: () => { quietly(); from = i ? b : a; h.focus({ preventScroll: true }); }, move: (e, dx) => { const v = from + dx / cv.clientWidth; i ? cut(a, v) : cut(Math.min(v, b - Math.min(1, .5 / long())), b); } }); h.onkeydown = e => { const d = { ArrowLeft: -.1, ArrowDown: -.1, ArrowRight: .1, ArrowUp: .1, PageDown: -1, PageUp: 1 }[e.key], v = e.key === 'Home' ? 0 : e.key === 'End' ? 1 : d ? (i ? b : a) + d / long() : null; if (v === null) return; e.preventDefault(); quietly(); i ? cut(a, v) : cut(Math.min(v, b - Math.min(1, .5 / long())), b); }; });
    this.anim = Curio.loop(this, (_, dt) => {
      const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w) return false; if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      if (mode === 'rec') {
        t0 += dt; step += dt; const over = this.p('review') ? '停止' : '送出';
        // 沒有接上真正的音量時，模擬講 2.6 秒、停一下、再講
        const live = this.level ?? (t0 < 2.6 || (t0 > 3.8 && t0 < 5.6) ? .35 + .65 * Math.abs(Math.sin(t0 * 7.3) * Math.sin(t0 * 2.9 + 1)) : 0);
        if (live > .06) { quiet = 0; tell(this.p('review') && t0 >= 1 ? `正在聽・${f(t0)}` : '正在聽'); } else { quiet += dt; const left = Math.ceil(this.p('wait') - quiet); if (left <= 0) stop(); else if (quiet > .4) tell(`${left} 秒後${over}，繼續說就會取消`); }
        while (step > STEP) { step -= STEP; take.push(live); bars.push(live); bars.shift(); }
      } else if (whole) { mix = Curio.calm.matches ? 1 : Math.min(1, mix + dt * 3); } else { bars.push(0); bars.shift(); }
      if (head !== null) { head = sound ? sound.currentTime / long() : head + dt / long(); if (head >= b) quietly(); }
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); const s = w / N, k = mix * mix * (3 - 2 * mix), hot = mode === 'rec', P = Curio.light(this) ? ['#c4362c', '#1d5fc7', '#26314e'] : ['#ffa69e', '#9cc4ff', '#eceff5'], now = whole ? bars.map((x, i) => x + (whole[i] - x) * k) : bars;
      now.forEach((x, i) => { const mid = (i + .5) / N, out = mode === 'trim' && (mid < a || mid > b), y = Math.max(4, x * (h - 6)); c.fillStyle = hot ? P[0] : head !== null && mid <= head && mid >= a ? P[1] : P[2]; c.globalAlpha = out ? .2 : whole ? .45 + .55 * k : .35 + .65 * i / N; c.beginPath(); c.roundRect(i * s + s * .2, (h - y) / 2, s * .6, y, s * .3); c.fill(); });
      if (head !== null) { c.globalAlpha = 1; c.fillStyle = P[2]; c.fillRect(head * w - 1, 0, 2, h); }
      return mode === 'rec' || head !== null || (whole ? mix < 1 : bars.some(Boolean));
    }); this.ends.push(quietly);
  },
  update() { this.$('small').textContent = this.p('note'); }
});
