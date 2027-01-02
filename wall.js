// 收藏頁元件牆的安排；大小由 tools/sizes.py 量好，放在 wall-sizes.js
window.WALL = {
  // 一打開先看到的：種類、大小、動靜錯開，看得懂又想碰的排前面；沒列到的各類輪流接在後面
  first: 'turntable jelly calendar rate sunrise dial town planet cord silk wallet range kanban reactions knob letterpress seats podium globe tilt cart sand ringrange heatmap cosmos device flipcard message video dither seal wheel dayring deck counter panel envelope audio lens stamp cloth xypad rings spotlight magnet share tabbar verify flip',
  // 會填滿整格的場景，數字是高度
  fill: { lens: 300, locate: 240, silk: 240, prism: 260, dither: 280, magnet: 260, dock: 240, tilt: 280, deck: 300, tide: 200, dial: 280, hold: 200, sand: 260, radial: 260, contour: 240, decode: 220, toasts: 300, weave: 260, rain: 280, paper: 240, inkdrop: 280, stars: 300 },
  // 自己就有底色的，貼齊格子，不留邊
  edge: 'turntable planet cord halftone',
  // 只有一小塊、內容不會變寬的，縮成內容的寬度放中間
  snug: 'toggles menu avatars',
  // 上面或下面替還沒出現的東西留了位置，往中間挪幾像素看起來才置中
  nudge: { peel: 22, button: 13, switch: 10, popconfirm: 11, sheet: 11, inline: 10, inputgroup: 10, cascader: 10, speeddial: 10, tooltip: -26, envelope: 4, approvals: 22, idle: 12, ledger: 12, result: 11, mentions: 9, watermark: 8, longtext: 8, inktitle: 12, preview: -8 },
  // 底色輪流用；前一個是淺色版，後一個是深色版
  light: [['#fbf9f4', '#26221d'], ['#e6ebf7', '#1f2433'], ['#f8e3a3', '#4a3c17'], ['#dfe9e4', '#1c2a25'], ['#f9ece4', '#35251f'], ['#e8e1f1', '#2a2433'], ['#fbf9f4', '#26221d'], ['#dde7ec', '#1d282e'], ['#f3ead8', '#2e2718']],
  // 每七格穿插一格深色，兩種版本都一樣
  dark: ['#232733', '#1d3630', '#33222c', '#2a2320'],
  // 指定底色：寫一個是固定深色，寫兩個是淺色版與深色版
  own: { turntable: ['#2a1c14'], planet: ['#05070d'], earth: ['#10141f'], cosmos: ['#0d0f1c'], town: ['#232a5c'], podium: ['#232733'], letterpress: ['#2a2320'], video: ['#1b1d24'], cord: ['#0b0c12'], jelly: ['#f8e3a3', '#4a3c17'], dial: ['#e6ebf7', '#1f2433'], audio: ['#f8e3a3', '#4a3c17'], flow: ['#fbf9f4', '#26221d'], deploy: ['#fbf9f4', '#26221d'] }
};
