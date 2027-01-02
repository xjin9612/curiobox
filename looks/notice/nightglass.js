// 提示通知款式：夜幕毛玻璃；外圍一圈光，隨倒數慢慢收短
Curio.look('notice', 'nightglass', {
  name: '夜幕毛玻璃', note: '外圍一圈光，隨倒數慢慢收短',
  bg: 'radial-gradient(90% 120% at 12% 0, #3b2f8f, transparent 62%), radial-gradient(80% 110% at 100% 100%, #1b4f86, transparent 60%), #0c0d10',
  prompt: '深色毛玻璃大圓角通知膠囊，外圍嵌一圈 2px conic-gradient 光環，隨倒數比例由 360 度順時針收短。180ms 柔順，高對比亮白字。',
  css: `
    :host { color: #f4f7ff; }
    .k { padding: 12px 16px; border-radius: 20px; background: linear-gradient(155deg, rgb(255 255 255 / .14), rgb(255 255 255 / .04) 48%), rgb(16 18 28 / .78); -webkit-backdrop-filter: blur(22px) saturate(170%); backdrop-filter: blur(22px) saturate(170%); box-shadow: inset 0 1px 0 rgb(255 255 255 / .24), 0 0 0 1px rgb(255 255 255 / .12), 0 14px 30px rgb(0 0 0 / .46); transition: transform .18s cubic-bezier(.2, .8, .2, 1), box-shadow .18s; }
    /* 外圍一圈隨 --at 收短的光環 */
    .deco { padding: 1.5px; border-radius: 20px; background: conic-gradient(from 0deg, #dcecff 0deg, #8fc0ff calc(var(--at, 1) * 360deg), transparent calc(var(--at, 1) * 360deg)); -webkit-mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); }
    .ic { color: #a8d4ff; filter: drop-shadow(0 0 5px color-mix(in srgb, currentColor 70%, transparent)); }
    .k-danger .deco { background: conic-gradient(from 0deg, #ffd9d5 0deg, #ff9c94 calc(var(--at, 1) * 360deg), transparent calc(var(--at, 1) * 360deg)); }
    .k-ok .ic { color: #7ee3ad; }
    .k-warn .ic { color: #ffd478; }
    .k-danger .ic { color: #ff9c94; }
    .tt { color: #f7f9ff; }
    .tx { color: #cdd6ea; }
    .tm { color: #d8e5ff; }
    .act { border-radius: 12px; border: 1px solid rgb(255 255 255 / .3); background: rgb(255 255 255 / .14); color: #fff; }
    .cls { border-radius: 12px; color: #e2e9f8; }
    .bar { display: none; }
    @media (hover: hover) {
      .k:hover { box-shadow: inset 0 1px 0 rgb(255 255 255 / .32), 0 0 24px -6px rgb(154 208 255 / .45), 0 16px 34px rgb(0 0 0 / .5); }
      .act:hover { background: rgb(255 255 255 / .24); }
      .cls:hover { background: rgb(255 255 255 / .14); }
    }
    .k:active { transform: scale(.985); transition-duration: .09s; }
    .act:active { background: rgb(255 255 255 / .34); }
    .cls:active { background: rgb(255 255 255 / .26); }
    .act:focus-visible, .cls:focus-visible { outline: 2px solid #a8d4ff; outline-offset: 2px; }
    @keyframes come { from { opacity: 0; transform: translateY(10px) scale(.98); } }
  `
});
