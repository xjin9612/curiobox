// 滑桿款式：清水模美術館；石板推過溝槽，影子隨位置轉向
Curio.look('slider', 'concrete', {
  name: '清水模美術館', note: '石板推過溝槽，影子隨位置轉向',
  bg: 'linear-gradient(90deg, transparent calc(50% - .5px), #c3c8cf 0 calc(50% + .5px), transparent 0), linear-gradient(118deg, #eceef2 58%, #d5d9df 58.2%)',
  prompt: '清水模牆上的溝槽 10px 高、直角，走過的部分露出深群青色。滑塊是一塊 16×34px 的混凝土石板；光源在正中央上方，所以石板在左邊時影子朝左、在右邊時朝右，推動時影子跟著轉。140ms 到位，沒有彈跳。',
  css: `
    .k { --tw: 16px; color: #1e2024; transition: --at .14s cubic-bezier(.4, .1, .2, 1); }
    .v { font-weight: 650; }
    .rail { height: 10px; background: #a9afb8; box-shadow: inset 0 3px 4px rgb(20 24 32 / .42), 0 1px 0 #fff; }
    .fill { background: #223a70; box-shadow: inset 0 3px 4px rgb(6 12 30 / .6); }
    .th { --sx: calc((var(--at) - .5) * 20px); height: 34px; border-radius: 1px; background: radial-gradient(circle at 50% 24%, #7d838d 0 1.6px, transparent 2.1px), radial-gradient(circle at 50% 76%, #7d838d 0 1.6px, transparent 2.1px), linear-gradient(calc(90deg + (var(--at) - .5) * -180deg), #fafbfc, #c6cbd2); box-shadow: inset 0 0 0 1px rgb(110 117 128 / .55), var(--sx) 6px 7px rgb(16 20 30 / .36); transition: scale .14s; }
    .tk i { height: 7px; margin-top: 12px; background: #5a606a; }
    @media (hover: hover) { .ar:hover .th { box-shadow: inset 0 0 0 1.5px #223a70, var(--sx) 6px 7px rgb(16 20 30 / .36); } }
    .down .ar .th { scale: .95; box-shadow: inset 0 0 0 1.5px #223a70, calc(var(--sx) * .4) 2px 3px rgb(16 20 30 / .45); transition-duration: .06s; }
    .th:focus-visible { outline: 2px solid #1e2024; }
    .k[aria-disabled=true] { color: #565b64; }
    .k[aria-disabled=true] .ar { opacity: .48; }
  `
});
