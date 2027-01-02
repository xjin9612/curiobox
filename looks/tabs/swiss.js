// 分頁款式：瑞士國際主義；2px 黑格線上的正紅頂條與反白實塊硬切
Curio.look('tabs', 'swiss', {
  name: '瑞士國際主義', note: '黑塊反白配正紅頂條，70ms 直線硬切',
  bg: '#f4f4f1',
  prompt: '紙白底上的直角粗線分頁列：頂緣 2px 實黑、底緣 2px 實黑，零圓角零陰影。選中項以純黑實塊承托白字並於頂緣覆上 4px 正紅（#d8231c），70ms linear 直線切換；滑過加 2px 黑底線。',
  css: `
    .k { --pb: #fff; --pt: #111; --pl: #111; --ph: #111; --pi: #fff; --pr: 0px; --pp: 0px; --ps: transparent; }
    .bar { border-top: 2px solid #111111; border-bottom: 2px solid #111111; background: #ffffff; font-family: "Helvetica Neue", Helvetica, Arial, "PingFang TC", "Microsoft JhengHei", sans-serif; }
    .tb, .k .more { color: #111111; font-weight: 700; border-radius: 0; border-right: 1px solid #d4d4ce; transition: color .07s linear, opacity .07s linear; }
    .tb[aria-selected=true] { color: #ffffff; }
    .tb .bg { background: #e6e6e0; color: #111111; border-radius: 0; }
    .tb[aria-selected=true] .bg { background: #d8231c; color: #ffffff; }
    .ind { top: -2px; bottom: -2px; width: var(--iw); transform: translateX(var(--ix)); background: #111111; border-top: 4px solid #d8231c; }
    .bar.ready .ind { transition: transform .07s linear, width .07s linear; }
    @media (hover: hover) { .tb:hover:enabled:not([aria-selected=true]), .k .more:hover { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 6px; } }
    .tb:active:enabled { opacity: .72; }
    .tb:focus-visible, .k .more:focus-visible { outline: 2px solid #d8231c; outline-offset: -4px; }
    .tb:disabled { color: #55554f; }
    .tb:disabled .tx { text-decoration: line-through; text-decoration-thickness: 2px; }
    .tb[aria-busy=true] .sp { color: currentColor; }
    .k .more { border-right: 0; border-left: 1px solid #d4d4ce; }
  `
});
