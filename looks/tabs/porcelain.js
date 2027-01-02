// 分頁款式：白瓷浮雕；一片片獨立的瓷磚，選中的那片淋上窯藍釉
Curio.look('tabs', 'porcelain', {
  name: '白瓷浮雕', note: '一片片獨立的瓷磚，選中的那片淋上窯藍釉',
  bg: 'radial-gradient(90% 120% at 20% 0, #fff, transparent 70%), #efebe3',
  prompt: '象牙白瓷磚一片片分開排列，間隔 6px、圓角 12px，每片有釉面高光與細影。選中的那片淋上窯藍釉、字變白，釉從原本的磚流到新的磚，190ms；按下時瓷磚往下沉 2px。',
  css: `
    .k { --pb: #fbf9f5; --pt: #233042; --pl: #fff; --ph: #e8e2d7; --pr: 18px; --ps: rgb(68 58 46 / .34); }
    .bar { gap: 8px; width: fit-content; max-width: 100%; margin-inline: auto; }
    .tb, .k .more { color: #37435a; border-radius: 12px; background: linear-gradient(180deg, #fff, #f0eae0); box-shadow: inset 0 1px 0 #fff, 0 0 0 1px rgb(150 134 110 / .42), 0 3px 0 #d6cdbe, 0 6px 10px -2px rgb(68 58 46 / .22); transition: color .16s, top .12s, box-shadow .12s, background-color .16s; }
    .tb { top: 0; z-index: auto; }
    .tb > * { position: relative; z-index: 2; }
    .tb[aria-selected=true] { color: #fff; font-weight: 700; }
    .tb .bg { background: #ddd5c6; color: #233042; }
    .tb[aria-selected=true] .bg { background: #fff; color: #1e4b8f; }
    .ind { z-index: 1; height: var(--ih); width: var(--iw); transform: translateX(var(--ix)); border-radius: 12px; background: radial-gradient(70% 10px at 50% 4px, rgb(255 255 255 / .55), transparent), linear-gradient(180deg, #2f66b6, #1e4b8f 55%, #183d76); box-shadow: 0 3px 0 #12305f, 0 7px 12px -2px rgb(18 48 95 / .5); }
    .bar.ready .ind { transition: transform .19s cubic-bezier(.22, .85, .28, 1), width .19s cubic-bezier(.22, .85, .28, 1); }
    @media (hover: hover) { .tb:hover:enabled:not([aria-selected=true]), .k .more:hover { color: #1e4b8f; box-shadow: inset 0 1px 0 #fff, 0 0 0 1.5px #1e4b8f, 0 3px 0 #c5bba9, 0 9px 14px -2px rgb(68 58 46 / .28); } }
    .tb.tb.tb:active:enabled, .k .more:active { top: 2px; box-shadow: inset 0 1px 3px rgb(68 58 46 / .3), 0 0 0 1px rgb(150 134 110 / .5), 0 1px 0 #d6cdbe; transition-duration: .07s; }
    .tb:focus-visible, .k .more:focus-visible { outline: 2px solid #1e4b8f; outline-offset: 3px; }
    .tb:disabled { color: #59626f; background: #e6e0d5; box-shadow: 0 0 0 1px rgb(150 134 110 / .3); }
    .tb:disabled .tx { text-decoration: line-through; }
    .tb[aria-busy=true] .sp { color: #1e4b8f; }
  `
});
