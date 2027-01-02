// 滑桿款式：天文星盤；四芒星沿著星軌走，快時拖出彗尾
Curio.look('slider', 'celestial', {
  name: '天文星盤', note: '四芒星沿著星軌走，快時拖出彗尾',
  bg: 'radial-gradient(1.2px 1.2px at 18% 26%, #fff, transparent), radial-gradient(1px 1px at 82% 18%, #cdd6ea, transparent), radial-gradient(1.3px 1.3px at 68% 84%, #f3e2b6, transparent), radial-gradient(circle at 70% 10%, #24325a, #0e1424 68%)',
  prompt: '深夜藍底上的一條 1.5px 黃銅星軌，走過的部分亮起。滑塊是一顆 30px 四芒星，移動時緩緩自轉；拖得快會在行進的反方向拖出彗尾，停下就消失。190ms 平穩到位，拉過兩端會被扯出 6px。',
  css: `
    .k { --tw: 30px; color: #f3efe4; transition: --at .19s cubic-bezier(.22, .85, .3, 1), --vx .3s; }
    .v { color: #ecd49a; font-family: Georgia, "Noto Serif TC", "Songti TC", serif; letter-spacing: .04em; }
    .rail { height: 2px; background: repeating-linear-gradient(90deg, rgb(216 183 116 / .7) 0 2px, transparent 2px 8px); }
    .fill { height: 2px; background: linear-gradient(90deg, rgb(216 183 116 / .5), #f3e2b6); box-shadow: 0 0 9px rgb(236 206 140 / .6); }
    .th { height: 30px; border-radius: 50%; transform: translateX(calc(var(--ov) * 6px)); }
    .th::before { content: ""; position: absolute; inset: 0; background: linear-gradient(135deg, #fffaf0, #e2c27e); clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%); rotate: calc(var(--at) * 270deg); transition: scale .19s cubic-bezier(.22, .85, .3, 1); }
    .th::after { content: ""; position: absolute; z-index: -1; left: 50%; top: 12px; width: 80px; height: 6px; border-radius: 99px; background: linear-gradient(90deg, rgb(255 240 205 / .9), transparent); transform-origin: 0 50%; transform: scaleX(calc(var(--vx) * -1)); }
    .tk i { width: 3px; height: 3px; margin: -1.5px; border-radius: 50%; background: #8f9bb8; box-shadow: 0 0 0 3px #131b33; }
    .tk .on { background: #f3e2b6; }
    @media (hover: hover) { .ar:hover .th::before { scale: 1.16; } }
    .down .ar .th::before { scale: 1.3; transition-duration: .085s; }
    .th:focus-visible { outline: 2px solid #f3efe4; }
    .k[aria-disabled=true] { color: #a3aec6; }
    .k[aria-disabled=true] .v { color: #a3aec6; }
    .k[aria-disabled=true] .ar { opacity: .45; }
  `
});
