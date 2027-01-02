// 卡片款式：清水模美術館；有厚度的板塊，影子隨游標轉向
Curio.look('card', 'concrete', {
  name: '清水模美術館', note: '有厚度的板塊，影子隨游標轉向',
  bg: 'linear-gradient(90deg, transparent calc(50% - .5px), #c3c8cf 0 calc(50% + .5px), transparent 0), linear-gradient(118deg, #eceef2 58%, #d5d9df 58.2%)',
  prompt: '建築清水模厚板塊，1px 銳利倒角與模板拉桿孔，四周有層次分明的斜向實體厚影，會隨指標位置反向轉動。150ms 沉穩有力，選中時左側切出深藍灰建築基準線。',
  css: `
    :host { color: #192130; }
    .k { padding: 16px; border-radius: 1px; background: linear-gradient(155deg, #f3f5f8, #dfe3e9); border: 1px solid #969fab; box-shadow: calc(var(--mx, 0) * -10px + 5px) calc(var(--my, 0) * -10px + 7px) 0 rgb(40 50 68 / .22), calc(var(--mx, 0) * -16px + 9px) calc(var(--my, 0) * -16px + 13px) 22px rgb(25 34 52 / .18); transition: transform .15s cubic-bezier(.3, .7, .3, 1), box-shadow .15s cubic-bezier(.3, .7, .3, 1), border-color .15s; }
    /* 模板拉桿孔 */
    .deco { background: radial-gradient(circle at 12px 12px, #8e96a3 0 3px, #dfe3e9 3.5px 4.5px, transparent 5px), radial-gradient(circle at calc(100% - 12px) 12px, #8e96a3 0 3px, #dfe3e9 3.5px 4.5px, transparent 5px); }
    .hd { padding: 4px 12px 8px; border-bottom: 1px solid #aeb5c0; }
    .num { font-weight: 700; color: #2b384f; letter-spacing: .06em; }
    .bd { border-radius: 1px; background: #223a70; color: #f4f6fa; font-weight: 700; }
    .sel { width: 18px; height: 18px; border: 2px solid #4e596b; border-radius: 1px; color: transparent; }
    .k.on { border-color: #223a70; border-left: 7px solid #223a70; }
    .k.on .sel { background: #223a70; border-color: #223a70; color: #fff; }
    .med { border-radius: 1px; border: 1px solid #969fab; }
    .tt { font-size: 18px; font-weight: 800; color: #161d2b; letter-spacing: -.01em; }
    .nt { color: #394457; font-weight: 600; }
    .tx { color: #263042; }
    .acts { color: #f4f6fa; }
    .acts ::slotted(button), .acts ::slotted(a) { border-radius: 1px; border: 1px solid #1e2a40; background: #1e2a40; color: #f4f6fa; font-weight: 650; }
    .k.off { background: #dde0e6; border-color: #a9b0bc; box-shadow: 3px 4px 0 rgb(40 50 68 / .12); }
    .k.off .tt, .k.off .nt, .k.off .tx, .k.off .num { color: #4a5363; }
    .sk i { background: #cfd5de; border-radius: 1px; }
    @media (hover: hover) {
      .k:not(.off):hover { transform: translate(-2px, -2px); border-color: #4f5c73; }
      .k.on:hover { border-color: #223a70; }
    }
    .k:not(.off):active { transform: translate(3px, 4px); box-shadow: 1px 2px 0 rgb(40 50 68 / .24); transition-duration: .08s; }
    .k:has(.hit:focus-visible) { outline: 2px solid #223a70; outline-offset: 4px; }
  `
});
