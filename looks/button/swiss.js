// 按鈕款式：瑞士國際主義；黑色塊俐落切進來
Curio.look('button', 'swiss', {
  name: '瑞士國際主義', note: '黑色塊俐落切進來',
  bg: '#f4f4f1',
  prompt: '紙白底上的正紅方塊按鈕，直角、粗體、沒有陰影。滑過時黑色塊從左邊直線切滿，90ms，不帶緩和；次要按鈕是一條 3px 黑線，滑過整塊翻黑。載入是一個閃爍的方塊。',
  css: `
    .k { --in: #111; overflow: hidden; border-radius: 0; color: #fff; font-family: "Helvetica Neue", Helvetica, Arial, "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif; font-weight: 700; background: #d8231c; transition: transform .09s linear, color .09s linear; }
    .k::before { content: ""; position: absolute; z-index: -1; inset: 0; background: var(--in); transform: scaleX(0); transform-origin: 0 50%; transition: transform .09s linear; }
    .second { padding: 0 12px; color: #111; background: linear-gradient(#111 0 0) 0 100% / 100% 3px no-repeat; }
    .second::before { transform: scaleY(0); transform-origin: 50% 100%; }
    .quiet { padding: 0 12px; color: #111; background: none; text-decoration: underline 1px transparent; text-underline-offset: 5px; }
    .quiet::before { display: none; }
    .danger { --in: #d8231c; padding-inline-start: 28px; background: linear-gradient(#d8231c 0 0) 0 0 / 10px 100% no-repeat, #111; }
    .k.only { padding: 0; }
    @media (hover: hover) { .k:hover:enabled::before { transform: none; } .second:hover:enabled { color: #fff; } .quiet:hover:enabled { text-decoration-color: currentColor; } }
    .k:active:enabled { transform: translateY(2px); transition-duration: .045s; }
    .k:active:enabled::before { transform: none; }
    .second:active:enabled { color: #fff; }
    @media (hover: hover) { .k:not(.danger):active:enabled::before { background: #d8231c; } .danger:active:enabled::before { background: #8f1410; } }
    .quiet:active:enabled { text-decoration: underline 3px; }
    .k .spin { width: 12px; height: 12px; border: 0; border-radius: 0; background: currentColor; }
    .k[aria-busy=true] .spin { animation: cut .6s steps(2, jump-none) infinite; }
    @keyframes cut { from { opacity: 0; } }
    .k:focus-visible { outline: 2px solid #111; outline-offset: 3px; }
    .k:disabled { color: #55554f; background: #d9d9d4; }
  `
});
