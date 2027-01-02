// <curio-readalong text="…" lang-code="zh-TW">  朗讀跟讀；唸到哪個字哪個字就亮，點字可以從那裡開始；用瀏覽器內建語音
Curio.ui('readalong', {
  props: { text: '清晨的市場剛醒，魚販把冰倒進木箱，水聲蓋過了第一班公車。', rate: 1, 'lang-code': 'zh-TW' },
  css: `:host{--w:520px}.p{font-size:21px;line-height:1.85;margin-bottom:12px}.p span{border-radius:7px;padding:3px 1px;color:var(--mu);cursor:pointer;transition:color .25s,background-color .25s,box-shadow .25s}.p .d{color:var(--ink)}.p .n{color:var(--on);background:var(--ac);box-shadow:0 0 20px rgb(200 215 255/.8)}.r{display:flex;align-items:center;gap:12px}`,
  html: `<p class="p"></p><div class="r"><button class="b" type="button">朗讀</button><small role="status"></small></div>`,
  mount() {
    const p = this.$('.p'), b = this.$('.b'), say = t => { this.$('small').textContent = t; }, S = window.speechSynthesis; let t, on = false, u; const mark = i => [...p.children].forEach((s, k) => { s.classList.toggle('d', k < i); s.classList.toggle('n', k === i); }), stop = d => { on = false; clearInterval(t); if (u) { u.onend = u.onerror = u.onboundary = null; u = null; S?.cancel(); } b.textContent = '朗讀'; mark(d ? 1e9 : -1); }; this.reset = () => { stop(); };
    const play = from => { stop(); on = true; b.textContent = '停止'; const T = this.p('text'), lang = this.p('lang-code'); let i = from, heard = false; const walk = () => { clearInterval(t); t = this.every(() => { if (i >= T.length) return stop(true); mark(i++); }, 215 / this.p('rate')); }; mark(i); const v = S?.getVoices().some(v => v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase())); if (!v) { say('這台裝置沒有中文語音，只跑字幕'); return walk(); } say('點任何一個字，從那裡開始'); const me = u = new SpeechSynthesisUtterance(T.slice(from)); u.lang = lang; u.rate = this.p('rate'); u.onboundary = e => { heard = true; clearInterval(t); i = from + e.charIndex; mark(i); }; u.onend = () => stop(true); u.onerror = () => { if (on) { u = null; walk(); } }; u.onstart = () => this.later(() => { if (on && u === me && !heard) walk(); }, 500); S.speak(u); };
    b.onclick = () => on ? stop() : play(0); p.onclick = e => { const i = [...p.children].indexOf(e.target.closest('span')); if (i >= 0) play(i); }; S?.getVoices(); this.ends.push(() => stop());
  },
  update() { this.reset(); this.$('.p').innerHTML = [...this.p('text')].map(c => `<span>${Curio.esc(c)}</span>`).join(''); }
});
