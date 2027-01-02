// 進度款式：和紙暖木；一筆墨畫過去，筆尖還帶著飛白
Curio.look('progress', 'washi', {
  name: '和紙暖木', note: '一筆墨畫過去，筆尖還帶著飛白',
  bg: 'repeating-linear-gradient(94deg, rgb(140 110 84 / .05) 0 1px, transparent 1px 7px), #f6f1e7',
  prompt: '米色和紙上的一筆墨：10px 高，邊緣不規則，前緣有乾筆的飛白。底下是一條淡墨細線標出還沒走的路。不知道還要多久時，一段墨從左到右寫過再慢慢淡掉；卡住時墨色轉成赭紅並停住，末端暈開一點；完成時右端蓋上一枚朱印，裡面是勾號。',
  css: `
    .k { color: #3d2d22; transition: --at .6s cubic-bezier(.25, .8, .3, 1); }
    .v { font-family: "Noto Serif TC", "Songti TC", Georgia, serif; font-weight: 600; }
    .ft { color: #5e4d3f; }
    .tr { height: 26px; margin: 4px 0; overflow: visible; }
    .tr::before { content: ""; position: absolute; left: 0; right: 0; top: 50%; border-top: 1px solid #b9a68b; }
    .fl { top: 7px; bottom: 7px; background: linear-gradient(270deg, #f6f1e7 0 1px, transparent 1px 5px, #f6f1e7 5px 6px, transparent 6px) 100% 30% / 22px 2px no-repeat, linear-gradient(270deg, #f6f1e7 0 9px, transparent 9px 13px, #f6f1e7 13px 17px, transparent 17px) 100% 72% / 26px 1.5px no-repeat, linear-gradient(180deg, #4a6654, #2f4638); clip-path: polygon(0 34%, 2% 12%, 9% 4%, 20% 9%, 33% 2%, 47% 8%, 60% 3%, 74% 10%, 86% 5%, 96% 14%, 100% 40%, 98% 62%, 94% 88%, 83% 94%, 70% 90%, 56% 98%, 41% 91%, 27% 97%, 13% 90%, 3% 94%, 0 70%); }
    .un .fl { width: 46%; animation: write 1.9s cubic-bezier(.4, 0, .3, 1) infinite; }
    @keyframes write { 0% { left: 0; width: 0; opacity: 1; } 60% { left: 8%; width: 88%; opacity: 1; } 100% { left: 30%; width: 70%; opacity: .3; } }
    .slow .fl { background: radial-gradient(18px 12px at calc(100% - 8px) 50%, #6e2318, transparent), linear-gradient(180deg, #a8523c, #84382a); animation: damp 2.6s ease-in-out infinite; }
    @keyframes damp { 50% { opacity: .66; } }
    .slow .r { color: #84301f; font-weight: 600; }
    .done .fl { background: linear-gradient(180deg, #4a6654, #2f4638); }
    .done .tr::after { content: "✓"; position: absolute; right: -2px; top: -1px; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 4px; color: #f8f5ef; font: 700 17px/1 system-ui, sans-serif; background: #a8322d; rotate: -5deg; animation: seal .22s cubic-bezier(.2, .8, .3, 1); }
    @keyframes seal { from { scale: 1.5; opacity: 0; } }
  `
});
