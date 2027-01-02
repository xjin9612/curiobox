// <curio-device label="書房的平板">  裝置狀態；電量、無線網路、行動訊號、心跳，圖形旁一定有文字；el.items = [['battery', 72, true], ['wifi', 3, '工作室'], ['signal', 4, '5G'], ['heart', 68]]
// battery 是 0～100 加有沒有在充電，wifi 是 0～3 格、signal 是 0～4 格加名稱，heart 是每分鐘幾下；數值給 null 就是沒有讀數
Curio.ui('device', {
  props: { label: '書房的平板' },
  css: `:host{--w:340px;container-type:inline-size}.t{display:block;margin-bottom:12px;font-size:16px}ul{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}li{display:grid;gap:8px;min-width:0;padding:12px;border-radius:12px;background:var(--sf);color:var(--ink)}li.low{color:var(--bad)}li.off{color:var(--mu)}li svg{display:block;height:32px;overflow:visible}li b{display:block;font-size:17px;line-height:1.35}li small{display:block;line-height:1.4;overflow-wrap:anywhere}li.low small{color:inherit}
.sh{fill:none;stroke:currentColor;stroke-width:2}.lv{fill:currentColor;transition:width .4s var(--ez)}.chg .lv{fill:var(--ok)}.zap{fill:var(--ink);stroke:light-dark(#fff,#20222a);stroke-width:2.5;paint-order:stroke}.w{fill:none;stroke:currentColor;stroke-width:3.4;stroke-linecap:round}.dim{opacity:.2}.w,.sg{transition:opacity .2s}.sg{fill:currentColor}.ecg{fill:none;stroke:var(--bad);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:.34 1;animation:e var(--t,1s) linear infinite}.off .ecg{animation:none;stroke:currentColor;stroke-dasharray:none;opacity:.4}.base{fill:none;stroke:currentColor;stroke-width:1.500;opacity:.18}@keyframes e{from{stroke-dashoffset:.34}to{stroke-dashoffset:-1}}
@media(prefers-reduced-motion:reduce){.ecg{animation:none!important;stroke-dasharray:none}}@container(max-width:230px){ul{grid-template-columns:minmax(0,1fr)}}`,
  html: '<b class="t"></b><ul></ul>',
  mount() {
    const esc = Curio.esc, has = v => v !== null && v !== undefined && v !== '' && Number.isFinite(+v), int = (v, a, b) => Math.round(Curio.clamp(+v, a, b));
    // 每種狀態回傳：圖形、數字、說明、要不要提醒
    const KIND = {
      battery: (v, chg) => { const n = has(v) ? int(v, 0, 100) : 0, low = has(v) && n <= 20 && !chg; return [`<svg viewBox="0 0 64 32" width="64"><rect class="sh" x="1" y="3" width="54" height="26" rx="8"/><path fill="currentColor" d="M58 12c3 1 4 2 4 4s-1 3-4 4z"/><rect class="lv" x="5" y="7" width="${Math.max(n ? 4 : 0, 46 * n / 100)}" height="18" rx="4.500"/>${chg ? '<path class="zap" d="M31 6 20 18h7l-3 9 12-13h-7z"/>' : ''}</svg>`, has(v) ? `${n}%` : '—', !has(v) ? '讀不到電量' : chg ? n >= 100 ? '充飽了' : '充電中' : low ? '快沒電了' : '使用電池', low, chg ? 'chg' : '']; },
      wifi: (v, name) => { const n = has(v) ? int(v, 0, 3) : 0; return [`<svg viewBox="0 0 44 32" width="44"><path class="w${n > 2 ? '' : ' dim'}" d="M4 12a26 26 0 0 1 36 0"/><path class="w${n > 1 ? '' : ' dim'}" d="M10.500 18.500a17 17 0 0 1 23 0"/><path class="w${n > 0 ? '' : ' dim'}" d="M17 25a8 8 0 0 1 10 0"/>${n ? '' : '<path class="w" d="M8 4l28 26"/>'}</svg>`, n ? ['', '訊號弱', '訊號普通', '訊號強'][n] : '沒有連線', n ? name || '無線網路' : '無線網路', n === 0]; },
      signal: (v, name) => { const n = has(v) ? int(v, 0, 4) : 0; return [`<svg viewBox="0 0 44 32" width="44">${[0, 1, 2, 3].map(i => `<rect class="sg${i < n ? '' : ' dim'}" x="${i * 11 + 1}" y="${22 - i * 6}" width="7" height="${8 + i * 6}" rx="2.500"/>`).join('')}</svg>`, n ? `${n} 格` : '沒有訊號', n ? name || '行動網路' : '行動網路', n === 0]; },
      heart: v => { const n = has(v) ? int(v, 0, 300) : 0, d = 'M2 18h16l4-5 4 5h6l4-14 6 24 5-10h7l4-4 4 4h20'; return [`<svg viewBox="0 0 84 32" width="84" style="--t:${n ? (60 / n * 1).toFixed(2) : 1}s"><path class="base" d="${n ? d : 'M2 18h80'}"/>${n ? `<path class="ecg" pathLength="1" d="${d}"/>` : ''}</svg>`, n ? `${n} 下` : '—', n ? '每分鐘心跳' : '還沒量到', false]; }
    };
    const D = this.items || [['battery', 72, true], ['wifi', 3, '工作室'], ['signal', 2, '5G'], ['heart', 68]];
    this.$('ul').innerHTML = D.map(([k, v, x]) => { const f = KIND[k]; if (!f) return ''; const [pic, big, small, low, more = ''] = f(v, x); return `<li class="${has(v) ? low ? 'low' : more : 'off'}"><span aria-hidden="true">${pic}</span><span><b>${esc(big)}</b><small>${esc(small)}</small></span></li>`; }).join('') || '<li class="off">目前沒有裝置資料</li>';
  },
  update() { this.$('.t').textContent = this.p('label'); this.$('.t').hidden = !this.p('label'); }
});
