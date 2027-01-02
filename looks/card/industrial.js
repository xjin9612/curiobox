// 卡片款式：精密工業硬體；鎖了四顆螺絲的面板，按下往下沉
Curio.look('card', 'industrial', {
  name: '精密工業硬體', note: '鎖了四顆螺絲的面板，按下往下沉',
  bg: 'linear-gradient(180deg, #efede8, #e2dfd8)',
  prompt: '霧面暖灰鋁機箱面板，四角各鎖一顆帶一字槽的金屬圓螺絲，底部有 3px 實體厚邊與銘牌凹槽。按下整張面板直沉 2px，70ms 線性無彈性。選中時右上狀態標亮起訊號橘。',
  css: `
    :host { color: #1d1e20; }
    .k { padding: 20px 20px 16px; border-radius: 10px; background: linear-gradient(180deg, #f8f6f1, #e5e2da); box-shadow: inset 0 1px 0 #fff, 0 0 0 1px #9c988e, 0 4px 0 #959187, 0 10px 18px rgb(55 46 32 / .18); transition: transform .07s linear, box-shadow .07s linear; }
    /* 四顆一字槽螺絲 */
    .deco { background:
      linear-gradient(#323438, #323438) 9px 12px / 9px 1.8px no-repeat, radial-gradient(circle at 13.5px 13px, #d7d4cc 0 5.5px, #52504a 5.8px 6.6px, transparent 7px),
      linear-gradient(#323438, #323438) calc(100% - 9px) 12px / 9px 1.8px no-repeat, radial-gradient(circle at calc(100% - 13.5px) 13px, #d7d4cc 0 5.5px, #52504a 5.8px 6.6px, transparent 7px),
      linear-gradient(#323438, #323438) 9px calc(100% - 12px) / 9px 1.8px no-repeat, radial-gradient(circle at 13.5px calc(100% - 13px), #d7d4cc 0 5.5px, #52504a 5.8px 6.6px, transparent 7px),
      linear-gradient(#323438, #323438) calc(100% - 9px) calc(100% - 12px) / 9px 1.8px no-repeat, radial-gradient(circle at calc(100% - 13.5px) calc(100% - 13px), #d7d4cc 0 5.5px, #52504a 5.8px 6.6px, transparent 7px); }
    .hd { padding: 0 12px 8px; border-bottom: 1px solid #b5b1a7; }
    .num { font: 700 12px/1.2 ui-monospace, "SF Mono", Consolas, monospace; color: #3d3f43; }
    .bd { border-radius: 3px; background: #26282c; color: #f5f3ee; font: 700 11.5px/1.3 ui-monospace, "SF Mono", Consolas, monospace; }
    .sel { width: 18px; height: 18px; border-radius: 50%; background: #c2beb4; color: transparent; box-shadow: inset 0 1px 2px rgb(0 0 0 / .45), 0 0 0 1px #75726a; }
    .k.on { box-shadow: inset 0 1px 0 #fff, 0 0 0 2px #c84010, 0 4px 0 #a3330b, 0 10px 18px rgb(55 46 32 / .2); }
    .k.on .sel { background: #ff5a22; color: #1d1e20; box-shadow: 0 0 0 1.5px #1d1e20, 0 0 9px rgb(255 90 34 / .75); }
    .med { border-radius: 4px; box-shadow: inset 0 0 0 1.5px #1d1e20, 0 1px 0 #fff; }
    .bd-w { padding: 0 4px; }
    .tt { font-size: 18px; font-weight: 750; color: #1d1e20; }
    .nt { color: #434549; font: 600 12.5px/1.4 ui-monospace, "SF Mono", Consolas, monospace; }
    .tx { color: #2d2f33; }
    .acts { padding: 8px 4px 0; color: #f7f5f0; }
    .acts ::slotted(button), .acts ::slotted(a) { border-radius: 6px; border: 0; background: #26282c; color: #f7f5f0; font-weight: 650; box-shadow: 0 2px 0 #111214; }
    .k.off { background: #d4d0c7; box-shadow: 0 0 0 1px #a6a298; color: #45474b; }
    .k.off .tt, .k.off .nt, .k.off .tx, .k.off .num { color: #45474b; }
    .sk { inset: 18px; }
    .sk i { background: repeating-linear-gradient(90deg, #cfcbc1 0 12px, #dcd8cf 12px 24px); }
    @media (hover: hover) {
      .k:not(.off):hover { transform: translateY(-2px); box-shadow: inset 0 1px 0 #fff, 0 0 0 1px #7c786e, 0 6px 0 #959187, 0 14px 22px rgb(55 46 32 / .24); }
      .k.on:hover { box-shadow: inset 0 1px 0 #fff, 0 0 0 2px #c84010, 0 6px 0 #a3330b, 0 14px 22px rgb(55 46 32 / .24); }
    }
    .k:not(.off):active { transform: translateY(2px); box-shadow: inset 0 2px 3px rgb(0 0 0 / .16), 0 0 0 1px #7c786e, 0 1px 0 #959187; transition-duration: .05s; }
    .k:has(.hit:focus-visible) { outline: 2px solid #1d1e20; outline-offset: 4px; }
  `
});
