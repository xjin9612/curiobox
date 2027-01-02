// 進度款式：暗房底片；相紙在顯影液裡慢慢浮出影像
Curio.look('progress', 'darkroom', {
  name: '暗房底片', note: '相紙在顯影液裡慢慢浮出影像',
  bg: 'radial-gradient(70% 100% at 50% 0, rgb(232 169 88 / .16), transparent 70%), #141210',
  prompt: '暖炭黑底上的一條相紙，26px 高、白色細邊。做到哪裡，影像就顯影到哪裡：遠山與一輪落日從左往右浮現，前緣有一條亮線。不知道還要多久時，琥珀色安全燈在相紙上來回掃；卡住時影像褪色並慢慢明滅；完成時相紙四邊亮起琥珀細框。',
  css: `
    .k { color: #f1eadf; transition: --at .7s cubic-bezier(.22, .8, .25, 1); }
    .v { color: #f0b86e; font: 650 15px ui-monospace, "SF Mono", Consolas, monospace; }
    .ft { color: #c2b7a7; }
    .tr { height: 38px; border: 3px solid #e9dfcd; border-radius: 2px; background: #2c2520; box-shadow: 0 3px 8px rgb(0 0 0 / .5); }
    .fl { inset: 0; width: auto; background: radial-gradient(circle at 70% 46%, #fff3da 0 6px, transparent 7px), radial-gradient(46% 90% at 20% 118%, #33241a 98%, transparent), radial-gradient(34% 74% at 52% 116%, #4a3323 98%, transparent), radial-gradient(44% 96% at 90% 124%, #2b1e16 98%, transparent), linear-gradient(180deg, #a86c34, #eebd7c 78%); -webkit-mask: linear-gradient(90deg, #000 calc(var(--at) * 112% - 12%), transparent calc(var(--at) * 112%)); mask: linear-gradient(90deg, #000 calc(var(--at) * 112% - 12%), transparent calc(var(--at) * 112%)); }
    .un .fl { inset: 0 auto 0 0; width: 40%; -webkit-mask: none; mask: none; background: radial-gradient(50% 120% at 50% 50%, rgb(240 170 84 / .8), transparent); animation: lamp 1.7s ease-in-out infinite alternate; }
    @keyframes lamp { from { left: -8%; } to { left: 68%; } }
    .slow .fl { filter: saturate(.55) brightness(.95); animation: fade 2.2s ease-in-out infinite; }
    @keyframes fade { 50% { opacity: .7; } }
    .k:not(.un, .done) .tr::after { content: ""; position: absolute; top: 0; bottom: 0; left: calc(var(--at) * 100% - 1px); width: 2px; background: #ffe2b0; }
    .slow .r { color: #ff9f8f; }
    .done .tr { border-color: #f0b86e; box-shadow: 0 0 12px rgb(232 169 88 / .35); }
  `
});
