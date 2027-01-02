// 規範的示範：每條一個，只差「沒做／有做」這一件事。要先載入 core.js、ui.js 與 rules.js
// RuleDemo(外框, 規則 id) 建立示範並回傳 { set(有做), play() 自己演一次, end() }；有做時外框帶 data-on
(() => {
  const { icon, clamp, move, calm } = Curio, OUT = 'cubic-bezier(.2,.8,.2,1)';
  const BASE = `
:host{--ink:#f3f5f9;--mu:#aab0bc;--ln:rgb(255 255 255/.14);--sf:#1c1f28;--sf2:#2a2e3a;--ac:#8ab6ff;--bad:#ffa69e;--ez:${OUT};position:relative;display:grid;place-items:center;align-content:center;gap:16px;height:264px;padding:16px;overflow:hidden;color:var(--ink);font:15px/1.5 system-ui,-apple-system,"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif;-webkit-tap-highlight-color:transparent}
*,*::before,*::after{box-sizing:border-box}button,input{font:inherit;color:inherit;margin:0}button{cursor:pointer;touch-action:manipulation}p,ul,h4{margin:0;padding:0}ul{list-style:none}[hidden]{display:none!important}:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
svg.i{display:block;width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.b{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 20px;border:1px solid var(--ln);border-radius:14px;background:var(--sf2);white-space:nowrap;transition:scale .14s var(--ez)}.b:active{scale:.97}.b.p{border-color:transparent;background:#eef2fa;color:#10141d;font-weight:650}
.x{display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:12px;background:none}@media(hover:hover){.x:hover{background:rgb(255 255 255/.1)}}
.k{border:1px solid var(--ln);border-radius:18px;background:var(--sf)}.w{width:min(100%,280px)}.mu{color:var(--mu);font-size:14px}label .mu{flex:none}.r{display:flex;align-items:center;gap:12px}.n{font-variant-numeric:tabular-nums}
input[type=range]{width:100%;height:44px;accent-color:#dfe6f5}input[type=text]{width:100%;height:44px;padding:0 12px;border:1px solid rgb(255 255 255/.3);border-radius:12px;background:rgb(0 0 0/.25)}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important;transition-delay:0s!important}}`;
  const D = {};

  /* ---------- 版面 ---------- */
  D.concentric = {
    css: `.o{width:min(100%,236px);height:132px;padding:var(--g);border-radius:32px;background:linear-gradient(160deg,#3a4050,#262a36)}.in{display:grid;place-items:center;height:100%;border-radius:32px;background:#aebfe0;color:#131722;font-weight:650}:host([data-on]) .in{border-radius:max(4px,calc(32px - var(--g)))}`,
    html: `<div class="o"><div class="in n"></div></div><label class="r w"><span class="mu">間距</span><input type="range" min="4" max="31" value="12"></label>`,
    run({ $, on, paint }) { const i = $('input'), go = paint(() => { const g = +i.value; $('.o').style.setProperty('--g', g + 'px'); $('.in').textContent = on() ? `32 − ${g} = ${32 - g < 4 ? '4' : 32 - g}` : '裡外都是 32'; }); i.oninput = go; }
  };
  D.four = {
    css: `.k{position:relative;width:min(100%,250px);padding:15px 17px;border:0;box-shadow:inset 0 0 0 1px var(--ln);overflow:hidden}.k>div{border-radius:6px}.t{font-weight:650}.k>:nth-child(2){margin-top:3px}.k>:nth-child(3){margin-top:13px}.k>:nth-child(4){margin-top:9px}:host([data-on]) .k{padding:16px}:host([data-on]) .k>:nth-child(2){margin-top:4px}:host([data-on]) .k>:nth-child(3){margin-top:16px}:host([data-on]) .k>:nth-child(4){margin-top:8px}.l{display:flex;justify-content:space-between}
i{position:absolute;left:0;right:0;display:grid;justify-items:end;align-items:center;padding-inline-end:6px;background:rgb(138 182 255/.28);color:#cfe0ff;font:600 13px/1 system-ui;font-variant-numeric:tabular-nums}i.no{background:rgb(255 130 120/.32);color:#ffcbc5}`,
    html: `<div class="k"><div class="t">訂單 2041</div><div class="mu">今天 14:20 送出</div><div class="l"><span>手沖濾杯</span><span class="n">620</span></div><div class="l"><span>運費</span><span class="n">80</span></div></div><button class="b" type="button" aria-pressed="false">量間距</button>`,
    run({ $, $$, paint }) {
      const b = $('.b'), k = $('.k'); let open = false;
      const go = paint(() => { $$('i').forEach(e => e.remove()); b.setAttribute('aria-pressed', open); b.textContent = open ? '收起' : '量間距'; if (!open) return; const box = k.getBoundingClientRect(), list = [...k.children].map(e => e.getBoundingClientRect()); let from = box.top; for (const r of [...list, { top: box.bottom }]) { const g = Math.round(r.top - from), e = document.createElement('i'); e.className = g % 4 ? 'no' : ''; e.style.cssText = `top:${from - box.top}px;height:${g}px`; e.textContent = g; k.append(e); from = r.bottom; } });
      b.onclick = () => { open = !open; go(); };
    }
  };
  D.even = {
    css: `.a{position:relative;display:grid;gap:12px;width:180px;height:220px;align-content:center}.a .k{height:36px;border-radius:10px;background:#3a4256}:host(:not([data-on])) .a .k:nth-child(3){margin-top:7px}.a i{position:absolute;right:-4px;translate:100% 0;color:#cfe0ff;font:600 13px/1 system-ui;font-variant-numeric:tabular-nums}.a i.no{color:#ffb4ac}`,
    html: `<div class="a">${'<div class="k"></div>'.repeat(4)}<i></i><i></i><i></i></div>`,
    run({ $, $$, paint }) { const a = $('.a'), K = $$('.k'), I = $$('i'); paint(() => { const top = a.getBoundingClientRect().top; I.forEach((e, n) => { const p = K[n].getBoundingClientRect(), q = K[n + 1].getBoundingClientRect(), g = Math.round(q.top - p.bottom); e.textContent = `${g}px`; e.className = g === 12 ? '' : 'no'; e.style.top = (p.bottom + q.top) / 2 - top - 6 + 'px'; }); }); }
  };
  D.group = {
    css: `form{display:grid}label{line-height:20px}label,input{margin-top:14px}form>:first-child{margin-top:0}:host([data-on]) input{margin-top:8px}:host([data-on]) label:not(:first-child){margin-top:24px}`,
    html: `<form class="w"><label for="a">收件人</label><input id="a" type="text" placeholder="王小明" autocomplete="off"><label for="c">取貨門市</label><input id="c" type="text" placeholder="河岸店" autocomplete="off"></form>`,
    run({ $ }) { $('form').onsubmit = e => e.preventDefault(); }
  };
  D.edge = {
    css: `:host{background:#fff;color:#1b2230;--mu:#5b6472}.g{display:grid;grid-template-columns:repeat(2,112px);gap:16px}figure{margin:0;display:grid;gap:8px}figure svg{display:block;width:112px;height:112px;border-radius:14px}:host([data-on]) figure svg{outline:1px solid rgb(0 0 0/.1);outline-offset:-1px}`,
    html: `<div class="g"><figure><svg viewBox="0 0 112 112" role="img" aria-label="白底的杯子"><path fill="#fff" d="M0 0h112v112H0z"/><path fill="#d9705a" d="M34 40h36v28a14 14 0 0 1-14 14h-8a14 14 0 0 1-14-14z"/><path fill="none" stroke="#d9705a" stroke-width="6" d="M70 47h6a8 8 0 0 1 0 16h-6"/></svg><figcaption class="mu">紅色馬克杯</figcaption></figure><figure><svg viewBox="0 0 112 112" role="img" aria-label="雪地裡的樹"><path fill="#fdfdfd" d="M0 0h112v112H0z"/><path fill="#eef1f5" d="M0 84q56-18 112 0v28H0z"/><path fill="#5d7f6b" d="M56 22l20 34H66l16 26H30l16-26H36z"/></svg><figcaption class="mu">雪地裡的樹</figcaption></figure></div>`
  };
  D.firstline = {
    css: `ul{width:var(--s);max-width:100%;height:172px}li label{display:grid;grid-template-columns:20px minmax(0,1fr) auto;align-items:center;gap:0 12px;padding:8px 0;border-top:1px solid var(--ln);line-height:20px;cursor:pointer}li:first-child label{border-top:0}input[type=checkbox]{width:20px;height:20px;margin:0;accent-color:#8ab6ff}b,small{display:block}small{font-size:13px;color:var(--mu)}:host([data-on]) li label{align-items:start}`,
    html: `<ul>${[['寄出五月的帳單與付款提醒', '每月一日自動寄', '12 封'], ['備份資料庫', '保留 30 天', '2 GB'], ['更新憑證', '', '1 張']].map(([t, d, n], i) => `<li><label><input type="checkbox" ${i ? '' : 'checked'}><span><b>${t}</b><small>${d}</small></span><span class="n mu">${n}</span></label></li>`).join('')}</ul><label class="r w"><span class="mu">寬度</span><input type="range" min="190" max="300" value="230"></label>`,
    run({ $ }) { const i = $('input[type=range]'); i.oninput = () => $('ul').style.setProperty('--s', i.value + 'px'); i.oninput(); }
  };
  D.align = {
    css: `.a{position:relative;display:grid;gap:8px;width:min(100% - 24px,240px)}.a::before{content:"";position:absolute;inset:-8px auto -8px 0;border-inline-start:1px dashed #8ab6ff;opacity:0;transition:opacity .2s}.a.see::before{opacity:1}.c{padding:12px 16px;border-radius:16px}ul{display:grid}.g{display:flex;align-items:center;width:100%;min-height:44px;padding:0 12px;border:0;border-radius:12px;background:none;color:inherit;text-align:start}@media(hover:hover){.g:hover{background:rgb(255 255 255/.1)}}.see .g{background:rgb(255 255 255/.1)}.see li+li{margin-top:4px}:host([data-on]) ul{margin-inline:-12px}`,
    html: `<div class="a"><b>最近的檔案</b><div class="k c">這週用了 12 GB</div><ul>${['三月帳單', '北側步道', '店面照片'].map(t => `<li><button class="g" type="button">${t}</button></li>`).join('')}</ul></div><button class="b" type="button" aria-pressed="false">看對齊線</button>`,
    run({ $ }) { const b = $('.b'); b.onclick = () => { const on = $('.a').classList.toggle('see'); b.setAttribute('aria-pressed', on); b.textContent = on ? '收起' : '看對齊線'; }; }
  };
  D.still = {
    css: `form{display:grid;gap:8px}.m{color:var(--bad);font-size:14px;line-height:20px}.m:empty{display:none}:host([data-on]) .m{min-height:20px}:host([data-on]) .m:empty{display:block}.b{margin-top:8px}`,
    html: `<form class="w"><label for="a">電話</label><input id="a" type="text" inputmode="tel" value="0912 34" autocomplete="off"><p class="m" role="status"></p><button class="b p" type="submit">送出</button></form>`,
    run({ $, paint }) { const m = $('.m'); paint(() => { m.textContent = ''; }); $('form').onsubmit = e => { e.preventDefault(); m.textContent = m.textContent ? '' : '手機是 10 碼，還差 4 碼'; }; }
  };
  D.touch = {
    css: `:host{cursor:crosshair}.q{display:flex;gap:28px}.q button{position:relative;display:grid;place-items:center;width:28px;height:28px;padding:0;border:0;border-radius:8px;background:var(--sf2)}.q button::after{content:"";position:absolute;inset:0;border-radius:10px}:host([data-on]) .q button::after{inset:-8px}.seen .q button::after{outline:1px dashed rgb(255 255 255/.45)}u{position:absolute;width:18px;height:18px;margin:-9px;border-radius:50%;border:2px solid var(--bad);pointer-events:none}u.ok{border-color:#8fe3b4}`,
    html: `<div><div class="q"><button type="button" aria-label="收藏">${icon('heart')}</button><button type="button" aria-label="複製">${icon('copy')}</button><button type="button" aria-label="刪除">${icon('trash')}</button></div></div><p class="mu n" role="status">點中 0 次，落空 0 次</p>`,
    run({ root, $, host, paint }) {
      let ok = 0, no = 0; const say = () => { $('p').textContent = `點中 ${ok} 次，落空 ${no} 次`; }; paint(() => { ok = no = 0; say(); });
      host.addEventListener('click', e => { const hit = e.composedPath().some(n => n.localName === 'button'), a = host.getBoundingClientRect(); hit ? ok++ : no++; say(); $('div').classList.add('seen'); if (!e.detail) return; const u = document.createElement('u'); u.className = hit ? 'ok' : ''; u.style.cssText = `left:${e.clientX - a.left}px;top:${e.clientY - a.top}px`; root.append(u); u.animate({ scale: [.4, 1.3], opacity: [1, 0] }, { duration: calm.matches ? 1 : 700, easing: 'ease-out' }).finished.then(() => u.remove(), () => {}); });
    }
  };
  D.pad = {
    css: `.t{min-height:0;padding:14px;line-height:20px}.g{width:48px;padding:14px}:host([data-on]) .t{padding:14px 28px}`,
    html: `<div class="r"><button class="b p t" type="button">發布</button><button class="b g" type="button" aria-label="分享">${icon('link')}</button></div><button class="b" type="button">換幾個字</button>`,
    run({ $, $$ }) { const T = ['發布', '好', '儲存並發布']; let i = 0; $$('.b')[2].onclick = () => { $('.t').textContent = T[i = (i + 1) % 3]; }; }
  };

  /* ---------- 文字與數字 ---------- */
  D.tabular = {
    css: `.t{display:flex;align-items:baseline;padding:16px 24px;font-size:42px;font-weight:600;line-height:1.1;font-variant-numeric:proportional-nums}:host([data-on]) .t{font-variant-numeric:tabular-nums}.t small{margin-inline-start:12px;font-size:15px;font-weight:400;color:var(--mu)}:host(:not([data-on])) .even .one{display:inline-block;margin-inline:-.1em}`,
    html: `<div class="k t" role="timer"><span></span><small>秒</small></div><button class="b p" type="button">開始</button>`,
    run({ $, on, frame }) {
      const s = $('.t span'), b = $('.b'); let sum = 0, from = 0, stop = null;
      // 有些字型的數字本來就等寬，把 1 收窄，示範出一般字型的樣子
      const draw = () => { const t = ((sum + (stop ? performance.now() - from : 0)) / 1000).toFixed(2); s.innerHTML = on() ? t : t.replace(/1/g, '<b class="one" style="font-weight:inherit">1</b>'); };
      s.textContent = '1111'; const a = s.offsetWidth; s.textContent = '0000'; $('.t').classList.toggle('even', Math.abs(a - s.offsetWidth) < 2); draw();
      b.onclick = () => { if (stop) { stop(); stop = null; sum += performance.now() - from; } else { from = performance.now(); stop = frame(draw); } b.textContent = stop ? '停止' : '繼續'; draw(); };
    }
  };
  D.steady = {
    css: `.p>*{display:none}.p>.now{display:block}:host([data-on]) .p{display:inline-grid}:host([data-on]) .p>*{display:block;grid-area:1/1;visibility:hidden}:host([data-on]) .p>.now{visibility:visible}`,
    html: `<div class="r"><button class="b p" type="button" aria-label="儲存"><span class="now">儲存</span><span>正在儲存…</span><span>已儲存</span></button><button class="b" type="button">取消</button></div><p class="mu" role="status">&nbsp;</p>`,
    run({ $, $$, later, frame }) {
      const [s, c] = $$('.b'), T = [...s.children], say = $('p'); let busy = 0, x0 = 0, far = 0;
      const show = i => T.forEach((e, k) => e.classList.toggle('now', k === i));
      s.onclick = () => { if (busy) return; busy = 1; far = 0; x0 = c.getBoundingClientRect().left; const w = s.offsetWidth, stop = frame(() => { far = Math.max(far, Math.abs(s.offsetWidth - w), Math.abs(c.getBoundingClientRect().left - x0)); }); show(1); say.innerHTML = '&nbsp;'; later(() => show(2), 1000); later(() => { stop(); show(0); busy = 0; say.textContent = far > 1 ? `按鈕忽寬忽窄，差了 ${Math.round(far)}px` : '寬度沒有變'; }, 2100); };
      c.onclick = () => { say.textContent = '按到取消'; };
    }
  };
  D.legible = {
    css: `.f{width:var(--s);height:128px;display:grid;align-items:end}svg.c{display:block;width:100%;height:auto;overflow:visible}svg.c rect{fill:#6f8fd0}svg.c .hi{fill:#dfe8fb}svg.c text{fill:var(--mu);font-size:14px;text-anchor:middle;dominant-baseline:hanging}:host([data-on]) svg.c text{font-size:calc(14px*var(--z,1))}:host([data-on]) .tight .odd{display:none}`,
    html: `<div class="f"><svg class="c" viewBox="0 0 280 124" role="img" aria-label="一週杯數">${[52, 71, 44, 88, 63, 96, 78].map((v, i) => `<rect x="${i * 40 + 6}" y="${100 - v}" width="28" height="${v}" rx="5" ${v === 96 ? 'class="hi"' : ''}/><text x="${i * 40 + 20}" y="106" ${i % 2 ? 'class="odd"' : ''}>${'一二三四五六日'[i]}</text>`).join('')}</svg></div><label class="r w"><span class="mu">寬度</span><input type="range" min="96" max="280" value="130"></label><p class="mu n" role="status"></p>`,
    run({ $, host, on, paint }) { const i = $('input'), c = $('svg.c'), go = paint(() => { const w = Math.min(+i.value, host.clientWidth - 32), z = w / 280; $('.f').style.setProperty('--s', w + 'px'); c.style.setProperty('--z', 1 / z); $('.f').classList.toggle('tight', w < 150); const px = 14 * (on() ? 1 : z); $('p').textContent = `看到的字是 ${px.toFixed(1)}px`; $('p').style.color = px < 12 ? 'var(--bad)' : ''; }); i.oninput = go; }
  };
  D.cjk = {
    css: `.a{height:148px;width:var(--s);max-width:100%}h4{font-size:19px;line-height:1.4;text-wrap:wrap}.a p{margin-top:8px;color:#d5dae4;line-height:1.7;text-autospace:no-autospace}em{font-style:italic}:host([data-on]) h4{text-wrap:balance}:host([data-on]) .a p{line-break:strict;text-autospace:normal}:host([data-on]) em{font-style:normal;font-weight:650;color:var(--ink)}`,
    html: `<div class="a"><h4>河岸電影夜這週六晚上開演</h4><p></p></div><label class="r w"><span class="mu">寬度</span><input type="range" min="180" max="300" value="210"></label>`,
    run({ $, on, paint }) { const i = $('input'), go = paint(() => { $('.a').style.setProperty('--s', i.value + 'px'); $('.a p').innerHTML = on() ? '自備野餐墊，<em>雨天改室內</em>；入場從19:00開始。' : '自備野餐墊,<em>雨天改室內</em>;入場從19:00開始.'; }); i.oninput = go; }
  };
  D.flow = {
    css: `.a{width:240px;height:128px;line-height:1.7;text-wrap-style:pretty}:host([data-on]) .a{text-wrap-style:stable}`,
    html: `<p class="a"></p><button class="b" type="button">重播</button><p class="mu n" role="status"></p>`,
    run({ $, later, paint }) {
      const T = '先重新載入 nginx config，再用 curl 打一次 health check endpoint，確認回傳 200 OK。', a = $('.a'), say = $('[role=status]'), r = document.createRange(); let turn = 0;
      const rows = () => [...a.textContent].map((_, i) => { r.setStart(a.firstChild, i); r.setEnd(a.firstChild, i + 1); return Math.round(r.getBoundingClientRect().top); });
      // 還沒打完的那個字放不下會整個換行，不算
      const go = () => { const mine = ++turn; let n = 0, was = [], jumps = 0; const step = () => { if (mine !== turn) return; const done = a.textContent.replace(/[\w]+$|.$/, '').length; a.textContent = T.slice(0, n += 2); const now = rows(); if (now.some((y, i) => i < done && y !== was[i])) jumps++; was = now; say.textContent = `讀過的字換行 ${jumps} 次`; if (n < T.length) later(step, 45); }; a.textContent = ''; step(); };
      $('.b').onclick = go; paint(() => { turn++; a.textContent = T; say.textContent = '\u00a0'; });
    }
  };
  D.count = {
    css: `.v{display:grid;justify-items:center;padding:16px 32px;min-width:220px}.v b{font-size:36px;line-height:1.2}`,
    html: `<div class="k v"><span class="mu">三月營收</span><b class="n">12,480</b><span class="mu n">&nbsp;</span></div><button class="b" type="button">換一個月</button>`,
    run({ $, $$, on, frame }) {
      const L = [['三月', 12480], ['四月', 18920], ['五月', 15310]], [t, d] = $$('.mu'), n = $('b'); let i = 0, x = L[0][1], stop = null;
      const put = v => { x = v; n.textContent = Math.round(v).toLocaleString('en-US'); };
      $('.b').onclick = () => { const was = L[i][1], [m, to] = L[i = (i + 1) % 3]; t.textContent = m + '營收'; d.textContent = `比上個月${to > was ? '多' : '少'} ${Math.abs(to - was).toLocaleString('en-US')}`; stop?.(); if (!on() || calm.matches) return put(to); const a = x, t0 = performance.now(); stop = frame(now => { const p = clamp((now - t0) / 550, 0, 1); put(a + (to - a) * (1 - (1 - p) ** 4)); if (p === 1) stop(); }); };
    }
  };
  D.decode = {
    css: `.t{min-height:62px;display:grid;align-content:center;font-size:20px;font-weight:650;text-align:center}`,
    html: `<p class="t w"></p><button class="b" type="button">下一句</button>`,
    run({ $, on, frame }) {
      const L = ['今晚能看到流星嗎？', '往東北邊抬頭看', '兩點以後最多'], S = '日月山川風雲星火水木光影夜空', p = $('.t'); let i = 0, stop = null; p.textContent = L[0];
      $('.b').onclick = () => { const to = [...L[i = (i + 1) % 3]], was = [...p.textContent]; stop?.(); if (!on() || calm.matches) { p.textContent = to.join(''); return; } const t0 = performance.now(), n = Math.max(to.length, was.length); stop = frame(now => { const q = (now - t0) / 520; p.textContent = Array.from({ length: n }, (_, k) => q > (k + 1) / n || q >= 1 ? to[k] || '' : q > k / n - .35 ? S[Math.random() * S.length | 0] : was[k] || '').join(''); if (q >= 1) stop(); }); };
    }
  };

  /* ---------- 按下之後 ---------- */
  D.optimistic = {
    css: `.h{min-width:112px;font-size:17px}.h svg{transition:fill .12s,color .12s,scale .2s var(--ez)}.h.on svg{color:#ff8fa3;fill:currentColor}:host([data-on]) .h.on svg{scale:1.12}label{display:inline-flex;align-items:center;gap:8px;min-height:44px}input{width:20px;height:20px;accent-color:#dfe6f5}.m{display:flex;align-items:center;gap:4px;min-height:44px}.m button{min-height:44px;padding:0 8px;border:0;background:none;text-decoration:underline;text-underline-offset:3px}`,
    html: `<button class="b h" type="button" aria-pressed="false" aria-label="讚">${icon('heart')}<span class="n">128</span></button><label><input type="checkbox">讓這次失敗</label><div class="m mu" role="status"></div>`,
    run({ $, on, later }) {
      const h = $('.h'), c = $('input'), m = $('.m'); let real = false, seen = false, turn = 0;
      const draw = v => { seen = v; h.classList.toggle('on', v); h.setAttribute('aria-pressed', v); h.lastChild.textContent = 128 + v; };
      const send = want => { const me = ++turn; m.textContent = ''; if (on()) draw(want); later(() => { if (me !== turn) return; if (!c.checked) { real = want; draw(want); return; } c.checked = false; if (!on()) return; draw(real); m.innerHTML = '連線中斷，沒有存到<button type="button">再試一次</button>'; m.lastChild.onclick = () => send(want); }, 900); };
      h.onclick = () => send(on() ? !seen : !real);
    }
  };
  D.cart = {
    css: `.c{position:absolute;right:16px;top:16px}.c b{position:absolute;right:-6px;top:-6px;display:grid;place-items:center;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#eef2fa;color:#10141d;font-size:13px;line-height:1}.g{display:grid;gap:12px;width:180px;padding:12px}.pic{display:grid;place-items:center;height:76px;border-radius:6px;background:linear-gradient(150deg,#8f7a66,#4a3d35)}.pic svg{width:36px;height:36px}.fly{position:fixed;z-index:2;margin:0;pointer-events:none}`,
    html: `<div class="c b" role="status" aria-label="購物車有 0 件">${icon('cart')}<b class="n">0</b></div><div class="k g"><div class="pic">${icon('M6 9h10v5a5 5 0 0 1-10 0zM16 10h2a2 2 0 0 1 0 5h-2M8 3v3M12 3v3')}</div><button class="b p" type="button">加入</button></div>`,
    run({ $, on, root }) {
      const c = $('.c'), pic = $('.pic'); let n = 0, air = 0;
      const land = () => { n++; c.querySelector('b').textContent = n; c.setAttribute('aria-label', `購物車有 ${n} 件`); if (on()) move(c, { scale: [1, 1.14, 1] }, { duration: 260 }); };
      $('.p').onclick = () => {
        if (!on() || calm.matches || air > 2) return land(); air++;
        const a = pic.getBoundingClientRect(), z = c.getBoundingClientRect(), e = pic.cloneNode(true), dx = z.left + z.width / 2 - a.left - a.width / 2, dy = z.top + z.height / 2 - a.top - a.height / 2; e.classList.add('fly'); e.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`; root.append(e);
        // 橫向與縱向用不同的曲線，走出來就是弧線
        e.animate({ translate: ['0 0', `${dx}px 0`] }, { duration: 440, easing: 'ease-in', fill: 'both' }); e.animate({ transform: ['translateY(0) scale(1)', `translateY(${dy}px) scale(.16)`], opacity: [1, 1, .5] }, { duration: 440, easing: 'cubic-bezier(.3,.9,.6,1)', fill: 'both' }).finished.then(() => { e.remove(); air--; land(); }, () => {});
      };
    }
  };
  D.hold = {
    css: `.f{display:flex;align-items:center;gap:12px;padding:8px 8px 8px 16px}.f span{flex:1}.d{position:relative;overflow:hidden;color:var(--bad);user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.d::before{content:"";position:absolute;inset:0;background:rgb(255 130 120/.4);transform:scaleX(0);transform-origin:0 50%;transition:transform .18s var(--ez)}.d.go::before{transform:none;transition:transform .8s linear}.d.zero::before{transition:none!important}@media(prefers-reduced-motion:reduce){.d.go::before{transition-duration:.8s!important}}.d span{position:relative}`,
    html: `<div class="k f w"><span>旅行照片</span><button class="b d" type="button"><span></span></button></div><p class="mu" role="status">&nbsp;</p>`,
    run({ $, on, later, paint }) {
      const f = $('.f'), d = $('.d'), p = $('p'); let t = 0, by; const NIL = '&nbsp;';
      const back = () => { f.style.visibility = ''; p.innerHTML = NIL; }, gone = () => { stop(); f.style.visibility = 'hidden'; p.innerHTML = '刪掉了，沒辦法復原　<button class="b" type="button">重來</button>'; p.lastChild.onclick = back; p.lastChild.focus({ preventScroll: true }); };
      const start = e => { if (!on() || t && by === e.pointerId) return; stop(); by = e.pointerId; d.classList.add('zero'); void d.offsetWidth; d.classList.remove('zero'); d.classList.add('go'); p.innerHTML = NIL; t = later(gone, 800); }, stop = () => { if (!t) return false; clearTimeout(t); t = 0; d.classList.remove('go'); return true; };
      const quit = e => { if (e.type !== 'blur' && e.pointerId !== by) return; if (stop()) p.textContent = '放開就取消，沒有刪掉'; };
      paint(() => { stop(); back(); d.firstChild.textContent = on() ? '按住刪除' : '刪除'; });
      d.onpointerdown = e => { if (!e.button) start(e); }; d.onpointerup = d.onpointerleave = d.onpointercancel = d.onblur = quit; d.oncontextmenu = e => e.preventDefault();
      d.onkeydown = e => { if (' Enter'.includes(e.key) && !e.repeat && on()) { e.preventDefault(); start(e); } }; d.onkeyup = quit; d.onclick = () => { if (!on()) gone(); };
    }
  };
  D.submit = {
    css: `.p{display:grid;width:140px;padding:0}.p>*{grid-area:1/1;place-self:center;transition:opacity .14s}.p svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;opacity:0}.ring{stroke-dasharray:28 100;transform-origin:50% 50%}.tick{stroke-dasharray:100;stroke-dashoffset:100}.p[data-s=busy] svg,.p[data-s=done] svg{opacity:1}.p[data-s=busy] .t,.p[data-s=done] .t{opacity:0}.p[data-s=busy] svg{animation:spin .8s linear infinite}@keyframes spin{to{rotate:360deg}}
.p[data-s=done] .ring{stroke-dasharray:100 100;transition:stroke-dasharray .26s ease-out}.p[data-s=done] .tick{stroke-dashoffset:0;transition:stroke-dashoffset .24s .16s ease-out}:host(:not([data-on])) .p *{transition:none}:host(:not([data-on])) .p[data-s=done] svg{display:none}:host(:not([data-on])) .p[data-s=done] .t{opacity:1}@media(prefers-reduced-motion:reduce){.p[data-s=busy] svg{animation-iteration-count:1!important}}`,
    html: `<button class="b p" type="button"><span class="t">送出</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle class="ring" cx="12" cy="12" r="9" pathLength="100"/><path class="tick" d="m7.500 12.500 3 3 6-6.500" pathLength="100"/></svg></button><p class="mu" role="status">&nbsp;</p>`,
    run({ $, on, later }) { const b = $('.p'), t = $('.t'), p = $('p'); b.onclick = () => { if (b.dataset.s) return; b.dataset.s = 'busy'; p.textContent = '正在送出'; later(() => { b.dataset.s = 'done'; if (!on()) t.textContent = '好了'; p.textContent = '已送出'; }, 1200); later(() => { delete b.dataset.s; t.textContent = '送出'; p.innerHTML = '&nbsp;'; }, 3000); }; }
  };
  D.shake = {
    css: `input[type=text]{width:176px;height:56px;padding:0 0 0 .5em;font-size:26px;letter-spacing:.5em;text-align:center;transition:border-color .12s}.bad{border-color:var(--bad)!important}.ok{border-color:#8fe3b4!important}p.e{color:var(--bad)}`,
    html: `<input type="text" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="四位數驗證碼" placeholder="0000" class="n"><p class="mu" role="status">正確的是 2580</p>`,
    run({ $, on, paint }) {
      const i = $('input'), p = $('p'), tell = (t, c = '') => { p.textContent = t; p.className = 'mu ' + c; }; paint(() => { i.value = ''; i.classList.remove('bad', 'ok'); tell('正確的是 2580'); });
      i.oninput = () => { i.value = i.value.replace(/\D/g, ''); i.classList.remove('bad', 'ok'); if (i.value.length < 4) return tell('正確的是 2580'); if (i.value === '2580') { i.classList.add('ok'); return tell('對了'); } i.classList.add('bad'); if (!on()) return; tell('驗證碼不對，直接重打就好', 'e'); i.select(); move(i, { translate: ['0', '-7px', '6px', '-4px', '2px', '0'] }, { duration: 300, easing: 'ease-out' }); };
    }
  };
  D.friction = {
    css: `ul{display:grid;gap:8px}li{display:flex;align-items:center;justify-content:space-between;gap:12px}.h{position:relative;overflow:hidden}.h::before{content:"";position:absolute;inset:0;background:rgb(255 166 158/.4);transform:scaleX(var(--p,0));transform-origin:0 50%}.h span{position:relative}.s{position:relative;width:132px;height:44px;border:1px solid var(--ln);border-radius:14px;background:rgb(0 0 0/.3);display:grid;place-items:center;padding-inline-start:36px;font-size:14px;color:var(--mu)}.s button{position:absolute;left:3px;top:3px;width:36px;height:36px;padding:0;border:0;border-radius:11px;background:#eef2fa;color:#10141d;display:grid;place-items:center;touch-action:none;cursor:grab}.s button::after{content:"";position:absolute;inset:-4px}.ask{position:absolute;inset:0;z-index:2;display:grid;place-items:center;background:rgb(5 8 16/.7)}.ask .k{display:grid;gap:12px;padding:20px}:host(:not([data-on])) .new,:host([data-on]) .old{display:none}`,
    html: `<ul class="w"><li>封存信件<button class="b" type="button" data-do="封存">封存</button></li><li>刪除帳號<button class="b old" type="button" data-do="刪除">刪除</button><button class="b h new" type="button"><span>按住刪除</span></button></li><li>付 1,330 元<button class="b old" type="button" data-do="付款">付款</button><div class="s new">滑動付款<button type="button" aria-label="往右滑動付款，或按住 Enter">${icon('m9 6 6 6-6 6')}</button></div></li></ul><p class="r mu" role="status">&nbsp;</p><div class="ask" hidden><div class="k"><b></b><div class="r"><button class="b" type="button" data-no>取消</button><button class="b p" type="button" data-yes>確定</button></div></div></div>`,
    run({ $, $$, on, el, paint }) {
      const say = $('p'), ask = $('.ask'), hold = $('.h'), rail = $('.s'), knob = $('.s button'); let n = 0, what = '', raf = 0, from = 0, by;
      const done = (t, undo) => { say.textContent = t; if (undo) { const b = document.createElement('button'); b.className = 'b'; b.type = 'button'; b.textContent = '復原'; b.onclick = () => { say.textContent = '已經放回來了'; }; say.append(' ', b); } };
      $$('[data-do]').forEach(b => { b.onclick = () => { what = b.dataset.do; if (on()) return done(`已${what}`, true); n++; $('.ask b').textContent = `確定要${what}嗎？`; ask.hidden = false; $('[data-yes]').focus({ preventScroll: true }); }; });
      $('[data-no]').onclick = () => { ask.hidden = true; }; $('[data-yes]').onclick = () => { ask.hidden = true; done(`已${what}，已經問了 ${n} 次「確定嗎」`); };
      const stop = () => { cancelAnimationFrame(raf); raf = 0; hold.style.setProperty('--p', 0); }, start = e => { if (raf && by === e.pointerId) return; stop(); by = e.pointerId; from = performance.now(); (function go() { const p = Math.min(1, (performance.now() - from) / 800); hold.style.setProperty('--p', p); if (p === 1) { stop(); return done('帳號已刪除'); } raf = requestAnimationFrame(go); })(); };
      // 示範播到一半被人接手時，示範那隻手指放開不能取消人按的
      const leave = e => { if (e.pointerId === by) stop(); }; hold.onpointerdown = start; hold.onpointerup = hold.onpointerleave = hold.onpointercancel = leave; hold.onblur = stop; hold.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); start(e); } }; hold.onkeyup = stop; el.ends.push(stop);
      const far = () => rail.clientWidth - 42, put = x => { knob.style.transform = `translateX(${x}px)`; }; Curio.drag(knob, { move: (e, dx) => put(clamp(dx, 0, far())), end: (e, dx) => { put(0); if (dx > far() * .9) done('付款完成'); } }); knob.onclick = e => { if (!e.detail) done('付款完成'); };
      paint(() => { n = 0; ask.hidden = true; say.innerHTML = '&nbsp;'; });
    }
  };
  D.waiting = {
    css: `.k{display:grid;gap:8px;padding:16px 20px;min-height:84px;align-content:center}.r i{width:18px;height:18px;border:2px solid var(--ln);border-top-color:var(--ac);border-radius:50%;flex:none}.go i{animation:t .9s linear infinite}@keyframes t{to{rotate:1turn}}.end i{border-color:#7fe3a8}`,
    html: `<div class="k w"><div class="r"><i aria-hidden="true"></i><span class="n" role="status">還沒開始</span></div></div><button class="b p" type="button">開始上傳</button>`,
    run({ $, on, el, later, paint }) {
      const k = $('.k'), s = $('span'), b = $('.b'); let w = null, turn = 0;
      b.onclick = () => { const id = ++turn; k.className = 'k w go'; w?.stop(); if (on()) { w = Curio.waiting(el, s, '正在上傳 1／3 張照片'); [2, 3].forEach(i => later(() => { if (id === turn) w.say(`正在上傳 ${i}／3 張照片`); }, i * 1300 - 1300)); } else s.textContent = '載入中…'; later(() => { if (id !== turn) return; k.className = 'k w end'; if (on()) s.textContent = `3 張照片都傳好了，花 ${Curio.lasted(w.stop())}`; else s.textContent = '完成'; }, 4200); };
      paint(() => { turn++; w?.stop(); k.className = 'k w'; s.textContent = '還沒開始'; });
    }
  };
  D.swap = {
    css: `.s{display:flex;align-items:center;gap:8px;padding:4px 4px 4px 16px}code{font:14px ui-monospace,Consolas,monospace}.x>*{grid-area:1/1}.x svg{transition:opacity .12s,filter .12s,scale .12s}.x svg:last-child{color:#8fe3b4}.x:not(.done) svg:last-child,.x.done svg:first-child{opacity:0;filter:blur(4px);scale:.7}:host(:not([data-on])) .x svg{transition:none;filter:none;scale:1}`,
    html: `<div class="k s"><code>npm run build</code><button class="x" type="button" aria-label="複製">${icon('copy')}${icon('check')}</button></div><p class="mu" role="status">&nbsp;</p>`,
    run({ $, later }) { const x = $('.x'), p = $('p'); let t = 0; x.onclick = () => { clearTimeout(t); const on = x.classList.toggle('done'); p.innerHTML = on ? '已複製（示範，不會動到剪貼簿）' : '&nbsp;'; if (on) t = later(() => { x.classList.remove('done'); p.innerHTML = '&nbsp;'; }, 1800); }; }
  };

  D.reason = {
    css: `form{display:grid;gap:8px}.m{color:var(--bad);font-size:14px;line-height:20px;min-height:20px}.m.ok{color:var(--mu)}.b:disabled{opacity:.4;cursor:not-allowed}input[aria-invalid=true]{border-color:var(--bad)}`,
    html: `<form class="w"><label for="a">收件人</label><input id="a" type="text" placeholder="王小明" autocomplete="off" aria-describedby="m"><p class="m" id="m" role="status"></p><button class="b p" type="submit">下訂單</button></form>`,
    run({ $, on, paint }) {
      const i = $('input'), m = $('.m'), b = $('.b'), look = () => { b.disabled = !on() && !i.value.trim(); };
      paint(() => { i.value = m.textContent = ''; i.removeAttribute('aria-invalid'); look(); }); i.oninput = () => { m.textContent = ''; i.removeAttribute('aria-invalid'); look(); };
      $('form').onsubmit = e => { e.preventDefault(); const ok = !!i.value.trim(); m.textContent = ok ? '訂單送出了' : '還沒填收件人'; m.classList.toggle('ok', ok); i.setAttribute('aria-invalid', !ok); if (!ok) i.focus({ preventScroll: true }); };
    }
  };
  D.save = {
    css: `.w{display:grid;gap:8px}.r{justify-content:space-between;min-height:44px}.r .mu{min-width:52px;text-align:end}.sw{position:relative;width:52px;height:44px;padding:0;border:0;background:none}.sw::before{content:"";position:absolute;inset:8px 0;border-radius:14px;background:var(--sf2);border:1px solid rgb(255 255 255/.4);transition:background-color .16s}.sw::after{content:"";position:absolute;left:4px;top:12px;width:20px;height:20px;border-radius:10px;background:#eef2fa;transition:translate .16s var(--ez)}.sw[aria-checked=true]::before{background:#3b6fd1}.sw[aria-checked=true]::after{translate:24px 0}.n1{display:grid;grid-template-columns:1fr auto;gap:8px}:host([data-on]) .n1{padding-top:12px;border-top:1px solid var(--ln)}`,
    html: `<div class="w"><div class="r"><span id="t">新訂單通知</span><span class="r"><span class="mu a" role="status"></span><button class="sw" type="button" role="switch" aria-checked="false" aria-labelledby="t"></button></span></div><div class="n1"><input type="text" aria-label="店名" autocomplete="off"><button class="b sv" type="button">儲存</button></div><button class="b re" type="button">重新整理頁面</button></div>`,
    run({ $, on, paint }) {
      const s = $('.sw'), i = $('input'), a = $('.a'); let kept = { on: false, name: '河岸店' }; const load = () => { s.setAttribute('aria-checked', kept.on); i.value = kept.name; a.textContent = ''; };
      paint(() => { kept = { on: false, name: '河岸店' }; load(); });
      s.onclick = () => { const v = s.getAttribute('aria-checked') !== 'true'; s.setAttribute('aria-checked', v); if (on()) { kept.on = v; a.textContent = '已儲存'; } };
      $('.sv').onclick = () => { kept = { on: on() ? kept.on : s.getAttribute('aria-checked') === 'true', name: i.value }; a.textContent = '已儲存'; }; $('.re').onclick = load;
    }
  };

  D.press = {
    css: `.w{display:grid;gap:20px}.n,.c{display:flex;gap:4px}.n button,.c button{min-height:44px;padding:0 12px;border:0;border-radius:10px;background:none;color:var(--mu);white-space:nowrap}:is(.n,.c) [aria-pressed=true]{color:var(--ink);font-weight:650}:host([data-on]) .n{gap:2px;padding:4px;border-radius:14px;background:rgb(255 255 255/.08);box-shadow:inset 0 1px 2px rgb(0 0 0/.4)}:host([data-on]) .n button{flex:1;color:var(--ink)}:host([data-on]) .n [aria-pressed=true]{background:#3b4152;box-shadow:0 2px 6px rgb(0 0 0/.4)}:host([data-on]) .c{gap:8px}:host([data-on]) .c button{border:1px solid rgb(255 255 255/.28);background:var(--sf);color:var(--ink)}:host([data-on]) .c [aria-pressed=true]{border-color:#eef2fa;background:#eef2fa;color:#10141d}.t{padding:0 12px}`,
    html: `<div class="w"><div class="n" role="group" aria-label="導覽">${['首頁', '訂單', '設定'].map((t, i) => `<button type="button" aria-pressed="${i === 1}">${t}</button>`).join('')}</div><div class="c" role="group" aria-label="篩選">${['全部', '待出貨', '已完成'].map((t, i) => `<button type="button" aria-pressed="${!i}">${t}</button>`).join('')}</div><p class="mu t">共 18 筆，最早的是今天早上</p></div>`,
    run({ $$ }) { for (const s of ['.n', '.c']) $$(`${s} button`).forEach((b, _, L) => { b.onclick = () => L.forEach(x => x.setAttribute('aria-pressed', x === b)); }); }
  };
  D.echo = {
    css: `.a{display:grid;gap:8px;padding:16px;height:216px;align-content:center}.a b{font-size:16px}.a .mu{line-height:1.5}.a .b{width:100%}:host([data-on]) .old,:host(:not([data-on])) .new{display:none}`,
    html: `<div class="k a w"><b>訂閱電子報</b><p class="mu old">在這裡訂閱我們的電子報。</p><input type="text" aria-label="電子郵件" placeholder="name@example.com"><p class="mu old">請輸入你的電子郵件，再按下訂閱。</p><p class="mu new">每月一封，信裡隨時可以取消。</p><button class="b p" type="button">訂閱</button></div>`,
    run() {}
  };
  D.exception = {
    css: `ul{padding:4px 16px}li{display:flex;align-items:center;justify-content:space-between;gap:12px;height:40px}li+li{border-top:1px solid var(--ln)}em{font-style:normal;font-size:14px}:host(:not([data-on])) em,:host([data-on]) .bad{padding:0 8px;border-radius:12px;font-weight:600;line-height:24px}:host(:not([data-on])) .ok{color:#8ce8b1;background:rgb(110 220 160/.16)}:host(:not([data-on])) .go{color:#9cc4ff;background:rgb(120 170 255/.18)}:host([data-on]) em:not(.bad){color:var(--mu)}.bad{color:#ffcf6b;background:rgb(255 207 107/.16)}`,
    html: `<ul class="k w">${[['2041', '已出貨', 'ok'], ['2040', '已出貨', 'ok'], ['2039', '晚了兩天', 'bad'], ['2038', '準備中', 'go'], ['2037', '已出貨', 'ok']].map(([n, t, c]) => `<li><span class="n">訂單 ${n}</span><em class="${c}">${t}</em></li>`).join('')}</ul>`,
    run() {}
  };
  D.rowlink = {
    css: `ul{padding:4px 8px}li{display:flex;align-items:center;gap:12px;height:48px;padding:0 8px;border-radius:10px}li+li{margin-top:2px}li span:first-child{flex:1}.x2{display:inline-grid;place-items:center;min-height:44px;padding:0 4px;border:0;background:none;color:var(--ac);font-size:14px;text-decoration:underline;text-underline-offset:3px}:host([data-on]) li{cursor:pointer;transition:background-color .15s}:host([data-on]) .x2{color:var(--mu);text-decoration:none}@media(hover:hover){:host([data-on]) li:hover{background:rgb(255 255 255/.08)}}`,
    html: `<ul class="k w">${['春季陶藝展', '河岸電影夜', '舊鐵橋夜跑'].map(t => `<li><span>${t}</span><button class="x2" type="button" aria-label="打開${t}">打開</button></li>`).join('')}</ul><p class="mu" role="status">&nbsp;</p>`,
    run({ $, $$, on, paint }) { const p = $('p'), go = t => { p.textContent = `打開了「${t}」`; }; paint(() => { p.innerHTML = '&nbsp;'; }); $$('li').forEach(li => { const t = li.firstElementChild.textContent; li.onclick = e => { if (on() || e.target.closest('button')) go(t); else p.textContent = '沒有反應'; }; }); }
  };
  D.tally = {
    css: `.c{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.c button{display:inline-flex;align-items:center;gap:4px;min-height:44px;padding:0 14px;border:1px solid rgb(255 255 255/.28);border-radius:12px;background:var(--sf);color:var(--ink);white-space:nowrap}.c [aria-pressed=true]{border-color:#eef2fa;background:#eef2fa;color:#10141d}:host([data-on]) .c button{gap:8px;padding-inline-end:10px}:host([data-on]) .c span{display:inline-grid;place-items:center;min-width:24px;height:22px;padding:0 8px;border-radius:99px;background:rgb(255 255 255/.16);font-size:13px;font-weight:600;font-variant-numeric:tabular-nums}:host([data-on]) .c [aria-pressed=true] span{background:rgb(16 20 29/.14)}`,
    html: `<div class="c w" role="group" aria-label="篩選">${[['全部', 128], ['2026 年', 24], ['待出貨', 7], ['第 3 倉', 12]].map(([t, n], i) => `<button type="button" aria-pressed="${!i}">${t}<span>${n}</span></button>`).join('')}</div>`,
    run({ $$ }) { $$('.c button').forEach((b, _, L) => { b.onclick = () => L.forEach(x => x.setAttribute('aria-pressed', x === b)); }); }
  };
  D.scroll = {
    css: `.k{height:208px;overflow:auto;border-radius:24px}.k::-webkit-scrollbar{width:16px}.k::-webkit-scrollbar-track{background:#f1f1f1}.k::-webkit-scrollbar-thumb{background:#b5b5b5}.k::-webkit-scrollbar-button:single-button{display:block;height:16px;background:#dcdcdc}li{display:flex;justify-content:space-between;padding:12px 20px}li+li{border-top:1px solid var(--ln)}:host([data-on]) .k::-webkit-scrollbar{width:10px}:host([data-on]) .k::-webkit-scrollbar-button:single-button{display:none}:host([data-on]) .k::-webkit-scrollbar-track{margin-block:20px;background:none}:host([data-on]) .k::-webkit-scrollbar-thumb{border:3px solid transparent;border-radius:5px;background:rgb(255 255 255/.34) content-box}:host([data-on]) .k::-webkit-scrollbar-thumb:hover{background-color:rgb(255 255 255/.6)}`,
    html: `<ul class="k w" tabindex="0" aria-label="訂單">${['手沖濾杯', '亞麻圍裙', '黃銅書擋', '木托盤', '陶杯', '帆布袋', '磨豆機', '玻璃罐'].map((t, i) => `<li><span>${t}</span><span class="mu n">${[620, 880, 450, 760, 390, 280, 2400, 180][i]}</span></li>`).join('')}</ul>`,
    run({ $, paint }) { paint(() => { $('.k').scrollTop = 0; }); }
  };
  D.footer = {
    css: `.w{width:min(100%,300px)}.new{display:none}.old p{margin-bottom:8px}.old .b{padding:0 12px;font-size:14px}:host([data-on]) .old{display:none}:host([data-on]) .new{display:grid;gap:12px}.big{display:grid;gap:12px;padding:20px;border-radius:20px;background:#2a2620}.big b{font-size:18px;line-height:1.35}.big .b{justify-self:start;border:0;background:#f4d57a;color:#211f1a;font-weight:650}.l{display:flex;gap:16px;font-size:14px}.l a{display:inline-flex;align-items:center;min-height:44px;color:inherit}small{color:var(--mu);font-size:12px}`,
    html: `<div class="w"><div class="old"><p class="mu"><a href="#" style="color:inherit">原始碼</a>以 MIT 授權公開。</p><button class="b" type="button">訂閱電子報</button> <button class="b" type="button">使用說明</button></div><div class="new"><div class="big"><b>每月一封，寫新的豆子</b><button class="b" type="button">訂閱電子報</button></div><div class="l"><a href="#">使用說明</a><a href="#">原始碼</a></div><small>以 MIT 授權公開</small></div></div>`,
    run({ root }) { root.addEventListener('click', e => { if (e.target.closest('a')) e.preventDefault(); }); }
  };

  /* ---------- 說不說、說什麼 ---------- */
  D.tell = {
    css: `.w{display:grid;gap:12px}.k{display:flex;align-items:center;justify-content:space-between;min-height:56px;padding:0 4px 0 16px}.k.done b{text-decoration:line-through;color:var(--mu)}b{font-weight:500}.x svg{opacity:.4}.done .x svg{opacity:1;color:#8fe3b4}.m{min-height:44px;padding:11px 16px;border-radius:12px;background:#eef2fa;color:#10141d;line-height:22px;visibility:hidden;opacity:0;translate:0 8px;transition:opacity .16s,translate .16s var(--ez),visibility 0s .16s}.m.up{visibility:visible;opacity:1;translate:none;transition-delay:0s}`,
    html: `<div class="w"><div class="k"><b>回覆報價單</b><button class="x" type="button" aria-label="標成完成" aria-pressed="false">${icon('check')}</button></div><button class="b" type="button">寄給客戶</button><p class="m" role="status"></p></div>`,
    run({ $, on, later, paint }) {
      const k = $('.k'), c = $('.x'), m = $('.m'); let n = 0; const say = t => { const id = ++n; m.textContent = t; m.classList.add('up'); later(() => { if (id === n) m.classList.remove('up'); }, 2400); };
      paint(() => { n++; m.classList.remove('up'); m.textContent = ''; k.classList.remove('done'); c.setAttribute('aria-pressed', false); });
      c.onclick = () => { const v = k.classList.toggle('done'); c.setAttribute('aria-pressed', v); if (!on()) say(v ? '已經標成完成' : '已經取消完成'); }; $('.b').onclick = () => say('寄出去了，對方約一分鐘後收到');
    }
  };
  D.partial = {
    css: `.w{display:grid;gap:8px}.nav{display:flex;gap:16px;min-height:32px;align-items:center}.nav b{font-weight:600}.nav i{display:inline-grid;place-items:center;min-width:22px;height:22px;margin-inline-start:4px;padding:0 6px;border-radius:11px;background:#3b6fd1;font:600 13px/1 system-ui}.g{display:grid;grid-template-columns:1fr 1fr;gap:8px}.k{display:grid;align-content:center;gap:4px;height:100px;padding:12px 16px}.k strong{font-size:24px;line-height:1.2}.all{display:none;place-items:center;height:140px}.bad.all-off .nav,.bad.all-off .g{display:none}.bad.all-off .all{display:grid}`,
    html: `<div class="w"><div class="nav"><b>訂單</b><span class="mu">庫存<i class="n">3</i></span></div><div class="g"><div class="k"><span class="mu">今天的訂單</span><strong class="n">18 筆</strong></div><div class="k s" role="status"><span class="mu">快沒貨的</span><strong class="n">3 項</strong></div></div><div class="k all" role="alert">發生錯誤，請稍後再試</div><button class="b" type="button">把庫存弄壞</button></div>`,
    run({ $, on, paint }) {
      const w = $('.w'), b = $('.b'), s = $('.s'), i = $('i'); let bad = false;
      const go = paint(() => { w.classList.toggle('bad', bad); w.classList.toggle('all-off', !on()); i.hidden = bad; s.innerHTML = `<span class="mu">快沒貨的</span>${bad ? '<span>暫時讀不到</span>' : '<strong class="n">3 項</strong>'}`; b.textContent = bad ? '修好' : '把庫存弄壞'; }); b.onclick = () => { bad = !bad; go(); };
    }
  };

  /* ---------- 從哪來、往哪去 ---------- */
  D.origin = {
    css: `:host{align-content:start}.h{display:flex;justify-content:space-between;width:100%}.h>div{position:relative}.m{position:absolute;z-index:1;top:52px;display:grid;width:172px;padding:6px;border-radius:18px;opacity:0;visibility:hidden;transform:scale(.72);transform-origin:50% 0;transition:opacity .12s,transform .14s var(--ez),visibility 0s .14s}.m.open{opacity:1;visibility:visible;transform:none;transition:opacity .12s,transform .22s var(--ez)}.h :first-child>.m{left:0}.h :last-child>.m{right:0}:host([data-on]) .h :first-child>.m{transform-origin:32px 0}:host([data-on]) .h :last-child>.m{transform-origin:calc(100% - 32px) 0}.m button{min-height:44px;padding:0 12px;border:0;border-radius:12px;background:none;text-align:start}@media(hover:hover){.m button:hover{background:rgb(255 255 255/.1)}}`,
    html: `<div class="h">${[['檔案', ['新增', '開啟', '匯出']], ['更多', ['重新命名', '分享', '封存']]].map(([n, L]) => `<div><button class="b" type="button" aria-haspopup="menu" aria-expanded="false">${n}</button><div class="k m" role="menu" aria-label="${n}">${L.map(t => `<button type="button" role="menuitem" tabindex="-1">${t}</button>`).join('')}</div></div>`).join('')}</div>`,
    run({ $$, root, el }) {
      const B = $$('.b'), M = $$('.m'), put = (i, on, keys) => { M.forEach((m, k) => { m.classList.toggle('open', on && k === i); B[k].setAttribute('aria-expanded', on && k === i); }); if (on && keys) M[i].children[0].focus(); };
      B.forEach((b, i) => { b.onclick = e => put(i, !M[i].classList.contains('open'), !e.detail); });
      M.forEach((m, i) => { m.onclick = () => { put(i, false); B[i].focus({ preventScroll: true }); }; m.onkeydown = e => { const L = [...m.children], n = Curio.step(e, L.indexOf(root.activeElement), L.length); if (n !== undefined) L[n].focus(); else if (e.key === 'Escape') m.onclick(); }; });
      const out = e => { if (!e.composedPath().some(n => n.classList?.contains('m') || B.includes(n))) put(0, false); }; addEventListener('pointerdown', out); el.ends.push(() => removeEventListener('pointerdown', out));
    }
  };
  D.expand = {
    css: `.g{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:min(100%,300px)}.c{display:grid;gap:8px;padding:8px 8px 12px;border-radius:20px;text-align:start}.c i,.pg i{display:block;border-radius:12px;background:var(--c)}.c i{height:72px}.c span{padding-inline:6px}.pg{position:absolute;inset:16px;z-index:2;display:grid;align-content:start;gap:8px;padding:12px;border-radius:24px;overflow:hidden}.pg i{height:92px}.pg h4{padding-inline:6px;font-size:17px}.pg p{padding-inline:6px}.pg .x{border-radius:8px;position:absolute;right:16px;top:16px;background:rgb(0 0 0/.45)}`,
    html: `<div class="g">${[['北側步道', '#5f7f77,#27403c'], ['湖邊木屋', '#8a7a9c,#3b3350']].map(([n, c]) => `<button class="k c" type="button" style="--c:linear-gradient(150deg,${c})"><i></i><span>${n}</span></button>`).join('')}</div><div class="k pg" role="dialog" hidden><i></i><h4></h4><p class="mu">來回約兩小時，中段有遮蔭。</p><button class="x" type="button" aria-label="關閉">${icon('M6 6l12 12M18 6 6 18')}</button></div>`,
    run({ $, $$, on, el, root }) {
      const pg = $('.pg'), m = Curio.morph(el, pg, { take: true }); let from = null, by = false; const hide = () => { pg.hidden = true; from.style.visibility = ''; from.focus({ preventScroll: true }); };
      $$('.c').forEach(c => { c.onclick = () => { from = c; by = on(); pg.hidden = false; pg.style.setProperty('--c', c.style.getPropertyValue('--c')); $('h4').textContent = c.textContent; pg.setAttribute('aria-label', c.textContent); if (by) m.open(c); $('.x').focus({ preventScroll: true }); }; });
      const shut = () => { if (pg.hidden) return; if (by) m.shut(hide); else hide(); }; $('.x').onclick = shut; root.addEventListener('keydown', e => { if (e.key === 'Escape' && !pg.hidden) { e.stopPropagation(); shut(); } });
    }
  };
  D.gap = {
    css: `:host{gap:12px}ul{position:relative;display:grid;align-content:start;gap:8px;height:156px}li{display:flex;align-items:center;gap:8px;height:46px;padding-inline-start:16px;border-radius:14px}li span{flex:1}`,
    html: `<ul class="w"></ul><button class="b" type="button">放回來</button>`,
    run({ $, on }) {
      const u = $('ul'), all = ['繳水費', '回覆房東', '買咖啡豆'], li = t => { const e = document.createElement('li'); e.className = 'k'; e.dataset.k = t; e.innerHTML = `<span>${t}</span><button class="x" type="button" aria-label="刪除${t}">${icon('trash')}</button>`; return e; };
      const fill = () => { u.replaceChildren(...all.map(li)); }; fill(); $('.b').onclick = fill;
      u.onclick = e => { const r = e.target.closest('.x')?.parentNode; if (!r || r.dataset.off) return; const rest = [...u.children].filter(x => x !== r && !x.dataset.off), next = r.nextElementSibling || r.previousElementSibling; if (!on() || calm.matches) r.remove(); else { const go = Curio.shift(rest), y = r.offsetTop; r.dataset.off = 1; r.style.cssText = `position:absolute;z-index:0;top:${y}px;left:0;right:0`; go(rest, 260); move(r, { opacity: [1, 0], scale: [1, .96] }, { duration: 160, fill: 'both' }).finished.then(() => r.remove(), () => {}); } (next?.querySelector('.x') || $('.b')).focus({ preventScroll: true }); };
    }
  };
  D.heir = {
    css: `:host{gap:12px}ul{display:grid;align-content:start;gap:8px;height:156px}li{display:flex;align-items:center;gap:8px;height:46px;padding-inline-start:16px;border-radius:14px}li span{flex:1}.x:focus,.b:focus{outline:2px solid var(--ac);outline-offset:-4px}`,
    html: `<ul class="w" aria-label="待辦"></ul><button class="b" type="button">放回來</button><p class="mu" role="status"></p>`,
    run({ $, host, root, on, paint }) {
      const u = $('ul'), b = $('.b'), say = $('[role=status]'), fill = () => { u.innerHTML = ['繳水費', '回覆房東', '買咖啡豆'].map(t => `<li class="k"><span>${t}</span><button class="x" type="button" aria-label="刪除${t}">${icon('trash')}</button></li>`).join(''); };
      const tell = () => { const a = root.activeElement; say.textContent = a ? `焦點在「${a.getAttribute('aria-label') || a.textContent}」` : '焦點不見了，要從頁面最上面重來'; };
      u.onclick = e => { const li = e.target.closest('.x')?.parentNode; if (!li) return; const next = li.nextElementSibling; if (on()) (next?.querySelector('.x') || b).focus({ preventScroll: true }); li.remove(); tell(); };
      b.onclick = () => { fill(); $('.x').focus({ preventScroll: true }); tell(); }; paint(() => { fill(); say.textContent = '\u00a0'; });
    }
  };
  D.line = {
    css: `.t{position:relative;display:flex;border-bottom:1px solid var(--ln)}.t button{min-height:44px;padding:0 20px;border:0;background:none;color:var(--mu)}.t [aria-selected=true]{color:var(--ink);font-weight:650}.t i{position:absolute;left:0;bottom:-1px;width:100px;height:3px;border-radius:2px;background:var(--ink);transform-origin:0 0}:host([data-on]) .t i{transition:transform .24s var(--ez)}.v{width:min(100%,260px);min-height:46px}`,
    html: `<div class="t" role="tablist" aria-label="訂單">${['處理中', '已出貨', '退貨'].map((n, i) => `<button type="button" role="tab" id="t${i}" aria-controls="v" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${n}</button>`).join('')}<i></i></div><p class="v mu" id="v" role="tabpanel" aria-labelledby="t0"></p>`,
    run({ $, $$ }) {
      const T = $$('.t button'), i = $('i'), S = ['三筆正在包裝，今天會寄出。', '兩筆在路上，最快明天到。', '一筆退款已送出，三天內入帳。'];
      const go = n => { T.forEach((b, k) => { b.setAttribute('aria-selected', k === n); b.tabIndex = k === n ? 0 : -1; }); i.style.transform = `translateX(${T[n].offsetLeft + 16}px) scaleX(${(T[n].offsetWidth - 32) / 100})`; $('.v').textContent = S[n]; $('.v').setAttribute('aria-labelledby', 't' + n); }; go(0);
      T.forEach((b, n) => { b.onclick = () => go(n); b.onkeydown = e => { const k = Curio.step(e, n, 3); if (k !== undefined) { go(k); T[k].focus(); } }; });
    }
  };
  D.stagger = {
    css: `ul{display:grid;gap:8px}li{display:flex;justify-content:space-between;padding:6px 14px;border-radius:12px;font-size:14px}`,
    html: `<ul class="w">${[['台北', '26°'], ['台中', '28°'], ['台南', '30°'], ['花蓮', '25°']].map(([a, b]) => `<li class="k"><span>${a}</span><span class="n">${b}</span></li>`).join('')}</ul><button class="b" type="button">重新載入</button>`,
    run({ $, $$, on }) { let A = []; $('.b').onclick = () => { A.forEach(a => a.cancel()); A = $$('li').map((e, i) => move(e, on() ? { opacity: [0, 1], translate: ['0 14px', '0 0'] } : { opacity: [0, 0, 1] }, on() ? { duration: 280, delay: calm.matches ? 0 : i * 40, fill: 'backwards' } : { duration: 200, easing: 'steps(1)' })); }; }
  };
  D.stack = {
    css: `.w{position:relative;height:176px}.pg{display:grid;gap:8px;padding:8px 4px;color:var(--mu);font-size:14px}.z{position:absolute;inset:0 0 auto}.z button{position:absolute;inset:0 0 auto;display:flex;align-items:center;gap:8px;width:100%;height:46px;padding:0 14px;border:1px solid rgb(255 255 255/.24);border-radius:14px;background:#343947;text-align:start;box-shadow:0 8px 18px -6px rgb(0 0 0/.6);transform:translateY(var(--y)) scale(var(--s,1));opacity:var(--o,1);transition:transform .3s var(--ez),opacity .2s}:host(:not([data-on])) .z button{transition:none}`,
    html: `<div class="w"><div class="pg"><span>今天要做的事</span><span>整理三月的照片</span><span>把報名表寄給老師</span><span>打電話訂位</span></div><div class="z"></div></div><button class="b" type="button">來一則通知</button>`,
    run({ $, on, paint }) {
      const z = $('.z'), T = ['備份完成', '小安傳了訊息', '有新的版本', '外送快到了']; let n = 0, open = false;
      const lay = paint(() => { const L = [...z.children].reverse(); L.forEach((e, i) => { const flat = !on() || open; e.style.setProperty('--y', flat ? i * 50 + 'px' : Math.min(i, 3) * 9 + 'px'); e.style.setProperty('--s', flat ? 1 : 1 - Math.min(i, 3) * .05); e.style.setProperty('--o', !flat && i > 2 ? 0 : 1); e.tabIndex = flat || !i ? 0 : -1; e.setAttribute('aria-label', e.textContent + (flat ? '' : `，共 ${L.length} 則，按一下展開`)); }); });
      $('.b').onclick = () => { const e = document.createElement('button'); e.type = 'button'; e.innerHTML = icon('bell') + `<span>${T[n++ % 4]}</span>`; e.style.setProperty('--y', '-24px'); e.style.setProperty('--o', 0); if (z.children.length > 3) z.firstChild.remove(); z.append(e); if (on()) e.offsetWidth; lay(); };
      z.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (on() && !open && z.children.length > 1) { open = true; lay(); return; } b.remove(); if (z.children.length < 2) open = false; lay(); };
    }
  };
  D.recede = {
    css: `:host{padding:0;gap:0}.pg{display:grid;align-content:center;justify-items:center;gap:16px;width:100%;height:264px;background:#1d212c}.sh{position:absolute;inset:0;background:rgb(5 7 12/.62);opacity:0;pointer-events:none}.d{position:absolute;inset:0;margin:auto;display:grid;gap:12px;width:220px;height:max-content;padding:20px;text-align:center;opacity:0;visibility:hidden;transform:translateY(14px) scale(.96)}.d,.sh{transition:opacity .16s,transform .16s,visibility 0s .16s}.open .d,.open .sh{opacity:1;visibility:visible;transform:none;transition:opacity .24s,transform .24s var(--ez)}
:host([data-on]) .pg{transition:transform .16s,border-radius .16s}:host([data-on]) .open .pg{transform:scale(.97);border-radius:20px;transition:transform .24s var(--ez),border-radius .24s}:host(:not([data-on])) .sh{display:none}.all{position:relative;width:100%}`,
    html: `<div class="all"><div class="pg"><p>三月的帳單共 1,280 元</p><button class="b p" type="button">付款</button></div><div class="sh"></div><div class="k d" role="dialog" aria-label="確認付款"><p>從小豬帳戶扣款？</p><button class="b p" type="button">好</button></div></div>`,
    run({ $, $$, root }) { const a = $('.all'), pg = $('.pg'), [b, ok] = $$('.b'), put = on => { a.classList.toggle('open', on); pg.inert = on; (on ? ok : b).focus({ preventScroll: true }); }; b.onclick = () => put(true); ok.onclick = $('.sh').onclick = () => put(false); root.addEventListener('keydown', e => { if (e.key === 'Escape' && pg.inert) { e.stopPropagation(); put(false); } }); }
  };
  D.inplace = {
    css: `.a{position:relative;width:min(100%,280px);height:212px;overflow:hidden}.f{position:absolute;inset:0;display:grid;grid-template-rows:auto 1fr auto;gap:8px;padding:12px;transition:translate .22s var(--ez),opacity .16s,visibility .22s}.h{display:flex;align-items:center;gap:4px;min-height:44px}.h b{padding-inline-start:4px}.f .b{width:100%}.two{opacity:0;visibility:hidden}.open .two{opacity:1;visibility:visible}:host(:not([data-on])) .two{inset:24px 16px 8px;background:#343a49;box-shadow:0 16px 40px rgb(0 0 0/.6);translate:0 12px}:host(:not([data-on])) .open .two{translate:none}:host([data-on]) .two{translate:24px 0;border:0}:host([data-on]) .open .two{translate:none}:host([data-on]) .open .one{translate:-24px 0;opacity:0;visibility:hidden}:host([data-on]) .f{border:0;background:none}`,
    html: `<div class="k a"><div class="k f one"><div class="h"><b>結帳</b></div><p class="mu">送到河岸路 12 號</p><button class="b go" type="button">付款方式</button></div><div class="k f two" role="group" aria-label="付款方式"><div class="h"><button class="x bk" type="button" aria-label="返回">${icon('left')}</button><b>付款方式</b></div><input type="text" aria-label="卡片末四碼" placeholder="卡片末四碼" inputmode="numeric"><button class="b ok" type="button">用這張卡</button></div></div>`,
    run({ $, on, paint }) { const a = $('.a'), put = o => { a.classList.toggle('open', o); $('.two').inert = !o; $('.one').inert = o && on(); }; $('.go').onclick = () => { put(true); if (on()) $('.bk').focus({ preventScroll: true }); }; const back = () => { put(false); $('.go').focus({ preventScroll: true }); }; $('.bk').onclick = back; $('.ok').onclick = back; paint(() => put(false)); }
  };
  D.theme = {
    css: `:host{padding:0}.l{position:absolute;inset:0;display:grid;align-content:center;gap:8px;padding:28px;background:#12141b}.l.day{background:#f4f1ea;color:#23252c}.l.day .mu{color:#5b5f6b}.l h4{font-size:21px}.top{z-index:1}.x{position:absolute;z-index:3;right:20px;top:20px;border:1px solid currentColor;background:rgb(127 127 127/.16)}.x.day{color:#23252c}`,
    html: `<div class="l"><h4>夜裡的圖書館</h4><p class="mu">開到十點，二樓有插座。</p></div><div class="l day" aria-hidden="true"><h4>夜裡的圖書館</h4><p class="mu">開到十點，二樓有插座。</p></div><button class="x" type="button" aria-label="切換深淺色" aria-pressed="false">${icon('M12 4v1M12 19v1M4 12h1M19 12h1M6.300 6.300l.7.7M17 17l.7.7M6.300 17.700l.7-.7M17 7l.7-.7M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z')}</button>`,
    run({ $, $$, on, host }) {
      const [night, day] = $$('.l'), x = $('.x'); let sun = false, a = null; day.classList.add('top'); day.style.clipPath = 'circle(0)';
      x.onclick = () => { sun = !sun; x.classList.toggle('day', sun); x.setAttribute('aria-pressed', sun); day.setAttribute('aria-hidden', !sun); night.setAttribute('aria-hidden', sun); if (!on() || calm.matches) { a?.cancel(); a = null; day.style.clipPath = sun ? 'none' : 'circle(0)'; return; } if (a?.playState === 'running') { a.reverse(); return; } const r = host.getBoundingClientRect(), b = x.getBoundingClientRect(), cx = b.left + b.width / 2 - r.left, cy = b.top + b.height / 2 - r.top, R = Math.hypot(Math.max(cx, r.width - cx), Math.max(cy, r.height - cy)), f = [`circle(0px at ${cx}px ${cy}px)`, `circle(${R}px at ${cx}px ${cy}px)`]; a?.cancel(); a = day.animate({ clipPath: sun ? f : f.reverse() }, { duration: 440, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' }); };
    }
  };

  /* ---------- 手勢與指標 ---------- */
  D.lift = {
    css: `ul{display:grid;gap:8px}li{position:relative;display:flex;align-items:center;gap:12px;height:48px;padding:0 16px;border-radius:14px;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none}li svg{color:var(--mu)}:host([data-on]) li{transition:transform .2s var(--ez),scale .16s,box-shadow .16s}li.up{z-index:2;cursor:grabbing}:host([data-on]) li.up{transition:scale .16s,box-shadow .16s;scale:1.03;background:var(--sf2);box-shadow:0 4px 8px rgb(0 0 0/.3),0 18px 36px -8px rgb(0 0 0/.7)}`,
    html: `<ul class="w" aria-label="播放順序">${['前奏', '副歌', '間奏', '尾聲'].map(t => `<li class="k" tabindex="0">${icon('M5 9h14M5 15h14')}<span>${t}</span></li>`).join('')}</ul>`,
    run({ $, on }) {
      const u = $('ul'), H = 56; let i = 0, to = 0, L = [];
      const put = (e, n) => { const o = [...u.children].filter(x => x !== e); u.insertBefore(e, o[n] || null); };
      [...u.children].forEach(e => {
        Curio.drag(e, { hold: true, start() { L = [...u.children]; i = to = L.indexOf(e); e.classList.add('up'); }, move(v, dx, dy) { e.style.transform = `translateY(${clamp(dy, -i * H - 12, (L.length - 1 - i) * H + 12)}px)`; to = clamp(i + Math.round(dy / H), 0, L.length - 1); if (on()) L.forEach((x, k) => { if (x !== e) x.style.transform = k > i && k <= to ? `translateY(${-H}px)` : k < i && k >= to ? `translateY(${H}px)` : ''; }); }, end(v) { const y = e.getBoundingClientRect().top; if (v.type === 'pointercancel') to = i; u.style.setProperty('pointer-events', 'none'); L.forEach(x => { x.style.transition = 'none'; x.style.transform = ''; }); put(e, to); const d = y - e.getBoundingClientRect().top; u.offsetWidth; L.forEach(x => { x.style.transition = ''; }); e.classList.remove('up'); if (on() && d) move(e, { transform: [`translateY(${d}px)`, 'none'] }, { duration: 200 }); u.style.removeProperty('pointer-events'); } });
        e.onkeydown = v => { const n = [...u.children].indexOf(e), k = v.key === 'ArrowUp' ? n - 1 : v.key === 'ArrowDown' ? n + 1 : -1; if (k < 0 || k > 3) return; v.preventDefault(); put(e, k); e.focus(); };
      });
    }
  };
  D.swipe = {
    css: `ul{display:grid;gap:12px}li{position:relative;display:flex;height:60px;border-radius:16px;overflow:hidden;background:var(--sf2)}.c{position:relative;z-index:1;flex:1;min-width:0;display:grid;align-content:center;padding:0 16px;background:var(--sf);line-height:1.4;user-select:none;-webkit-user-select:none}.c *{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.a{display:flex}.a button{width:64px;border:0;background:#3a4257;font-size:14px}.a button+button{background:#7a3b3b}:host([data-on]) .c{position:absolute;inset:0;touch-action:pan-y;cursor:grab}:host([data-on]) .a{margin-inline-start:auto}.a button:focus-visible{outline-offset:-4px}`,
    html: `<ul class="w">${[['阿哲', '照片我放在共用資料夾了'], ['語晴', '週六改約下午可以嗎']].map(([a, b]) => `<li class="k"><div class="c"><b>${a}</b><span class="mu">${b}</span></div><div class="a"><button type="button">封存</button><button type="button">刪除</button></div></li>`).join('')}</ul><p class="mu" role="status">&nbsp;</p>`,
    run({ $, $$, on, el, paint }) {
      const all = $$('li').map(li => { const c = li.firstChild, s = Curio.spring(el, x => { c.style.transform = x ? `translateX(${x}px)` : ''; }, { k: 420, c: 36 }), f = Curio.fling(); let x0 = 0; Curio.drag(c, { start(e) { if (!on()) return false; x0 = s.x; f.start(x0); }, move(e, dx) { const x = Curio.rubber(x0 + dx, -128, 0, 40); s.set(x); f.add(x); }, end(e, dx) { const v = f.v, open = Math.abs(dx) < 4 ? false : Math.abs(v) > 300 ? v < 0 : s.x < -64; if (open) all.forEach(o => { if (o !== s) o.to(0); }); s.to(open ? -128 : 0, Math.abs(v) > 300 ? v : undefined); } }); li.lastChild.addEventListener('focusin', e => { if (on() && e.target.matches(':focus-visible')) s.set(-128); }); li.lastChild.addEventListener('focusout', e => { if (on() && !li.contains(e.relatedTarget)) s.to(0); }); return s; });
      paint(() => all.forEach(s => s.set(0))); $('ul').onclick = e => { const b = e.target.closest('.a button'); if (b) { $('p').textContent = `已${b.textContent}：${b.closest('li').querySelector('b').textContent}`; all.forEach(s => s.to(0)); } };
    }
  };
  D.center = {
    css: `:host{padding-inline:0}.s{display:flex;gap:8px;width:100%;padding:12px calc(50% - 58px);overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;cursor:grab}.s::-webkit-scrollbar{display:none}.s.drag{scroll-snap-type:none;cursor:grabbing}.s div{flex:none;display:grid;align-content:end;width:116px;height:132px;padding:12px;border-radius:18px;background:var(--c);scroll-snap-align:center;font-weight:650;user-select:none;-webkit-user-select:none;transform:scale(var(--z,1));opacity:var(--o,1)}`,
    html: `<div class="s" tabindex="0" role="group" aria-label="選一種顏色">${[['苔綠', '#647c62,#2f4433'], ['陶土', '#a5745a,#56372b'], ['霧藍', '#6f88a6,#33465f'], ['葡萄', '#7d6791,#3d2f50'], ['沙丘', '#a8926b,#5b4c33']].map(([n, c]) => `<div style="--c:linear-gradient(155deg,${c})">${n}</div>`).join('')}</div><div class="r"><button class="x" type="button" aria-label="上一張">${icon('m14 6-6 6 6 6')}</button><p role="status"></p><button class="x" type="button" aria-label="下一張">${icon('m10 6 6 6-6 6')}</button></div>`,
    run({ $, $$, on, paint, later }) {
      const s = $('.s'), L = [...s.children], [prev, next] = $$('.x'), p = $('p'), W = 124; let at = -1; const n = () => clamp(Math.round(s.scrollLeft / W), 0, 4);
      const go = paint(() => { L.forEach((e, i) => { const d = Math.min(1, Math.abs(s.scrollLeft / W - i)); e.style.setProperty('--z', on() ? 1 - d * .16 : 1); e.style.setProperty('--o', on() ? 1 - d * .4 : 1); }); const k = n(); if (k !== at) { at = k; p.textContent = L[k].textContent; } }), to = i => s.scrollTo({ left: clamp(i, 0, 4) * W, behavior: calm.matches ? 'instant' : 'smooth' });
      s.onscroll = () => go(); prev.onclick = () => to(n() - 1); next.onclick = () => to(n() + 1); s.onkeydown = e => { const k = Curio.step(e, n(), 5); if (k !== undefined) s.scrollTo({ left: k * W, behavior: 'instant' }); };
      let x0 = 0; Curio.drag(s, { start(e) { if (e.pointerType === 'touch') return false; x0 = s.scrollLeft; s.classList.add('drag'); }, move(e, dx) { s.scrollLeft = x0 - dx; }, end() { to(n()); later(() => s.classList.remove('drag'), 320); } }); later(() => { s.scrollLeft = W * 2; go(); }, 0);
    }
  };
  D.stretch = {
    css: `.s{height:196px;overflow:auto;overscroll-behavior:contain;border-radius:18px;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;scrollbar-width:none}.s::-webkit-scrollbar{display:none}li{display:flex;justify-content:space-between;padding:11px 16px;border-bottom:1px solid var(--ln)}li:last-child{border:0}`,
    html: `<div class="k s w" tabindex="0" role="group" aria-label="通話紀錄"><ul>${['小安', '房東', '阿哲', '診所', '語晴', '外送', '子維', '修車行'].map((t, i) => `<li><span>${t}</span><span class="mu n">${9 + i}:${i}5</span></li>`).join('')}</ul></div>`,
    run({ $, on, el, frame }) {
      const s = $('.s'), u = $('ul'), back = Curio.spring(el, y => { u.style.transform = y ? `translateY(${y}px)` : ''; }, { k: 340, c: 34, rest: .2 }), f = Curio.fling(); let y0 = 0, stop = null;
      const max = () => s.scrollHeight - s.clientHeight;
      Curio.drag(s, { start() { stop?.(); y0 = s.scrollTop - back.x; f.start(0); }, move(e, dx, dy) { const y = y0 - dy, m = s.clientHeight ? u.offsetHeight - s.clientHeight + 2 : 0; s.scrollTop = clamp(y, 0, m); f.add(-dy); back.set(on() ? -(Curio.rubber(y, 0, m, 60) - clamp(y, 0, m)) : 0); }, end() { let v = f.v, t = performance.now(); back.to(0); if (calm.matches || Math.abs(v) < 60) return; stop = frame(now => { const d = Math.min(.05, (now - t) / 1000), was = s.scrollTop; t = now; s.scrollTop += v * d; v *= .0035 ** d; if (Math.abs(v) < 30 || (Math.abs(v * d) > 1 && s.scrollTop === was)) stop(); }); } });
      s.addEventListener('wheel', () => stop?.(), { passive: true }); max();
    }
  };
  D.aim = {
    css: `:host{gap:8px}.m{position:relative;display:flex;gap:6px;width:min(100%,262px);height:188px}.k{flex:1;display:grid;align-content:start;padding:5px;border-radius:17px}.k button{display:flex;align-items:center;justify-content:space-between;height:44px;padding:0 8px 0 12px;border:0;border-radius:12px;background:none;text-align:start}.k .on,.k button:focus-visible{background:rgb(255 255 255/.16)}@media(hover:hover){.s button:hover{background:rgb(255 255 255/.12)}}.s{align-self:start}.k svg{width:16px;height:16px}`,
    html: `<div class="m"><div class="k a" role="menu" aria-label="檔案"></div><div class="k s" role="menu" aria-label="子選單"></div></div><p class="mu" role="status">&nbsp;</p>`,
    run({ $, on, later, root }) {
      const M = [['匯出', ['圖片', 'PDF', '試算表', '純文字']], ['分享', ['複製連結', '寄信']], ['列印', ['黑白', '彩色']], ['移到', ['工作', '家裡']]], a = $('.a'), s = $('.s'), p = $('p'); let cur = -1, t = 0, tr = [];
      a.innerHTML = M.map(([n], i) => `<button type="button" role="menuitem" aria-haspopup="menu" data-i="${i}">${n}${icon('m10 6 6 6-6 6')}</button>`).join('');
      const sub = i => { clearTimeout(t); if (i === cur) return; cur = i; [...a.children].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-expanded', k === i); }); s.innerHTML = M[i][1].map(n => `<button type="button" role="menuitem">${n}</button>`).join(''); }; sub(0);
      a.onpointermove = e => { if (e.pointerType === 'touch') return; tr.push([e.clientX, e.clientY]); if (tr.length > 5) tr.shift(); const b = e.target.closest('button'); if (!b) return; const r = s.getBoundingClientRect(), [x, y] = tr[0], dx = e.clientX - x, hit = y + (e.clientY - y) / dx * (r.left - x), aim = on() && dx > 2 && hit > r.top - 24 && hit < r.bottom + 24; clearTimeout(t); if (aim) t = later(() => sub(+b.dataset.i), 300); else sub(+b.dataset.i); };
      s.onpointerenter = () => clearTimeout(t); a.onpointerleave = () => { tr = []; }; a.onclick = e => { const b = e.target.closest('button'); if (b) sub(+b.dataset.i); }; s.onclick = e => { const b = e.target.closest('button'); if (b) p.textContent = `${M[cur][0]}：${b.textContent}`; };
      a.onkeydown = e => { const L = [...a.children], i = L.indexOf(root.activeElement); if (e.key === 'ArrowRight') { e.preventDefault(); sub(i); s.firstChild.focus(); return; } if (e.key === 'ArrowLeft') return; const n = Curio.step(e, i, 4); if (n !== undefined) { L[n].focus(); sub(n); } }; s.onkeydown = e => { const L = [...s.children]; if (e.key === 'ArrowLeft') { e.preventDefault(); a.children[cur].focus(); return; } const n = Curio.step(e, L.indexOf(root.activeElement), L.length); if (n !== undefined) L[n].focus(); };
    }
  };
  D.tip = {
    css: `.t{position:relative;display:flex;gap:4px;padding:6px;border-radius:18px}.o{position:absolute;left:0;bottom:calc(100% + 8px);padding:6px 12px;border-radius:10px;background:#eef2fa;color:#10141d;font-size:14px;line-height:20px;white-space:nowrap;pointer-events:none;opacity:0;transform:translateX(var(--x,0px)) translateX(-50%) scale(.94);transform-origin:50% 100%;transition:opacity .1s,transform .1s}.o.on{opacity:1;transform:translateX(var(--x,0px)) translateX(-50%)}.o.now{transition:none}`,
    html: `<div class="k t">${[['復原', 'undo'], ['連結', 'link'], ['插入圖片', 'image'], ['下載', 'download']].map(([n, g]) => `<button class="x" type="button" aria-label="${n}">${icon(g)}</button>`).join('')}<span class="o" aria-hidden="true"></span></div>`,
    run({ $, $$, on, later }) {
      const o = $('.o'); let t = 0, warm = false, cold = 0;
      const show = (b, now) => { o.textContent = b.getAttribute('aria-label'); o.classList.toggle('now', now); o.style.setProperty('--x', b.offsetLeft + b.offsetWidth / 2 + 'px'); if (now) o.offsetWidth; o.classList.add('on'); warm = true; }, hide = () => { clearTimeout(t); o.classList.remove('on', 'now'); clearTimeout(cold); cold = later(() => { warm = false; }, 300); };
      $$('.x').forEach(b => { b.onpointerenter = e => { if (e.pointerType === 'touch') return; clearTimeout(t); clearTimeout(cold); if (on() && warm) show(b, true); else t = later(() => show(b, false), 500); }; b.onpointerleave = hide; b.onfocus = () => { if (b.matches(':focus-visible')) show(b, true); }; b.onblur = hide; b.onclick = () => { clearTimeout(t); show(b, true); }; });
    }
  };
  D.fan = {
    css: `:host{container-type:inline-size;--gap:min(52px,(100cqi - 76px)/4)}.q{display:flex;align-items:center;gap:12px;width:min(100%,264px);white-space:nowrap}.a{position:relative;z-index:1;flex:none;width:168px;height:44px}.a::before{content:"";position:absolute;inset:-10px auto -34px -10px;width:calc(var(--gap)*4 + 64px);border-radius:32px 32px 18px 18px;background:#272b37;opacity:0;transition:opacity .16s}.a button{position:absolute;left:0;top:0;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:var(--c);box-shadow:0 0 0 2px #14161d;font-weight:650;transform:translateX(calc(var(--i)*31px));transition:transform .24s var(--ez)}.a span{position:absolute;top:48px;left:50%;translate:-50%;font-size:13px;font-weight:400;line-height:18px;white-space:nowrap;opacity:0;transition:opacity .14s}:host([data-on]) .a.open::before{opacity:1}:host([data-on]) .a.open button{transform:translateX(calc(var(--i)*var(--gap)))}:host([data-on]) .a.open span{opacity:1}`,
    html: `<div class="q"><div class="a" role="group" aria-label="看過的人">${[['小安', '#7f97c4'], ['阿哲', '#b48a68'], ['語晴', '#7da58c'], ['子維', '#a583ab'], ['雅婷', '#b57a80']].map(([n, c], i) => `<button type="button" aria-label="${n}" style="--i:${i};--c:${c}">${n[1]}<span aria-hidden="true">${n}</span></button>`).join('')}</div><span class="mu">都看過了</span></div>`,
    run({ $, root }) { const a = $('.a'), put = on => a.classList.toggle('open', on); let touch = false; a.onpointerenter = e => { touch = e.pointerType === 'touch'; if (!touch) put(true); }; a.onpointerleave = e => { if (e.pointerType !== 'touch' && !a.contains(root.activeElement?.matches(':focus-visible') ? root.activeElement : null)) put(false); }; a.onclick = () => { if (touch) put(!a.classList.contains('open')); }; a.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) put(true); }); a.addEventListener('focusout', e => { if (!a.contains(e.relatedTarget)) put(false); }); a.onkeydown = e => { if (e.key === 'Escape') put(false); }; }
  };

  /* ---------- 節奏 ---------- */
  D.timing = {
    css: `:host{align-content:end}.d{display:grid;gap:4px;padding:20px;text-align:center;opacity:0;visibility:hidden;transform:translateY(20px) scale(.95);transition:opacity .7s,transform .7s,visibility 0s .7s}.open .d{opacity:1;visibility:visible;transform:none;transition:opacity .7s,transform .7s}:host([data-on]) .d{transition:opacity .16s,transform .16s,visibility 0s .16s}:host([data-on]) .open .d{transition:opacity .24s,transform .24s var(--ez)}.all{display:grid;gap:16px;justify-items:center;width:100%}`,
    html: `<div class="all"><div class="k d w" role="group" aria-label="明天的提醒"><b>明天早上七點叫你</b><span class="mu">天氣晴，出門不用帶傘。</span></div><button class="b p" type="button" aria-expanded="false">打開</button><p class="mu n"></p></div>`,
    run({ $, on, paint }) { const a = $('.all'), b = $('.b'); b.onclick = () => { const o = a.classList.toggle('open'); b.textContent = o ? '關上' : '打開'; b.setAttribute('aria-expanded', o); }; paint(() => { $('p').textContent = on() ? '進場 240ms，離場 160ms' : '進場 700ms，離場 700ms'; }); }
  };
  D.often = {
    css: `:host{align-content:start}.f{display:grid;gap:4px;padding:8px;opacity:0;visibility:hidden;transform:translateY(-10px) scale(.97);transition:opacity .3s,transform .3s,visibility 0s .3s}.f.open{opacity:1;visibility:visible;transform:none;transition:opacity .3s,transform .3s}:host([data-on]) .f{transition:opacity .14s,transform .14s,visibility 0s .14s}:host([data-on]) .f.open{transition:opacity .2s,transform .2s var(--ez)}:host([data-on]) .f.now{transition:none}.f span{padding:8px 12px;border-radius:10px}.f :first-child{background:rgb(255 255 255/.12)}`,
    html: `<button class="b" type="button" aria-expanded="false">${icon('search')}打開搜尋</button><div class="k f w"><span>最近：三月帳單</span><span>最近：北側步道</span></div><p class="mu n" role="status">&nbsp;</p>`,
    run({ $, on, paint }) { const b = $('.b'), f = $('.f'), p = $('p'); let n = 0; paint(() => { n = 0; p.innerHTML = '&nbsp;'; }); b.onclick = e => { const key = !e.detail; f.classList.toggle('now', key); b.setAttribute('aria-expanded', f.classList.toggle('open')); n++; p.textContent = key && on() ? `鍵盤按了 ${n} 次，沒有等待` : `${key ? '鍵盤' : '滑鼠'}按了 ${n} 次，等了 ${((on() ? .2 : .3) * n).toFixed(1)} 秒`; }; }
  };

  D.together = {
    css: `:host{align-content:end}.all{display:grid;gap:16px;justify-items:center;width:100%}.d{display:grid;gap:4px;padding:16px;visibility:hidden;opacity:0;transform:translateY(24px);transition:opacity .2s,transform .2s,visibility 0s .5s}.d>*{opacity:0;transform:translateY(16px);transition:opacity .3s,transform .3s}.open .d{visibility:visible;opacity:1;transform:none;transition:opacity .24s,transform .24s var(--ez)}.open .d>*{opacity:1;transform:none;transition-delay:calc(var(--i)*140ms + .1s)}:host([data-on]) .d{transition:opacity .16s,transform .16s,visibility 0s .16s}:host([data-on]) .open .d{transition:opacity .24s,transform .24s var(--ez)}:host([data-on]) .d>*{opacity:1;transform:none;transition:none}.r{justify-content:space-between}`,
    html: `<div class="all"><div class="k d w" role="group" aria-label="剛刪掉的">${['三月帳單', '北側步道'].map((t, i) => `<div class="r" style="--i:${i}"><span>${t}</span><span class="mu">剛刪掉</span></div>`).join('')}<button class="b u" type="button" style="--i:2">復原</button></div><button class="b p o" type="button" aria-expanded="false">打開</button></div>`,
    run({ $, paint }) { const a = $('.all'), b = $('.o'), u = $('.u'), put = o => { a.classList.toggle('open', o); b.textContent = o ? '關上' : '打開'; b.setAttribute('aria-expanded', o); }; b.onclick = () => { u.textContent = '復原'; put(!a.classList.contains('open')); }; u.onclick = () => { u.textContent = '已復原'; }; paint(() => put(false)); }
  };

  /* ---------- 自動示範 ---------- */
  // 每條：[沒做時看到什麼, 有做時看到什麼, 怎麼演]。演的時候有一個小游標，看得出按了哪裡
  const S = {
    concentric: ['裡外都是 32，轉角的留白變窄', '裡圈跟著間距變小，留白一樣寬', p => p.slide('input', 26)],
    four: ['3、13、9 混著用，紅色的都不是 4 的倍數', '4、16、8，全部是 4 的倍數', p => p.click('.b')],
    even: ['12、19、12，第三塊歪掉了', '每一段都是 12'],
    group: ['標籤離上下一樣遠，分不出是誰的', '標籤貼著自己的欄位，兩組分得開'],
    edge: ['照片和頁面糊在一起', '看得到照片的邊'],
    firstline: ['勾選框高低不一，數字浮在中間', '勾選框和數字都停在第一行', async p => { await p.slide('input[type=range]', 200); await p.slide('input[type=range]', 230); }],
    align: ['檔名比標題縮進去 12px', '檔名跟標題在同一條線上，底色往外延伸', p => p.click('.b')],
    still: ['錯誤一出現，送出鈕往下掉', '位置先留好，送出鈕不動', p => p.click('.b')],
    scroll: ['寬的灰捲軸帶箭頭，圓角被切掉', '細細一條，頭尾讓開圓角', p => p.roll('.k', 150)],
    footer: ['字和按鈕排成一行，不知道先看哪個', '只有一件主要的事，其他退後'],
    press: ['都是字，看不出哪些能按', '導覽在凹槽裡，篩選是一個個小牌', async p => { await p.click('.n button', 2); await p.wait(500); await p.click('.c button', 1); }],
    touch: ['點在圖示邊緣，沒反應', '點在圖示邊緣，照樣點到', async p => { for (let i = 0; i < 3; i++) { await p.near('.q button', i); await p.wait(250); } }],
    rowlink: ['點在名字上，沒反應', '點這一列的哪裡都打得開', async p => { await p.click('li span:first-child', 1); await p.wait(900); await p.click('li span:first-child', 2); }],
    pad: ['四邊一樣寬，字像卡在框裡', '左右是上下的兩倍，字不擠', async p => { await p.click('.b', 2); await p.wait(700); await p.click('.b', 2); }],
    line: ['底線一格一格跳', '同一條底線滑過去', async p => { await p.click('.t button', 2); await p.wait(700); await p.click('.t button', 1); }],
    reason: ['按鈕是灰的，也不說少了什麼', '照樣能按，按了指出要填哪裡', p => p.click('.b')],
    save: ['開關沒按儲存就不算，重新整理又跳回去', '開關改了就存，重新整理還在', async p => { await p.click('.sw'); await p.wait(900); await p.click('.re'); }],
    tally: ['「第 3 倉 12」，哪個是數量？', '數量有自己的底，一眼分開', async p => { await p.click('.c button', 3); await p.wait(700); await p.click('.c button', 1); }],
    echo: ['兩句說明都在重複標題和按鈕', '只留一句新的：多久一封、怎麼取消'],
    exception: ['每一列都有標籤，看不出哪筆要處理', '只有晚了的有標籤，一眼找到'],
    tabular: ['數字忽寬忽窄，整串左右抖', '每個數字一樣寬，停在原地跳', async p => { await p.click('.b'); await p.wait(2600); await p.click('.b'); }],
    legible: ['圖一縮小，字跟著小到看不清楚', '圖縮小，字維持 14px', p => p.slide('input', 104)],
    cjk: ['標題剩一個字掉下來，標點是半形', '標題兩行差不多長，標點全形', p => p.slide('input', 196)],
    flow: ['行尾的字一直換到下一行又換回來', '字只往後排，讀過的都不動', async p => { await p.click('.b'); await p.wait(1700); }],
    count: ['數字直接換掉', '數字滾到新的值', p => p.click('.b')],
    decode: ['整句直接換掉', '一個字一個字解開', p => p.click('.b')],
    optimistic: ['按下去等一下才變', '按下去馬上變，背景再送出', p => p.click('.h')],
    steady: ['按鈕變寬，把取消推走', '寬度不變，取消留在原位', p => p.click('.b')],
    submit: ['圈消失，換成「好了」兩個字', '圈直接收成勾', p => p.click('.b')],
    swap: ['圖示直接換，閃一下', '兩個圖示交叉淡化', p => p.click('.x')],
    waiting: ['只寫載入中，不知道多久', '寫出傳到第幾張、花了多久', p => p.click('.b')],
    shake: ['只有框變紅', '晃一下、說原因，舊的字選起來', p => p.type('input', '1234')],
    cart: ['只有數字加一', '商品飛進購物車，數字再加一', p => p.click('.p')],
    friction: ['每件事都跳出來問', '封存直接做，刪除按住，付款用滑的', async (p, on) => { await p.click('[data-do=封存]'); await p.wait(900); if (on) return p.hold('.h', 950); await p.click('[data-yes]'); await p.wait(500); await p.click('[data-do=刪除]'); }],
    hold: ['點一下就刪掉，救不回來', '點一下不會刪，按住才刪', async (p, on) => { if (!on) return p.click('.d'); await p.hold('.d', 220); await p.wait(900); await p.hold('.d', 1000); }],
    heir: ['刪完焦點就不見了', '焦點移到下一筆的刪除鈕', async p => { await p.click('.x', 0); await p.wait(700); await p.click('.x', 0); }],
    gap: ['下面的瞬間跳上來', '下面的滑上來補位', p => p.click('.x', 0)],
    tell: ['已經打勾了，還跳訊息再講一次', '看得到的不說，寄出去了才說', async (p, on) => { await p.click('.x'); await p.wait(on ? 900 : 1600); if (on) await p.click('.b'); }],
    stack: ['一則一則往下排，蓋住內容', '疊成一疊，只露出三張', async p => { for (let i = 0; i < 4; i++) { await p.click('.w + .b'); await p.wait(300); } }],
    partial: ['庫存壞了，整頁都不見', '只有庫存說讀不到，訂單照常', p => p.click('.b')],
    origin: ['選單從正中間冒出來', '選單從按下的按鈕長出來', async p => { await p.click('.b', 0); await p.wait(900); await p.click('.b', 1); }],
    expand: ['內頁直接蓋上來', '內頁從那張卡片長出來，關掉時縮回去', async p => { await p.click('.c', 1); await p.wait(1100); await p.click('.x'); }],
    stagger: ['四筆一起跳出來', '一筆一筆接著進來', p => p.click('.b')],
    recede: ['後面不動，分不出前後', '後面縮小變暗，前後分得開', p => p.click('.b')],
    inplace: ['第二個框疊上來，關哪一個？', '同一個框裡換頁，左上角返回', async p => { await p.click('.go'); await p.wait(1300); await p.click('.bk'); }],
    theme: ['整頁瞬間變色', '從按鈕往外鋪滿', p => p.click('.x')],
    lift: ['拖起來沒有浮高，其他也不讓', '拿起來浮高，其他讓出位置', p => p.drag('li', 0, 0, 116)],
    swipe: ['滑不動，按鈕找不到', '往左滑就露出封存和刪除', p => p.drag('.c', 0, -120, 0)],
    center: ['每張一樣大，不知道選了哪張', '中間最大，兩側退後', async p => { await p.click('.x', 1); await p.wait(700); await p.click('.x', 1); }],
    stretch: ['到底了硬停住', '越拉越重，放手彈回來', async p => { await p.roll('.s', 1e4, false); await p.drag('.s', 0, 0, -120); }],
    aim: ['斜著走經過別的項目，子選單就換掉', '斜著走，子選單留在原地', p => p.walk([['.a button', 0, .3], ['.s button', 3, .5]], 460)],
    tip: ['每一顆都要重等半秒', '第一顆等過，之後馬上換', async p => { for (let i = 0; i < 4; i++) { await p.over('.x', i); await p.wait(i ? 420 : 800); } }],
    fan: ['疊在一起，看不出是誰', '攤開並顯示名字', p => p.over('.a button', 2)],
    timing: ['進場離場都要 700 毫秒', '進場 240，離場 160 毫秒', async p => { await p.click('.b'); await p.wait(1100); await p.click('.b'); }],
    often: ['鍵盤連按四次，每次都等動畫', '鍵盤叫出來的直接出現', async p => { for (let i = 0; i < 4; i++) { await p.key('.b'); await p.wait(360); } }],
    together: ['一個接一個進來，最後一個等很久', '面板打開時，按鈕已經可以按', async p => { await p.click('.o'); await p.wait(180); await p.click('.u'); }]
  };
  // 演到一半使用者自己動手，或換成另一種做法，就停下來
  const actor = (host, root, el) => {
    let turn = 0; const dot = document.createElement('span'); dot.setAttribute('aria-hidden', 'true'); dot.style.cssText = 'position:absolute;left:0;top:0;z-index:9;width:22px;height:22px;margin:-11px;border-radius:50%;border:2px solid #fff;background:rgb(255 255 255/.28);box-shadow:0 2px 8px rgb(0 0 0/.5);opacity:0;pointer-events:none;transition:opacity .2s';
    const stop = () => { turn++; dot.style.opacity = 0; }, mine = { pointerId: 77, pointerType: 'mouse', isPrimary: true, bubbles: true, composed: true, cancelable: true }; const mind = e => { if (e.isTrusted) stop(); }; for (const t of ['pointerdown', 'keydown']) { host.addEventListener(t, mind, true); el.ends.push(() => host.removeEventListener(t, mind, true)); } el.ends.push(stop);
    return async (play, on) => {
      const me = ++turn, gone = () => me !== turn || !host.isConnected, nap = ms => new Promise((ok, no) => { const end = performance.now() + ms, look = () => { if (gone() || !host.getClientRects().length) return no(actor); const left = end - performance.now(); left > 0 ? setTimeout(look, Math.min(50, left)) : ok(); }; setTimeout(look, Math.min(50, ms)); }), pick = (s, i = 0) => [...root.querySelectorAll(s)].filter(e => e.getClientRects().length)[i], was = document.activeElement; let at = null, under = [];
      const spot = (e, fx = .5, fy = .5) => { const r = e.getBoundingClientRect(); return [r.left + r.width * fx, r.top + r.height * fy]; }, hit = (x, y) => root.elementFromPoint(x, y);
      const put = (x, y, press) => { const h = host.getBoundingClientRect(); dot.style.transform = `translate(${x - h.left}px,${y - h.top}px) scale(${press ? .7 : 1})`; };
      // 走到定點，沿路送出滑過的事件
      const go = async (x, y, ms = 260) => {
        const [a, b] = at || [x + 36, y + 44], n = calm.matches ? 1 : Math.max(1, Math.round(ms / 16)); for (let k = 1; k <= n; k++) { const q = 1 - (1 - k / n) ** 2, u = a + (x - a) * q, v = b + (y - b) * q; at = [u, v]; put(u, v); const t = hit(u, v), now = []; for (let e = t; e && e !== root; e = e.parentNode) now.push(e); const o = { ...mine, clientX: u, clientY: v }; for (const e of under) if (!now.includes(e)) e.dispatchEvent(new PointerEvent('pointerleave', { ...o, bubbles: false })); for (const e of now) if (!under.includes(e)) e.dispatchEvent(new PointerEvent('pointerenter', { ...o, bubbles: false })); under = now; t?.dispatchEvent(new PointerEvent('pointermove', o)); await nap(16); } };
      const fire = (t, type, x, y) => t.dispatchEvent(type === 'click' ? new MouseEvent('click', { ...mine, detail: 1, clientX: x, clientY: y }) : new PointerEvent(type, { ...mine, clientX: x, clientY: y }));
      const press = async (t, x, y, ms) => { put(x, y, true); fire(t, 'pointerdown', x, y); try { await nap(ms); } catch (e) { fire(t, 'pointercancel', x, y); throw e; } fire(t, 'pointerup', x, y); put(x, y); if (!t.disabled) fire(t, 'click', x, y); };
      const p = {
        wait: nap, async over(s, i) { const e = pick(s, i); if (e) await go(...spot(e)); },
        async click(s, i) { const e = pick(s, i); if (!e) return; const [x, y] = spot(e); await go(x, y); await press(e, x, y, 90); },
        async hold(s, ms) { const e = pick(s); if (!e) return; const [x, y] = spot(e); await go(x, y); await press(e, x, y, ms); },
        // 點在按鈕外面一點點
        async near(s, i) { const r = pick(s, i).getBoundingClientRect(), x = r.left - 5, y = r.top + r.height / 2; await go(x, y); const t = hit(x, y) || host; put(x, y, true); await nap(90); fire(t, 'click', x, y); put(x, y); },
        async key(s) { pick(s)?.click(); }, async type(s, text) { const e = pick(s); await go(...spot(e)); e.value = ''; for (const c of text) { e.value += c; e.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true })); await nap(130); } },
        async slide(s, to) { const e = pick(s), a = +e.value, n = calm.matches ? 1 : 40, k = () => (e.value - e.min) / (e.max - e.min); await go(...spot(e, k())); for (let i = 1; i <= n; i++) { e.value = a + (to - a) * i / n; e.dispatchEvent(new Event('input')); put(...spot(e, k()), true); await nap(18); } },
        async roll(s, to, slow = true) { const e = pick(s), a = e.scrollTop, end = Math.min(to, e.scrollHeight - e.clientHeight), n = slow && !calm.matches ? 45 : 1; for (let i = 1; i <= n; i++) { e.scrollTop = a + (end - a) * i / n; await nap(18); } },
        async drag(s, i, dx, dy) { const e = pick(s, i), [x, y] = spot(e, .5, .5); await go(x, y); fire(e, 'pointerdown', x, y); put(x, y, true); try { for (let k = 1; k <= 30; k++) { const q = k / 30, o = { ...mine, clientX: x + dx * q, clientY: y + dy * q }; put(o.clientX, o.clientY, true); dispatchEvent(new PointerEvent('pointermove', o)); await nap(18); } await nap(360); } catch (e) { dispatchEvent(new PointerEvent('pointercancel', { ...mine, clientX: x, clientY: y })); throw e; } at = [x + dx, y + dy]; put(...at); dispatchEvent(new PointerEvent('pointerup', { ...mine, clientX: at[0], clientY: at[1] })); },
        async walk(L, ms) { for (const [k, [s, i, f]] of L.entries()) await go(...spot(pick(s, i), f), k ? ms : 260); }
      };
      root.append(dot); dot.style.opacity = 1; try { await play(p, on); await nap(500); } catch (e) { if (e !== actor) throw e; } finally { if (!gone()) { dot.style.opacity = 0; if (was?.isConnected && document.activeElement === host) was.focus({ preventScroll: true }); } }
    };
  };
  window.RULESHOWS = S;
  window.RULEDEMOS = D;
  window.RuleDemo = (host, id) => {
    const d = D[id], root = host.shadowRoot || host.attachShadow({ mode: 'open' }), jobs = new Set(), el = { ends: [] }, paints = []; host.toggleAttribute('data-on', true); root.innerHTML = `<style>${BASE}${d.css}</style>${d.html}`;
    const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)], on = () => host.hasAttribute('data-on');
    // frame：每一格呼叫一次，直到執行回傳的函式；離開畫面時跟著停
    const frame = fn => { let raf = requestAnimationFrame(function go(t) { raf = requestAnimationFrame(go); fn(t); }); const stop = () => cancelAnimationFrame(raf); el.ends.push(stop); return stop; };
    d.run?.({ host, root, el, $, $$, on, frame, later(fn, ms) { const t = setTimeout(() => { jobs.delete(t); fn(); }, ms); jobs.add(t); return t; }, paint(fn) { paints.push(fn); fn(); return fn; } });
    const act = actor(host, root, el);
    // play：照 S 寫的演一次；沒有要操作的就只看畫面
    return { set(v) { host.toggleAttribute('data-on', v); paints.forEach(f => f()); }, play() { return S[id][2] ? act(S[id][2], on()) : Promise.resolve(); }, end() { jobs.forEach(clearTimeout); el.ends.forEach(f => f()); } };
  };
})();
