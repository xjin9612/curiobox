// 選單款式：瑞士國際主義；整列反白成黑塊，直接切過去
Curio.look('menu', 'swiss', {
  name: '瑞士國際主義', note: '整列反白成黑塊，直接切過去',
  bg: '#f4f4f1',
  prompt: '紙白底、直角、3px 黑色頂邊，列與列用 1px 黑線隔開，沒有陰影與圓角。指到的列整列反白成黑底白字，直接切換不滑動；按下瞬間變正紅。選單直接出現，沒有動畫。',
  css: `
    :host { color: #111; font-family: "Helvetica Neue", Helvetica, Arial, "PingFang TC", "Microsoft JhengHei", sans-serif; }
    .k { gap: 28px; padding: 0 4px; border-bottom: 3px solid #111; font-weight: 700; transition: color .045s linear, background .045s linear, padding .09s linear; }
    .m { --from: none; --in: .001s; --out: .001s; padding: 0; border: 2px solid #111; border-top-width: 6px; border-radius: 0; color: #111; background: #fff; }
    .hl { display: none; }
    .r { padding: 0 16px; font-weight: 600; }
    .r + .r { border-top: 1px solid #111; }
    .r.on { color: #fff; background: #111; }
    .r.on .h { color: #fff; }
    .r:active:not(.off) { background: #d8231c; }
    .h { color: #55554f; font-weight: 700; }
    .danger { color: #b81a14; }
    .danger.on { color: #fff; background: #b81a14; }
    .off { color: #6a6a64; text-decoration: line-through; }
    .sep { height: 5px; background: #111; }
    .g { padding: 12px 16px 4px; font-weight: 800; letter-spacing: -.01em; }
    @media (hover: hover) { .k:hover:enabled { padding: 0 12px; color: #fff; background: #111; } }
    .k:active:enabled { color: #fff; background: #d8231c; }
    .k:focus-visible { outline: 2px solid #111; outline-offset: 4px; }
    .r:focus-visible { outline: 2px solid #d8231c; outline-offset: -4px; }
    .k:disabled { color: #55554f; border-color: #a8a8a2; }
  `
});
