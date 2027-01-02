// <curio-accordion multiple>  手風琴；內容很長時標題會黏在上方；用 el.items = [[標題, 內容], …] 換內容
Curio.ui('accordion', {
  solid: true,
  props: { multiple: false },
  css: `.card{height:214px;overflow:auto}section{border-bottom:1px solid var(--ln)}h3{position:sticky;top:0;z-index:1;font-size:16px;background:var(--sf)}h3 button{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:52px;padding:0 16px;border:0;background:none;font-weight:600;text-align:start}h3 button:focus-visible{outline-offset:-4px}h3 svg{transition:rotate .25s}[aria-expanded=true] svg{rotate:180deg}
.d{display:grid;grid-template-rows:0fr;transition:grid-template-rows .28s var(--ez)}.d>div{overflow:hidden;visibility:hidden;transition:visibility .28s}.d p{padding:0 16px 16px}.on .d{grid-template-rows:1fr}.on .d>div{visibility:visible}`,
  html: `<div class="card"></div>`,
  mount() {
    const DATA = this.items || this.data || [['運費怎麼算？', '滿 1,000 元免運。未滿時，宅配 100 元、超商取貨 60 元。離島依實際重量計算，結帳前會先顯示金額，不會事後補收。如果同一天下了兩張訂單，寄出前告訴我們，可以合併成一箱並退回多收的運費。'], ['多久會到？', '付款後 2 個工作天內寄出，本島隔天送達。'], ['可以退貨嗎？', '收到 7 天內可以退，商品沒有使用過即可。']];
    const box = this.$('.card'), draw = () => { box.innerHTML = DATA.map(([a, b], i) => `<section class="${i ? '' : 'on'}"><h3><button type="button" id="h${i}" aria-expanded="${!i}" aria-controls="d${i}">${Curio.esc(a)}${Curio.icon('m6 9 6 6 6-6')}</button></h3><div class="d" id="d${i}" role="region" aria-labelledby="h${i}"><div><p>${Curio.esc(b)}</p></div></div></section>`).join(''); };
    draw(); const set = (s, on) => { s.classList.toggle('on', on); s.querySelector('button').setAttribute('aria-expanded', on); };
    box.onclick = e => { const b = e.target.closest('h3 button'); if (!b) return; const s = b.closest('section'), on = !s.classList.contains('on'); if (on && !this.p('multiple')) this.$$('section').forEach(x => set(x, false)); set(s, on); };
  }
});
