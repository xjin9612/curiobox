// 滑桿款式：和紙暖木；木算珠沿著竹桿推過去
Curio.look('slider', 'washi', {
  name: '和紙暖木', note: '木算珠沿著竹桿推過去',
  bg: 'repeating-linear-gradient(94deg, rgb(140 110 84 / .05) 0 1px, transparent 1px 7px), #f6f1e7',
  prompt: '和紙底上的一根竹桿，上面穿著一顆木頭算珠：24×30px 的菱形珠，上下兩個斜面一亮一暗，看得到年輪。走過的竹桿染成鼠尾草綠。180ms 平順推到位，按住時算珠稍微壓扁，沒有彈跳。',
  css: `
    .k { --tw: 26px; color: #3d2d22; transition: --at .18s cubic-bezier(.25, .8, .3, 1); }
    .v { font-family: "Noto Serif TC", "Songti TC", Georgia, serif; font-weight: 600; }
    .rail { height: 7px; border-radius: 3px; background: repeating-linear-gradient(90deg, transparent 0 58px, rgb(94 70 44 / .6) 58px 60px), linear-gradient(180deg, #e6d3a8, #c3a670); box-shadow: 0 0 0 .5px #8c6e54; }
    .fill { border-radius: 3px; background: repeating-linear-gradient(90deg, transparent 0 58px, rgb(24 42 32 / .6) 58px 60px), linear-gradient(180deg, #6b8b75, #3f5948); }
    .th { height: 32px; transition: scale .18s cubic-bezier(.25, .8, .3, 1); }
    .th::before { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 49%, #4a2f1c 49% 51%, transparent 51%), repeating-radial-gradient(ellipse 26px 9px at 30% 110%, rgb(60 32 14 / .22) 0 1px, transparent 1px 4px), linear-gradient(180deg, #c08a58, #a06a3e 48%, #7a4b29 52%, #633a1e); clip-path: polygon(28% 0, 72% 0, 100% 44%, 100% 56%, 72% 100%, 28% 100%, 0 56%, 0 44%); transition: filter .18s; }
    .tk i { height: 6px; margin-top: 12px; background: #8c6e54; }
    @media (hover: hover) { .ar:hover .th::before { filter: brightness(1.13); } }
    .down .ar .th { scale: 1.1 .93; transition-duration: .09s; }
    .th:focus-visible { outline: 2px solid #3d2d22; border-radius: 6px; }
    .k[aria-disabled=true] { color: #6e5d4e; }
    .k[aria-disabled=true] .ar { opacity: .5; }
  `
});
