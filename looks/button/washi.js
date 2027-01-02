// 按鈕款式：和紙暖木；墨從按下的地方慢慢暈開
Curio.look('button', 'washi', {
  name: '和紙暖木', note: '墨從按下的地方慢慢暈開',
  bg: 'repeating-linear-gradient(94deg, rgb(140 110 84 / .05) 0 1px, transparent 1px 7px), #f6f1e7',
  prompt: '暖米和紙上的按鈕，圓角 10px，鼠尾草綠，看得到細細的紙纖維，不用陰影。按下時深色的墨從手指位置慢慢暈開，放開後慢慢退掉，沉穩不彈跳。',
  css: `
    .k { --wash: #26392d; overflow: hidden; padding: 0 24px; border-radius: 10px; color: #f8f5ef; font-weight: 600; background: repeating-linear-gradient(93deg, rgb(255 255 255 / .055) 0 1px, transparent 1px 5px), #3f5948; transition: transform .18s cubic-bezier(.25, .8, .3, 1), background-color .18s; }
    .k::before { content: ""; position: absolute; z-index: -1; left: -130px; top: -130px; width: 260px; height: 260px; border-radius: 47% 53% 51% 49% / 52% 48% 53% 47%; background: radial-gradient(circle, var(--wash) 52%, transparent 71%); transform: translate(var(--mx, 60px), var(--my, 22px)) scale(.1); opacity: 0; transition: opacity .55s ease-out, transform 0s .55s; }
    .second { --wash: #cdb893; color: #3d2d22; background: repeating-linear-gradient(93deg, rgb(140 110 84 / .1) 0 1px, transparent 1px 5px), #ebe2d2; box-shadow: inset 0 -2px 0 #8c6e54; }
    .quiet { --wash: #e2d5bd; color: #54402f; background: none; }
    .danger { --wash: #6e2318; background: repeating-linear-gradient(93deg, rgb(255 255 255 / .055) 0 1px, transparent 1px 5px), #9c3a2c; }
    @media (hover: hover) { .primary:hover:enabled { background-color: #374f40; } .second:hover:enabled { background-color: #e3d7c2; } .quiet:hover:enabled { box-shadow: inset 0 -1.5px 0 #8c6e54; } .danger:hover:enabled { background-color: #8c3225; } }
    .k:active:enabled { transform: translateY(1px); transition-duration: .11s; }
    .k:active:enabled::before { opacity: 1; transform: translate(var(--mx, 60px), var(--my, 22px)) scale(1); transition: transform .5s cubic-bezier(.2, .7, .3, 1), opacity .08s; }
    .k .spin { border-width: 1.5px; }
    .k[aria-busy=true] .spin { animation-duration: 1.1s; }
    .k:focus-visible { outline: 2px solid #3d2d22; outline-offset: 3px; }
    .k:disabled { color: #665546; background: #e2d8c6; box-shadow: none; }
  `
});
