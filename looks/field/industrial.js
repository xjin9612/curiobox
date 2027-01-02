// 輸入框款式：精密工業硬體；凹進機身的顯示窗，聚焦時狀態燈亮
Curio.look('field', 'industrial', {
  name: '精密工業硬體', note: '凹進機身的顯示窗，聚焦時狀態燈亮',
  bg: 'linear-gradient(180deg, #efede8, #e2dfd8)',
  prompt: '霧面暖灰鋁機面板上開出一扇凹入式深框顯示窗，內側有上緣陰影，左側嵌一顆圓形實體狀態燈。平時熄滅，聚焦時亮訊號橘，錯誤時轉警示紅並加粗框線。計數器用等寬字體，所有狀態變化 70ms 線性無回彈。',
  css: `
    :host { color: #1d1e20; }
    .k { padding: 12px; border-radius: 9px; background: linear-gradient(180deg, #f5f3ee, #e6e3dc); box-shadow: inset 0 1px 0 #fff, 0 0 0 1px #a6a39a, 0 3px 0 #9f9b92; }
    .hd { font-size: 13px; font-weight: 700; letter-spacing: .04em; }
    .lb { color: #2d2f33; }
    .req { color: #a32c08; }
    .cnt { padding: 4px 8px; border: 1px solid #9f9b92; border-radius: 3px; background: #efede8; color: #36383b; font: 700 12px/1.35 ui-monospace, "SF Mono", Consolas, monospace; }
    .box { padding-left: 28px; border-radius: 5px; background: #1e2023; color: #f2f1ed; box-shadow: inset 0 2px 5px rgb(0 0 0 / .65), inset 0 0 0 1.5px #111214, 0 1px 0 #fff; transition: box-shadow .07s linear, background-color .07s linear; }
    .box::before { content: ""; position: absolute; left: 10px; top: 50%; width: 9px; height: 9px; margin-top: -4.5px; border-radius: 50%; background: #595c61; box-shadow: inset 0 1px 2px rgb(0 0 0 / .7), 0 0 0 1.5px #0f1012; z-index: 2; transition: background-color .07s linear, box-shadow .07s linear; }
    .is-area .box::before { top: 20px; }
    .in { color: #f4f3ef; padding: 12px 12px 12px 8px; font-family: ui-monospace, "SF Mono", Consolas, monospace; font-size: 15px; }
    .in::placeholder { color: #adb1b8; opacity: 1; }
    .ic { color: #c7cbd1; padding-left: 4px; width: 32px; }
    .un { color: #d5d8de; font: 600 13px/1 ui-monospace, "SF Mono", Consolas, monospace; border-left: 1px solid #3c3f45; padding: 8px 12px; }
    .act { color: #dfe2e8; }
    .msg { color: #3f4145; font-size: 13px; }
    .k.on .box { box-shadow: inset 0 2px 5px rgb(0 0 0 / .6), inset 0 0 0 2px #ff5a22, 0 1px 0 #fff; }
    .k.on .box::before { background: #ff5a22; box-shadow: 0 0 0 1.5px #0f1012, 0 0 9px rgb(255 90 34 / .85); }
    .k.err .box { box-shadow: inset 0 2px 5px rgb(0 0 0 / .6), inset 0 0 0 2px #ff533a, 0 1px 0 #fff; }
    .k.err .box::before { background: #ff3f24; box-shadow: 0 0 0 1.5px #0f1012, 0 0 10px rgb(255 63 36 / .9); }
    .k.err .msg { color: #9c2305; font-weight: 650; }
    .k.busy .box::before { background: #f2b749; box-shadow: 0 0 0 1.5px #0f1012, 0 0 8px rgb(242 183 73 / .75); }
    .k.off .box { background: #c9c5bc; color: #3f4145; box-shadow: inset 0 1px 2px rgb(0 0 0 / .18), inset 0 0 0 1px #9c988e; }
    .k.off .box::before { background: #9c988e; box-shadow: inset 0 1px 1px rgb(0 0 0 / .35); }
    .k.off .in, .k.off .ic, .k.off .un { color: #414347; }
    .k.off .in::placeholder { color: #4d4f54; }
    @media (hover: hover) {
      .k:not(.off):hover .box { box-shadow: inset 0 2px 5px rgb(0 0 0 / .6), inset 0 0 0 1.5px #4f5258, 0 1px 0 #fff; }
      .act:hover { color: #fff; background: rgb(255 255 255 / .1); }
    }
    .k:not(.off) .box:active { transform: translateY(1px); box-shadow: inset 0 3px 6px rgb(0 0 0 / .7), inset 0 0 0 2px #ff5a22; transition-duration: .05s; }
    .act:active { background: rgb(255 90 34 / .28); }
    .box:has(.in:focus-visible) { outline: 2px solid #1d1e20; outline-offset: 3px; }
    .act:focus-visible { outline: 2px solid #ff9b70; outline-offset: -3px; }
  `
});
