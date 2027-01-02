// <curio-timepicker label="會議時間" value="09:30:00" seconds step="1" hours="12">  時間選擇器；滾輪轉到想要的時間，也能直接打字：930、14:35、下午2:30、2:30pm；hours 是 24（預設）或 12 小時制；值固定是 24 小時的 '09:30:00'；step 是分與秒一格跳多少；brief 只留滾輪；要先載入 wheel.js
// 事件 change，detail.value、detail.parts（h、m、s）；el.labels = { label, hint }
Curio.ui('timepicker', {
  form: el => el.p('value'),
  props: { label: '會議時間', value: '09:30:00', seconds: false, step: 1, hours: 24 },
  css: `:host{--w:320px}.w{display:grid;gap:12px}.lbl{color:var(--mu);font-size:14px}.raw{width:100%;height:46px;padding:0 16px;border:1px solid var(--ed);border-radius:12px;background:var(--sf);font-size:18px;font-weight:650;letter-spacing:.02em}.raw[aria-invalid=true]{border-color:var(--bad)}curio-wheel{max-width:none;width:100%}.st{display:block;min-height:21px;font-size:14px;color:var(--mu)}.st.err{color:var(--bad)}:host([brief]) :is(.lbl,.raw,.st){display:none!important}`,
  html: `<div class="w"><label class="lbl" for="tp-raw"></label><input id="tp-raw" class="raw" type="text" autocomplete="off" spellcheck="false"><curio-wheel plain loop label="" value=""></curio-wheel><small class="st" role="status" aria-live="polite"></small></div>`,
  mount() {
    const lbl = this.$('.lbl'), raw = this.$('.raw'), st = this.$('.st'), wheel = this.$('curio-wheel'), T = Curio.dates, pad = n => String(n).padStart(2, '0'), BAD = '請輸入 00:00 到 23:59，例如 930'; let state = [9, 30, 0], typing = false, err = '', made = '';
    const twelve = () => +this.p('hours') === 12, step = () => Curio.clamp(Math.round(this.p('step')) || 1, 1, 30), HINT = () => twelve() ? '可以打 230 或「下午2:30」' : '可以打 930 或 14:35', show = () => T.clock(state, { seconds: this.p('seconds'), twelve: twelve() });
    const value = () => `${pad(state[0])}:${pad(state[1])}${this.p('seconds') ? `:${pad(state[2])}` : ''}`, tell = why => { err = why; st.textContent = why || (this.labels?.hint ?? HINT()); st.classList.toggle('err', !!why); raw.setAttribute('aria-invalid', String(!!why)); this.tally?.(); }; this.flaw = () => err;
    // 一格跳 5 分時，打字打出來的 32 分也要轉得到
    const list = n => [...new Set([...Array.from({ length: Math.ceil(60 / step()) }, (_, i) => i * step()), n])].sort((a, b) => a - b).map(pad);
    const turn = () => {
      const [h, m, s] = state, half = twelve(), items = [...(half ? [['時段', ['上午', '下午']], ['時', Array.from({ length: 12 }, (_, i) => pad(i || 12))]] : [['時', Array.from({ length: 24 }, (_, i) => pad(i))]]), ['分', list(m)], ...(this.p('seconds') ? [['秒', list(s)]] : [])], now = [...(half ? [h < 12 ? '上午' : '下午', pad(h % 12 || 12)] : [pad(h)]), pad(m), ...(this.p('seconds') ? [pad(s)] : [])].join(), key = JSON.stringify(items);
      wheel.setAttribute('value', now); if (key !== made) { made = key; wheel.items = items; }
    };
    const paint = () => { if (!typing) raw.value = this.p('value') || err ? show() : ''; turn(); }, commit = next => { state = next; typing = false; this.setAttribute('value', value()); tell(''); paint(); const [h, m, s] = state; this.emit('change', { value: value(), parts: { h, m, s } }); };
    const apply = () => { const { time: t, why } = T.hear(raw.value); if (!t) { tell(why || BAD); return false; } if (!this.p('seconds')) t[2] = 0; if (t.join() === state.join() && this.p('value')) { typing = false; tell(''); paint(); } else commit(t); return true; };
    raw.oninput = () => { typing = true; if (err) tell(''); }; raw.onblur = () => { if (typing) apply(); };
    raw.onkeydown = e => {
      if (Curio.typing(e)) return; if (e.key === 'Enter') { if (!apply()) e.preventDefault(); raw.select(); } else if (e.key === 'Escape' && (typing || err)) { e.preventDefault(); typing = false; tell(''); raw.value = show(); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); const at = raw.value.slice(0, raw.selectionStart ?? 0).split(':').length - 1, way = e.key === 'ArrowUp' ? 1 : -1, t = [...state], n = [24, 60, 60][at]; t[at] = (t[at] + way * (at ? step() : 1) + n) % n; const p = raw.selectionStart; commit(t); raw.setSelectionRange(p, p); }
    };
    wheel.addEventListener('change', e => { e.stopPropagation(); const v = [...e.detail.value], late = twelve() ? v.shift() === '下午' : null; let h = +v[0]; if (late !== null) h = h % 12 + (late ? 12 : 0); commit([h, +v[1], +(v[2] || 0)]); });
    this.sync = () => {
      const title = this.labels?.label ?? this.p('label'), t = T.time(this.p('value')); lbl.textContent = title; wheel.setAttribute('aria-label', title); wheel.update?.(); raw.placeholder = twelve() ? '例如 下午 02:30' : '例如 14:35'; Curio.room(this, st, this.labels?.hint ?? HINT(), BAD, T.hear('晚上2:30').why); if (typing) return; if (t) state = t; tell(''); paint();
    };
  },
  update() { this.sync(); }
});
