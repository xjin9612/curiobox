// 輸入框款式：液態折射玻璃；裝了水的玻璃槽，聚焦時水位上升
Curio.look('field', 'liquidglass', {
  name: '液態折射玻璃', note: '裝了水的玻璃槽，聚焦時水位上升',
  bg: 'radial-gradient(60% 90% at 14% 10%, #9fe6ea, transparent 62%), radial-gradient(60% 90% at 88% 90%, #cdb8ff, transparent 62%), linear-gradient(145deg, #dce9f8, #e5f3f7 52%, #ede5fb)',
  prompt: '清透厚玻璃水槽，圓角 20px、雙層白色高光折邊。槽底盛有一層半透明水色，聚焦時水位平穩向上抬升並帶折射高光，190ms；錯誤時水色轉淡珊瑚紅。深墨色字清晰可讀。',
  glass: '.box', bend: { radius: 20, rim: 16, power: 34, after: 'blur(9px) saturate(185%)' },
  css: `
    :host { color: #161b33; }
    .k { gap: 8px; }
    .lb { color: #161b33; font-weight: 700; font-size: 14.5px; }
    .req { color: #a12232; }
    .cnt { color: #2b3556; font-weight: 600; }
    .box { overflow: hidden; border-radius: 20px; background: linear-gradient(180deg, rgb(255 255 255 / .72), rgb(255 255 255 / .46)); -webkit-backdrop-filter: blur(18px) saturate(180%); backdrop-filter: blur(18px) saturate(180%); box-shadow: inset 0 2px 0 #fff, inset 0 -1.5px 0 rgb(255 255 255 / .9), 0 0 0 1px rgb(255 255 255 / .85), 0 10px 24px -10px rgb(34 62 108 / .3); transition: box-shadow .19s ease; }
    /* 槽內水體，聚焦時水位微微上升 */
    .st { top: auto; bottom: 0; height: 100%; background: linear-gradient(180deg, rgb(255 255 255 / .9) 0 3px, rgb(64 178 214 / .42) 3px, rgb(118 148 242 / .34) 100%); transform: scaleY(calc(.34 + var(--at, 0) * .16)); transform-origin: 50% 100%; transition: transform .2s cubic-bezier(.2, .8, .2, 1), background .19s ease; }
    .in { padding: 12px 16px; color: #131830; font-weight: 500; }
    .in::placeholder { color: #3d4868; opacity: 1; }
    .ic { color: #1d3560; padding-left: 12px; }
    .un { color: #1f2b4d; font-weight: 650; padding-right: 16px; }
    .act { color: #1c2848; border-radius: 50%; }
    .msg { color: #2b3554; font-size: 13px; padding-left: 8px; }
    .k.on .st { transform: scaleY(calc(.48 + var(--at, 0) * .2)); }
    .k.on .box { box-shadow: inset 0 2px 0 #fff, 0 0 0 2px rgb(25 84 156 / .65), 0 12px 26px -8px rgb(40 122 180 / .36); }
    .k.err .st { transform: scaleY(.52); background: linear-gradient(180deg, rgb(255 255 255 / .7) 0 2px, rgb(235 94 112 / .34) 2px, rgb(210 74 96 / .26) 100%); }
    .k.err .box { box-shadow: inset 0 2px 0 #fff, 0 0 0 2px #a12232; }
    .k.err .msg { color: #8e1c2b; font-weight: 700; }
    .k.off .box { background: rgb(230 236 245 / .68); box-shadow: inset 0 1px 0 rgb(255 255 255 / .6), 0 0 0 1px rgb(255 255 255 / .5); }
    .k.off .st { transform: scaleY(.12); background: rgb(130 148 175 / .24); }
    .k.off .in, .k.off .ic, .k.off .un { color: #404a66; }
    .k.off .in::placeholder { color: #46516e; }
    @media (hover: hover) {
      .k:not(.off):hover .st { transform: scaleY(calc(.34 + var(--at, 0) * .18)); }
      .k.on:hover .st { transform: scaleY(calc(.52 + var(--at, 0) * .2)); }
      .act:hover { background: rgb(255 255 255 / .55); }
    }
    .k:not(.off) .box:active { transform: scale(.99); transition-duration: .09s; }
    .k:not(.off) .box:active .st { transform: scaleY(.62); }
    .act:active { background: rgb(255 255 255 / .8); }
    .box:has(.in:focus-visible) { outline: 2px solid #161b33; outline-offset: 4px; }
    .act:focus-visible { outline: 2px solid #161b33; outline-offset: -3px; }
  `
});
