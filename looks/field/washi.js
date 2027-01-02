// 輸入框款式：和紙暖木；聚焦時一筆墨從左劃到右
Curio.look('field', 'washi', {
  name: '和紙暖木', note: '聚焦時一筆墨從左劃到右',
  bg: 'repeating-linear-gradient(94deg, rgb(140 110 84 / .05) 0 1px, transparent 1px 7px), #f6f1e7',
  prompt: '無外框手作暖米紙面，只在底部畫一道帶筆鋒輪廓的墨線。聚焦時濃墨從左向右劃過整條底線，200ms；錯誤時轉朱砂紅並在右上出現方印標記。標籤用襯線字體，停用改為淡墨虛線。',
  css: `
    :host { color: #36271d; }
    .k { gap: 4px; padding: 8px 4px 4px; }
    .lb { font-family: "Noto Serif TC", "Songti TC", Georgia, serif; font-weight: 700; font-size: 15.5px; color: #36271d; letter-spacing: .04em; }
    .req { color: #9c2f1f; }
    .cnt { font-family: "Noto Serif TC", "Songti TC", Georgia, serif; color: #5c493a; }
    .box { background: transparent; border-radius: 0; }
    .st { top: auto; bottom: 0; height: 2px; background: repeating-linear-gradient(90deg, #9a8066 0 10px, #a99077 10px 18px); }
    .fx { top: auto; bottom: -2px; height: 6px; background: #2c2017; clip-path: polygon(0 45%, 8% 12%, 28% 28%, 55% 6%, 80% 34%, 100% 42%, 86% 78%, 52% 62%, 18% 88%, 0 65%); transform: scaleX(0); transform-origin: 0 50%; transition: transform .2s cubic-bezier(.25, .8, .3, 1), background-color .18s; }
    .in { padding: 12px 8px 12px 4px; color: #2b1e15; background: transparent; }
    .in::placeholder { color: #6c5746; opacity: 1; }
    .ic { padding-left: 0; width: 30px; color: #5a4432; }
    .un { color: #544030; padding-right: 4px; font-family: "Noto Serif TC", "Songti TC", Georgia, serif; }
    .act { color: #463223; }
    .msg { color: #5c4837; font-size: 13px; }
    .k.on .fx { transform: scaleX(1); }
    .k.err .fx { transform: scaleX(1); background: #9c2f1f; }
    .lb { position: relative; }
    .k.err .lb::after { content: "誤"; position: absolute; inset-inline-start: 100%; top: calc(50% - 10px); display: grid; place-items: center; width: 19px; height: 19px; margin-left: 8px; border: 1.5px solid #9c2f1f; color: #9c2f1f; font: 700 11px/1 "Noto Serif TC", serif; transform: rotate(-6deg); }
    .k.err .msg { color: #8c2617; font-weight: 600; }
    .k.off .st { background: repeating-linear-gradient(90deg, #917c67 0 5px, transparent 5px 10px); }
    .k.off .in, .k.off .lb, .k.off .un, .k.off .ic { color: #635142; }
    .k.off .in::placeholder { color: #6b5848; }
    @media (hover: hover) {
      .k:not(.off):hover .fx { transform: scaleX(.32); }
      .k.on:hover .fx, .k.err:hover .fx { transform: scaleX(1); }
      .act:hover { background: rgb(140 110 84 / .14); border-radius: 50%; }
    }
    .k:not(.off) .box:active .fx { transform: scaleX(1); transition-duration: .1s; }
    .k:not(.off) .box:active { background: rgb(140 110 84 / .09); }
    .act:active { background: rgb(140 110 84 / .24); border-radius: 50%; }
    .box:has(.in:focus-visible) { outline: 2px solid #36271d; outline-offset: 4px; }
    .act:focus-visible { outline: 2px solid #36271d; outline-offset: -2px; border-radius: 50%; }
  `
});
