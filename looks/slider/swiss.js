// 滑桿款式：瑞士國際主義；大數字配實心黑條，紅塊直接切過去
Curio.look('slider', 'swiss', {
  name: '瑞士國際主義', note: '大數字配實心黑條，紅塊直接切過去',
  bg: '#f4f4f1',
  prompt: '紙白底、直角、無陰影。數值是 34px 粗黑大字，底下 2px 黑線當軌道，走過的部分是 14px 高的實心黑條，滑塊是 10×30px 正紅直條。70ms 直線切到位，按住時紅條變寬，兩端硬停。',
  css: `
    .k { --tw: 10px; color: #111; font-family: "Helvetica Neue", Helvetica, Arial, "PingFang TC", "Microsoft JhengHei", sans-serif; transition: --at .07s linear; }
    .hd { align-items: flex-end; }
    .t { padding-bottom: 4px; font-weight: 700; }
    .v { font-size: 34px; font-weight: 800; line-height: 1; letter-spacing: -.03em; }
    .rail { height: 2px; background: #111; }
    .fill { top: -6px; height: 14px; background: #111; }
    .th { height: 30px; background: #d8231c; box-shadow: 0 0 0 2px #f4f4f1; transition: transform .045s linear, background .045s; }
    .tk i { width: 2px; height: 8px; margin: 6px 0 0 -1px; background: #111; }
    @media (hover: hover) { .ar:hover .th { background: #a81510; } }
    .down .ar .th { transform: scaleX(1.6); }
    .th:focus-visible { outline: 2px solid #111; outline-offset: 4px; }
    .k[aria-disabled=true] { color: #55554f; }
    .k[aria-disabled=true] .ar { opacity: .4; }
  `
});
