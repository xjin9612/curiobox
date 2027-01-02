// 按鈕款式：精密工業硬體；實體鍵帽沉到底，指示燈亮
Curio.look('button', 'industrial', {
  name: '精密工業硬體', note: '實體鍵帽沉到底，指示燈亮',
  bg: 'linear-gradient(180deg, #efede8, #e2dfd8)',
  prompt: '霧面鋁機身上的實體按鍵，左側有一顆指示燈。鍵帽底下有 3px 厚度，按下整個沉到底、陰影消失、指示燈亮起，60ms 直線到位，放開 100ms 回來，沒有彈跳。',
  css: `
    .k { --side: #8a280a; --led: #7c2408; --lit: #ffe9bd; border: 1px solid #9e2f0d; border-radius: 99px; color: #fff; background: #c93d12; box-shadow: inset 0 1px 0 rgb(255 255 255 / .32), 0 3px 0 var(--side), 0 6px 9px rgb(60 50 35 / .22); transition: transform .1s cubic-bezier(.2, .8, .2, 1), box-shadow .1s, background .1s; }
    .k:not(.only) .n::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: var(--led); box-shadow: inset 0 1px 1px rgb(0 0 0 / .4), 0 1px 0 rgb(255 255 255 / .28); transition: background .1s, box-shadow .1s; }
    .second { --side: #b3afa5; --led: #aaa69b; --lit: #e84e1b; border-color: #bdbab2; color: #1d1e20; background: linear-gradient(180deg, #f9f7f3, #ebe8e1); }
    .quiet { --led: transparent; --lit: transparent; border-color: transparent; color: #36373a; background: none; box-shadow: none; }
    .quiet .n::before { display: none; }
    .k:not(.quiet) .ic { margin-inline-start: 0; }
    .danger { --side: #0b0b0c; --led: #55211a; --lit: #ff5b3a; border-color: #101113; color: #ffb39b; background: #2a2b2e; }
    @media (hover: hover) { .primary:hover:enabled { background: #d04216; } .second:hover:enabled { background: #fdfcf9; } .quiet:hover:enabled { background: #d9d5cc; } .danger:hover:enabled { background: #34363a; } }
    .k:active:enabled { transform: translateY(3px); transition: transform .06s linear, box-shadow .06s linear; }
    .k:not(.quiet):active:enabled { box-shadow: inset 0 2px 3px rgb(0 0 0 / .28), 0 0 0 var(--side), 0 1px 2px rgb(60 50 35 / .2); }
    .k:active:enabled .n::before { background: var(--lit); box-shadow: 0 0 8px var(--lit); }
    .k .spin { width: 9px; height: 9px; border: 0; background: var(--lit); box-shadow: 0 0 9px var(--lit); }
    .k.quiet .spin { background: #e84e1b; }
    .k[aria-busy=true] .spin { animation: led .9s steps(2, jump-none) infinite; }
    @keyframes led { from { opacity: .25; } }
    .k:focus-visible { outline: 2px solid #1d1e20; outline-offset: 4px; }
    .k:disabled { border-color: #c0bdb4; color: #515255; background: #d6d3cb; box-shadow: none; }
  `
});
