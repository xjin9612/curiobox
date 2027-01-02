// <curio-ago time="2027-01-05T09:30:00+08:00"></curio-ago>  相對時間，放在一行字裡面用；剛剛、3 分鐘前、2 小時前、昨天 14:20、星期三 14:20，超過 days 天改成日期；滑過、聚焦或點一下看完整時間；自己更新，整頁共用一個計時器
// time 也可以給毫秒數，或 -3m、+2h、-1d 這種從放進頁面那一刻算起的；還沒到的寫「3 分鐘後」「明天 14:20」；hours="12" 用上午下午；zone 是時區，不寫就用這台裝置的；Curio.ago.say(時刻, { now, days, zone, twelve }) 回傳 [那句話, 還有幾毫秒會變]
(() => {
  const D = Curio.dates, M = 6e4, H = 36e5, read = v => { const s = String(v ?? '').trim(), q = s.match(/^([+-])(\d+)([mhd])$/); if (q) return Date.now() + (q[1] === '-' ? -1 : 1) * q[2] * { m: M, h: H, d: 24 * H }[q[3]]; const n = /^-?\d{9,}$/.test(s) ? +s : /^\d{4}-\d\d-\d\d$/.test(s) ? +D.real(...s.split('-').map(Number)) : /^\d{4}[-/]\d|^[a-z]{3},? .*\d{4}/i.test(s) ? Date.parse(s) : NaN; return Number.isFinite(n) && n ? n : null; }, zoned = z => { try { new Intl.DateTimeFormat('en', { timeZone: z }); return z; } catch { return ''; } };
  // 換成那個時區牆上的時鐘；只拿來看年月日時分，不當時刻用
  const wall = (ms, zone) => zone ? new Date(ms + (D.shift(ms, zone) + new Date(ms).getTimezoneOffset()) * M) : new Date(ms), clock = (d, twelve, seconds) => D.clock([d.getHours(), d.getMinutes(), d.getSeconds()], { twelve, seconds });
  const say = (time, { now = Date.now(), days = 7, zone = '', twelve = false } = {}) => {
    const gap = now - time, past = gap >= 0, far = Math.abs(gap), a = wall(time, zone), b = wall(now, zone), k = Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5), end = past ? '前' : '後', left = 864e5 - ((b.getHours() * 60 + b.getMinutes()) * 60 + b.getSeconds()) * 1000 - b.getMilliseconds(), next = step => past ? step - far % step : far % step + 1;
    if (far < M) return [past ? '剛剛' : '馬上', past ? M - far : far + 1]; if (far < H) return [`${Math.floor(far / M)} 分鐘${end}`, next(M)]; if (!k) return [`${Math.floor(far / H)} 小時${end}`, Math.min(next(H), left)];
    const near = { 1: '昨天', 2: '前天', '-1': '明天', '-2': '後天' }[k]; if (Math.abs(k) < days && (near || Math.abs(k) < 7)) return [`${near || `星期${'日一二三四五六'[a.getDay()]}`} ${clock(a, twelve)}`, left]; return [`${a.getFullYear() === b.getFullYear() ? '' : `${a.getFullYear()}/`}${a.getMonth() + 1}/${a.getDate()}`, left];
  };
  const full = (time, zone, twelve) => { const d = wall(time, zone); return `${D.long(d)} ${clock(d, twelve, true)}${zone ? ` UTC${D.offset(D.shift(time, zone))}` : ''}`; };
  Curio.ago = { read, say, full: (t, { zone = '', twelve = false } = {}) => full(t, zone, twelve) };
  Curio.ui('ago', {
    solid: true, props: { time: '', days: 7, zone: '', hours: 24 },
    css: `:host{display:inline-block;width:auto;max-width:none;font:inherit;line-height:inherit;vertical-align:baseline;color:inherit}:host::before{display:none}button{position:relative;min-height:0;padding:0;border:0;background:none;font:inherit;color:inherit;text-decoration:underline dotted 1px color-mix(in srgb,currentColor 50%,transparent);text-underline-offset:4px;white-space:nowrap;cursor:help;touch-action:manipulation}button::after{content:"";position:absolute;inset:50% auto auto 50%;width:max(100%,44px);height:44px;translate:-50% -50%}button:hover{text-decoration-color:currentColor}#t{padding:8px 12px;border-radius:12px;font-size:14px;line-height:1.45;font-variant-numeric:tabular-nums;color:var(--ink);pointer-events:none}`,
    html: `<button type="button" data-see aria-describedby="t"><time></time></button><span id="t" popover="manual" role="tooltip"></span>`,
    mount() {
      const b = this.$('button'), t = this.$('time'), tip = this.$('#t'); let wait = 0, stuck = false; const show = () => { clearTimeout(wait); if (tip.textContent) Curio.place(b, tip); }, hide = () => { clearTimeout(wait); stuck = false; if (tip.matches(':popover-open')) tip.hidePopover(); }, open = () => tip.matches(':popover-open');
      this.tick = () => { const at = this.at, twelve = +this.p('hours') === 12, zone = this.p('zone') && zoned(this.p('zone')); if (at === null) { t.textContent = '時間不明'; tip.textContent = ''; return 36e5; } const [text, left] = say(at, { days: this.p('days'), zone, twelve }), long = full(at, zone, twelve); if (t.textContent !== text) t.textContent = text; if (tip.textContent !== long) { tip.textContent = long; t.dateTime = new Date(at).toISOString(); } return left; };
      b.onpointerenter = e => { if (e.pointerType === 'mouse') wait = this.later(show, 280); }; b.onpointerleave = e => { if (e.pointerType === 'mouse' && !stuck) hide(); }; b.onfocus = () => { if (b.matches(':focus-visible')) show(); }; b.onblur = hide; b.onclick = () => { if (stuck) hide(); else { show(); stuck = open(); } }; b.onkeydown = e => { if (e.key === 'Escape' && open()) { e.stopPropagation(); hide(); } };
      this.listen(document, 'pointerdown', e => { if (stuck && !e.composedPath().includes(this)) hide(); });
    },
    update() { const s = this.p('time'); if (s === this.had && this.beating) { this.tick(); return; } this.had = s; this.at = s === '' && !this.hasAttribute('time') ? this.at ?? Date.now() - 3 * M : read(s); if (this.beating) this.tick(); else { this.beating = true; this.ends.push(() => { this.beating = false; }); Curio.beat(this, () => this.tick()); } }
  });
})();
