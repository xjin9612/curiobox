// 開關款式：深海鈦儀表；方形撥桿帶讀數，幾乎沒有回彈
Curio.look('switch', 'titanium', {
  name: '深海鈦儀表', note: '方形撥桿帶讀數，幾乎沒有回彈',
  bg: 'repeating-linear-gradient(90deg, rgb(255 255 255 / .018) 0 1px, transparent 1px 3px), linear-gradient(180deg, #161a20, #0f1216)',
  prompt: '深色鈦面儀表的撥桿開關：68×30px、圓角 6px 的凹槽裡一塊方形金屬撥桿，表面有三道防滑刻線。空出來的那一側用等寬字顯示 ON 或 OFF，開啟時凹槽亮起冷青色，110ms 到位、不回彈。',
  css: `
    .k { color: #eef2f7; transition: --at .11s cubic-bezier(.2, .9, .3, 1); }
    .tr { width: 70px; height: 32px; border: 1px solid color-mix(in srgb, #63c5ff calc(var(--at) * 100%), #4b5767); border-radius: 6px; background: color-mix(in srgb, #14486a calc(var(--at) * 100%), #0d1014); box-shadow: inset 0 2px 5px rgb(0 0 0 / .6), 0 0 calc(var(--at) * 11px) rgb(99 197 255 / .42); font: 650 12px/30px ui-monospace, "SF Mono", Consolas, monospace; transition: border-color .11s; }
    .tr::before, .tr::after { position: absolute; top: 0; }
    .tr::before { content: "ON"; left: 11px; color: #c9ecff; opacity: var(--at); }
    .tr::after { content: "OFF"; right: 7px; color: #a8b3c2; opacity: calc(1 - var(--at)); }
    .th { z-index: 1; left: 3px; top: 3px; width: 28px; height: 24px; border-radius: 4px; background: repeating-linear-gradient(90deg, transparent 0 3px, rgb(10 14 20 / .5) 3px 4px) center / 11px 12px no-repeat, linear-gradient(180deg, #f4f7fb, #9ba8b9); box-shadow: inset 0 1px 0 #fff, 0 1px 3px rgb(0 0 0 / .7); transform: translateX(calc(var(--at) * 34px)); transition: filter .11s, box-shadow .11s; }
    @media (hover: hover) { .k:hover:enabled .tr { border-color: #63c5ff; } }
    .k:active:enabled .th { filter: brightness(.84); box-shadow: inset 0 1px 0 #fff, 0 0 0 3px rgb(99 197 255 / .34); transition-duration: .05s; }
    .k[aria-busy=true] .tr::before, .k[aria-busy=true] .tr::after { opacity: 0; }
    .k[aria-busy=true] .th { animation: scan .7s linear infinite; }
    @keyframes scan { from { background-position: -12px 50%, 0 0; } to { background-position: 40px 50%, 0 0; } }
    .k:focus-visible .tr { outline: 2px solid #eef2f7; outline-offset: 2px; }
    .k:disabled { color: #95a0b0; }
    .k:disabled .tr { opacity: .45; }
  `
});
