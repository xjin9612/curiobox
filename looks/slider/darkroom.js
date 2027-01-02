// 滑桿款式：暗房底片；底片拉過片門，走過的畫格都曝了光
Curio.look('slider', 'darkroom', {
  name: '暗房底片', note: '底片拉過片門，走過的畫格都曝了光',
  bg: 'radial-gradient(70% 100% at 50% 0, rgb(232 169 88 / .16), transparent 70%), #141210',
  prompt: '一條 30px 高的底片當軌道，上下有齒孔，分成一格一格；播放頭走過的畫格從暗褐轉成琥珀色。播放頭是一條亮線加上方的小把手，拖動時亮線加粗。160ms 平穩到位，沒有彈跳。',
  css: `
    .k { --tw: 14px; --sp: repeating-linear-gradient(90deg, transparent 0 4px, #0c0a09 4px 9px, transparent 9px 12px); color: #f1eadf; transition: --at .16s cubic-bezier(.22, .8, .25, 1); }
    .v { color: #f0b86e; font: 650 15px ui-monospace, "SF Mono", Consolas, monospace; }
    .rail { height: 30px; border-radius: 3px; background: var(--sp) 0 3px / 100% 3px no-repeat, var(--sp) 0 calc(100% - 3px) / 100% 3px no-repeat, linear-gradient(#4a3e33, #4a3e33) 0 50% / 100% 14px no-repeat, #2b241e; box-shadow: 0 0 0 1px #5b4d40; overflow: hidden; }
    .rail::after { content: ""; position: absolute; inset: 8px 0; background: repeating-linear-gradient(90deg, transparent 0 34px, #2b241e 34px 36px); }
    .fill { background: var(--sp) 0 3px / 100% 3px no-repeat, var(--sp) 0 calc(100% - 3px) / 100% 3px no-repeat, linear-gradient(180deg, #f6c888, #d18a3c) 0 50% / 100% 14px no-repeat, #6b4421; }
    .th { height: 42px; border-radius: 4px; }
    .th::before { content: ""; position: absolute; left: 6px; top: 4px; bottom: 0; width: 2px; border-radius: 1px; background: #fff7ea; box-shadow: 0 0 0 1px #141210; transition: transform .16s; }
    .th::after { content: ""; position: absolute; left: 0; top: 0; width: 14px; height: 9px; border-radius: 3px 3px 7px 7px; background: #fff7ea; box-shadow: 0 0 0 1px #141210, 0 2px 4px rgb(0 0 0 / .6); transition: background .16s, scale .16s; }
    .tk i { height: 4px; margin-top: 16px; background: #b7a794; }
    @media (hover: hover) { .ar:hover .th::after { background: #ffd391; } }
    .down .ar .th::before { transform: scaleX(2); transition-duration: .06s; }
    .down .ar .th::after { background: #ffd391; scale: 1.18; transition-duration: .06s; }
    .th:focus-visible { outline: 2px solid #f1eadf; outline-offset: 2px; }
    .k[aria-disabled=true] { color: #a3988a; }
    .k[aria-disabled=true] .v { color: #a3988a; }
    .k[aria-disabled=true] .ar { opacity: .42; }
  `
});
