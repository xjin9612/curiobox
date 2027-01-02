// <curio-merge>  衝突合併器；逐區選擇採用我方、對方或兩者保留，即時預覽合併結果；el.items = [[區塊名稱, 我方程式, 對方程式], …]；事件 resolve，detail 有 choices、result
// 給一般人用（加 people，或資料這樣寫）：el.items = [[欄位, { who, when, value }, { who, when, value }], …]，二選一、不預選，沒選的那份留著可以換回來；detail 有 values、kept
(() => {
const PAIR = function () {
  const D = this.items || [['集合時間', { who: '林書安', when: '十分鐘前', value: '早上七點，捷運站 2 號出口' }, { who: '周子維', when: '三分鐘前', value: '早上八點，捷運站 2 號出口' }], ['要帶的東西', { who: '林書安', when: '十分鐘前', value: '水、雨衣' }, { who: '周子維', when: '三分鐘前', value: '水、雨衣、頭燈' }]];
  const list = this.$('.list'), st = this.$('.st'), esc = Curio.esc, pick = D.map(() => -1); this.$('.lbl').remove(); this.$('.out').remove(); list.classList.add('who');
  // 兩邊不一樣的那一段標出來
  const diff = (a, b) => { const A = [...String(a ?? '')], B = [...String(b ?? '')]; let i = 0, j = 0; while (i < A.length && A[i] === B[i]) i++; while (j < A.length - i && j < B.length - i && A.at(-1 - j) === B.at(-1 - j)) j++; const mid = A.slice(i, A.length - j).join(''); return `${esc(A.slice(0, i).join(''))}${mid ? `<mark>${esc(mid)}</mark>` : ''}${esc(A.slice(A.length - j).join(''))}`; };
  list.innerHTML = D.map(([n, ...V], i) => `<section class="hunk" data-i="${i}"><h3 id="f${i}">${esc(n)}</h3><div class="two" role="radiogroup" aria-labelledby="f${i}">${V.slice(0, 2).map((v, k) => `<button class="ver" type="button" role="radio" aria-checked="false" tabindex="${k ? -1 : 0}"><span class="av" aria-hidden="true"><span>${esc([...String(v.who ?? '？')][0])}</span>${Curio.icon('check')}</span><span><b>${esc(v.who ?? '不知道是誰')}</b><small>${esc(v.when ?? '')}改的</small></span><span class="val">${v.value === '' || v.value === undefined || v.value === null ? '（刪掉了）' : diff(v.value, V[1 - k]?.value)}</span></button>`).join('')}</div><p class="keep" role="status"></p></section>`).join('');
  const draw = fire => { const left = pick.filter(x => x < 0).length; st.className = 'st' + (left ? '' : ' done'); st.textContent = !D.length ? '沒有要選的' : left ? `兩個人同時改了，還有 ${left} 個地方要選` : '都選好了'; D.forEach(([, ...V], i) => { const h = list.children[i], B = [...h.querySelectorAll('.ver')]; h.classList.toggle('picked', pick[i] >= 0); B.forEach((b, k) => { b.setAttribute('aria-checked', pick[i] === k); b.tabIndex = pick[i] < 0 ? (k ? -1 : 0) : pick[i] === k ? 0 : -1; }); h.querySelector('.keep').textContent = pick[i] < 0 ? '' : `${V[1 - pick[i]].who}的版本先留著，點它就換回來`; }); if (fire && !left) this.emit('resolve', { choices: [...pick], values: D.map(([, ...V], i) => V[pick[i]].value), kept: D.map(([n, ...V], i) => ({ field: n, ...V[1 - pick[i]] })) }); };
  list.onclick = e => { const b = e.target.closest('.ver'); if (!b) return; const h = b.closest('.hunk'), i = +h.dataset.i; pick[i] = [...h.querySelectorAll('.ver')].indexOf(b); draw(true); };
  list.onkeydown = e => { const b = e.target.closest('.ver'); if (!b) return; const B = [...b.parentNode.children], n = Curio.step(e, B.indexOf(b), B.length); if (n !== undefined) B[n].focus(); }; draw();
};
Curio.ui('merge', {
  props: { people: false },
  css: `:host{--w:560px;container-type:inline-size}.top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px}.top small{font-variant-numeric:tabular-nums}.done{color:var(--ok);font-weight:650}.hunk{border:1px solid var(--ln);border-radius:12px;background:var(--sf);padding:12px;display:grid;gap:8px;margin-bottom:12px}.hunk header{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;color:var(--mu)}.hunk b{color:var(--ink)}.cols{display:grid;grid-template-columns:1fr 1fr;gap:8px}@container (max-width:480px){.cols{grid-template-columns:1fr}}.side{padding:8px 12px;border-radius:10px;font:13px/1.5 ui-monospace,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;border:1px solid var(--ln);background:var(--deep)}.side.ours{border-inline-start:3px solid #5ca4ff}.side.theirs{border-inline-start:3px solid #f5a623}.side small{display:block;font:600 12px/1.4 system-ui,sans-serif;color:var(--mu);margin-bottom:4px}
.acts{display:flex;flex-wrap:wrap;gap:8px}.acts button{min-height:44px;padding:0 12px;border:1px solid var(--ln);border-radius:10px;background:none;color:var(--ink);font-size:13px}.acts button:hover{background:var(--sf2)}.acts button[aria-pressed=true]{background:var(--ac);border-color:var(--ac);color:var(--on);-webkit-text-stroke:.35px}
pre{margin:0;padding:12px;border-radius:12px;background:var(--deep);border:1px solid var(--ln);font:13px/1.55 ui-monospace,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;max-height:140px;overflow:auto}.lbl{font-size:12px;color:var(--mu);margin-bottom:4px;display:block}.two{display:grid;grid-template-columns:1fr 1fr;gap:8px}@container (max-width:330px){.two{grid-template-columns:1fr}}.ver{position:relative;display:grid;grid-template-columns:36px minmax(0,1fr);align-content:start;gap:8px 12px;padding:16px 12px;border:1.5px solid var(--ln);border-radius:12px;background:var(--sf);text-align:start;transition:border-color .16s,background-color .16s,opacity .16s}.ver:hover{background:var(--sf2)}.ver .av{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:var(--sf2);font-weight:650}.ver .av svg{display:none}.ver b{display:block;color:var(--ink);font-size:15px}.ver small{font-size:13px}.ver .val{grid-column:1/-1;font-size:17px;line-height:1.5;color:var(--ink);overflow-wrap:anywhere}.ver .val mark{padding:0 2px;border-radius:4px;background:color-mix(in srgb,var(--ac) 20%,transparent);color:inherit}.ver[aria-checked=true]{border-color:var(--ac)}.ver[aria-checked=true] .av{background:var(--ac);color:var(--on)}.ver[aria-checked=true] .av svg{display:block}.ver[aria-checked=true] .av span{display:none}.picked .ver[aria-checked=false]{border-style:dashed;background:none}.picked .ver[aria-checked=false] .val{color:var(--mu)}.picked .ver[aria-checked=false] mark{background:none}.keep{min-height:21px;font-size:14px;color:var(--mu)}.who .hunk{border:0;background:none;padding:0;margin-bottom:20px}.who .hunk h3{font-size:17px}.empty{padding:16px;text-align:center;color:var(--mu);border:1px dashed var(--ln);border-radius:12px}`,
  html: `<div class="top"><small class="st" role="status"></small></div><div class="list"></div><span class="lbl">合併結果預覽</span><pre class="out"></pre>`,
  mount() {
    if (this.p('people') || this.items?.some(d => d?.[1] && typeof d[1] === 'object')) return PAIR.call(this);
    const D = this.items || [
      ['config.js:12', 'const timeout = 3000;', 'const timeout = 8000;'],
      ['api.js:48', 'return cache.get(key);', 'return fetchFresh(key);']
    ];
    const list = this.$('.list'), out = this.$('.out'), st = this.$('.st'), esc = Curio.esc;
    if (!D.length) { list.innerHTML = `<div class="empty">目前沒有衝突區塊</div>`; out.textContent = ''; st.textContent = '0 個衝突'; return; }
    const picks = D.map(() => '');
    list.innerHTML = D.map((d, i) => `<section class="hunk" data-i="${i}"><header><b>${esc(d[0])}</b><span class="hs">待解決</span></header><div class="cols"><div class="side ours"><small>我方</small>${esc(d[1])}</div><div class="side theirs"><small>對方</small>${esc(d[2])}</div></div><div class="acts" role="group" aria-label="處理 ${esc(d[0])}"><button type="button" data-c="ours" aria-pressed="false">採用我方</button><button type="button" data-c="theirs" aria-pressed="false">採用對方</button><button type="button" data-c="both" aria-pressed="false">兩者保留</button></div></section>`).join('');
    Curio.room(this, out, D.map(d => `${d[1]}\n${d[2]}`).join('\n\n'));
    const render = (fire) => {
      const left = picks.filter(x => !x).length;
      const lines = D.map((d, i) => picks[i] === 'ours' ? d[1] : picks[i] === 'theirs' ? d[2] : picks[i] === 'both' ? `${d[1]}\n${d[2]}` : `// 〈待解決：${d[0]}〉`);
      out.textContent = lines.join('\n\n');
      st.className = 'st' + (left === 0 ? ' done' : '');
      st.textContent = left ? `尚有 ${left} / ${D.length} 個衝突待解決` : '全部衝突已解決';
      D.forEach((_, i) => {
        const h = list.children[i];
        h.querySelector('.hs').textContent = picks[i] === 'ours' ? '已採用我方' : picks[i] === 'theirs' ? '已採用對方' : picks[i] === 'both' ? '已保留兩者' : '待解決';
        h.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === picks[i]));
      });
      if (fire && left === 0) this.emit('resolve', { choices: [...picks], result: out.textContent });
    };
    list.onclick = e => {
      const b = e.target.closest('button[data-c]'); if (!b) return;
      const i = Number(b.closest('.hunk').dataset.i);
      picks[i] = b.dataset.c; render(true);
    };
    render(false);
  }
});
})();
