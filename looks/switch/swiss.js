// 開關款式：瑞士國際主義；黑方塊切過去，底色換成正紅
Curio.look('switch', 'swiss', {
  name: '瑞士國際主義', note: '黑方塊切過去，底色換成正紅',
  bg: '#f4f4f1',
  prompt: '紙白底上的直角開關：2px 黑框、方形滑塊，沒有陰影與圓角。關是白底黑塊，開是正紅底白塊；70ms 直線切過去，按下時滑塊變窄。',
  css: `
    .k { color: #111; font-family: "Helvetica Neue", Helvetica, Arial, "PingFang TC", "Microsoft JhengHei", sans-serif; font-weight: 700; transition: --at .07s linear; }
    .tr { width: 56px; height: 30px; border: 2px solid #111; background: linear-gradient(90deg, #d8231c calc(var(--at) * 100%), #fff 0); }
    .th { left: 3px; top: 3px; width: 20px; height: 20px; background: color-mix(in srgb, #fff calc(var(--at) * 100%), #111); transform: translateX(calc(var(--at) * 26px)); transition: width .045s linear, margin .045s linear; }
    @media (hover: hover) { .k:hover:enabled .t { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px; } .k:hover:enabled .tr { box-shadow: 0 0 0 2px #111; } }
    .k:active:enabled .th { width: 12px; margin-left: calc(var(--at) * 8px); }
    .k[aria-busy=true] .tr { background: #fff; }
    .k[aria-busy=true] .th { background: #111; animation: cut .6s steps(2, jump-none) infinite; }
    @keyframes cut { from { background: #d8231c; } }
    .k:focus-visible .tr { outline: 2px solid #111; outline-offset: 4px; }
    .k:disabled { color: #55554f; }
    .k:disabled .tr { opacity: .4; }
  `
});
