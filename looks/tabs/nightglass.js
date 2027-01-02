// 分頁款式：夜幕毛玻璃；稜鏡膠囊在暗玻璃槽中滑行，頂脊高光與底緣冷光跟隨
Curio.look('tabs', 'nightglass', {
  name: '夜幕毛玻璃', note: '稜鏡膠囊在暗玻璃槽中滑行，頂脊帶細冷光',
  bg: 'radial-gradient(90% 120% at 12% 0, #3b2f8f, transparent 62%), radial-gradient(80% 110% at 100% 100%, #1b4f86, transparent 60%), #0c0d10',
  prompt: '深色毛玻璃凹槽 4px 內距、圓角 18px。選中項由一枚半透白稜鏡膠囊標記（圓角 14px，頂邊 1px 高光脊、底緣 2px 冷藍細光條），位置與寬度由 --ix 與 --iw 驅動，180ms cubic-bezier(.2,.8,.2,1) 滑動，可中途折返；按下微縮 0.97。',
  css: `
    .k { --pb: linear-gradient(155deg, #30333f, #1a1c25); --pt: #f3f5f9; --ph: rgb(168 212 255 / .2); }
    .bar { width: fit-content; max-width: 100%; margin-inline: auto; padding: 4px; border-radius: 18px; background: rgb(14 15 20 / .62); border: 1px solid rgb(255 255 255 / .18); box-shadow: inset 0 2px 6px rgb(0 0 0 / .45), inset 0 1px 0 rgb(255 255 255 / .08); }
    .tb, .k .more { color: #c8d0de; border-radius: 14px; transition: color .16s, transform .1s, opacity .16s; }
    .tb[aria-selected=true] { color: #ffffff; font-weight: 650; }
    .tb .bg { background: rgb(255 255 255 / .16); color: #f3f5f9; }
    .tb[aria-selected=true] .bg { background: rgb(168 212 255 / .28); color: #ffffff; }
    .ind { top: 4px; height: calc(var(--ih) - 0px); width: var(--iw); transform: translateX(var(--ix)); border-radius: 14px; background: linear-gradient(165deg, rgb(255 255 255 / .26), rgb(255 255 255 / .07)); box-shadow: inset 0 1px 0 rgb(255 255 255 / .55), inset 0 -2px 0 #a8d4ff, 0 4px 12px rgb(0 0 0 / .35); }
    .bar.ready .ind { transition: transform .18s cubic-bezier(.2, .8, .2, 1), width .18s cubic-bezier(.2, .8, .2, 1); }
    @media (hover: hover) { .tb:hover:enabled:not([aria-selected=true]), .k .more:hover { color: #ffffff; background: rgb(255 255 255 / .08); } }
    .tb:active:enabled { transform: scale(.96); transition-duration: .07s; }
    .tb:focus-visible, .k .more:focus-visible { outline: 2px solid #a8d4ff; outline-offset: -2px; }
    .tb:disabled { color: #9aa3b2; opacity: .72; }
    .tb:disabled .ic, .tb:disabled .bg { opacity: .5; }
    .tb[aria-busy=true] .sp { color: #a8d4ff; }
    .k .more { border-radius: 14px; }
  `
});
