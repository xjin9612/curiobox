// 選單款式：清水模美術館；石板層層疊放，指到的那塊往外推出來
Curio.look('menu', 'concrete', {
  name: '清水模美術館', note: '石板層層疊放，指到的那塊往外推出來',
  bg: 'linear-gradient(90deg, transparent calc(50% - .5px), #c3c8cf 0 calc(50% + .5px), transparent 0), linear-gradient(118deg, #eceef2 58%, #d5d9df 58.2%)',
  prompt: '清水模石板，每列是一塊直角石板，左上受光、右下有細縫。指到的石板往右推出 8px 並露出左邊的深群青底，140ms，沉穩沒有彈跳。按鈕是單塊石板。',
  css: `
    :host { color: #1e2024; }
    .k { border-radius: 2px; background: linear-gradient(135deg, #f8f9fa, #d9dde2); box-shadow: inset 1px 1px 0 #fff, 0 0 0 1px #8c929c, 3px 4px 6px rgb(20 24 32 / .2); font-weight: 650; transition: transform .14s cubic-bezier(.2, .7, .2, 1), box-shadow .14s; }
    .m { --from: translateY(calc(-8px * var(--dir, 1))); --in: .14s; --ease: cubic-bezier(.2, .7, .2, 1); padding: 0; border: 0; border-radius: 2px; color: #1e2024; background: #223a70; box-shadow: 0 0 0 1px #6b717a, 6px 14px 26px rgb(20 24 32 / .28); }
    .in { overflow: hidden auto; }
    .hl { display: none; }
    .r { padding: 0 16px; background: linear-gradient(135deg, #f7f8fa, #dde0e5); box-shadow: inset 1px 1px 0 #fff, inset 0 -1px 0 #9ea4ad; transition: transform .14s cubic-bezier(.4, .1, .2, 1), background .14s; }
    .r.on { transform: translateX(8px); background: linear-gradient(135deg, #fff, #e9ebef); }
    .r.danger.on { box-shadow: inset 1px 1px 0 #fff, inset 0 -1px 0 #9ea4ad, -8px 0 0 #9b2226; }
    .r:active:not(.off) { transform: translateX(3px); transition-duration: .06s; }
    .h { color: #494e56; }
    .danger { color: #8f1d21; }
    .off { color: #50565f; background: #d0d4da; }
    .r[aria-selected=true] { font-weight: 700; }
    .sep { height: 4px; }
    .g { padding: 8px 16px; color: #fff; }
    @media (hover: hover) { .k:hover:enabled { box-shadow: inset 1px 1px 0 #fff, 0 0 0 2px #223a70, 5px 7px 10px rgb(20 24 32 / .24); } }
    .k:active:enabled { transform: translate(1px, 2px); box-shadow: inset 1px 1px 0 #fff, 0 0 0 1px #8c929c, 1px 1px 2px rgb(20 24 32 / .3); transition-duration: .07s; }
    .k:focus-visible { outline: 2px solid #1e2024; outline-offset: 4px; }
    .r:focus-visible { outline: 2px solid #223a70; outline-offset: -3px; }
    .k:disabled { color: #565b64; background: #c8ccd2; box-shadow: 0 0 0 1px #a9afb8; }
  `
});
