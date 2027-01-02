// 滑桿款式：夜幕毛玻璃；光管灌到珠子底下，拖快時拉出光尾
Curio.look('slider', 'nightglass', {
  name: '夜幕毛玻璃', note: '光管灌到珠子底下，拖快時拉出光尾',
  bg: 'radial-gradient(90% 120% at 12% 0, #3b2f8f, transparent 62%), radial-gradient(80% 110% at 100% 100%, #1b4f86, transparent 60%), #0c0d10',
  prompt: '深色毛玻璃光管 10px 高、全圓角，藍到白的光灌到滑塊底下。滑塊是 22px 白珠，按住放大並泛出一圈柔光；拖得越快，珠子後面的光尾越長，停下就收回去。拉過兩端會被扯出 7px 再彈回。',
  css: `
    .k { --tw: 22px; color: #f3f5f9; transition: --at .18s cubic-bezier(.2, .8, .2, 1), --vx .2s; }
    .v { font-weight: 650; }
    .rail { height: 10px; border-radius: 99px; background: rgb(255 255 255 / .12); box-shadow: inset 0 0 0 1px rgb(255 255 255 / .16), inset 0 2px 4px rgb(0 0 0 / .45); }
    .fill { border-radius: 99px; background: linear-gradient(90deg, #4f7ff0, #a8d4ff 70%, #eaf4ff); box-shadow: 0 0 14px rgb(124 172 255 / .55); }
    .th { height: 22px; border-radius: 50%; background: linear-gradient(180deg, #fff, #d6dfee); box-shadow: 0 0 0 0 rgb(168 212 255 / .28), 0 1px 2px rgb(0 0 0 / .45), 0 4px 9px rgb(0 0 0 / .35); transform: translateX(calc(var(--ov) * 7px)); transition: scale .16s cubic-bezier(.2, .8, .2, 1), box-shadow .16s; }
    .th::before { content: ""; position: absolute; z-index: -1; inset: 5px 11px; border-radius: 99px; background: #dcecff; filter: blur(3px); opacity: calc(max(var(--vx), -1 * var(--vx)) * 1.4); transform: scaleX(calc(1 + max(var(--vx), -1 * var(--vx)) * 60)) translateX(calc(var(--vx) * -.5px)); }
    .tk i { height: 4px; margin-top: 12px; background: #8d97aa; }
    .tk .on { background: #cfe4ff; }
    @media (hover: hover) { .ar:hover .th { box-shadow: 0 0 0 5px rgb(168 212 255 / .24), 0 1px 2px rgb(0 0 0 / .45), 0 4px 9px rgb(0 0 0 / .35); } }
    .down .ar .th { scale: 1.16; box-shadow: 0 0 0 7px rgb(168 212 255 / .34), 0 1px 2px rgb(0 0 0 / .45), 0 6px 14px rgb(0 0 0 / .4); transition-duration: .07s; }
    .th:focus-visible { outline: 2px solid #a8d4ff; outline-offset: 4px; }
    .k[aria-disabled=true] { color: #a9b0bd; }
    .k[aria-disabled=true] .ar { opacity: .42; }
  `
});
