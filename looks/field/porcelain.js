// 輸入框款式：白瓷浮雕；白瓷淺碟，出錯時釉面裂出開片紋
Curio.look('field', 'porcelain', {
  name: '白瓷浮雕', note: '白瓷淺碟，出錯時釉面裂出開片紋',
  bg: 'radial-gradient(90% 120% at 20% 0, #fff, transparent 70%), #efebe3',
  prompt: '溫潤象牙白釉淺碟形輸入槽，大圓角、外緣隆起柔和瓷唇與青花內圈線。聚焦時釉緣浮現鈷藍描線，190ms 舒緩；錯誤時碟面浮現細緻釉裂開片紋，文字轉深釉紅。',
  css: `
    :host { color: #24304a; }
    .k { gap: 8px; }
    .lb { font-family: "Noto Serif TC", "Songti TC", Georgia, serif; font-weight: 700; color: #21304f; font-size: 15px; }
    .req { color: #9c2b23; }
    .cnt { color: #415173; font-family: "Noto Serif TC", "Songti TC", Georgia, serif; }
    .box { border-radius: 999px; background: radial-gradient(120% 140% at 50% 0%, #f1ede6, #fbfaf7 68%, #ffffff); box-shadow: inset 0 3px 8px rgb(65 55 38 / .14), inset 0 -1px 0 #fff, 0 0 0 3px #faf8f4, 0 0 0 4px #d7d0c3, 0 7px 14px rgb(55 46 32 / .12); transition: box-shadow .19s cubic-bezier(.25, .8, .3, 1); overflow: hidden; }
    .is-area .box { border-radius: 22px; }
    .in { padding: 12px 20px; color: #1b2842; }
    .in::placeholder { color: #5b6478; opacity: 1; }
    .ic { padding-left: 16px; color: #294b82; }
    .un { color: #364b75; padding-right: 16px; font-family: "Noto Serif TC", "Songti TC", Georgia, serif; }
    .act { color: #2c4370; }
    .msg { color: #434f68; font-size: 13px; padding-left: 8px; }
    .k.on .box { box-shadow: inset 0 3px 8px rgb(30 75 143 / .1), inset 0 -1px 0 #fff, 0 0 0 3px #faf8f4, 0 0 0 4.5px #1e4b8f, 0 9px 18px rgb(30 75 143 / .16); }
    /* 錯誤時浮現青花窯裂開片紋 */
    .k.err .st { background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 60' fill='none' stroke='%23992e25' stroke-width='1.1' stroke-opacity='.55'%3E%3Cpath d='M214 0l-10 17 9 15-13 28M204 17l-22 5-9-13M213 32l16 5 11-9M200 46l-16-4'/%3E%3C/svg%3E") right center / auto 100% no-repeat; }
    .k.err .box { box-shadow: inset 0 3px 8px rgb(153 46 37 / .12), 0 0 0 3px #faf8f4, 0 0 0 4.5px #992e25; }
    .k.err .msg { color: #8c261d; font-weight: 600; }
    .k.off .box { background: #e8e4dc; box-shadow: inset 0 2px 5px rgb(65 55 38 / .08), 0 0 0 2px #d5cec2; }
    .k.off .in, .k.off .ic, .k.off .un { color: #545b6b; }
    .k.off .in::placeholder { color: #5d6475; }
    @media (hover: hover) {
      .k:not(.off):hover .box { box-shadow: inset 0 3px 8px rgb(65 55 38 / .18), 0 0 0 3px #faf8f4, 0 0 0 4px #6b88b5, 0 9px 16px rgb(55 46 32 / .14); }
      .act:hover { background: rgb(30 75 143 / .1); border-radius: 50%; }
    }
    .k:not(.off) .box:active { transform: translateY(1px); box-shadow: inset 0 4px 10px rgb(30 75 143 / .2), 0 0 0 3px #faf8f4, 0 0 0 4.5px #1e4b8f; transition-duration: .1s; }
    .act:active { background: rgb(30 75 143 / .2); border-radius: 50%; }
    .box:has(.in:focus-visible) { outline: 2px solid #1e4b8f; outline-offset: 6px; }
    .act:focus-visible { outline: 2px solid #1e4b8f; outline-offset: -3px; border-radius: 50%; }
  `
});
