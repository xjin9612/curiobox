// 分頁款式：深海鈦儀表；上下游標卡尺爪夾住選中格，等寬讀數無回彈
Curio.look('tabs', 'titanium', {
  name: '深海鈦儀表', note: '上下游標卡尺爪夾住選中格，俐落無回彈',
  bg: 'repeating-linear-gradient(90deg, rgb(255 255 255 / .018) 0 1px, transparent 1px 3px), linear-gradient(180deg, #161a20, #0f1216)',
  prompt: '拉絲鈦金屬等寬分頁列，底框 1px 鋼灰，格與格之間以垂直細刻線分開。選中格上下各夾一對冷青色卡尺角爪（--ix 與 --iw 控制位置），110ms 直線定位不回彈，字距略寬使用等寬字。',
  css: `
    .k { --pb: #161a20; --pt: #eef2f7; --pl: #465161; --ph: #26394a; --pr: 6px; --pp: 0px; }
    .bar { background: #13171d; border-top: 1px solid #2b323d; border-bottom: 1px solid #2b323d; font-family: ui-monospace, "SF Mono", Consolas, "PingFang TC", monospace; }
    .tb, .k .more { color: #a8b3c2; font-size: 14px; letter-spacing: .03em; border-right: 1px solid #222933; transition: color .11s, background-color .11s, filter .06s; }
    .tb[aria-selected=true] { color: #eef2f7; font-weight: 700; }
    .tb .bg { background: #262d36; color: #dce4ee; border-radius: 3px; }
    .tb[aria-selected=true] .bg { background: #63c5ff; color: #0b1118; }
    .ind { top: -1px; height: calc(var(--ih) + 2px); width: var(--iw); transform: translateX(var(--ix)); background: linear-gradient(180deg, rgb(99 197 255 / .14), rgb(99 197 255 / .05)); border-top: 2px solid #63c5ff; border-bottom: 2px solid #63c5ff; }
    .ind::before, .ind::after { content: ""; position: absolute; left: 50%; width: 6px; height: 4px; background: #63c5ff; translate: -50% 0; clip-path: polygon(0 0, 100% 0, 50% 100%); }
    .ind::before { top: 0; }
    .ind::after { bottom: 0; transform: rotate(180deg); }
    .bar.ready .ind { transition: transform .11s cubic-bezier(.2, .9, .3, 1), width .11s cubic-bezier(.2, .9, .3, 1); }
    @media (hover: hover) { .tb:hover:enabled:not([aria-selected=true]), .k .more:hover { color: #eef2f7; background: #1d232b; } }
    .tb:active:enabled { background: #222b36; filter: brightness(1.15); }
    .tb:focus-visible, .k .more:focus-visible { outline: 2px solid #eef2f7; outline-offset: -2px; }
    .tb:disabled { color: #8c98a9; }
    .tb:disabled .tx { text-decoration: line-through; }
    .tb[aria-busy=true] .sp { color: #63c5ff; }
    .k .more { border-right: 0; border-left: 1px solid #222933; }
  `
});
