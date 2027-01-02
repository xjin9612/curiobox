// <curio-agents heading="三月帳目對帳">  並行任務；好幾個 AI 同時跑，看每個正在做什麼，做完收成一行結論；el.items = [{ name, goal, state: 'wait|run|done|fail', acts: [做過的事, …], result, sources, tokens, ms }, …]
// 接上真的任務：el.act(第幾個, 正在做什麼, { sources, tokens })、el.finish(第幾個, 結論)、el.fail(第幾個, 原因)；事件 retry（detail.index、detail.name）、stop、select
Curio.ui('agents', {
  solid: true,
  props: { heading: '三月帳目對帳' },
  css: `:host{--w:560px;container-type:inline-size}.o{padding:15px}.h{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:0 4px 12px}.h b{font-size:17px}.h small{flex:none}
.a{position:relative;border:1px solid var(--ln);border-radius:12px;background:var(--sf);transition:background-color .16s,border-color .16s}.a+.a{margin-top:8px}.a.fail{border-color:color-mix(in srgb,var(--bad) 55%,transparent)}.a.wait{border-style:dashed;background:none}
.t{display:grid;grid-template-columns:20px minmax(0,1fr) auto;align-items:baseline;align-content:center;gap:0 12px;width:100%;min-height:60px;padding:8px 12px;border:0;border-radius:12px;background:none;text-align:start}.t:focus-visible{outline-offset:-3px}.t b,.t .l{display:block}.t .l{position:relative;height:20px;overflow:hidden;font-size:14px;line-height:20px;color:var(--mu)}.a.done .l{color:var(--ink)}.a.fail .l{color:var(--bad)}.t time{font-size:14px;color:var(--mu)}
.l span{position:absolute;inset:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.l .go{animation:go .2s var(--ez) both}.l .in{animation:in .2s var(--ez) both}@keyframes go{to{transform:translateY(-100%);opacity:0}}@keyframes in{from{transform:translateY(100%);opacity:0}}
.s{position:relative;align-self:start;width:20px;height:20px;margin-top:calc((1lh - 20px)/2);border-radius:50%;border:2px solid var(--ln)}.run .s{border-color:color-mix(in srgb,var(--tint) 20%,transparent);border-top-color:var(--info);animation:s .9s linear infinite}@keyframes s{to{rotate:1turn}}.done .s,.fail .s{border:0;display:grid;place-items:center}.done .s{color:var(--ok)}.fail .s{color:var(--bad)}.s svg.i{width:20px;height:20px;stroke-width:2.4;stroke-dasharray:1;animation:dr .3s var(--ez) both}@keyframes dr{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.m{display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows .28s var(--ez),visibility .28s}.open .m{grid-template-rows:1fr;visibility:visible}.m>div{overflow:hidden;min-height:0}.m ol{display:grid;gap:4px;margin:0 12px 0 21px;padding:0 0 12px 23px;border-inline-start:1px solid var(--ln);font-size:14px;color:var(--mu)}.m li{animation:li .24s var(--ez) both}.m li:last-child{color:var(--ink)}@keyframes li{from{opacity:0;transform:translateY(4px)}}.re{position:absolute;right:8px;top:8px;min-height:44px;padding:0 16px;font-size:14px}.a:has(.re:not([hidden])) .t{padding-inline-end:104px}.a:has(.re:not([hidden])) time{display:none}
.f{display:flex;align-items:center;flex-wrap:wrap;gap:8px 20px;margin-top:12px;padding:0 4px}.f dl{display:flex;flex:1;gap:20px;margin:0}.f dt{font-size:13px;color:var(--mu)}.f dd{margin:0;font-weight:650}.f .b{min-width:104px}@container(max-width:360px){.f dl{gap:16px}.f .b{flex:1 1 100%}}`,
  html: `<div class="card o"><div class="h"><b></b><small role="status"></small></div><div class="g"></div><div class="f"><dl><div><dt>總時間</dt><dd class="tm">0 秒</dd></div><div><dt>來源</dt><dd class="sc">0</dd></div><div><dt>用量</dt><dd class="tk">0</dd></div></dl><button class="b q stop" type="button">全部停止</button></div></div>`,
  mount() {
    const demo = !this.items, esc = Curio.esc, g = this.$('.g'), say = this.$('.h small'), stop = this.$('.stop'), OK = Curio.icon('check').replace('<path', '<path pathLength="1"'), NO = Curio.icon('M12 6v7M12 17.500v.01').replace('<path', '<path pathLength="1"');
    // 示範：每個任務依序要做的事，以及要花幾拍；其中一個會失敗，重試就過
    const PLAY = [
      { name: '銀行明細', goal: '抓出沒有對應單據的支出', steps: ['讀取三月明細', '比對 214 筆支出', '找到 6 筆沒有單據'], result: '6 筆沒有單據，共 18,420 元', use: [3, 1200] },
      { name: '電子發票', goal: '確認金額與統編', steps: ['登入發票平台', '下載 188 張發票', '檢查統一編號'], result: '188 張都對得上', use: [2, 900] },
      { name: '廠商合約', goal: '找出已經漲價的項目', steps: ['打開 12 份合約', '讀取付款條件'], bad: '有一份合約設了密碼，打不開', result: '兩家漲價，平均 4%', use: [4, 2100] },
      { name: '差異報告', goal: '整理成一頁', steps: ['等前三項的結果', '寫出差異與建議'], result: '報告寫好了，3 個待確認', use: [1, 1600] }
    ];
    const D = (this.items || PLAY.map(p => ({ name: p.name, goal: p.goal, state: 'run', acts: [] }))).map(x => ({ name: '', goal: '', result: '', sources: 0, tokens: 0, ms: 0, ...x, state: ['run', 'done', 'fail', 'wait'].includes(x?.state) ? x.state : 'run', acts: [...(x?.acts || [])] }));
    const line = d => d.state === 'done' ? d.result || '做完了' : d.state === 'fail' ? d.result || '沒有完成' : d.state === 'wait' ? '等前面的做完' : d.acts.at(-1) || d.goal || '準備中';
    g.innerHTML = D.map((d, i) => `<div class="a" data-i="${i}"><button class="t" type="button" aria-expanded="false"><span class="s" aria-hidden="true"></span><span><b class="cut">${esc(d.name)}</b><span class="l"></span></span><time></time></button><div class="m"><div><ol aria-label="${esc(d.name)}做過的事"></ol></div></div><button class="b q re" type="button" aria-label="重試${esc(d.name)}" hidden>重試</button></div>`).join('') || '<small>目前沒有任務</small>';
    const A = this.$$('.a');
    // 正在做什麼寫在同一行裡換，不自己攤開；想看全部步驟才點開
    const open = (i, v) => { A[i].classList.toggle('open', v); A[i].querySelector('.t').setAttribute('aria-expanded', v); };
    const paint = (i, first) => {
      const d = D[i], a = A[i], l = a.querySelector('.l'), old = l.lastElementChild, now = line(d), s = a.querySelector('.s'), ol = a.querySelector('ol');
      a.className = `a ${d.state}${a.classList.contains('open') ? ' open' : ''}`; if (s.dataset.s !== d.state) { s.dataset.s = d.state; s.innerHTML = d.state === 'done' ? OK : d.state === 'fail' ? NO : ''; }
      if (old?.textContent !== now) { l.querySelectorAll('.go').forEach(e => e.remove()); if (old) old.className = 'go'; const n = document.createElement('span'); n.textContent = now; n.className = first ? '' : 'in'; l.append(n); }
      for (let k = ol.childElementCount; k < d.acts.length; k++) { const li = document.createElement('li'); li.textContent = d.acts[k]; ol.append(li); } while (ol.childElementCount > d.acts.length) ol.lastChild.remove();
      a.querySelector('.re').hidden = d.state !== 'fail'; foot();
    };
    const foot = () => {
      const n = k => D.filter(d => d.state === k).length, busy = n('run') + n('wait'), told = !D.length ? '' : busy ? `${n('done')}／${D.length} 完成${n('fail') ? `，${n('fail')} 個失敗` : ''}` : n('fail') ? `${n('fail')} 個要處理` : '全部完成';
      if (say.textContent !== told) say.textContent = told; stop.style.visibility = busy ? '' : 'hidden'; this.$('.sc').textContent = Curio.num(D.reduce((s, d) => s + (+d.sources || 0), 0)); this.$('.tk').textContent = Curio.short(D.reduce((s, d) => s + (+d.tokens || 0), 0)); clock();
    };
    // 總時間從第一個開始算到最後一個結束，並行的不重複加
    let began = performance.now(), spent = Math.max(0, ...D.map(d => +d.ms || 0));
    const clock = () => { const now = performance.now(); D.forEach((d, i) => { const t = A[i].querySelector('time'); t.textContent = d.state === 'wait' ? '' : Curio.lasted(d.ms); }); if (D.some(d => d.state === 'run')) { this.$('.tm').textContent = Curio.lasted(spent + now - began); } else this.$('.tm').textContent = Curio.lasted(spent); };
    const settle = () => { if (!D.some(d => d.state === 'run')) { spent += performance.now() - began; began = performance.now(); } };
    const change = (i, state, text) => { const d = D[i]; if (!d) return; const was = D.some(x => x.state === 'run'); d.state = state; if (text !== undefined) d.result = String(text); if (state === 'run' && !was) began = performance.now(); if (was) settle(); paint(i); };
    this.act = (i, text, more = {}) => { const d = D[i]; if (!d) return; if (d.state !== 'run') change(i, 'run'); d.acts.push(String(text)); if (more.sources) d.sources += more.sources; if (more.tokens) d.tokens += more.tokens; paint(i); };
    this.finish = (i, text) => change(i, 'done', text); this.fail = (i, text) => change(i, 'fail', text);
    D.forEach((_, i) => paint(i, true));
    // 示範的劇本：一拍 0.9 秒；最後一個等前面都做完才開始
    const at = D.map(() => 0); if (demo) { D[3].state = 'wait'; paint(3, true); }
    let beat = 0; this.every(() => {
      const dt = 300; D.forEach(d => { if (d.state === 'run') d.ms += dt; }); clock(); if (!demo || ++beat % 3) return;
      PLAY.forEach((p, i) => { const d = D[i]; if (d.state === 'wait') { if (D.slice(0, 3).every(x => x.state === 'done')) this.act(i, p.steps[at[i]++], { sources: 1, tokens: Math.round(p.use[1] / 3) }); return; } if (d.state !== 'run' || beat / 3 % (1 + i % 2) && at[i]) return; if (at[i] < p.steps.length) return this.act(i, p.steps[at[i]++], { sources: Math.ceil(p.use[0] / p.steps.length), tokens: Math.round(p.use[1] / p.steps.length) }); if (p.bad && !p.again) return this.fail(i, p.bad); this.finish(i, p.result); });
    }, 300);
    g.onclick = e => {
      const a = e.target.closest('.a'); if (!a) return; const i = +a.dataset.i;
      if (e.target.closest('.re')) { const t = a.querySelector('.t'); D[i].acts = demo ? D[i].acts.slice(0, 1) : []; at[i] = 1; if (demo) PLAY[i].again = true; D[i].result = ''; change(i, 'run'); t.focus({ preventScroll: true }); this.emit('retry', { index: i, name: D[i].name }); return; }
      if (e.target.closest('.t')) { const v = !a.classList.contains('open'); open(i, v); this.emit('select', { index: i, name: D[i].name, open: v }); }
    };
    stop.onclick = () => { D.forEach((d, i) => { if (d.state === 'run' || d.state === 'wait') change(i, 'fail', '已停止'); }); this.$('.t')?.focus({ preventScroll: true }); this.emit('stop', {}); };
    // 任務切成靜止預覽時，時間不能把停住的那段算進去
    this.rest = () => { this.$('.h b').textContent = this.p('heading'); };
  },
  update() { this.rest(); }
});
