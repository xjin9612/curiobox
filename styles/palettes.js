// 配色：只換顏色，不換長相。每個顏色都有兩個值，前面淺色、後面深色。
// backdrop(配色, 選項) 產生頁面背景的 CSS；paletteCss(配色) 產生整頁要貼的 CSS。
(() => {
  const pair = v => Array.isArray(v) ? `light-dark(${v[0]},${v[1]})` : v;
  // 很淡的雜訊，讓漸層看不出一圈一圈的色階
  const grain = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'160\' height=\'160\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.8\' numOctaves=\'2\' stitchTiles=\'stitch\'/%3E%3CfeColorMatrix values=\'0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .07 0\'/%3E%3C/filter%3E%3Crect width=\'160\' height=\'160\' filter=\'url(%23n)\'/%3E%3C/svg%3E")';
  /**
   * 頁面背景：最亮的一塊在角落，正文底下是平的。
   * corner 是角落（例如 'left top'）；size 是光的大小，佔畫面的百分比；noise 給 false 就不加雜訊。
   */
  window.backdrop = ({ bg, glow }, { corner = 'right top', size = 62, noise = true } = {}) => {
    const g = pair(glow), light = `radial-gradient(${size}vw ${Math.round(size * .9)}vh at ${corner},color-mix(in oklab,${g} 78%,transparent),color-mix(in oklab,${g} 30%,transparent) 42%,transparent 78%) no-repeat`;
    return `${noise ? grain + ',' : ''}${light},${pair(bg)}`;
  };
  window.paletteVars = p => ({
    '--curio-ink': pair(p.ink), '--curio-muted': pair(p.muted), '--curio-accent': pair(p.accent), '--curio-on-accent': pair(p.on), '--curio-danger': pair(p.danger), '--curio-pane': pair(p.pane)
  });
  window.paletteCss = p => `:root {
  --curio-scheme: dark; /* 淺色改成 light；跟著系統寫 light dark */
  color-scheme: var(--curio-scheme);
${Object.entries(paletteVars(p)).map(([k, v]) => `  ${k}: ${v};`).join('\n')}
}
body { margin: 0; min-height: 100vh; color: var(--curio-ink) }
/* 光留在畫面角落，不跟著內容捲走 */
body::before { content: ""; position: fixed; z-index: -1; inset: 0; background: ${backdrop(p)} }`;
  window.PALETTES = [
    { id: 'cobalt', name: '深空鈷藍', note: '數據、監控、金融', bg: ['#eef1fb', '#060a1a'], glow: ['#b4c4ff', '#2545d6'], pane: ['rgb(255 255 255/.7)', 'rgb(17 24 54/.6)'], ink: ['#10183a', '#eef2ff'], muted: ['#4e5a82', '#a9b5d9'], accent: ['#1f41c9', '#7f9cff'], on: ['#ffffff', '#070b1c'], danger: ['#b3261e', '#ff9d94'] },
    { id: 'pine', name: '夜松', note: '健康、環境、戶外', bg: ['#eef5f1', '#07110e'], glow: ['#aee0c8', '#0f6b4f'], pane: ['rgb(255 255 255/.7)', 'rgb(15 32 26/.6)'], ink: ['#12271f', '#ecf6f1'], muted: ['#4a6358', '#a3bbb1'], accent: ['#11694b', '#6fd3a8'], on: ['#ffffff', '#05130d'], danger: ['#b3261e', '#ffa195'] },
    { id: 'ember', name: '炭火', note: '餐飲、手作、市集', bg: ['#f8f1ea', '#120c09'], glow: ['#ffc7a0', '#a5421a'], pane: ['rgb(255 255 255/.7)', 'rgb(38 25 18/.6)'], ink: ['#2b1a10', '#fbf1ea'], muted: ['#705647', '#c7b0a3'], accent: ['#a8431a', '#ff9d66'], on: ['#ffffff', '#1d0d04'], danger: ['#a3123a', '#ff93a6'] },
    { id: 'plum', name: '梅子', note: '活動、音樂、美容', bg: ['#f8f1f6', '#110a13'], glow: ['#f3bfdd', '#7a2a63'], pane: ['rgb(255 255 255/.7)', 'rgb(36 21 38/.6)'], ink: ['#2a1526', '#f8eff6'], muted: ['#6b5165', '#c2adbd'], accent: ['#8f2d6b', '#f09ccb'], on: ['#ffffff', '#22081a'], danger: ['#b3261e', '#ffa195'] },
    { id: 'dune', name: '沙丘', note: '旅宿、書店、文化', bg: ['#f7f4eb', '#100e08'], glow: ['#eed998', '#6d5416'], pane: ['rgb(255 255 255/.7)', 'rgb(33 29 18/.6)'], ink: ['#262013', '#f6f2e6'], muted: ['#665c43', '#beb49a'], accent: ['#7a5a06', '#e6c46c'], on: ['#ffffff', '#1b1403'], danger: ['#b3261e', '#ffa195'] },
    { id: 'graphite', name: '石墨', note: '工具、文件、作品集', bg: ['#f1f2f4', '#0d0e10'], glow: ['#cdd4e0', '#394151'], pane: ['rgb(255 255 255/.7)', 'rgb(24 25 29/.6)'], ink: ['#17191d', '#f2f4f7'], muted: ['#575e69', '#adb3bd'], accent: ['#23262c', '#e8ebf0'], on: ['#ffffff', '#0d0e10'], danger: ['#b3261e', '#ffa69e'] }
  ];
})();
