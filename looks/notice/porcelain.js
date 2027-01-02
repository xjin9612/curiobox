// 提示通知款式：白瓷浮雕；瓷牌輕輕落下，倒數是釉色退去
Curio.look('notice', 'porcelain', {
  name: '白瓷浮雕', note: '瓷牌輕輕落下，倒數是釉色退去',
  bg: 'radial-gradient(90% 120% at 20% 0, #fff, transparent 70%), #efebe3',
  prompt: '圓潤象牙白釉瓷牌，雙層青花描邊，倒數是覆在瓷牌底緣的一層半透明青花釉色隨剩餘時間由右向左退去，露出素白胎面，190ms 舒緩。',
  css: `
    :host { color: #1d2d4a; }
    .k { overflow: hidden; padding: 12px 16px 16px; border-radius: 22px; background: radial-gradient(120% 120% at 20% 0%, #fff, #f7f3eb 68%, #ede8dc); box-shadow: inset 0 2px 0 #fff, 0 0 0 1px #d6cec0, 0 0 0 3px #faf8f4, 0 0 0 4px #2b5494, 0 12px 24px -10px rgb(45 38 28 / .24); transition: transform .19s cubic-bezier(.25, .8, .3, 1), box-shadow .19s; }
    /* 倒數時釉色退去 */
    .bar { height: 7px; background: #e8e2d6; border-top: 1px solid #d5ccbc; }
    .bf { background: linear-gradient(90deg, #1e4b8f, #4c78ba); }
    .k-ok .bf { background: linear-gradient(90deg, #1f5c3e, #488c68); }
    .k-warn .bf { background: linear-gradient(90deg, #87500b, #b57726); }
    .k-danger .bf { background: linear-gradient(90deg, #992e25, #c2554a); }
    .k-danger { box-shadow: inset 0 2px 0 #fff, 0 0 0 1px #d6cec0, 0 0 0 3px #faf8f4, 0 0 0 4px #992e25, 0 12px 24px -10px rgb(153 46 37 / .26); }
    .ic { color: #1e4b8f; }
    .k-ok .ic { color: #1e5c3d; }
    .k-warn .ic { color: #7e4908; }
    .k-danger .ic { color: #992e25; }
    .tt { font-family: "Noto Serif TC", "Songti TC", Georgia, serif; color: #172742; }
    .tx { color: #364563; }
    .tm { color: #2b4a82; font-family: "Noto Serif TC", serif; font-weight: 700; }
    .act { border-radius: 99px; border: 1px solid #1e4b8f; background: #1e4b8f; color: #fff; font-family: "Noto Serif TC", serif; font-weight: 600; }
    .cls { border-radius: 50%; color: #243b66; }
    @media (hover: hover) {
      .k:hover { transform: translateY(-2px); }
      .act:hover { background: #15396e; }
      .cls:hover { background: rgb(30 75 143 / .12); }
    }
    .k:active { transform: translateY(1px); transition-duration: .1s; }
    .act:active { background: #0f2a52; }
    .cls:active { background: rgb(30 75 143 / .24); }
    .act:focus-visible, .cls:focus-visible { outline: 2px solid #1e4b8f; outline-offset: 2px; }
    .k { animation: come .24s cubic-bezier(.22, .85, .28, 1); }
    @keyframes come { from { opacity: 0; transform: translateY(-12px) scale(.97); } }
  `
});
