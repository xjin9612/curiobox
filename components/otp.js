// <curio-otp length="6">  驗證碼；整串貼上會一格一格落下，錯誤時只清空重填；可把 el.check 設成驗證函式；事件 complete；resend 秒後才能再寄一次，有寫 name 時重新整理後接著數，el.resend = async () => 真的寄出，事件 resend；resend="0" 就不顯示
Curio.ui('otp', {
  form: el => el.$('input').value,
  props: { length: 6, resend: 60 },
  css: `:host{text-align:center}.w{position:relative;display:grid;grid-template-columns:repeat(var(--n),1fr);gap:8px}input{position:absolute;inset:0;width:100%;height:100%;opacity:0;z-index:1;font-size:16px}b{display:grid;place-items:center;height:62px;border:1.5px solid var(--ed);border-radius:12px;background:var(--sf);font-size:26px;overflow:hidden}input:focus~.at{outline:3px solid var(--ac);outline-offset:1px}b span{animation:d .3s var(--ez) both;animation-delay:var(--d)}@keyframes d{from{transform:translateY(-34px);opacity:0}}.no{animation:s .35s}@keyframes s{25%{transform:translateX(-8px)}50%{transform:translateX(7px)}75%{transform:translateX(-4px)}}small{display:block;margin-top:16px}.re{display:inline-grid;margin-top:8px;font-weight:600}.re span{grid-area:1/1}.re:disabled{color:var(--mu);font-weight:400}`,
  html: `<div class="w"><input inputmode="numeric" autocomplete="one-time-code" aria-label="驗證碼"></div><small role="status">示範的驗證碼是 246810</small><button class="b q re" type="button"></button>`,
  mount() {
    this.fill = v => { this.$('input').value = v ?? ''; this.draw(); };
    this.flaw = () => { const n = this.p('length') - this.$('input').value.length; return this.$('input').value && n > 0 ? `還差 ${n} 位` : ''; };
    const i = this.$('input'), w = this.$('.w'), say = this.$('small'); let old = '';
    this.draw = () => { const n = this.p('length'), v = i.value = i.value.replace(/\D/g, '').slice(0, n); w.style.setProperty('--n', n); this.$$('b').forEach(b => b.remove()); w.insertAdjacentHTML('beforeend', Array.from({ length: n }, (_, k) => `<b class="${k === Math.min(v.length, n - 1) ? 'at' : ''}">${v[k] ? (v[k] !== old[k] ? `<span style="--d:${Math.max(0, k - old.length) * 55}ms">${v[k]}</span>` : v[k]) : ''}</b>`).join('')); old = v; };
    // 記下什麼時候寄的，用實際時間算還要多久
    const re = this.$('.re'), KEY = `curiobox-otp:${this.getAttribute('name')}`, kept = this.hasAttribute('name'), gap = () => this.p('resend') * 1000; let sent = Date.now(), busy = false; if (kept) try { const was = +sessionStorage.getItem(KEY); if (was && Date.now() - was < gap()) sent = was; } catch {}
    const mark = () => { if (kept) try { sessionStorage.setItem(KEY, sent); } catch {} }; mark();
    this.count = () => { re.hidden = !(gap() > 0); const s = Math.ceil((sent + gap() - Date.now()) / 1000); re.disabled = busy || s > 0; const text = busy ? '正在寄' : s > 0 ? `沒收到？${s} 秒後可以再寄` : '再寄一次'; if (re.textContent !== text) re.textContent = text; }; Curio.steady(re, '沒收到？00 秒後可以再寄', `沒收到？${'0'.repeat(String(this.p('resend')).length)} 秒後可以再寄`); const t = setInterval(this.count, 500); this.ends.push(() => clearInterval(t));
    re.onclick = async () => { busy = true; this.count(); try { await this.resend?.(); sent = Date.now(); mark(); i.value = ''; old = ''; this.draw(); say.textContent = '新的驗證碼寄出了，舊的不能用了'; this.emit('resend', {}); i.focus({ preventScroll: true }); } catch { say.textContent = '沒有寄出去，請再試一次'; } busy = false; this.count(); };
    i.oninput = () => { this.draw(); const n = this.p('length'); if (i.value.length < n) { say.textContent = `還差 ${n - i.value.length} 位`; return; } const v = i.value, ok = this.check ? this.check(v) : v === '246810'; this.later(() => { if (i.value !== v) return; if (ok) { say.textContent = '驗證成功'; this.emit('complete', { value: v }); } else { say.textContent = '不對，已清空，請再輸入一次'; w.classList.remove('no'); w.offsetWidth; w.classList.add('no'); i.value = ''; old = ''; this.draw(); } }, 420); };
  },
  update() { this.draw(); this.count(); }
});
