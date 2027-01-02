// 滑桿款式：深海鈦儀表；刻線一道道亮起，指針停在讀數上
Curio.look('slider', 'titanium', {
  name: '深海鈦儀表', note: '刻線一道道亮起，指針停在讀數上',
  bg: 'repeating-linear-gradient(90deg, rgb(255 255 255 / .018) 0 1px, transparent 1px 3px), linear-gradient(180deg, #161a20, #0f1216)',
  prompt: '深色鈦面儀表：整條軌道是 20px 高的細刻線，指針走過的部分從灰轉成冷青色。滑塊是 2px 亮白指針，上方有倒三角準星；拖動時指針兩側出現夾線。數值用等寬大字。100ms 到位，沒有回彈。',
  css: `
    .k { --tw: 16px; color: #eef2f7; transition: --at .1s cubic-bezier(.2, .9, .3, 1); }
    .v { color: #9bdcff; font: 650 18px ui-monospace, "SF Mono", Consolas, monospace; }
    .rail { left: 8px; right: 8px; height: 20px; background: repeating-linear-gradient(90deg, #55616f 0 1px, transparent 1px 5px); -webkit-mask: linear-gradient(#000 0 0) 0 100% / 100% 12px no-repeat, repeating-linear-gradient(90deg, #000 0 1px, transparent 1px 25px); mask: linear-gradient(#000 0 0) 0 100% / 100% 12px no-repeat, repeating-linear-gradient(90deg, #000 0 1px, transparent 1px 25px); }
    .fill { width: calc(var(--at) * 100%); background: repeating-linear-gradient(90deg, #7fd2ff 0 1px, transparent 1px 5px), rgb(99 197 255 / .16); }
    .th { height: 36px; border-radius: 3px; background: linear-gradient(#fff, #fff) 50% 100% / 2px 28px no-repeat; }
    .th::before { content: ""; position: absolute; left: 3px; top: 0; width: 10px; height: 8px; background: #fff; clip-path: polygon(0 0, 100% 0, 50% 100%); transition: background .1s; }
    .th::after { content: ""; position: absolute; inset: 9px -1px 0; border: solid #63c5ff; border-width: 0 1px; opacity: 0; transform: scaleX(1.7); transition: opacity .1s, transform .1s cubic-bezier(.2, .9, .3, 1); }
    .tk i { height: 5px; margin-top: 12px; background: #a8b3c2; }
    @media (hover: hover) { .ar:hover .th::before { background: #63c5ff; } }
    .down .ar .th::before { background: #63c5ff; }
    .down .ar .th::after { opacity: 1; transform: none; transition-duration: .05s; }
    .th:focus-visible { outline: 2px solid #eef2f7; outline-offset: 2px; }
    .k[aria-disabled=true] { color: #95a0b0; }
    .k[aria-disabled=true] .v { color: #95a0b0; }
    .k[aria-disabled=true] .ar { opacity: .4; }
  `
});
