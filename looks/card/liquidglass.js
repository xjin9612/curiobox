// 卡片款式：液態折射玻璃；厚玻璃磚，邊緣折著一圈光
Curio.look('card', 'liquidglass', {
  name: '液態折射玻璃', note: '厚玻璃磚，邊緣折著一圈光',
  bg: 'radial-gradient(60% 90% at 14% 10%, #9fe6ea, transparent 62%), radial-gradient(60% 90% at 88% 90%, #cdb8ff, transparent 62%), linear-gradient(145deg, #dce9f8, #e5f3f7 52%, #ede5fb)',
  prompt: '清透厚玻璃折射磚，超大圓角 28px，雙層白色高光折邊配青紫內透折射光暈。指到時輕微浮起並加深折射高光，190ms 柔順；深墨色字清晰。',
  glass: '.k', bend: { radius: 28, rim: 16, power: 34, after: 'blur(9px) saturate(185%)' },
  css: `
    :host { color: #161b33; }
    .k { padding: 16px; border-radius: 28px; background: linear-gradient(155deg, rgb(255 255 255 / .76), rgb(255 255 255 / .42) 55%, rgb(225 245 252 / .64)); -webkit-backdrop-filter: blur(22px) saturate(190%); backdrop-filter: blur(22px) saturate(190%); box-shadow: inset 0 2.5px 0 #fff, inset 2px 0 0 rgb(255 255 255 / .75), inset 0 -2px 0 rgb(118 198 228 / .5), 0 0 0 1px rgb(255 255 255 / .9), 0 16px 32px -12px rgb(34 62 108 / .28); transition: transform .19s cubic-bezier(.2, .8, .2, 1), box-shadow .19s; }
    /* 內圈玻璃折射斜邊 */
    .deco { inset: 4px; border-radius: 24px; background: linear-gradient(135deg, rgb(255 255 255 / .55) 0%, transparent 32%, transparent 72%, rgb(175 155 255 / .34) 100%); box-shadow: inset 0 0 0 1px rgb(255 255 255 / .6); }
    .num { color: #263154; font-weight: 700; }
    .bd { border-radius: 99px; background: rgb(255 255 255 / .75); border: 1px solid rgb(25 84 156 / .28); color: #162447; font-weight: 700; }
    .sel { width: 22px; height: 22px; border-radius: 50%; border: 1.5px solid #2e4a80; color: transparent; background: rgb(255 255 255 / .6); }
    .k.on { box-shadow: inset 0 2.5px 0 #fff, 0 0 0 2.5px #1e4b9e, 0 18px 34px -10px rgb(30 75 158 / .34); }
    .k.on .sel { background: #1e4b9e; border-color: #1e4b9e; color: #fff; }
    .med { border-radius: 12px; box-shadow: 0 0 0 1.5px rgb(255 255 255 / .8); }
    .tt { font-size: 18px; color: #131830; font-weight: 800; }
    .nt { color: #2e3a5c; font-weight: 600; }
    .tx { color: #1f2847; }
    .acts { color: #ffffff; }
    .acts ::slotted(button), .acts ::slotted(a) { border-radius: 99px; border: 1px solid #161b33; background: #161b33; color: #fff; font-weight: 650; }
    .k.off { background: rgb(232 238 246 / .72); box-shadow: inset 0 1px 0 rgb(255 255 255 / .7), 0 0 0 1px rgb(255 255 255 / .55); }
    .k.off .tt, .k.off .nt, .k.off .tx, .k.off .num { color: #404a66; }
    .sk i { background: rgb(255 255 255 / .65); border-radius: 12px; }
    @media (hover: hover) {
      .k:not(.off):hover { transform: translateY(-3px); box-shadow: inset 0 2.5px 0 #fff, inset 0 -2px 0 rgb(118 198 228 / .65), 0 0 0 1.5px #fff, 0 22px 38px -10px rgb(34 62 108 / .34); }
    }
    .k:not(.off):active { transform: scale(.985); transition-duration: .09s; }
    .k:has(.hit:focus-visible) { outline: 2px solid #161b33; outline-offset: 4px; }
  `
});
