// 進度款式：瑞士國際主義；巨大的數字往上跳，黑條一路實心
Curio.look('progress', 'swiss', {
  name: '瑞士國際主義', note: '巨大的數字往上跳，黑條一路實心',
  bg: '#f4f4f1',
  prompt: '紙白底、直角、無陰影。百分比是 52px 粗黑大字，下面一條 12px 高的實心黑條，走過的部分填滿黑色、剩下只有 2px 底線。不知道還要多久時，一塊正紅色方塊一格一格跳過去；卡住時黑條換成黑白斜紋；完成時整條轉正紅。',
  css: `
    .k { color: #111; font-family: "Helvetica Neue", Helvetica, Arial, "PingFang TC", "Microsoft JhengHei", sans-serif; transition: --at .16s linear; }
    .hd { align-items: flex-end; }
    .t { padding-bottom: 4px; font-weight: 700; }
    .v { font-size: 52px; font-weight: 800; line-height: .9; letter-spacing: -.05em; }
    .ft { color: #55554f; }
    .tr { height: 14px; background: linear-gradient(#111, #111) 0 100% / 100% 2px no-repeat; }
    .fl { background: #111; }
    .un .fl { width: 12.5%; background: #d8231c; animation: hop 1.2s steps(8) infinite; }
    @keyframes hop { from { left: 0; } to { left: 100%; } }
    .slow .fl { background: repeating-linear-gradient(135deg, #111 0 6px, #f4f4f1 6px 10px); box-shadow: inset 0 0 0 2px #111; }
    .slow .r { color: #b01a14; font-weight: 700; }
    .done .fl { background: #d8231c; }
  `
});
