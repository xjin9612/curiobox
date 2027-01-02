// 選單款式：夜幕毛玻璃；一束光跟著游標在列之間滑動
Curio.look('menu', 'nightglass', {
  name: '夜幕毛玻璃', note: '一束光跟著游標在列之間滑動',
  bg: 'radial-gradient(90% 120% at 12% 0, #3b2f8f, transparent 62%), radial-gradient(80% 110% at 100% 100%, #1b4f86, transparent 60%), #0c0d10',
  prompt: '深色毛玻璃浮層，圓角 18px、頂邊一道高光、三層陰影。指到的列由一塊藍白光暈標示，左緣最亮，在列之間滑動 160ms；浮層從上方 6px 處淡入並微微放大。按鈕是同材質的深色玻璃。',
  css: `
    :host { color: #f3f5f9; }
    .k { border: 1px solid rgb(255 255 255 / .24); border-radius: 13px; background: linear-gradient(180deg, rgb(255 255 255 / .17), rgb(255 255 255 / .05)), rgb(30 32 42 / .7); box-shadow: inset 0 1px 0 rgb(255 255 255 / .3), 0 1px 2px rgb(0 0 0 / .4), 0 6px 14px rgb(0 0 0 / .28); font-weight: 600; transition: border-color .18s, transform .18s cubic-bezier(.2, .8, .2, 1), box-shadow .18s; }
    .m { --from: translateY(calc(-6px * var(--dir, 1))) scale(.98); padding: 8px; border: 1px solid rgb(255 255 255 / .22); border-radius: 18px; color: #f3f5f9; background: linear-gradient(155deg, rgb(255 255 255 / .15), rgb(255 255 255 / .02) 45%), rgb(22 24 33 / .86); -webkit-backdrop-filter: blur(24px) saturate(170%); backdrop-filter: blur(24px) saturate(170%); box-shadow: inset 0 1px 0 rgb(255 255 255 / .34), 0 2px 4px rgb(0 0 0 / .34), 0 14px 30px -4px rgb(0 0 0 / .5); }
    .hl { border-radius: 12px; background: linear-gradient(90deg, rgb(150 196 255 / .42), rgb(150 196 255 / .12)); box-shadow: inset 2.5px 0 0 #a8d4ff; transition: transform .16s cubic-bezier(.2, .8, .2, 1), height .16s cubic-bezier(.2, .8, .2, 1), opacity .12s; }
    .hl.bad { background: linear-gradient(90deg, rgb(255 130 118 / .4), rgb(255 130 118 / .1)); box-shadow: inset 2.5px 0 0 #ffa69e; }
    .h { color: #b4bac6; }
    .danger { color: #ffb4ad; }
    .off { color: #969dab; }
    .r:active:not(.off) { transform: scale(.98); transition: transform .07s; }
    .sep { height: 1px; margin: 8px 12px; background: rgb(255 255 255 / .16); }
    .g { padding: 8px 12px 4px; color: #b4bac6; }
    @media (hover: hover) { .k:hover:enabled { border-color: rgb(168 212 255 / .7); box-shadow: inset 0 1px 0 rgb(255 255 255 / .3), 0 8px 22px -6px rgb(120 170 255 / .6); } }
    .k:active:enabled { transform: scale(.97); transition-duration: .08s; }
    .k:focus-visible { outline: 2px solid #a8d4ff; outline-offset: 3px; }
    .r:focus-visible { outline: 2px solid #a8d4ff; outline-offset: -2px; border-radius: 12px; }
    .k:disabled { color: #969dab; box-shadow: none; }
  `
});
