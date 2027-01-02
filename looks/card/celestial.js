// 卡片款式：天文星盤；黃銅雙線框的星圖，角落連著星座
Curio.look('card', 'celestial', {
  name: '天文星盤', note: '黃銅雙線框的星圖，角落連著星座',
  bg: 'radial-gradient(1.2px 1.2px at 18% 26%, #fff, transparent), radial-gradient(1px 1px at 82% 18%, #cdd6ea, transparent), radial-gradient(1.3px 1.3px at 68% 84%, #f3e2b6, transparent), radial-gradient(circle at 70% 10%, #24325a, #0e1424 68%)',
  prompt: '午夜星圖卡，細黃銅雙線框配角落星座連線與星點（SVG），襯線金色標題。選中點亮四角星印與金框光，190ms 舒緩。',
  css: `
    :host { color: #f3e7cb; }
    .k { padding: 20px; border-radius: 6px; background: radial-gradient(circle at 82% 18%, #22325c, #0f1628 72%); box-shadow: inset 0 0 0 1px #b89858, inset 0 0 0 5px #0f1628, inset 0 0 0 6px rgb(216 183 116 / .4), 0 14px 30px rgb(0 0 0 / .45); transition: transform .19s cubic-bezier(.25, .8, .3, 1), box-shadow .19s; }
    /* 角落星座連線 */
    .deco { background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 64' fill='none' stroke='%23e8c982' stroke-width='1' stroke-opacity='.5'%3E%3Cpath d='M12 48l24-20 30 8 22-24M66 36l14 18'/%3E%3Cg fill='%23fff0c2' stroke='none'%3E%3Ccircle cx='12' cy='48' r='2'/%3E%3Ccircle cx='36' cy='28' r='2.8'/%3E%3Ccircle cx='66' cy='36' r='2.2'/%3E%3Ccircle cx='88' cy='12' r='3'/%3E%3Ccircle cx='80' cy='54' r='1.8'/%3E%3C/g%3E%3C/svg%3E") right 14px bottom 12px / 88px auto no-repeat; }
    .num { font-family: "Noto Serif TC", "Songti TC", Georgia, serif; color: #f3d792; letter-spacing: .1em; }
    .bd { border: 1px solid #d8b774; color: #f8e9c4; background: rgb(216 183 116 / .14); font-family: "Noto Serif TC", serif; }
    .sel { width: 20px; height: 20px; border: 1px solid #c9a763; transform: rotate(45deg); color: transparent; }
    .sel svg.i { transform: rotate(-45deg); }
    .k.on { box-shadow: inset 0 0 0 2px #f6dc99, inset 0 0 0 5px #0f1628, inset 0 0 0 6px #d8b774, 0 0 24px -4px rgb(246 220 153 / .4); }
    .k.on .sel { background: #f6dc99; border-color: #f6dc99; color: #121a2f; }
    .med { border: 1px solid rgb(216 183 116 / .45); border-radius: 3px; }
    .tt { font-family: "Noto Serif TC", "Songti TC", Georgia, serif; font-size: 19px; color: #fff6df; }
    .nt { color: #d6c59d; }
    .tx { color: #e2d8be; }
    .acts ::slotted(button), .acts ::slotted(a) { border-radius: 3px; border: 1px solid #d8b774; background: rgb(216 183 116 / .16); color: #fff3d1; font-family: "Noto Serif TC", serif; font-weight: 600; }
    .k.off { background: #161d2e; box-shadow: inset 0 0 0 1px #5c657c; }
    .k.off .tt, .k.off .nt, .k.off .tx, .k.off .num { color: #b5bfd4; }
    .sk i { background: #222e4a; }
    @media (hover: hover) {
      .k:not(.off):hover { transform: translateY(-3px); box-shadow: inset 0 0 0 1.5px #f3d792, inset 0 0 0 5px #0f1628, inset 0 0 0 6px #d8b774, 0 18px 34px rgb(0 0 0 / .5); }
    }
    .k:not(.off):active { transform: translateY(1px); transition-duration: .1s; }
    .k:has(.hit:focus-visible) { outline: 2px solid #f6dc99; outline-offset: 4px; }
  `
});
