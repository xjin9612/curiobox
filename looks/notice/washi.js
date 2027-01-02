// 提示通知款式：和紙暖木；繫了繩的短籤，掛上來時晃一下
Curio.look('notice', 'washi', {
  name: '和紙暖木', note: '繫了繩的短籤，掛上來時晃一下',
  bg: 'repeating-linear-gradient(94deg, rgb(140 110 84 / .05) 0 1px, transparent 1px 7px), #f6f1e7',
  prompt: '手作暖米紙短冊，左側穿過圓孔繫著一道朱紅或墨色編織細繩，襯線標題、淡木細框。倒數是底緣一道墨線由右向左收短，200ms 柔順。',
  css: `
    :host { color: #36271d; }
    .k { padding: 12px 12px 16px 32px; border-radius: 3px; background: repeating-linear-gradient(94deg, rgb(140 110 84 / .06) 0 1px, transparent 1px 7px), #fcf7ec; box-shadow: inset 0 0 0 1px #bfa686, 0 8px 18px -6px rgb(61 45 34 / .24); transition: transform .2s cubic-bezier(.25, .8, .3, 1), box-shadow .2s; }
    /* 左側穿孔與繫繩 */
    .deco { right: auto; width: 26px; background: linear-gradient(90deg, transparent 11px, #9c3a2c 11px 15px, transparent 15px) 0 0 / 100% 42% no-repeat, radial-gradient(circle at 13px 46%, #d9ceb8 0 5.5px, #59412d 5.8px 7.4px, transparent 7.8px); border-right: 1px dashed #bfa37f; }
    .k-ok .deco { background: linear-gradient(90deg, transparent 11px, #2d5c41 11px 15px, transparent 15px) 0 0 / 100% 42% no-repeat, radial-gradient(circle at 13px 46%, #d9ceb8 0 5.5px, #59412d 5.8px 7.4px, transparent 7.8px); }
    .k-info .deco { background: linear-gradient(90deg, transparent 11px, #3f5266 11px 15px, transparent 15px) 0 0 / 100% 42% no-repeat, radial-gradient(circle at 13px 46%, #d9ceb8 0 5.5px, #59412d 5.8px 7.4px, transparent 7.8px); }
    .ic { color: #3d2d22; }
    .k-ok .ic { color: #225438; }
    .k-warn .ic { color: #7c4908; }
    .k-danger .ic { color: #9c2f1f; }
    .tt { font-family: "Noto Serif TC", "Songti TC", Georgia, serif; color: #2b1e15; font-size: 15.5px; }
    .tx { color: #4d3b2c; }
    .tm { color: #5c4837; font-family: "Noto Serif TC", serif; }
    .act { border: 1.5px solid #3d2d22; border-radius: 2px; background: #f2e5cb; color: #2d1f15; font-family: "Noto Serif TC", serif; font-weight: 700; }
    .cls { color: #402e20; border-radius: 50%; }
    .bar { height: 3px; background: #e3d5bc; }
    .bf { background: #3f5948; }
    .k-danger .bf { background: #9c2f1f; }
    .k-warn .bf { background: #8c520a; }
    @media (hover: hover) {
      .k:hover { box-shadow: inset 0 0 0 1px #8c6e54, 0 12px 22px -6px rgb(61 45 34 / .28); }
      .act:hover { background: #3d2d22; color: #fcf7ec; }
      .cls:hover { background: rgb(140 110 84 / .16); }
    }
    .k:active { transform: translateY(1px); }
    .act:active { background: #9c3a2c; border-color: #9c3a2c; color: #fff; }
    .cls:active { background: rgb(140 110 84 / .28); }
    .act:focus-visible, .cls:focus-visible { outline: 2px solid #3d2d22; outline-offset: 2px; }
    .k { transform-origin: 18px 0; animation: come .5s cubic-bezier(.3, .6, .3, 1); }
    @keyframes come { 0% { opacity: 0; transform: translateY(-16px) rotate(-5deg); } 55% { opacity: 1; transform: rotate(1.4deg); } }
  `
});
