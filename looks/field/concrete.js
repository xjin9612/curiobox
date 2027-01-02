// 輸入框款式：清水模美術館；牆上的刻槽，聚焦時描上群青邊
Curio.look('field', 'concrete', {
  name: '清水模美術館', note: '牆上的刻槽，聚焦時描上群青邊',
  bg: 'linear-gradient(90deg, transparent calc(50% - .5px), #c3c8cf 0 calc(50% + .5px), transparent 0), linear-gradient(118deg, #eceef2 58%, #d5d9df 58.2%)',
  prompt: '灰白建築清水模牆面上切出一道銳利刻槽，圓角 1px，內側有深邃左上斜影，標籤旁有兩枚模板拉桿圓孔。聚焦時槽緣轉深藍灰並微微加深凹陷，150ms 沉穩無彈。錯誤轉深鐵鏽紅。',
  css: `
    :host { color: #1b2230; }
    .k { gap: 8px; padding: 12px 12px 8px; border-radius: 1px; background: linear-gradient(180deg, #e5e8ed, #dbdfe5); box-shadow: inset 0 1px 0 rgb(255 255 255 / .8), 0 0 0 1px #adb3bc; }
    .hd { align-items: center; }
    .lb { font-weight: 700; font-size: 14px; letter-spacing: .06em; color: #1c2433; }
    .lb::before { content: ""; width: 7px; height: 7px; border-radius: 50%; margin-right: 4px; background: #9ca3ae; box-shadow: inset 1px 1px 2px rgb(20 26 38 / .55), 0 1px 0 rgb(255 255 255 / .8); }
    .req { color: #9c2b23; }
    .cnt { color: #364154; font-variant-numeric: tabular-nums; font-size: 12.5px; font-weight: 600; }
    .box { border-radius: 1px; background: #cfd4dc; box-shadow: inset 3px 3px 0 rgb(34 44 62 / .24), inset -1px -1px 0 rgb(255 255 255 / .65), 0 0 0 1px #8c94a1; transition: box-shadow .15s cubic-bezier(.3, .7, .3, 1), background-color .15s; }
    .in { padding: 12px 12px; color: #151b26; font-weight: 500; }
    .in::placeholder { color: #4a5363; opacity: 1; }
    .ic { color: #333e52; }
    .un { color: #2b3648; border-left: 1px solid #969fab; padding: 8px 12px; font-weight: 600; }
    .act { color: #253042; }
    .msg { color: #354052; font-size: 13px; }
    .k.on .box { background: #e8ebf0; box-shadow: inset 4px 4px 0 rgb(34 58 112 / .24), inset 0 0 0 2px #223a70; }
    .k.err .box { background: #f2e8e7; box-shadow: inset 4px 4px 0 rgb(140 35 28 / .22), inset 0 0 0 2px #9c2b23; }
    .k.err .msg { color: #8c231b; font-weight: 650; }
    .k.off .box { background: #dfe2e7; box-shadow: inset 2px 2px 0 rgb(30 36 48 / .12), 0 0 0 1px #9da4b0; }
    .k.off .in, .k.off .lb, .k.off .un, .k.off .ic { color: #4b5463; }
    .k.off .in::placeholder { color: #505968; }
    @media (hover: hover) {
      .k:not(.off):hover .box { box-shadow: inset 3px 3px 0 rgb(34 44 62 / .34), 0 0 0 1px #5c6575; }
      .act:hover { background: rgb(34 58 112 / .12); }
    }
    .k:not(.off) .box:active { transform: translate(1px, 1px); box-shadow: inset 4px 4px 0 rgb(34 58 112 / .3), inset 0 0 0 2px #223a70; transition-duration: .08s; }
    .act:active { background: rgb(34 58 112 / .22); }
    .box:has(.in:focus-visible) { outline: 2px solid #223a70; outline-offset: 3px; }
    .act:focus-visible { outline: 2px solid #223a70; outline-offset: -3px; }
  `
});
