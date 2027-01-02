// 進度款式：深海鈦儀表；刻線一道道點亮，掃描線走在最前面
Curio.look('progress', 'titanium', {
  name: '深海鈦儀表', note: '刻線一道道點亮，掃描線走在最前面',
  bg: 'repeating-linear-gradient(90deg, rgb(255 255 255 / .018) 0 1px, transparent 1px 3px), linear-gradient(180deg, #161a20, #0f1216)',
  prompt: '深色鈦面儀表：22px 高的細刻線，每 5px 一道，做完的部分轉成冷青色，前緣一條白色掃描線。不知道還要多久時，一段帶尾光的掃描線由左往右重複掃過；卡住時刻線轉成琥珀色虛線，掃描線原地閃；完成時刻線全亮並轉成青綠。數字用等寬字。',
  css: `
    .k { --c: #7fd2ff; color: #eef2f7; transition: --at .3s cubic-bezier(.2, .9, .3, 1); }
    .v { color: var(--c); font: 650 18px ui-monospace, "SF Mono", Consolas, monospace; }
    .r { font-family: ui-monospace, "SF Mono", Consolas, monospace; }
    .ft { color: #a8b3c2; }
    .tr { height: 24px; border-bottom: 1px solid #55616f; background: repeating-linear-gradient(90deg, #46525f 0 1px, transparent 1px 5px) 0 100% / 100% 14px no-repeat; }
    .fl { background: repeating-linear-gradient(90deg, var(--c) 0 1px, transparent 1px 5px) 0 100% / 100% 14px no-repeat, linear-gradient(0deg, color-mix(in srgb, var(--c) 26%, transparent), transparent 60%); }
    .fl::after { content: ""; position: absolute; right: 0; top: 0; bottom: 0; width: 2px; background: #fff; box-shadow: 0 0 8px var(--c); }
    .un .fl { width: 38%; background: repeating-linear-gradient(90deg, var(--c) 0 1px, transparent 1px 5px) 0 100% / 100% 14px no-repeat; -webkit-mask: linear-gradient(90deg, transparent, #000); mask: linear-gradient(90deg, transparent, #000); animation: sweep 1.2s linear infinite; }
    @keyframes sweep { from { left: -38%; } to { left: 100%; } }
    .slow { --c: #ffc46b; }
    .slow .fl { background: repeating-linear-gradient(90deg, var(--c) 0 1px, transparent 1px 10px) 0 100% / 100% 14px no-repeat; }
    .slow .fl::after { animation: tick 1s steps(2, jump-none) infinite; }
    @keyframes tick { from { opacity: .15; } }
    .slow .r { color: var(--c); }
    .done { --c: #7de3c3; }
    .done .fl::after { display: none; }
  `
});
