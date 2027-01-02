// 進度款式：白瓷浮雕；窯藍釉沿著瓷槽流過去，前緣圓潤
Curio.look('progress', 'porcelain', {
  name: '白瓷浮雕', note: '窯藍釉沿著瓷槽流過去，前緣圓潤',
  bg: 'radial-gradient(90% 120% at 20% 0, #fff, transparent 70%), #efebe3',
  prompt: '象牙白瓷盤上的 16px 凹槽，窯藍釉往前流，前緣是飽滿的圓弧、比後面厚一點，上緣有一道釉光。不知道還要多久時，一滴釉在槽裡來回滾；卡住時釉色轉成鐵鏽紅、出現細細的開片紋；完成時槽外緣描上一圈金線。',
  css: `
    .k { color: #233042; transition: --at .5s cubic-bezier(.22, .85, .28, 1); }
    .v { color: #1e4b8f; font-weight: 700; }
    .ft { color: #4d5665; }
    .tr { height: 18px; border-radius: 99px; background: linear-gradient(180deg, #cfc7b8, #ece7dd); box-shadow: inset 0 3px 5px rgb(68 58 46 / .32), 0 1px 0 #fff; }
    .fl { left: 2px; top: 2px; bottom: 2px; width: calc(var(--at) * (100% - 4px)); min-width: 14px; border-radius: 99px; background: radial-gradient(11px 9px at calc(100% - 9px) 40%, rgb(150 188 240 / .9), transparent), linear-gradient(180deg, #5a8bd2, #1e4b8f 45%, #17396f); box-shadow: inset 0 1px 1px rgb(255 255 255 / .55), 0 1px 2px rgb(8 24 54 / .5); }
    .fl::before { content: ""; position: absolute; left: 8px; right: 10px; top: 2px; height: 3px; border-radius: 99px; background: linear-gradient(90deg, transparent, rgb(255 255 255 / .75), transparent) 0 0 / 90px 100% no-repeat; animation: gloss 2.4s ease-in-out infinite; }
    @keyframes gloss { from { background-position: -90px 0; } to { background-position: 380px 0; } }
    .un .fl { width: 44px; animation: bead 1.5s cubic-bezier(.45, 0, .55, 1) infinite alternate; }
    @keyframes bead { from { left: 2px; } to { left: calc(100% - 46px); } }
    .slow .fl { background: repeating-linear-gradient(64deg, transparent 0 11px, rgb(60 16 8 / .5) 11px 12px, transparent 12px 19px), repeating-linear-gradient(-52deg, transparent 0 14px, rgb(60 16 8 / .4) 14px 15px), linear-gradient(180deg, #c06a52, #94402c 50%, #7a3121); }
    .slow .fl::before { display: none; }
    .slow .r { color: #8a2f1d; font-weight: 650; }
    .done .tr { box-shadow: inset 0 3px 5px rgb(68 58 46 / .32), 0 0 0 1.5px #b8913f, 0 0 0 4px #f8f4ec, 0 0 0 5px #b8913f; }
    .done .fl::before { animation: none; background: rgb(255 255 255 / .4); }
  `
});
