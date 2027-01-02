// 進度款式：夜幕毛玻璃；光在玻璃管裡往前流，卡住時轉成琥珀色慢慢呼吸
Curio.look('progress', 'nightglass', {
  name: '夜幕毛玻璃', note: '光在玻璃管裡往前流，卡住時轉成琥珀色慢慢呼吸',
  bg: 'radial-gradient(90% 120% at 12% 0, #3b2f8f, transparent 62%), radial-gradient(80% 110% at 100% 100%, #1b4f86, transparent 60%), #0c0d10',
  prompt: '深色毛玻璃光管 10px 高、全圓角。藍到白的光往前灌，前緣有一點特別亮；每 1.8 秒有一道亮紋從頭流到前緣。不知道還要多久時，一段 34% 的光來回滑動；卡住時亮紋停下，光轉成琥珀色並緩慢呼吸；完成時整條轉成淡綠白光。',
  css: `
    .k { color: #f3f5f9; }
    .v { font-weight: 650; }
    .ft { color: #b4bac6; }
    .tr { height: 10px; border-radius: 99px; background: rgb(255 255 255 / .12); box-shadow: inset 0 0 0 1px rgb(255 255 255 / .16), inset 0 2px 4px rgb(0 0 0 / .45); }
    .fl { border-radius: 99px; background: linear-gradient(100deg, transparent 38%, rgb(255 255 255 / .8) 50%, transparent 62%) -140px 0 / 140px 100% no-repeat, radial-gradient(14px 10px at calc(100% - 5px) 50%, #fff, transparent), linear-gradient(90deg, #4f7ff0, #a8d4ff); animation: flow 1.8s linear infinite; }
    @keyframes flow { to { background-position: 340px 0, 0 0, 0 0; } }
    .un .fl { width: 34%; background: linear-gradient(90deg, transparent, #a8d4ff 40% 60%, transparent); animation: slide 1.5s cubic-bezier(.5, .1, .5, .9) infinite alternate; }
    @keyframes slide { from { left: -8%; } to { left: 74%; } }
    .slow .fl { background: linear-gradient(90deg, #a8661c, #ffcf6b); animation: breathe 2.2s ease-in-out infinite; }
    .slow .r { color: #ffcf6b; }
    @keyframes breathe { 50% { opacity: .55; } }
    .done .fl { background: linear-gradient(90deg, #7fe0bd, #eafff6); animation: none; }
    .done .v { color: #9debcf; }
  `
});
