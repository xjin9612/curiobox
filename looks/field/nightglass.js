// 輸入框款式：夜幕毛玻璃；聚焦時光沿著邊框亮起一圈
Curio.look('field', 'nightglass', {
  name: '夜幕毛玻璃', note: '聚焦時光沿著邊框亮起一圈',
  bg: 'radial-gradient(90% 120% at 12% 0, #3b2f8f, transparent 62%), radial-gradient(80% 110% at 100% 100%, #1b4f86, transparent 60%), #0c0d10',
  prompt: '深色毛玻璃圓角膠囊框，邊緣平時靜謐暗淡；聚焦時一道冷藍與薰衣草光束沿著 1.5px 邊框亮起並收束在上緣，180ms。錯誤改淡珊瑚光邊，文字清晰高對比。',
  css: `
    :host { color: #f2f5fc; }
    .k { gap: 8px; }
    .lb { color: #e8eefb; font-weight: 600; font-size: 14.5px; }
    .req { color: #ff9c94; }
    .cnt { color: #c7d1e6; }
    .box { border-radius: 16px; background: linear-gradient(160deg, rgb(255 255 255 / .12), rgb(255 255 255 / .04)), rgb(18 20 28 / .7); -webkit-backdrop-filter: blur(20px) saturate(160%); backdrop-filter: blur(20px) saturate(160%); box-shadow: inset 0 1px 0 rgb(255 255 255 / .22), 0 0 0 1px rgb(255 255 255 / .16), 0 10px 24px rgb(0 0 0 / .35); transition: box-shadow .18s ease, background-color .18s ease; }
    /* 沿著邊框跑的聚焦光束 */
    .fx { padding: 1.5px; border-radius: 16px; background: linear-gradient(90deg, transparent 0%, #9ad0ff 30%, #c6b3ff 55%, #ff9fd0 72%, transparent 100%) -140% 0 / 220% 100% no-repeat; -webkit-mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); opacity: 0; transition: opacity .18s ease, background-position .45s cubic-bezier(.2, .8, .2, 1); }
    .in { padding: 12px 16px; color: #f5f8ff; }
    .in::placeholder { color: #b5bfd4; opacity: 1; }
    .ic { color: #c5d5f0; }
    .un { color: #d0dbf0; }
    .act { color: #dce5f7; border-radius: 12px; }
    .msg { color: #c2cce0; font-size: 13px; }
    .k.on .fx { opacity: 1; background-position: 60% 0; }
    .k.on .box { box-shadow: inset 0 1px 0 rgb(255 255 255 / .34), 0 0 22px -6px rgb(138 180 255 / .55), 0 10px 24px rgb(0 0 0 / .4); }
    .k.err .fx { opacity: 1; background: linear-gradient(90deg, #ff8d85, #ffc29f, #ff8d85); }
    .k.err .msg { color: #ffaba3; font-weight: 600; }
    .k.off .box { background: rgb(22 24 32 / .55); box-shadow: inset 0 0 0 1px rgb(255 255 255 / .12); }
    .k.off .in, .k.off .ic, .k.off .un { color: #aeb8cc; }
    .k.off .in::placeholder { color: #9ea8bd; }
    @media (hover: hover) {
      .k:not(.off):hover .fx { opacity: .65; background-position: 10% 0; }
      .k.on:hover .fx, .k.err:hover .fx { opacity: 1; }
      .act:hover { background: rgb(255 255 255 / .14); }
    }
    .k:not(.off) .box:active { transform: scale(.992); transition-duration: .09s; }
    .act:active { background: rgb(255 255 255 / .24); }
    .box:has(.in:focus-visible) { outline: 2px solid #a8d4ff; outline-offset: 4px; }
    .act:focus-visible { outline: 2px solid #a8d4ff; outline-offset: -3px; }
  `
});
