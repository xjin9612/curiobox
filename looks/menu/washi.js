// 選單款式：和紙暖木；紙卷往下展開，指到的列墨線劃過
Curio.look('menu', 'washi', {
  name: '和紙暖木', note: '紙卷往下展開，指到的列墨線劃過',
  bg: 'repeating-linear-gradient(94deg, rgb(140 110 84 / .05) 0 1px, transparent 1px 7px), #f6f1e7',
  prompt: '暖米色紙卷，上下各有一根木軸。展開時木軸往下拉出整張紙，200ms；指到的列下方有一筆墨線從左劃到右，字色變深，沒有色塊。危險選項用朱砂色。按鈕是有紙纖維的淺木色。',
  css: `
    :host { color: #3d2d22; }
    .k { border: 1px solid #b89f7e; border-radius: 10px; background: repeating-linear-gradient(93deg, rgb(140 110 84 / .1) 0 1px, transparent 1px 5px), #f7efdf; font-weight: 600; transition: background-color .18s, border-color .18s, transform .18s; }
    .m { --from: none; --in: .2s; --out: .13s; --ease: cubic-bezier(.25, .8, .3, 1); padding: 16px 8px; border: 0; color: #3d2d22; background: linear-gradient(180deg, #a98464, #6f4e34 60%, #8c6e54) 0 0 / 100% 8px no-repeat, linear-gradient(180deg, #a98464, #6f4e34 60%, #8c6e54) 0 100% / 100% 8px no-repeat, linear-gradient(90deg, rgb(140 110 84 / .16), transparent 10px calc(100% - 10px), rgb(140 110 84 / .16)), repeating-linear-gradient(94deg, rgb(140 110 84 / .06) 0 1px, transparent 1px 7px), #fbf6ea; border-radius: 3px; filter: drop-shadow(0 6px 10px rgb(61 45 34 / .2)); }
    .m[popover] { clip-path: inset(calc((100% - 8px) * (1 - var(--dir, 1)) / 2) -20px calc((100% - 8px) * (1 + var(--dir, 1)) / 2) -20px); }
    .m[popover]:popover-open { clip-path: inset(0 -20px -30px -20px); }
    @starting-style { .m[popover]:popover-open { clip-path: inset(calc((100% - 8px) * (1 - var(--dir, 1)) / 2) -20px calc((100% - 8px) * (1 + var(--dir, 1)) / 2) -20px); } }
    .hl { display: none; }
    .r::after { content: ""; position: absolute; left: 12px; right: 12px; bottom: 6px; height: 4px; background: #3f5948; clip-path: polygon(0 40%, 12% 10%, 40% 26%, 72% 4%, 100% 46%, 76% 74%, 44% 62%, 14% 90%); transform: scaleX(0); transform-origin: 0 50%; transition: transform .18s cubic-bezier(.25, .8, .3, 1); }
    .r.on::after { transform: none; }
    .r.danger::after { background: #9c3a2c; }
    .h { color: #6b5744; }
    .danger { color: #93301f; }
    .off { color: #766351; }
    .r[aria-selected=true] { font-weight: 650; }
    .r:active:not(.off) { background: #efe3c9; }
    .sep { height: 0; margin: 8px 12px; border-top: 1px dashed #c6ad8a; }
    .g { padding: 8px 12px 4px; color: #5e4d3f; font-family: "Noto Serif TC", "Songti TC", Georgia, serif; }
    @media (hover: hover) { .k:hover:enabled { border-color: #7d6048; background-color: #f1e5cd; } }
    .k:active:enabled { transform: translateY(1px); background-color: #e8d8b8; transition-duration: .1s; }
    .k:focus-visible { outline: 2px solid #3d2d22; outline-offset: 3px; }
    .r:focus-visible { outline: 2px solid #3d2d22; outline-offset: -2px; }
    .k:disabled { color: #6e5d4e; border-color: #d5c7b2; }
  `
});
