// 自動檢查的例外名單。at 比對「元件名稱 元素位置」，why 寫為什麼不照規則；不再需要的項目，測試會要求刪掉
window.RULE_EXEMPT = [
  { rule: 'four', at: /^(share|stackbar) .*(div\.bar > button\.seg|div\.track)/, why: '同一條資料切成幾段，段與段之間是分隔線，不是間距；留到 4px 會讓小的那幾段看起來不成比例' },
  { rule: 'four', at: /^audio .*div\.w > i/, why: '波形一條就是一個取樣點，疏密由資料量決定' },
  { rule: 'four', at: /^video .*div\.s > i/, why: '章節之間是分隔線，留寬會看不出是同一條時間軸' },
  { rule: 'four', at: /^uptime .*div\.g > i/, why: '一天一格，九十天要排在同一列；格與格之間是分隔線，留到 4px 就放不下' },
  { rule: 'four', at: /^range .*div\.dist > i/, why: '分布圖的相鄰兩格是連續的數值，中間只留分隔線' },
  { rule: 'four', at: /^seats .*div\.m > div\.r/, why: '座位圖照比例縮放，一排二十格要放進手機；點在附近就算點到，不必點準' },
  { rule: 'touch', at: /^(share|stackbar) .*button\.seg/, why: '色塊的寬度就是數值；下面的圖例每一項都有 44px，做的是同一件事' },
  { rule: 'touch', at: /^contextmap .*div\.m > button/, why: '面積就是用量，小塊畫大就不準了；下面的清單每一列都有 44px，做的是同一件事' },
  { rule: 'touch', at: /^json /, why: '一屏要看得到很多列；換成手指操作時，每一列會加高到 44px' },
  { rule: 'touch', at: /^agenda .*div\.(g|lane) > div\.v/, why: '行程的高度就是時間長短，寬度是一天分到的欄寬；點上面的日期會進日檢視，那裡夠寬。整天那一列用手指操作時會加高到 44px' },
  { rule: 'touch', at: /^panzoom curio-flow/, why: '看全部時整張圖縮小，裡面的按鈕跟著變小；放大後就有 44px，放大鈕在旁邊' },
  { rule: 'touch', at: /^avatars .*button\.av/, why: '頭像疊在一起，露出來的部分比較窄；點一下先攤開，攤開後每個都有 44px' }
];
