// <curio-searchbox>  即時搜尋高亮；支援中文組字保護、命中字高亮、清除鈕與方向鍵選取；props: placeholder；el.items = [[標題, 摘錄, 標籤], …]；事件 select，detail 有 index、label；找不到時列出最接近的說法，認得中文同音、差一個字與英文拼錯，只建議、不改掉打好的字，事件 suggest
(() => {
// 每個讀音的第一個字，照拼音排序；用排序位置就知道兩個字是不是同音，不必帶整本字典。瀏覽器沒有拼音排序時略過同音
const FIRST = '阿哎安肮凹丷挀扳邦勹卑奔伻屄边灬憋汃冫癶峬嚓偲参仓撡冊嵾曽叉芆辿伥抄车抻阷吃充抽出揣巛刅吹旾逴呲匆凑粗汆崔邨搓咑呆丹当刀嘚扥灯氐敁刁爹丁丟东吺厾耑垖吨多妸诶奀鞥儿发帆匚飞分丰覅仏紑夫旮侅甘冈皋戈给根刯工勾估瓜乖关光归丨呙哈咍佄夯茠诃黒拫亨叿齁乎花怀欢巟灰昏吙丌加戋江艽阶巾坕冂丩凥姢噘军咔开刊忼尻匼肎劥空抠扝夸蒯宽匡亏坤扩垃来兰啷捞仂勒崚哩俩奁良撩毟拎伶溜龙瞜甊噜驴娈掠抡啰呣妈埋嫚牤猫嚒呅椚擝咪宀喵乜民名谬摸哞毪拏腉囡囔孬疒娞恁能嗯妮拈娘鸟捏囜宁妞农羺奴女奻疟黁郍喔讴妑拍眅乓抛呸喷匉丕囨剽氕姘乒钋剖仆七掐千呛悄苆亲靑卭丘区奍炔夋呥穣娆惹人扔日戎厹邚挼堧婑瞤捼仨毢三桒掻閪森僧杀筛山伤弰奢申升尸収书刷衰闩双脽吮说厶忪凁苏狻夊孙唆他囼坍汤夲忑熥剔天旫帖厅囲偷凸湍推吞乇屲歪弯尣危昷翁挝乌夕虲仙乡灱些心星凶休吁吅削坃丫恹央幺倻一囙应哟佣优込囦曰晕帀災兂匨傮则贼怎囎扎夈枬张佋蜇贞凧之中州朱抓跩专妆隹宒拙乲宗邹租钻厜尊昨兙兡嗧桛烪瓧瓰瓱瓼甅', order = new Intl.Collator('zh-Hans-u-co-pinyin'), able = order.resolvedOptions().collation === 'pinyin', heard = new Map();
const sound = c => { if (!able || !/[\u4e00-\u9fff]/.test(c)) return c; let k = heard.get(c); if (k !== undefined) return k; let a = 0, b = FIRST.length; while (a < b) { const m = a + b >> 1; if (order.compare(FIRST[m], c) <= 0) a = m + 1; else b = m; } heard.set(c, a); return a; };
// 改幾次會變成另一個字；相鄰兩個字母對調只算一次
const edits = (a, b, max) => { if (Math.abs(a.length - b.length) > max) return max + 1; let p = [], q = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) r[j] = Math.min(q[j] + 1, r[j - 1] + 1, q[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? p[j - 2] + 1 : 99); p = q; q = r; } return q[b.length]; };
// 從所有文字裡找最像的說法，由近到遠最多三個
const near = (q, texts) => {
  const out = new Map(), put = (word, cost) => { if (word.toLowerCase() !== q && !(out.get(word) <= cost)) out.set(word, cost); }, han = /[\u4e00-\u9fff]/.test(q), Q = [...q], mine = Q.map(sound);
  for (const [t, far] of texts) {
    if (!han) { if (q.length > 2) for (const w of t.match(/[a-z][a-z\d]+/gi) || []) { const max = q.length < 5 ? 1 : 2, d = edits(q, w.toLowerCase(), max); if (d <= max) put(w, d + far); } continue; }
    for (const run of t.match(/[\u4e00-\u9fffa-z\d]+/gi) || []) { const R = [...run]; for (let n = Math.max(2, Q.length - 1); n <= Q.length + 1; n++) for (let i = 0; i + n <= R.length; i++) { const cut = R.slice(i, i + n), same = n === Q.length ? cut.filter((c, k) => c !== Q[k]).length : 9, alike = n === Q.length && cut.every((c, k) => c === Q[k] || sound(c) === mine[k]); if (Q.length < 2) continue; if (alike) put(cut.join(''), .5 + same * .1 + far); else if (same === 1 || Q.length > 2 && n !== Q.length && edits(Q.join(''), cut.join(''), 1) === 1) put(cut.join(''), 1 + far); } }
  }
  return [...out].sort((a, b) => a[1] - b[1] || a[0].length - b[0].length).slice(0, 3).map(x => x[0]);
};
Curio.ui('searchbox', {
  props: { placeholder: '搜尋文件或標籤' },
  css: `:host{--w:560px}.bar{display:flex;align-items:center;gap:8px;padding:0 8px 0 12px;border:1px solid var(--ln);border-radius:12px;background:var(--sf)}.bar:focus-within{border-color:var(--ac);box-shadow:0 0 0 1px var(--ac)}.bar input{flex:1;min-width:0;min-height:44px;border:0;background:none;color:var(--ink);outline:none}.bar input::placeholder{color:var(--mu)}.clr{width:44px;height:44px;border:0;border-radius:10px;background:none;color:var(--mu);display:grid;place-items:center}.clr:hover{color:var(--ink);background:var(--sf2)}
.meta{display:flex;justify-content:space-between;align-items:center;margin:8px 4px;font-size:13px;color:var(--mu);font-variant-numeric:tabular-nums}
ul{display:grid;gap:8px}li button{width:100%;min-height:52px;padding:12px 16px;border:1px solid transparent;border-radius:12px;background:var(--sf);color:var(--ink);text-align:start;display:grid;gap:4px;transition:background .15s,border-color .15s}li button:hover,li button[aria-selected=true]{background:var(--sf2);border-color:var(--ln)}li b{font-size:15px}li small{font-size:13px;color:var(--mu)}li .tag{justify-self:end;font-size:12px;color:var(--mu)}
mark{background:color-mix(in srgb,var(--ac) 32%,transparent);color:var(--ink);border-radius:4px;padding:0 2px}.row{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.try{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;margin-top:12px}li .try button{display:block;width:auto;min-height:44px;padding:0 16px;border:1px solid var(--ln);border-radius:22px;color:var(--ink);font-weight:600}.empty{padding:16px;text-align:center;border-radius:12px;border:1px dashed var(--ln);color:var(--mu);font-size:14px}`,
  html: el => `<div class="bar">${Curio.icon('search')}<input type="search" placeholder="${Curio.esc(el.p('placeholder'))}" aria-label="${Curio.esc(el.p('placeholder'))}" autocomplete="off"><button class="clr" type="button" aria-label="清除搜尋" hidden>${Curio.icon('M7 7l10 10M17 7L7 17')}</button></div><div class="meta"><span class="cnt" role="status"></span><span>↑↓ 選取・Enter 開啟</span></div><ul role="listbox" aria-label="搜尋結果"></ul>`,
  mount() {
    const D = this.items || [
      ['捲動固定舞台指南', '使用 position: sticky 與 overflow-x: clip 實作可倒帶動畫。', '動效'],
      ['減少動態降級檢查', '在 prefers-reduced-motion 模式下停止移動並直接顯示終態。', '無障礙'],
      ['原生浮層定位工具', '以 popover 搭配 getBoundingClientRect 避開視窗邊緣。', '元件'],
      ['毛玻璃模糊失效排查', '外層出現 filter、mask 或半透明 opacity 會阻斷 backdrop-filter。', '樣式'],
      ['多標籤交集篩選設計', '每次點選動態重算其他標籤剩餘筆數，歸零時停用。', '資料']
    ];
    const inp = this.$('input'), clr = this.$('.clr'), cnt = this.$('.cnt'), list = this.$('ul');
    const esc = Curio.esc; let ime = false, cur = 0, hits = [];
    const hi = (str, terms) => {
      const s = String(str ?? '');
      if (!terms.length) return esc(s);
      const re = new RegExp('(' + terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
      return s.split(re).map((part, i) => i % 2 ? `<mark>${esc(part)}</mark>` : esc(part)).join('');
    };
    const draw = () => {
      const q = inp.value.trim();
      const terms = q.split(/\s+/).filter(Boolean);
      clr.hidden = !q;
      hits = D.map((d, i) => ({ d, i })).filter(({ d }) => {
        if (!terms.length) return true;
        const hay = `${d[0] || ''} ${d[1] || ''} ${d[2] || ''}`.toLowerCase();
        return terms.every(t => hay.includes(t.toLowerCase()));
      });
      cur = hits.length ? Math.min(cur, hits.length - 1) : 0;
      cnt.textContent = q ? `找到 ${hits.length} / ${D.length} 筆` : `共 ${D.length} 筆`;
      if (!hits.length) {
        const like = D.length ? near(q.toLowerCase(), D.flatMap(d => [[String(d[0] ?? ''), 0], [String(d[2] ?? ''), .2], [String(d[1] ?? ''), .4]])) : [];
        list.innerHTML = `<li class="empty" role="none">${D.length ? `找不到符合「${esc(q)}」的結果` : '目前沒有資料'}${like.length ? `<div class="try" role="group" aria-label="你是不是要找"><span>你是不是要找</span>${like.map(w => `<button type="button" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div>` : ''}</li>`; if (like.length) cnt.textContent += `，有 ${like.length} 個接近的說法`;
        return;
      }
      list.innerHTML = hits.map(({ d, i }, idx) => `<li role="none"><button type="button" role="option" data-idx="${idx}" data-i="${i}" aria-selected="${idx === cur}"><span class="row"><b>${hi(d[0], terms)}</b><span class="tag">${hi(d[2] || '', terms)}</span></span><small>${hi(d[1] || '', terms)}</small></button></li>`).join('');
    };
    const pick = idx => {
      const item = hits[idx]; if (!item) return;
      this.emit('select', { index: item.i, label: item.d[0] });
    };
    inp.oncompositionstart = () => { ime = true; };
    inp.oncompositionend = () => { ime = false; cur = 0; draw(); };
    inp.oninput = () => { if (!ime) { cur = 0; draw(); } };
    inp.onkeydown = e => {
      if (ime || Curio.typing(e) || !hits.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); cur = (cur + 1) % hits.length; draw(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); cur = (cur - 1 + hits.length) % hits.length; draw(); }
      else if (e.key === 'Enter') { e.preventDefault(); pick(cur); }
    };
    clr.onclick = () => { inp.value = ''; cur = 0; draw(); inp.focus(); };
    list.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.w) { inp.value = b.dataset.w; cur = 0; draw(); inp.focus(); return this.emit('suggest', { text: b.dataset.w }); } cur = Number(b.dataset.idx); draw(); pick(cur); };
    draw();
  }
});
})();
