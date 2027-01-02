// 卡片款式：白瓷浮雕；微微鼓起的瓷板，內圈描著青花邊
Curio.look('card', 'porcelain', {
  name: '白瓷浮雕', note: '微微鼓起的瓷板，內圈描著青花邊',
  bg: 'radial-gradient(90% 120% at 20% 0, #fff, transparent 70%), #efebe3',
  prompt: '圓潤膨起的象牙白釉面瓷板，內縮 7px 描一道雙線青花鈷藍飾框，襯線標題、柔和瓷光陰影，190ms 舒緩浮起。選中時青花外緣加粗並點亮釉印。',
  css: `
    :host { color: #1e2d48; }
    .k { padding: 20px; border-radius: 26px; background: radial-gradient(120% 100% at 20% 0%, #fff, #f8f5ee 64%, #efeae0); box-shadow: inset 0 2px 0 #fff, inset 0 -2px 6px rgb(65 55 38 / .08), 0 0 0 1px #d6cec0, 0 14px 28px -10px rgb(55 46 32 / .2); transition: transform .19s cubic-bezier(.25, .8, .3, 1), box-shadow .19s; }
    /* 內縮雙線青花描邊 */
    .deco { inset: 8px; border-radius: 19px; border: 1.5px solid #2b5494; box-shadow: inset 0 0 0 3px #faf8f4, inset 0 0 0 4px rgb(43 84 148 / .45); }
    .num { font-family: "Noto Serif TC", "Songti TC", Georgia, serif; color: #244780; font-weight: 700; }
    .bd { border-radius: 99px; background: #e8eef7; border: 1px solid #2b5494; color: #1c3d73; font-family: "Noto Serif TC", serif; font-weight: 700; }
    .sel { width: 20px; height: 20px; border-radius: 50%; border: 1.5px solid #2b5494; color: transparent; }
    .k.on { box-shadow: inset 0 2px 0 #fff, 0 0 0 2.5px #1e4b8f, 0 16px 30px -10px rgb(30 75 143 / .28); }
    .k.on .sel { background: #1e4b8f; border-color: #1e4b8f; color: #fff; }
    .med { border-radius: 14px; box-shadow: 0 0 0 1px #d8d0c2; }
    .tt { font-family: "Noto Serif TC", "Songti TC", Georgia, serif; font-size: 19px; color: #172742; }
    .nt { color: #3c4d6e; }
    .tx { color: #293852; }
    .acts { color: #ffffff; }
    .acts ::slotted(button), .acts ::slotted(a) { border-radius: 99px; border: 1px solid #1e4b8f; background: #1e4b8f; color: #fff; font-family: "Noto Serif TC", serif; font-weight: 600; }
    .k.off { background: #ebe7df; box-shadow: 0 0 0 1px #cdc5b7; }
    .k.off .deco { border-color: #8c96a8; box-shadow: none; }
    .k.off .tt, .k.off .nt, .k.off .tx, .k.off .num { color: #4e586b; }
    .sk i { background: #e5dfd3; border-radius: 99px; }
    @media (hover: hover) {
      .k:not(.off):hover { transform: translateY(-3px); box-shadow: inset 0 2px 0 #fff, 0 0 0 1.5px #2b5494, 0 18px 34px -10px rgb(30 75 143 / .24); }
    }
    .k:not(.off):active { transform: translateY(1px); box-shadow: inset 0 3px 6px rgb(30 75 143 / .14), 0 0 0 2px #1e4b8f; transition-duration: .1s; }
    .k:has(.hit:focus-visible) { outline: 2px solid #1e4b8f; outline-offset: 4px; }
  `
});
