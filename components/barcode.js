// <curio-barcode value="/DEMO-00" type="code39" label="手機條碼">  一維條碼；自己產生，不連外部服務；type 是 code39 或 code128；下面印出號碼，可以下載 SVG 與 PNG；底一律是白色，左右各留 10 倍窄條的空白，放在深色頁面也掃得到
// x 是最窄一條印出來幾公釐（預設 0.3），tall 是條的高度（預設 12 公釐，至少 5 公釐與總寬的 15%）；bare 只留圖。Curio.barcode(文字, 'code39') 回傳 { bars: [寬, …], width } 或 { why: 不能用的原因 }；el.svg() 回傳 SVG 字串，el.png() 回傳 Blob；事件 save，detail.type
// 手機條碼載具：財政部只規定要有條碼本體和內容，沒有訂尺寸 https://www.einvoice.nat.gov.tw/static/ptl/ein_upload/download/2142.pdf （第陸點）；實務上是 Code 39，「/」開頭共 8 碼，字母用大寫 https://joelin.cc/p/9745
// 超商繳費單：9、16、15 碼三段 Code 39，粗細 2:5，高 8～14 公釐，每段最長 62 公釐，上下隔 6 公釐以上。數字來自轉載的 7-11 規則 https://justinspac.blogspot.com/2011/03/7-11.html ，正式使用以代收機構給的規格為準
(() => {
  // 一個字九條，黑白相間，1 是粗的
  const C39 = Object.fromEntries('0:000110100 1:100100001 2:001100001 3:101100000 4:000110001 5:100110000 6:001110000 7:000100101 8:100100100 9:001100100 A:100001001 B:001001001 C:101001000 D:000011001 E:100011000 F:001011000 G:000001101 H:100001100 I:001001100 J:000011100 K:100000011 L:001000011 M:101000010 N:000010011 O:100010010 P:001010010 Q:000000111 R:100000110 S:001000110 T:000010110 U:110000001 V:011000001 W:111000000 X:010010001 Y:110010000 Z:011010000 -:010000101 .:110000100 *:010010100 $:010101000 /:010100010 +:010001010 %:000101010'.split(' ').map(s => [s[0], s.slice(2)])); C39[' '] = '011000100';
  // 一個碼六條，每個數字是那一條幾格寬；最後一個是結尾
  const C128 = '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ');
  const START_B = 104, START_C = 105, TO_B = 100, TO_C = 99, STOP = 106, quote = c => c === ' ' ? '空白' : `「${c}」`;
  // 寬度的單位是半條窄條，粗細 2:5 才會是整數
  const code39 = text => {
    for (const c of text) if (c === '*' || !C39[c]) return { why: c === '*' ? 'Code 39 用「*」當開頭和結尾，內容裡不能有' : /[a-z]/.test(c) ? `Code 39 沒有小寫字母，${quote(c)} 要改成大寫，或換成 Code 128` : `Code 39 放不下 ${quote(c)}，只能用數字、大寫字母、空白和 - . $ / + %` };
    return { bars: [...`*${text}*`].flatMap((c, i) => [...(i ? [2] : []), ...[...C39[c]].map(n => n === '1' ? 5 : 2)]) };
  };
  const code128 = text => {
    for (const c of text) if (c < ' ' || c > '~') return { why: c < ' ' || c === '\x7f' ? '內容裡有換行或看不見的控制字元，請刪掉' : `Code 128 放不下 ${quote(c)}，只能用半形的英文、數字和符號` };
    // 連著的數字兩個併成一碼比較短；換過去再換回來要多兩碼，所以中間要六個以上才划算
    const run = i => text.slice(i).match(/^\d*/)[0].length, codes = []; let i = 0, digits = run(0) >= 4 || run(0) === text.length && text.length % 2 === 0; codes.push(digits ? START_C : START_B);
    while (i < text.length) { const n = run(i); if (digits) { if (n < 2) { codes.push(TO_B); digits = false; continue; } codes.push(+text.slice(i, i += 2)); } else { if (n >= 4 && n % 2 === 0 && (n >= 6 || i + n === text.length)) { codes.push(TO_C); digits = true; continue; } codes.push(text.charCodeAt(i++) - 32); } }
    codes.push(codes.reduce((s, c, k) => s + c * Math.max(1, k), 0) % 103, STOP); return { bars: codes.flatMap(c => [...C128[c]].map(n => n * 2)) };
  };
  const barcode = (text, type = 'code39') => { text = String(text ?? ''); if (!text) return { why: '還沒有內容' }; const o = (type === 'code128' ? code128 : code39)(text); return o.why ? o : { bars: o.bars, width: o.bars.reduce((a, b) => a + b, 0) }; };
  Curio.barcode = barcode;
  const INK = '#14181f';
  Curio.ui('barcode', {
    solid: true, props: { value: '/DEMO-00', type: 'code39', label: '手機條碼', x: .3, tall: 12, bare: false },
    css: `:host{--w:340px}.card{display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;gap:12px;padding:15px;text-align:center}:host(:is([plain],[bare])) .card{padding:0;border:0;background:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}:host(:is([plain],[bare]))::before,:host([bare]) :is(.t,.r,.m){display:none}div.q{display:grid;place-items:center;width:100%;min-height:112px;border-radius:12px;overflow:hidden;background:#fff;box-shadow:0 0 0 1px var(--ln)}div.q svg{display:block}div.q p{padding:16px;color:#5a2530;font-size:15px;line-height:1.5}.t{font-weight:600;line-height:1.4;overflow-wrap:anywhere}.r{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;width:100%}.r .b{padding:0 8px}.m{font-size:14px;line-height:1.5;min-height:21px;overflow-wrap:anywhere}.m.bad{color:var(--bad)}`,
    html: `<div class="card"><b class="t"></b><div class="q"></div><div class="r"><button class="b q" type="button" data-t="svg">下載 SVG</button><button class="b" type="button" data-t="png">下載 PNG</button></div><small class="m" role="status"></small></div>`,
    mount() {
      const box = this.$('div.q'), say = this.$('.m'), tell = (t, bad) => { say.textContent = t; say.classList.toggle('bad', !!bad); }; let now = null;
      // 用手掃時，條至少要 5 公釐高，也至少要總寬的 15%。thin、thick 是窄條與粗條幾格；size 把圖裡的寬高換成 <svg> 的寬高
      const paint = (thin, thick, size) => { const { bars, type, text } = now, B = bars.map(w => type === 'code39' ? w === 5 ? thick : thin : w / 2 * thin), long = B.reduce((a, b) => a + b, 0), W = long + thin * 20, tall = Math.round(Math.max(this.p('tall') / now.x * thin, 5 / now.x * thin, long * .15)), font = Math.min(thin * 10, (W - thin * 8) / [...text].length / .62), H = Math.round(tall + font + thin * 14); let at = thin * 10, d = ''; B.forEach((w, i) => { if (i % 2 === 0) d += `M${at} ${thin * 6}h${w}v${tall}h${-w}z`; at += w; }); return { W, H, svg: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" ${size(W, H)}><rect width="${W}" height="${H}" fill="#fff"/><path d="${d}" fill="${INK}" shape-rendering="crispEdges"/><text x="${W / 2}" y="${H - thin * 5}" text-anchor="middle" font-family="ui-monospace,Consolas,monospace" font-size="${+font.toFixed(2)}" xml:space="preserve" fill="${INK}">${Curio.esc(text)}</text></svg>` }; };
      const print = () => paint(2, 5, (W, H) => `width="${+(W * now.x / 2).toFixed(2)}mm" height="${+(H * now.x / 2).toFixed(2)}mm"`);
      // 螢幕上每一條都要是整數個像素，粗細才分得清楚：從最寬的開始試，粗條先用 2.5 倍，窄條夠寬時可以降到 2 倍
      const fit = () => {
        if (!now) return; const w = box.clientWidth, dpr = devicePixelRatio || 1, room = Math.floor(w * dpr), at = (W, H) => `width="${W / dpr}" height="${H / dpr}" aria-hidden="true"`; let best = null;
        for (let thin = Math.max(1, Math.round(3 * dpr)); thin && !best; thin--) for (const thick of [Math.round(thin * 2.5), ...(thin / dpr >= 2 ? [thin * 2] : [])]) { const o = paint(thin, thick, at); if (o.W <= room) { best = o; now.thin = thin / dpr; break; } }
        if (!best) { best = paint(2, 5, (W, H) => `width="${w}" height="${H * w / W}" aria-hidden="true"`); now.thin = 0; } box.innerHTML = best.svg(); const poor = now.thin < 1; tell(poor ? '內容太長，這個寬度的螢幕掃不到；拆短一點，或下載印出來' : `印出來寬 ${Math.round(print().W * now.x / 2)} 公釐`, poor);
      };
      this.draw = () => {
        const text = this.p('value'), type = this.p('type').toLowerCase() === 'code128' ? 'code128' : 'code39', code = barcode(text, type), x = Curio.clamp(this.p('x'), .15, 1); this.$$('.r button').forEach(b => { b.disabled = !!code.why; });
        if (code.why) { now = null; for (const a of ['role', 'aria-label']) box.toggleAttribute(a, false); box.innerHTML = `<p>${Curio.esc(code.why)}</p>`; return tell(''); }
        now = { bars: code.bars, type, text, x }; box.setAttribute('role', 'img'); box.setAttribute('aria-label', `${type === 'code128' ? 'Code 128' : 'Code 39'} 條碼：${text}`); fit();
      };
      this.svg = () => now ? print().svg() : '';
      this.png = (dot = 4) => new Promise((ok, no) => { if (!now) { no(new Error('還沒有內容')); return; } const o = paint(2, 5, (W, H) => `width="${W * dot}" height="${H * dot}"`), w = o.W * dot, h = o.H * dot, url = URL.createObjectURL(new Blob([o.svg()], { type: 'image/svg+xml' })), i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, 0, 0, w, h); URL.revokeObjectURL(url); c.toBlob(b => b ? ok(b) : no(new Error('這個瀏覽器存不了 PNG')), 'image/png'); }; i.onerror = () => { URL.revokeObjectURL(url); no(new Error('圖片產生失敗')); }; i.src = url; });
      this.$('.r').onclick = async e => { const type = e.target.closest('button')?.dataset.t; if (!type || !now) return; try { const blob = type === 'svg' ? new Blob([this.svg()], { type: 'image/svg+xml' }) : await this.png(), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${(this.p('label') || 'barcode').replace(/[\\/:*?"<>|\s]+/g, '-')}.${type}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4e3); tell(`存成 ${a.download}`); this.emit('save', { type }); } catch (x) { tell(x.message, true); } };
      let wide = 0; const ro = new ResizeObserver(() => { if (box.clientWidth !== wide) { wide = box.clientWidth; fit(); } }); ro.observe(box); this.ends.push(() => ro.disconnect());
    },
    update() { this.$('.t').textContent = this.p('label'); this.$('.t').hidden = !this.p('label'); this.draw(); }
  });
})();
