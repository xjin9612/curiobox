// 卡片款式：和紙暖木；指到時紙角掀開，露出底下的顏色
Curio.look('card', 'washi', {
  name: '和紙暖木', note: '指到時紙角掀開，露出底下的顏色',
  bg: 'repeating-linear-gradient(94deg, rgb(140 110 84 / .05) 0 1px, transparent 1px 7px), #f6f1e7',
  prompt: '手作暖米色和紙對摺頁，右上角切出明確摺角耳，指到時摺角掀大露出底下的朱砂／暖木底色，200ms 柔順。襯線標題、淡木細框，選中蓋上朱砂方印。',
  css: `
    :host { color: #34251b; }
    .k { padding: 16px 20px; border-radius: 2px; background: repeating-linear-gradient(94deg, rgb(140 110 84 / .06) 0 1px, transparent 1px 7px), #fcf7ec; box-shadow: 0 0 0 1px #bfa686, 0 8px 18px -6px rgb(61 45 34 / .24); clip-path: polygon(0 0, calc(100% - 26px) 0, 100% 26px, 100% 100%, 0 100%); transition: clip-path .2s cubic-bezier(.25, .8, .3, 1), transform .2s cubic-bezier(.25, .8, .3, 1), box-shadow .2s; }
    /* 右上摺角底色與折耳 */
    .deco { left: auto; bottom: auto; right: 0; top: 0; width: 26px; height: 26px; background: linear-gradient(225deg, #9c3a2c 50%, #e5d2b3 50%); box-shadow: -3px 3px 6px rgb(61 45 34 / .22); transition: width .2s cubic-bezier(.25, .8, .3, 1), height .2s cubic-bezier(.25, .8, .3, 1); }
    .deco2 { top: 0; bottom: 0; left: 50%; right: auto; width: 1px; background: linear-gradient(180deg, transparent, rgb(140 110 84 / .22) 15% 85%, transparent); }
    .hd { padding-right: 24px; }
    .num { font-family: "Noto Serif TC", "Songti TC", Georgia, serif; color: #5b4533; font-weight: 700; }
    .bd { border: 1px solid #9c3a2c; color: #8c2a1c; background: #fbf1e8; font-family: "Noto Serif TC", serif; font-weight: 700; }
    .sel { width: 20px; height: 20px; border: 1.5px solid #967b5e; color: transparent; border-radius: 1px; }
    .k.on { box-shadow: 0 0 0 2px #9c3a2c, 0 10px 20px -6px rgb(156 58 44 / .28); }
    .k.on .sel { background: #9c3a2c; border-color: #9c3a2c; color: #fcf7ec; }
    .med { border: 1px solid #ccb699; border-radius: 2px; }
    .tt { font-family: "Noto Serif TC", "Songti TC", Georgia, serif; font-size: 19px; color: #2d1f15; }
    .nt { color: #5e4836; }
    .tx { color: #3d2d22; }
    .acts ::slotted(button), .acts ::slotted(a) { border-radius: 2px; border: 1.5px solid #3d2d22; background: #f2e5cb; color: #2d1f15; font-family: "Noto Serif TC", serif; font-weight: 700; }
    .k.off { background: #ece5d8; box-shadow: 0 0 0 1px #c5b6a0; }
    .k.off .tt, .k.off .nt, .k.off .tx, .k.off .num { color: #5b4a3c; }
    .sk i { background: #e3d6be; }
    @media (hover: hover) {
      .k:not(.off):hover { clip-path: polygon(0 0, calc(100% - 42px) 0, 100% 42px, 100% 100%, 0 100%); transform: translateY(-2px); }
      .k:not(.off):hover .deco { width: 42px; height: 42px; }
    }
    .k:not(.off):active { transform: translateY(1px); clip-path: polygon(0 0, calc(100% - 34px) 0, 100% 34px, 100% 100%, 0 100%); transition-duration: .1s; }
    .k:not(.off):active .deco { width: 34px; height: 34px; }
    .k:has(.hit:focus-visible) { outline: 2px solid #3d2d22; outline-offset: 4px; }
  `
});
