// 提示通知款式：液態折射玻璃；水滴從上面落下，再攤開成膠囊
Curio.look('notice', 'liquidglass', {
  name: '液態折射玻璃', note: '水滴從上面落下，再攤開成膠囊',
  bg: 'radial-gradient(60% 90% at 14% 10%, #9fe6ea, transparent 62%), radial-gradient(60% 90% at 88% 90%, #cdb8ff, transparent 62%), linear-gradient(145deg, #dce9f8, #e5f3f7 52%, #ede5fb)',
  prompt: '清透厚玻璃水滴膠囊，超大圓角 999px（多行自適應），頂部帶弧形白色高光與水光折邊，進場自上方滴落並微微攤開，190ms；底部水波層隨倒數收平。',
  glass: '.k', bend: { radius: 28, rim: 16, power: 34, after: 'blur(9px) saturate(185%)' },
  css: `
    :host { color: #161b33; }
    .k { overflow: hidden; padding: 12px 16px 16px; border-radius: 999px; background: linear-gradient(180deg, rgb(255 255 255 / .82), rgb(255 255 255 / .52) 60%, rgb(206 238 248 / .65)); -webkit-backdrop-filter: blur(22px) saturate(190%); backdrop-filter: blur(22px) saturate(190%); box-shadow: inset 0 2.5px 0 #fff, inset 0 -2px 0 rgb(110 194 226 / .55), 0 0 0 1px rgb(255 255 255 / .9), 0 16px 30px -10px rgb(34 62 108 / .3); transition: transform .2s cubic-bezier(.22, 1.15, .36, 1), opacity .2s ease; }
    /* 弧形水面高光 */
    .deco { inset: 3px 16px auto; height: 11px; border-radius: 99px; background: linear-gradient(180deg, rgb(255 255 255 / .8), transparent); }
    .ic { color: #1a4b8f; }
    .k-ok .ic { color: #175c3a; }
    .k-warn .ic { color: #7d4704; }
    .k-danger .ic { color: #9c1f30; }
    .tt { color: #131830; font-weight: 800; }
    .tx { color: #263152; }
    .tm { color: #1e2d52; font-weight: 700; }
    .act { border-radius: 99px; border: 1px solid #161b33; background: #161b33; color: #fff; font-weight: 700; padding: 0 16px; }
    .cls { border-radius: 50%; color: #161b33; }
    .bar { left: 20px; right: 20px; bottom: 4px; height: 4px; border-radius: 99px; background: rgb(255 255 255 / .65); }
    .bf { border-radius: 99px; background: linear-gradient(90deg, #1d6ca6, #6552c4); }
    .k-ok .bf { background: #175c3a; }
    .k-warn .bf { background: #8c5106; }
    .k-danger .bf { background: #9c1f30; }
    @media (hover: hover) {
      .k:hover { transform: translateY(-2px); box-shadow: inset 0 2.5px 0 #fff, inset 0 -2px 0 rgb(110 194 226 / .7), 0 0 0 1.5px #fff, 0 20px 34px -10px rgb(34 62 108 / .34); }
      .act:hover { background: #223b78; border-color: #223b78; }
      .cls:hover { background: rgb(255 255 255 / .65); }
    }
    .k:active { transform: scale(.985, .96); transition-duration: .09s; }
    .act:active { background: #0d1428; }
    .cls:active { background: rgb(255 255 255 / .9); }
    .act:focus-visible, .cls:focus-visible { outline: 2px solid #161b33; outline-offset: 2px; }
    .k { animation: come .36s cubic-bezier(.3, .7, .3, 1); }
    @keyframes come { 0% { opacity: 0; transform: translateY(-30px) scale(.24, 1); } 45% { opacity: 1; transform: translateY(3px) scale(.7, 1.04); } 75% { transform: scale(1.02, .95); } }
  `
});
