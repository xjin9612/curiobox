// 滑桿款式：精密工業硬體；調音台推桿，沿著刻度尺平移
Curio.look('slider', 'industrial', {
  name: '精密工業硬體', note: '調音台推桿，沿著刻度尺平移',
  bg: 'linear-gradient(180deg, #efede8, #e2dfd8)',
  prompt: '霧面鋁面板上的推桿：4px 深色溝槽，下方是每 10% 一道的蝕刻刻度尺。滑塊是 26×34px 的深灰塑膠推桿帽，兩側有防滑橫紋，中間一條訊號橘定位線。移動 80ms 直線到位，按住只往下沉 1px，兩端是硬停點，沒有彈性。',
  css: `
    .k { --tw: 26px; color: #1d1e20; transition: --at .08s linear; }
    .v { font: 650 15px ui-monospace, "SF Mono", Consolas, monospace; }
    .ar { height: 54px; }
    .rail { top: 22px; height: 5px; border-radius: 2px; background: #1b1c1e; box-shadow: inset 0 1px 2px #000, 0 1px 0 #fff; }
    .rail::after { content: ""; position: absolute; left: 13px; right: 12px; top: 22px; height: 8px; background: repeating-linear-gradient(90deg, #6a6a68 0 1px, transparent 1px 10%); border-right: 1px solid #6a6a68; }
    .fill { border-radius: 2px; background: #e0531f; }
    .th { top: 22px; height: 34px; border-radius: 4px; background: linear-gradient(90deg, transparent 11.5px, #ff7a45 11.5px 14.5px, transparent 14.5px), repeating-linear-gradient(90deg, rgb(255 255 255 / .11) 0 1px, transparent 1px 3px), linear-gradient(180deg, #55585e, #2b2d31 46%, #1c1d20); box-shadow: inset 0 1px 0 rgb(255 255 255 / .3), 0 0 0 1px #111214, 0 3px 0 #0d0e0f, 0 7px 8px rgb(40 34 22 / .38); transition: transform .06s linear, box-shadow .06s linear, filter .1s; }
    .tk i { display: none; }
    @media (hover: hover) { .ar:hover .th { filter: brightness(1.18); } }
    .down .ar .th { transform: translateY(2px); box-shadow: inset 0 1px 0 rgb(255 255 255 / .2), 0 0 0 1px #111214, 0 1px 0 #0d0e0f, 0 3px 4px rgb(40 34 22 / .4); }
    .th:focus-visible { outline: 2px solid #1d1e20; }
    .k[aria-disabled=true] { color: #5a5b5e; }
    .k[aria-disabled=true] .ar { opacity: .42; }
  `
});
