// <curio-flipcard>  翻面卡片；點擊整張以 3D 翻轉查看背面，減少動態時改淡入切換；props: front、back、hint；el.items = [正面標題, 正面說明, 背面標題, 背面說明]；事件 flip，detail 有 flipped
Curio.ui('flipcard', {
  props: { front: '效能基準', back: 'LCP ≤ 2.5s・INP ≤ 200ms・CLS ≤ 0.1', hint: '點擊翻面看標準' },
  css: `:host{--w:340px}.btn{position:relative;display:block;width:100%;height:196px;padding:0;border:0;background:none;perspective:960px;text-align:start;border-radius:12px}.inner{display:block;position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .56s var(--ez)}.btn[aria-pressed=true] .inner{transform:rotateY(180deg)}
.face{position:absolute;inset:0;padding:20px;border:1px solid var(--ln);border-radius:12px;background:linear-gradient(155deg,rgb(255 255 255/.14),rgb(255 255 255/.04)),var(--sf);backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;flex-direction:column;justify-content:space-between;box-shadow:var(--rim),var(--lift)}.face.bk{transform:rotateY(180deg);background:linear-gradient(155deg,color-mix(in srgb,var(--ac) 26%,transparent),rgb(255 255 255/.04)),var(--deep);border-color:color-mix(in srgb,var(--ac) 45%,transparent)}.face small{font-size:13px;color:var(--mu)}.face b{font-size:21px;line-height:1.3}.face p{font-size:14px;color:var(--ink)}.foot{display:flex;justify-content:space-between;align-items:center;font-size:13px;color:var(--mu)}
@media(prefers-reduced-motion:reduce){.inner{transition:none;transform:none!important}.btn[aria-pressed=true] .inner{transform:none!important}.face{backface-visibility:visible}.face.bk{transform:none;display:none}.btn[aria-pressed=true] .face.fr{display:none}.btn[aria-pressed=true] .face.bk{display:flex}}`,
  html: el => {
    const D = el.items || [el.p('front'), el.p('hint'), '核心指標門檻', el.p('back')];
    const esc = Curio.esc;
    return `<button class="btn" type="button" aria-pressed="false"><span class="inner"><span class="face fr"><small>正面</small><b>${esc(D[0] || '')}</b><span class="foot"><span>${esc(D[1] || '點擊翻面')}</span>${Curio.icon('M4 12a8 8 0 0 1 13.7-5.6L20 9M20 4v5h-5')}</span></span><span class="face bk"><small>背面</small><b>${esc(D[2] || '')}</b><p>${esc(D[3] || '')}</p><span class="foot"><span>再點一次翻回</span>${Curio.icon('undo')}</span></span></span></button>`;
  },
  mount() {
    const btn = this.$('.btn'); let flipped = false;
    btn.onclick = () => { flipped = !flipped; btn.setAttribute('aria-pressed', flipped); this.emit('flip', { flipped }); };
  }
});
