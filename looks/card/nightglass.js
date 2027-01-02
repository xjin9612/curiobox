// 卡片款式：夜幕毛玻璃；邊緣的光跟著游標繞著卡片走
Curio.look('card', 'nightglass', {
  name: '夜幕毛玻璃', note: '邊緣的光跟著游標繞著卡片走',
  bg: 'radial-gradient(90% 120% at 12% 0, #3b2f8f, transparent 62%), radial-gradient(80% 110% at 100% 100%, #1b4f86, transparent 60%), #0c0d10',
  prompt: '深色毛玻璃大圓角浮動卡片，1.5px 邊框內嵌跟著指標位置遊走的稜鏡光譜高光（--px/--py），180ms 柔順浮起。選中時邊緣光常駐亮起。',
  css: `
    :host { color: #f3f6fd; }
    .k { padding: 16px; border-radius: 28px; background: radial-gradient(240px circle at var(--px, 50%) var(--py, 50%), rgb(168 212 255 / .14), transparent 70%), linear-gradient(155deg, rgb(255 255 255 / .13), rgb(255 255 255 / .03) 45%), rgb(16 18 26 / .72); -webkit-backdrop-filter: blur(22px) saturate(170%); backdrop-filter: blur(22px) saturate(170%); box-shadow: inset 0 1px 0 rgb(255 255 255 / .24), 0 0 0 1px rgb(255 255 255 / .14), 0 16px 34px rgb(0 0 0 / .44); transition: transform .18s cubic-bezier(.2, .8, .2, 1), box-shadow .18s; }
    /* 跟著指標走的稜鏡邊緣光 */
    .deco { padding: 1.5px; border-radius: 28px; background: radial-gradient(200px circle at var(--px, 50%) var(--py, 50%), #fff, #9ad0ff 28%, #bda7ff 52%, #ff9fd0 72%, transparent 95%); -webkit-mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); opacity: .55; transition: opacity .18s ease; }
    .num { color: #cdd7eb; font-weight: 600; }
    .bd { border-radius: 99px; background: rgb(255 255 255 / .14); border: 1px solid rgb(255 255 255 / .26); color: #f2f5fc; }
    .sel { width: 20px; height: 20px; border-radius: 50%; border: 1.5px solid rgb(255 255 255 / .45); color: transparent; }
    .k.on { box-shadow: inset 0 1px 0 rgb(255 255 255 / .4), 0 0 0 1.5px #a8d4ff, 0 0 28px -6px rgb(138 180 255 / .55), 0 18px 36px rgb(0 0 0 / .48); }
    .k.on .deco { opacity: 1; }
    .k.on .sel { background: #a8d4ff; border-color: #a8d4ff; color: #0c1220; }
    .med { border-radius: 12px; border: 1px solid rgb(255 255 255 / .14); }
    .tt { font-size: 18px; color: #f6f8ff; }
    .nt { color: #c4cee2; }
    .tx { color: #dde4f2; }
    .acts ::slotted(button), .acts ::slotted(a) { border-radius: 12px; border: 1px solid rgb(255 255 255 / .28); background: rgb(255 255 255 / .14); color: #f6f8ff; font-weight: 600; }
    .k.off { background: rgb(18 20 28 / .58); box-shadow: inset 0 0 0 1px rgb(255 255 255 / .12); }
    .k.off .deco { opacity: .18; }
    .k.off .tt, .k.off .nt, .k.off .tx, .k.off .num { color: #b0bacf; }
    .sk i { background: linear-gradient(90deg, rgb(255 255 255 / .08), rgb(255 255 255 / .18), rgb(255 255 255 / .08)); background-size: 200% 100%; animation: curio-cd-sk 1.5s ease-in-out infinite; border-radius: 12px; }
    @media (hover: hover) {
      .k:not(.off):hover { transform: translateY(-2px); }
      .k:not(.off):hover .deco { opacity: 1; }
    }
    .k:not(.off):active { transform: scale(.985); transition-duration: .09s; }
    .k:has(.hit:focus-visible) { outline: 2px solid #a8d4ff; outline-offset: 4px; }
  `
});
