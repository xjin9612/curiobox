// 按鈕款式：深海鈦儀表；四角準星收攏，快而準
Curio.look('button', 'titanium', {
  name: '深海鈦儀表', note: '四角準星收攏，快而準',
  bg: 'repeating-linear-gradient(90deg, rgb(255 255 255 / .018) 0 1px, transparent 1px 3px), linear-gradient(180deg, #161a20, #0f1216)',
  prompt: '拉絲深灰儀表面板上的按鈕，圓角 8px，冷青實色。滑過時四個角的準星線往內收攏框住按鈕，按下亮一下，50ms 就到位，幾乎沒有回彈。',
  css: `
    .k { padding: 0 20px; border: 1px solid #63c5ff; border-radius: 8px; color: #0b1118; background: #63c5ff; letter-spacing: .02em; font-variant-numeric: tabular-nums; transition: transform .11s cubic-bezier(.2, .9, .3, 1), background .11s, box-shadow .11s; }
    .k::before { --c: #9ddcff; content: ""; position: absolute; inset: -6px; pointer-events: none; opacity: 0; transform: scale(1.08, 1.24); transition: transform .14s cubic-bezier(.2, .9, .3, 1), opacity .11s; background: linear-gradient(var(--c) 0 0) 0 0 / 9px 1.5px, linear-gradient(var(--c) 0 0) 0 0 / 1.5px 9px, linear-gradient(var(--c) 0 0) 100% 0 / 9px 1.5px, linear-gradient(var(--c) 0 0) 100% 0 / 1.5px 9px, linear-gradient(var(--c) 0 0) 0 100% / 9px 1.5px, linear-gradient(var(--c) 0 0) 0 100% / 1.5px 9px, linear-gradient(var(--c) 0 0) 100% 100% / 9px 1.5px, linear-gradient(var(--c) 0 0) 100% 100% / 1.5px 9px; background-repeat: no-repeat; }
    .second { border-color: #465262; color: #eef2f7; background: #1d232b; }
    .quiet { border-color: transparent; color: #b9c4d3; background: none; }
    .danger { border-color: #ff7b72; color: #ffa39c; background: rgb(255 123 114 / .1); }
    .danger::before { --c: #ff7b72; }
    @media (hover: hover) { .k:hover:enabled::before { opacity: 1; transform: none; } .primary:hover:enabled { background: #7cd0ff; box-shadow: 0 0 14px rgb(99 197 255 / .42); } .second:hover:enabled { border-color: #63c5ff; } .quiet:hover:enabled { color: #eef2f7; } .danger:hover:enabled { background: rgb(255 123 114 / .18); } }
    .k:active:enabled { transform: scale(.985); transition-duration: .05s; }
    .primary:active:enabled { background: #c4eaff; }
    .second:active:enabled { background: #2e3947; }
    .k .spin { border-width: 1.5px; }
    .k[aria-busy=true] .spin { animation-duration: .6s; }
    .k:focus-visible { outline: 2px solid #eef2f7; outline-offset: 2px; }
    .k:disabled { border-color: #353e4a; color: #95a0b0; background: #262d36; }
  `
});
