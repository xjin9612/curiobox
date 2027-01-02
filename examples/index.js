// 整頁範例：file 是 examples/ 底下的檔名，height 是預覽時的頁面高度，uses 是用到的元件
window.EXAMPLES = [
  { id: 'dashboard', name: '營運儀表板', note: '虛構的線上小店。換日期時所有卡片一起換資料，也可以拖動版面。', file: 'dashboard.html', height: 1480, uses: ['dash', 'kpi', 'series', 'share', 'funnel', 'bars', 'gauge', 'datatable', 'daterange', 'tabs', 'button'] },
  { id: 'widgets', name: '小工具牆', note: '放在客廳平板上的一面：鬧鐘接著睡眠圓環走，天氣選哪個小時，天空就跟著換。', file: 'widgets.html', height: 1290, uses: ['ringrange', 'audio', 'panel', 'dial'] },
  { id: 'degraded', name: '服務壞一部分時', note: '庫存讀不到，訂單照樣能出：只有那一塊說「暫時讀不到」，導覽上的數量先收起來。', file: 'degraded.html', height: 790, uses: ['datatable', 'errorpage', 'kvlist', 'segment'] },
  { id: 'admin', name: '密集後台', note: '虛構的單車調度中心。一個畫面看完，只用一條線分區；處理一件事，站點的車數和指標跟著變。', file: 'admin.html', height: 1024, uses: ['sidebar', 'segment', 'inbox', 'kpi', 'series', 'datatable', 'recap'] },
  { id: 'today', name: '今天', note: '正在做的那件放大，空檔點了就能排；月曆看哪天忙，日期列看做完多少。', file: 'today.html', height: 900, uses: ['weekstrip', 'daylist', 'calendar', 'duration'] }
];
