// 核取與單選款式：瑞士國際主義；整列反白，左邊切進一塊正紅
Curio.look('choice', 'swiss', {
  name: '瑞士國際主義', note: '整列反白，左邊切進一塊正紅',
  bg: '#f4f4f1',
  prompt: '紙白底上的表格列，列與列用 1px 黑線隔開，左側是 44px 見方的格子。選取時整列直接翻成黑底白字，左側格子填滿正紅並出現粗白勾，70ms 直線切換。部分選取只填半格。單選用實心圓。',
  css: `
    .k { color: #111; font-family: "Helvetica Neue", Helvetica, Arial, "PingFang TC", "Microsoft JhengHei", sans-serif; }
    .hd { margin: 0; padding: 0 0 7px; color: #111; font-size: 16px; font-weight: 800; }
    .list { gap: 0; border-top: 3px solid #111; }
    .it { --at: 0; min-height: 46px; padding: 0 12px 0 0; gap: 16px; border-radius: 0; border-bottom: 1px solid #111; transition: --at .07s linear, background-color .07s linear, color .07s linear; }
    .it.all { margin: 0; padding: 0 12px 0 0; border-bottom: 3px solid #111; border-radius: 0; }
    .it[data-on=true] { --at: 1; color: #fff; background-color: #111; }
    .it[data-mix=true] { --at: .5; }
    .n { font-weight: 700; }
    /* 方格填滿整列的高度，標題往下讓，兩個中心才會對齊 */
    .ax { grid-template-rows: auto; }
    .tx { padding-block: 12px; }
    .bx { width: 45px; height: 45px; border-right: 1px solid #111; background: linear-gradient(90deg, #d8231c calc(var(--at) * 100%), #fff 0); }
    .mk::after { content: ""; position: absolute; left: 12px; top: 14px; width: 21px; height: 17px; background: #fff; clip-path: polygon(0 50%, 14% 34%, 37% 62%, 84% 0, 100% 16%, 38% 100%); opacity: clamp(0, var(--at) * 3 - 2, 1); }
    .k[data-type=radio] .mk::after { left: 14px; top: 14px; width: 16px; height: 16px; clip-path: none; border-radius: 50%; }
    .d { color: #55554f; }
    .it[data-on=true] .d { color: #d9d9d4; }
    @media (hover: hover) { .it:hover .n { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; } }
    .it:active:not([data-off=true]) .bx { background: #d8231c; }
    .it[data-busy=true] .mk::after { opacity: 1; left: 18px; top: 18px; width: 9px; height: 9px; clip-path: none; background: #111; animation: cut .6s steps(2, jump-none) infinite; }
    @keyframes cut { from { background: #d8231c; } }
    .in:focus-visible + .bx { outline: 3px solid #111; outline-offset: -7px; }
    .it[data-on=true] .in:focus-visible + .bx { outline-color: #fff; }
    .it[data-off=true] { color: #55554f; }
    .it[data-off=true] .n { text-decoration: line-through; }
    .it[data-off=true] .bx { opacity: .35; }
  `
});
