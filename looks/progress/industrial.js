// 進度款式：精密工業硬體；一格一格的指示燈依序點亮
Curio.look('progress', 'industrial', {
  name: '精密工業硬體', note: '一格一格的指示燈依序點亮',
  bg: 'linear-gradient(180deg, #efede8, #e2dfd8)',
  prompt: '霧面鋁機身上的一排 20 格指示燈，每格 10px 高、間隔 3px，嵌在黑色凹槽裡。做到哪一格就亮到哪一格，直接亮起、不漸變，正在做的那一格閃爍。不知道還要多久時，一組 4 格的燈往右跑；卡住時亮著的燈轉成琥珀色一起慢閃；完成時全部轉綠。',
  css: `
    .k { color: #1d1e20; transition: --at .3s linear; }
    .v, .r { font-family: ui-monospace, "SF Mono", Consolas, monospace; font-weight: 650; }
    .ft { color: #4d4e51; }
    .tr { --lamp: #ff6a33; height: 20px; border-radius: 5px; background: #1a1b1d; box-shadow: inset 0 2px 3px #000, 0 1px 0 #fff, 0 0 0 1px #a9a69d; }
    .tr::before { content: ""; position: absolute; inset: 5px; background: #3a3c40; -webkit-mask: repeating-linear-gradient(90deg, #000 0 calc(5% - 2px), transparent calc(5% - 2px) 5%); mask: repeating-linear-gradient(90deg, #000 0 calc(5% - 2px), transparent calc(5% - 2px) 5%); }
    .fl { inset: 5px; width: auto; background: linear-gradient(180deg, rgb(255 255 255 / .45), transparent 55%), var(--lamp); -webkit-mask: repeating-linear-gradient(90deg, #000 0 calc(5% - 2px), transparent calc(5% - 2px) 5%); mask: repeating-linear-gradient(90deg, #000 0 calc(5% - 2px), transparent calc(5% - 2px) 5%); clip-path: inset(0 calc((1 - round(down, var(--at) + .001, .05)) * 100%) 0 0); }
    .k:not(.un, .slow, .done) .tr::after { content: ""; position: absolute; top: 5px; bottom: 5px; left: calc(5px + (100% - 10px) * round(down, var(--at) + .001, .05)); width: calc((100% - 10px) * .05 - 2px); background: var(--lamp); animation: blink 1s steps(2, jump-none) infinite; }
    @keyframes blink { from { opacity: .1; } }
    .un .fl { clip-path: none; background: linear-gradient(var(--lamp), var(--lamp)) 0 0 / 20% 100% no-repeat; animation: chase 1.5s steps(17, jump-none) infinite; }
    @keyframes chase { to { background-position: 100% 0; } }
    .slow .tr { --lamp: #ffb02e; }
    .slow .fl { animation: blink 1.6s steps(2, jump-none) infinite; }
    .slow .r { color: #7a4a00; }
    .done .tr { --lamp: #43c07a; }
    .done .v { color: #17663a; }
  `
});
