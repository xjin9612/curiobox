// 按鈕款式：白瓷浮雕；釉面光澤，按下往裡凹
Curio.look('button', 'porcelain', {
  name: '白瓷浮雕', note: '釉面光澤，按下往裡凹',
  bg: 'radial-gradient(90% 120% at 20% 0, #fff, transparent 70%), #efebe3',
  prompt: '象牙瓷底上的窯藍釉按鈕，圓角 14px，上半有一道弧形釉光，次要按鈕是白瓷加一圈青花細線。按下時陰影從外浮變成內凹，像壓進還沒乾的瓷土，200ms 溫潤回復。',
  css: `
    .k { --deep: rgb(6 22 56 / .6); padding: 0 24px; border-radius: 14px; color: #fff; background: linear-gradient(180deg, #2c60ad, #1b4586); box-shadow: inset 0 1px 0 rgb(255 255 255 / .34), inset 0 -3px 6px rgb(8 28 70 / .3), 0 2px 3px rgb(68 58 46 / .14), 0 9px 16px -5px rgb(30 75 143 / .48); transition: transform .18s cubic-bezier(.22, .85, .28, 1), box-shadow .18s; }
    .k:not(.quiet)::before { content: ""; position: absolute; z-index: -1; inset: 2px 5px auto; height: 19px; border-radius: 11px 11px 50% 50% / 11px 11px 8px 8px; background: linear-gradient(180deg, rgb(255 255 255 / .3), rgb(255 255 255 / .03)); transition: opacity .18s; }
    .second { --deep: rgb(110 94 70 / .42); color: #233042; background: linear-gradient(180deg, #fff, #f1ece2); box-shadow: inset 0 0 0 3px #fbf9f5, inset 0 0 0 4px rgb(30 75 143 / .42), 0 2px 3px rgb(68 58 46 / .12), 0 9px 16px -6px rgb(68 58 46 / .3); }
    .quiet { color: #1e4b8f; background: none; box-shadow: none; }
    .danger { --deep: rgb(60 8 6 / .6); background: linear-gradient(180deg, #b8423b, #8a241f); box-shadow: inset 0 1px 0 rgb(255 255 255 / .34), inset 0 -3px 6px rgb(70 10 8 / .3), 0 2px 3px rgb(68 58 46 / .14), 0 9px 16px -5px rgb(143 38 32 / .48); }
    @media (hover: hover) { .k:hover:enabled { transform: translateY(-1px); } .quiet:hover:enabled { background: rgb(30 75 143 / .08); } }
    .k:active:enabled { transform: translateY(1px) scale(.97); transition-duration: .085s; }
    .k:not(.quiet):active:enabled { box-shadow: inset 0 3px 9px var(--deep), inset 0 0 0 1px rgb(0 0 0 / .06), 0 1px 0 rgb(255 255 255 / .9); }
    .k:active:enabled::before { opacity: .25; }
    .k:focus-visible { outline: 2px solid #233042; outline-offset: 3px; }
    .k:disabled { color: #56606f; background: #e6e1d8; box-shadow: none; }
    .k:disabled::before { opacity: 0; }
  `
});
