// 選單款式：深海鈦儀表；準星框跳到指到的列，四角收攏鎖定
Curio.look('menu', 'titanium', {
  name: '深海鈦儀表', note: '準星框跳到指到的列，四角收攏鎖定',
  bg: 'repeating-linear-gradient(90deg, rgb(255 255 255 / .018) 0 1px, transparent 1px 3px), linear-gradient(180deg, #161a20, #0f1216)',
  prompt: '深色鈦面板，圓角 8px，左緣一排刻線。指到的列由四個角的準星框標示，跳過去時由外往內收攏，90ms；快捷鍵用等寬字。浮層由上往下拉開，沒有回彈。',
  css: `
    :host { color: #eef2f7; }
    .k { border: 1px solid #465161; border-radius: 8px; background: linear-gradient(180deg, #1f2630, #161b22); font-weight: 600; transition: border-color .11s, background .11s, transform .11s; }
    .m { --from: none; --in: .1s; --out: .07s; padding: 4px 4px 4px 12px; border: 1px solid #465161; border-radius: 8px; color: #eef2f7; background: repeating-linear-gradient(180deg, #5b6878 0 1px, transparent 1px 6px) 3px 8px / 5px calc(100% - 16px) no-repeat, linear-gradient(180deg, #1a2028, #12161b); box-shadow: inset 0 1px 0 rgb(255 255 255 / .08), 0 12px 28px rgb(0 0 0 / .55); }
    .m[popover] { clip-path: inset(calc((100%) * (1 - var(--dir, 1)) / 2) -30px calc((100%) * (1 + var(--dir, 1)) / 2) -30px); }
    .m[popover]:popover-open { clip-path: inset(0 -30px -50px -30px); }
    @starting-style { .m[popover]:popover-open { clip-path: inset(calc((100%) * (1 - var(--dir, 1)) / 2) -30px calc((100%) * (1 + var(--dir, 1)) / 2) -30px); } }
    .hl { --c: #63c5ff; inset-inline: 2px; background: linear-gradient(var(--c), var(--c)) 0 0 / 9px 1.5px, linear-gradient(var(--c), var(--c)) 0 0 / 1.5px 9px, linear-gradient(var(--c), var(--c)) 100% 0 / 9px 1.5px, linear-gradient(var(--c), var(--c)) 100% 0 / 1.5px 9px, linear-gradient(var(--c), var(--c)) 0 100% / 9px 1.5px, linear-gradient(var(--c), var(--c)) 0 100% / 1.5px 9px, linear-gradient(var(--c), var(--c)) 100% 100% / 9px 1.5px, linear-gradient(var(--c), var(--c)) 100% 100% / 1.5px 9px, rgb(99 197 255 / .1); background-repeat: no-repeat; scale: 1.05 1.18; transition: transform .09s cubic-bezier(.2, .9, .3, 1), scale .11s cubic-bezier(.2, .9, .3, 1), opacity .06s; }
    .hl.on { scale: 1 .86; }
    .hl.bad { --c: #ff8d85; }
    .h { color: #a8b3c2; font-family: ui-monospace, "SF Mono", Consolas, monospace; }
    .danger { color: #ff9b94; }
    .off { color: #8693a5; }
    .r:active:not(.off) { background: rgb(99 197 255 / .2); }
    .sep { height: 1px; margin: 4px 4px; background: #38424f; }
    .g { padding: 7px 12px 4px; color: #a8b3c2; }
    @media (hover: hover) { .k:hover:enabled { border-color: #63c5ff; } }
    .k[aria-expanded=true] { border-color: #63c5ff; box-shadow: 0 0 10px rgb(99 197 255 / .3); }
    .k:active:enabled { transform: scale(.985); background: #0f1318; transition-duration: .05s; }
    .k:focus-visible { outline: 2px solid #eef2f7; outline-offset: 2px; }
    .r:focus-visible { outline: 2px solid #eef2f7; outline-offset: -3px; border-radius: 4px; }
    .k:disabled { color: #8693a5; border-color: #2f3843; }
  `
});
