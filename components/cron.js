// <curio-cron>  排程輸入；5 欄 Cron 表達式與常用快捷雙向同步，即時翻譯中文並推算未來 3 次執行時間；props: value；事件 change，detail 有 expr、valid、summary、next
Curio.ui('cron', {
  form: el => el.$('input').value.trim().replace(/\s+/g, ' '),
  props: { value: '0 9 * * 1-5' },
  css: `:host{--w:560px}.pre{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}.pre button{min-height:44px;padding:0 12px;border:1px solid var(--ln);border-radius:99px;background:var(--sf);color:var(--ink);font-size:13px}.pre button[aria-pressed=true]{background:var(--ac);border-color:var(--ac);color:var(--on);-webkit-text-stroke:.35px}
.inprow{display:flex;gap:8px;align-items:center}.inprow input{flex:1;min-width:0;min-height:48px;padding:0 16px;border:1px solid var(--ln);border-radius:12px;background:var(--deep);color:var(--ink);font:600 17px/1 ui-monospace,Consolas,monospace;letter-spacing:.08em}.inprow input:focus{outline:2px solid var(--ac);outline-offset:1px}.inprow input.err{border-color:var(--bad)}
.cols{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:8px 0 12px;font-size:12px;color:var(--mu);text-align:center}.sum{padding:12px 12px;border-radius:12px;background:var(--sf);border:1px solid var(--ln);font-size:14px;margin-bottom:12px}.sum.err{border-color:color-mix(in srgb,var(--bad) 55%,transparent);color:var(--bad)}
.next small{display:block;margin-bottom:8px;font-size:13px;color:var(--mu)}.next ul{border:1px solid var(--ln);border-radius:12px;background:var(--sf)}.next li+li{border-top:1px solid var(--ln)}.next li{padding:8px 12px;font:13px/1.4 ui-monospace,Consolas,monospace;font-variant-numeric:tabular-nums}`,
  html: el => `<div class="pre" role="group" aria-label="常用排程"><button type="button" data-e="0 * * * *">每小時</button><button type="button" data-e="0 9 * * *">每天 09:00</button><button type="button" data-e="0 9 * * 1-5">平日 09:00</button><button type="button" data-e="0 10 * * 1">每週一</button><button type="button" data-e="0 8 1 * *">每月 1 日</button></div><div class="inprow"><input type="text" value="${Curio.esc(el.p('value'))}" aria-label="Cron 表達式" spellcheck="false" autocomplete="off"></div><div class="cols" aria-hidden="true"><span>分 0–59</span><span>時 0–23</span><span>日 1–31</span><span>月 1–12</span><span>週 0–7</span></div><div class="sum" role="status"></div><div class="next"><small>接下來 3 次執行時間</small><ul></ul></div>`,
  mount() {
    this.fill = v => { inp.value = v ?? ''; sync(false); };
    this.flaw = () => inp.value.trim() && this.$('.sum').classList.contains('err') ? this.$('.sum').textContent : '';
    const inp = this.$('input'), sum = this.$('.sum'), ul = this.$('ul'), esc = Curio.esc;
    const LIMITS = [[0, 59, '分鐘'], [0, 23, '小時'], [1, 31, '日期'], [1, 12, '月份'], [0, 7, '星期']];
    const WDAY = ['日', '一', '二', '三', '四', '五', '六'];
    const parsePart = (raw, min, max, label) => {
      const set = new Set();
      for (const seg of raw.split(',')) {
        const m = seg.match(/^(\*|\d+-\d+|\d+)(?:\/(\d+))?$/);
        if (!m) return { err: `「${label}」格式錯誤：${seg}` };
        const step = m[2] ? Number(m[2]) : 1;
        if (step <= 0) return { err: `「${label}」間隔必須大於 0` };
        let a = min, b = max;
        if (m[1] !== '*') {
          if (m[1].includes('-')) { [a, b] = m[1].split('-').map(Number); }
          else { a = Number(m[1]); b = m[2] ? max : a; }
        }
        if (a < min || b > max || a > b) return { err: `「${label}」超出範圍（${min}–${max}）` };
        for (let v = a; v <= b; v += step) set.add(v);
      }
      if (max === 7 && set.has(7)) set.add(0);
      return { set };
    };
    const describe = (parts) => {
      const [mi, hr, dom, mon, dow] = parts;
      const monTxt = mon === '*' ? '' : `每年 ${mon} 月`;
      const domTxt = dom === '*' ? '' : `${dom} 日`;
      const dowTxt = dow === '*' ? '' : dow === '1-5' ? '週一至週五' : `週 ${dow}`, days = domTxt && dowTxt ? `${domTxt}或${dowTxt}` : domTxt || dowTxt;
      const timeTxt = hr === '*' && mi === '0' ? '每小時整點' : hr === '*' && mi.startsWith('*/') ? `每隔 ${mi.slice(2)} 分鐘` : hr === '*' ? `每小時第 ${mi} 分` : `${hr.padStart(2, '0')}:${mi.padStart(2, '0')}`;
      return [monTxt, days, timeTxt].filter(Boolean).join(' ') + ' 執行';
    };
    const pad = n => String(n).padStart(2, '0');
    const calcNext = (sets, eitherDay) => {
      const out = [];
      const cur = new Date(); cur.setSeconds(0, 0); cur.setMinutes(cur.getMinutes() + 1);
      const end = new Date(cur); end.setFullYear(end.getFullYear() + 5);
      // 日期與星期都有指定時，cron 的規則是任一符合就執行
      const fits = () => { const a = sets[2].has(cur.getDate()), b = sets[4].has(cur.getDay()); return eitherDay ? a || b : a && b; };
      while (cur < end && out.length < 3) {
        if (!sets[3].has(cur.getMonth() + 1)) { cur.setMonth(cur.getMonth() + 1, 1); cur.setHours(0, 0, 0, 0); continue; }
        if (!fits()) { cur.setDate(cur.getDate() + 1); cur.setHours(0, 0, 0, 0); continue; }
        if (!sets[1].has(cur.getHours())) { cur.setHours(cur.getHours() + 1, 0, 0, 0); continue; }
        if (!sets[0].has(cur.getMinutes())) { cur.setMinutes(cur.getMinutes() + 1, 0, 0); continue; }
        out.push(`${cur.getFullYear()}/${pad(cur.getMonth() + 1)}/${pad(cur.getDate())} (週${WDAY[cur.getDay()]}) ${pad(cur.getHours())}:${pad(cur.getMinutes())}`);
        cur.setMinutes(cur.getMinutes() + 1, 0, 0);
      }
      return out;
    };
    // 還沒有結果時留三行空位，打字途中下面的東西才不會動
    const dash = (rows = []) => { ul.innerHTML = rows.map(r => `<li>${r}</li>`).join('') + '<li aria-hidden="true">—</li>'.repeat(3 - rows.length); }, COUNT = '請輸入 5 個欄位（分 時 日 月 週），以空白分隔';
    Curio.room(this, sum, COUNT); const sync = (fire) => {
      const expr = inp.value.trim().replace(/\s+/g, ' ');
      this.$$('.pre button').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === expr));
      const parts = expr.split(' ');
      if (!expr) { inp.classList.remove('err'); sum.className = 'sum'; sum.textContent = '還沒設定時間'; dash(); if (fire) this.emit('change', { expr, valid: false, summary: '', next: [] }); return; }
      if (parts.length !== 5) {
        inp.classList.add('err'); sum.className = 'sum err'; sum.textContent = COUNT;
        dash(); if (fire) this.emit('change', { expr, valid: false, summary: '', next: [] }); return;
      }
      const parsed = parts.map((p, i) => parsePart(p, LIMITS[i][0], LIMITS[i][1], LIMITS[i][2]));
      const bad = parsed.find(x => x.err);
      if (bad) {
        inp.classList.add('err'); sum.className = 'sum err'; sum.textContent = bad.err;
        dash(); if (fire) this.emit('change', { expr, valid: false, summary: '', next: [] }); return;
      }
      const summary = describe(parts), next = calcNext(parsed.map(p => p.set), parts[2] !== '*' && parts[4] !== '*');
      inp.classList.remove('err'); sum.className = 'sum'; sum.textContent = `說明：${summary}`;
      const rows = next.length ? next.map(esc) : ['未來 5 年內沒有符合的日期']; dash(rows);
      if (fire) this.emit('change', { expr, valid: true, summary, next });
    };
    this.$('.pre').onclick = e => {
      const b = e.target.closest('[data-e]'); if (!b) return;
      inp.value = b.dataset.e; sync(true);
    };
    inp.oninput = () => sync(true);
    sync(false);
  }
});
