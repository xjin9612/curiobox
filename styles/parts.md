# 設計風格元件外觀規格

本文件定義 `styles/styles.js` 全部設計風格的 10 類元件外觀與手感數值，供「行為一份、款式很多」的款式實作直接照做。「優先風格」為按鈕區樣板優先順序。

## 共用無障礙與互動紅線

- **觸控區**：所有可點擊、可拖曳元件最小尺寸 `44px × 44px`；視覺尺寸小於 `44px` 時以透明點擊區補滿。
- **高頻上限**：開關、分頁、勾選、選單列等高頻操作動畫總長 `≤ 200ms`，不加多段彈跳。
- **可打斷性**：切換與按壓一律使用 CSS `transition` 或可取消的 Web Animations API，連點時從當前計算值接續，不鎖死輸入。
- **非震動回饋**：`navigator.vibrate` 僅作選用輔助，所有確認、錯誤、切換必有視覺狀態變化（顏色＋符號／文字＋位移至少兩項）。
- **鍵盤與對比**：所有內文與按鈕文字對比 `≥ 4.5:1`；`:focus-visible` 外框線寬 `2px`、`outline-offset: 2px`（內縮元素 `-2px`）；狀態不可只靠顏色表達。
- **減少動態**：`@media (prefers-reduced-motion: reduce)` 下，位移與旋轉歸零，時長降為 `0.01ms`，保留色差、框線與 `opacity` 變化；載入動畫改為每 `1.2s` 一次 `opacity: 0.45 ↔ 1` 的 2 步切換。
- **載入寬度鎖定**：按鈕進入載入態前鎖定 `min-width`，替換為轉圈＋文字時不改變寬度。
- **六種狀態縮寫**：每項欄位依序涵蓋 `平時`／`滑過`／`按下`／`聚焦`／`停用`／`載入`。

---

## 一、優先風格

### 1. 夜幕毛玻璃（`nightglass`）

- **共通基準**
  - 背景與材質：`#0c0d10` 底配藍紫弧光；面板 `backdrop-filter: blur(26px) saturate(175%)`，降級底 `#1b1c22`。
  - 色票：`bg:#0c0d10`、`surface:rgb(20 21 26/.56)`、`ink:#f3f5f9`、`muted:#b4bac6`、`primary:#eceff5`、`on-primary:#0b0d12`、`edge:rgb(255 255 255/.18)`、`glow:#a8d4ff`、`danger:#ffa69e`。
  - 字型與字重：`system-ui, "PingFang TC", "Noto Sans TC", sans-serif`；標題 `700`、內文 `400`、按鈕 `650`、數據 `tabular-nums`。
  - 圓角階層：控件 `12px`／卡片 `28px`／浮層 `20px`。
  - 陰影公式：`--rim: inset 0 1px 0 rgb(255 255 255/.42)`、`--lift: 0 1px 2px rgb(0 0 0/.34), 0 4px 10px rgb(0 0 0/.24)`、`--float: 0 2px 4px rgb(0 0 0/.34), 0 12px 28px -4px rgb(0 0 0/.36), 0 28px 56px -8px rgb(0 0 0/.52)`。
  - 手感物理：按下 `scale(0.96)` + `translateY(1px)`、`80ms ease-out`；回彈 `cubic-bezier(0.2, 0.8, 0.2, 1)`、`180ms`；高頻上限 `180ms`。

| 元件 | 幾何／邊框／陰影／材質 | 六種狀態（平時／滑過／按下／聚焦／停用／載入） |
| --- | --- | --- |
| 按鈕 | 高 `44px`，左右 `20px`，圓角 `13px`，邊框 `1px solid #ffffff`，`linear-gradient(180deg, #fff, #d6dce8)`，字重 `650`，`--rim, --lift` | `#eef1f6`／上移 `-1px` 且光暈 `0 8px 22px -6px rgb(168 212 255/.65)`／`scale(0.96) translateY(1px)` `80ms`／`2px solid #a8d4ff` 偏 `3px`／`opacity: 0.42` 無位移／中央 `16px` `#0b0d12` 單弧環 `0.7s linear infinite` |
| 開關 | 軌 `52×30px` 圓角 `99px`，`1px solid var(--edge)`，珠 `24×24px` `#f3f5f9` | 軌 `rgb(255 255 255/.12)`，開 `#eceff5`／珠 `scale(1.06)`／珠橫向 `scaleX(1.12)` `70ms`／軌外框 `2px solid #a8d4ff`／`opacity: 0.4`／珠內嵌 `12px` 旋轉弧，`160ms` 停於中段 `translateX(11px)` |
| 滑桿 | 軌高 `6px` 圓角 `99px` `rgb(255 255 255/.14)`，填滿 `#f3f5f9`＋`0 0 12px rgb(168 212 255/.5)`，珠 `20×20px` | 靜止白珠／珠 `scale(1.1)`／珠 `scale(1.18)` 邊光 `0 0 0 6px rgb(168 212 255/.22)` `60ms`／`2px solid #a8d4ff`／`opacity: 0.35`／軌填滿處 `background-position` 掃過 `220px` 白帶 `1.4s linear infinite` |
| 分頁 | 槽內距 `4px` 圓角 `15px` `rgb(255 255 255/.08)`，選中膠囊圓角 `11px` `rgb(255 255 255/.18)`＋`--rim` | 未選 `#b4bac6` 字重 `500`／背景 `rgb(255 255 255/.08)`／`scale(0.97)` `80ms`／`2px solid #a8d4ff` 內縮 `-2px`／`opacity: 0.35`／選中標籤右側 `12px` 轉圈，`180ms` 切換 |
| 輸入框 | 高 `44px`，圓角 `12px`，邊框 `1px solid rgb(255 255 255/.2)`，底 `rgb(7 8 11/.52)` | 佔位字 `#b4bac6`／邊框 `rgb(255 255 255/.38)`／邊框 `#a8d4ff`／`box-shadow: 0 0 0 2px #a8d4ff`／`opacity: 0.45`／右側 `16px` 旋轉弧，不可編輯 |
| 選單 | 浮層內距 `6px`，圓角 `18px`，`blur(26px)`，`--float`；列高 `44px`，圓角 `11px` | 透明底／`rgb(255 255 255/.14)`／`scale(0.98)` `70ms`／`2px solid #a8d4ff` 內縮 `-2px`／`opacity: 0.38`／列右側 `14px` 旋轉弧，展開 `160ms` `translateY(-6px)→0` |
| 卡片 | 內距 `20px`，圓角 `20px`，`1px solid var(--edge)`，`--rim, --float` | 半透 `rgb(20 21 26/.56)`／邊框 `rgb(255 255 255/.34)`＋頂光亮 `+0.1`／`scale(0.992)` `80ms`／`2px solid #a8d4ff`／`opacity: 0.5`／內部骨架條 `rgb(255 255 255/.16)` 交替 `opacity: 0.35↔0.75` `1.2s` |
| 核取與單選 | 視覺 `20×20px`（熱區 `44px`），核取圓角 `6px`、單選 `50%`，邊框 `1.5px solid rgb(255 255 255/.38)` | 空心／底 `rgb(255 255 255/.1)`／`scale(0.9)` `70ms`／外框 `2px solid #a8d4ff`／`opacity: 0.38`／框內改為 `12px` 旋轉弧，`140ms` 縮放勾選 |
| 進度 | 條高 `6px`，圓角 `99px`，槽 `rgb(255 255 255/.13)`，填滿 `#f3f5f9`＋`0 0 12px rgb(168 212 255/.55)` | 固定寬度／無位移／無按壓／無焦點／`opacity: 0.4`／未知進度用 `32%` 亮段以 `1.2s linear infinite` 橫移 |
| 提示通知 | 內距 `12px 14px`，圓角 `16px`，`1px solid var(--edge)`，左色條 `3px`，`blur(24px)`，`--float` | 右下進場 `translateY(10px)→0` `200ms`／暫停倒數計時／關閉鈕 `scale(0.92)` `70ms`／關閉鈕 `2px solid #a8d4ff`／`opacity: 0.5`／左色條改為 `12px` 轉圈圖示 |

---

### 2. 液態折射玻璃（`liquidglass`）

- **共通基準**
  - 背景與材質：`linear-gradient(145deg, #dce9f8, #e5f3f7 52%, #ede5fb)`；面板 `backdrop-filter: blur(28px) saturate(180%)`，降級底 `#f4f8fe`。
  - 色票：`bg:#e4eef9`、`surface:rgb(255 255 255/.68)`、`ink:#111827`、`muted:#37445c`、`primary:#161b33`、`on-primary:#f5f9ff`、`edge:rgb(255 255 255/.92)`、`accent:#3b8ea5`、`danger:#b42318`。
  - 字型與字重：`system-ui, "PingFang TC", "Noto Sans TC", sans-serif`；標題 `700`、內文 `400`、按鈕 `650`、數據 `tabular-nums`。
  - 圓角階層：控件 `99px`（膠囊）／卡片 `26px`／浮層 `22px`。
  - 陰影公式：`--lg-rim: inset 0 1.5px 0 #ffffff, inset 0 -6px 14px -8px rgb(126 112 220/.24)`、`--lg-drop: 0 2px 6px rgb(24 40 78/.06), 0 16px 34px -10px rgb(34 52 96/.2)`。
  - 手感物理：具水滴張力，按下 `scale(0.955)`、`90ms ease-out`；回彈 `cubic-bezier(0.22, 1.28, 0.36, 1)`、`240ms`（高頻控件截短為 `190ms` `cubic-bezier(0.2, 0.85, 0.25, 1)`）。

| 元件 | 幾何／邊框／陰影／材質 | 六種狀態（平時／滑過／按下／聚焦／停用／載入） |
| --- | --- | --- |
| 按鈕 | 高 `44px`，左右 `22px`，圓角 `99px`，邊框 `1px solid #2b3c60`，`linear-gradient(180deg, #243252, #161b33)` | `#161b33` 墨晶／上移 `-1px` 且影 `0 10px 22px -6px rgb(22 27 51/.48)`／`scale(0.955)` `90ms`／`2px solid #3b8ea5` 偏 `3px`／`opacity: 0.4`／中央 `16px` `#f5f9ff` 單弧環 `0.7s linear infinite` |
| 開關 | 軌 `54×32px` 圓角 `99px`，`1.5px solid #fff`，珠 `26×26px` `#ffffff`＋`0 2px 6px rgb(22 27 51/.18)` | 軌 `rgb(22 27 51/.12)`，開 `#161b33`／珠 `scale(1.05)`／珠 `scaleX(1.16) scaleY(0.9)` `80ms`／外框 `2px solid #3b8ea5`／`opacity: 0.4`／珠停中段 `translateX(11px)` 配 `12px` 旋轉弧 |
| 滑桿 | 軌高 `8px` 圓角 `99px` `rgb(22 27 51/.1)`，填滿 `#161b33→#3b8ea5`，珠 `24×24px` 透明折射環 `1.5px solid #fff` | 靜止／珠 `scale(1.08)`／珠 `scale(1.22)`＋外圈 `0 0 0 6px rgb(88 196 212/.24)` `70ms`／`2px solid #3b8ea5`／`opacity: 0.36`／填滿軌掃過 `rgb(255 255 255/.45)` 光條 `1.3s` |
| 分頁 | 槽內距 `5px` 圓角 `99px` `rgb(255 255 255/.58)`＋`1.5px solid #fff`，膠囊 `#161b33` | 未選 `#37445c`／底 `rgb(255 255 255/.45)`／`scale(0.96)` `80ms`／`2px solid #3b8ea5` 內縮 `-2px`／`opacity: 0.38`／膠囊右側 `12px` `#f5f9ff` 轉圈 |
| 輸入框 | 高 `44px`，圓角 `16px`，`1.5px solid #fff`，底 `rgb(255 255 255/.66)`＋`--lg-rim` | 佔位 `#37445c`／底 `rgb(255 255 255/.84)`／邊框 `#3b8ea5`／`box-shadow: 0 0 0 2px #3b8ea5`／`opacity: 0.45`／右側 `16px` `#161b33` 轉圈 |
| 選單 | 內距 `6px`，圓角 `22px`，`blur(28px)`，`--lg-rim, --lg-drop`；列高 `44px` 圓角 `99px` | 透明／`rgb(22 27 51/.08)`／`scale(0.98)` `70ms`／`2px solid #3b8ea5` 內縮 `-2px`／`opacity: 0.38`／右側 `14px` 轉圈，展開 `180ms` |
| 卡片 | 內距 `20px`，圓角 `26px`，`1.5px solid #fff`，`--lg-rim, --lg-drop` | `rgb(255 255 255/.68)`／`--lg-drop` 模糊加 `8px`／`scale(0.99)` `90ms`／`2px solid #3b8ea5`／`opacity: 0.52`／骨架條 `rgb(22 27 51/.1)` 交替 `opacity: 0.4↔0.8` `1.2s` |
| 核取與單選 | 視覺 `20×20px`（熱區 `44px`），核取圓角 `7px`、單選 `50%`，`1.5px solid #37445c` | 空心白底／底 `rgb(88 196 212/.14)`／`scale(0.88)` `70ms`／`2px solid #3b8ea5`／`opacity: 0.4`／框內 `12px` 轉圈，`160ms` 切換 |
| 進度 | 條高 `8px`，圓角 `99px`，槽 `rgb(22 27 51/.1)`，填滿 `#161b33→#3b8ea5` | 實條／無位移／無按壓／無焦點／`opacity: 0.4`／未知進度 `30%` 漸層段 `1.2s linear infinite` 橫移 |
| 提示通知 | 內距 `12px 16px`，圓角 `22px`，`1.5px solid #fff`，左色條 `4px`，`blur(28px)`，`--lg-drop` | 進場 `translateY(10px)→0` `220ms`／暫停倒數／關閉鈕 `scale(0.92)` `70ms`／`2px solid #3b8ea5`／`opacity: 0.5`／左側顯示 `14px` 轉圈 |

---

### 3. 精密工業硬體（`industrial`）

- **共通基準**
  - 背景與材質：`#e9e7e2` 陽極鋁霧面；面板 `#f1efe9`，無毛玻璃。
  - 色票：`bg:#e9e7e2`、`surface:#f1efe9`、`ink:#1d1e20`、`muted:#4d4e51`、`primary:#c93d12`、`on-primary:#ffffff`、`line:#c9c6be`、`track:#d3d0c8`、`signal:#e84e1b`。
  - 字型與字重：`system-ui, "Helvetica Neue", "PingFang TC", sans-serif`；標題 `700`、內文 `400`、按鈕 `650`、數據 `ui-monospace` `tabular-nums`。
  - 圓角階層：控件 `99px`（圓鈕）或 `8px`（鍵帽）／卡片 `14px`／浮層 `12px`。
  - 陰影公式：`--in-btn: inset 0 1px 0 rgb(255 255 255/.3), 0 2px 0 #8a280a`、`--in-sec: inset 0 1px 0 #fff, 0 2px 0 #bdbab2`、`--in-pan: inset 0 1px 0 #fff, 0 2px 6px rgb(0 0 0/.07)`。
  - 手感物理：短行程、段落明確，無彈跳；按下 `translateY(1px)`、`60ms linear`；回彈 `cubic-bezier(0.2, 0.8, 0.2, 1)`、`100ms`；高頻上限 `120ms`。

| 元件 | 幾何／邊框／陰影／材質 | 六種狀態（平時／滑過／按下／聚焦／停用／載入） |
| --- | --- | --- |
| 按鈕 | 高 `44px`，左右 `20px`，圓角 `99px`，`1px solid #9e2f0d`，`#c93d12`，`--in-btn` | 啞光訊號橘／底亮 `#d84416`／`translateY(1px)` 影縮 `0 1px 0 #8a280a` `60ms`／`2px solid #1d1e20` 偏 `2px`／底 `#d3d0c8` 字 `#5a5b5e` 無影／左置 `14px` 白單環 `0.8s linear infinite` |
| 開關 | 軌 `52×28px` 圓角 `99px` `#d3d0c8` 內影 `inset 0 1px 2px rgb(0 0 0/.22)`，珠 `24×24px` `#f1efe9` | 左偏關，開軌 `#c93d12`／珠頂緣亮 `#ffffff`／珠 `translateX` 硬切 `80ms`／`2px solid #1d1e20` 偏 `2px`／`opacity: 0.45`／珠停 `translateX(12px)` 帶 `#1d1e20` 圓點 |
| 滑桿 | 軌高 `8px` 圓角 `99px` `#d3d0c8` 附每 `25%` `1px×12px` `#5a5b5e` 刻度，珠 `22×22px` `#1d1e20` 中嵌 `4px` `#e84e1b` 點 | 靜止／珠框 `#4d4e51`／`scale(1.06)` 無震盪 `60ms`／`2px solid #1d1e20` 偏 `2px`／`opacity: 0.4`／軌填滿處 `12px` 斜紋 `0.9s linear infinite` |
| 分頁 | 槽 `#d8d5ce` 內距 `3px` 圓角 `10px`，選中鍵 `#f1efe9`＋`1px solid #bdbab2`＋`0 1px 0 #bdbab2` | 未選 `#4d4e51`／字 `#1d1e20`／`translateY(1px)` `60ms`／`2px solid #1d1e20` 內縮 `-2px`／`opacity: 0.42`／鍵內左上 `5px` `#e84e1b` 燈點閃 `0.9s` |
| 輸入框 | 高 `44px`，圓角 `8px`，`1px solid #a9a69d`，底 `#ffffff` 內影 `inset 0 1px 2px rgb(0 0 0/.08)` | 佔位 `#5a5b5e`／邊框 `#4d4e51`／邊框 `#1d1e20`／`2px solid #1d1e20` 偏 `1px`／底 `#e4e1da` `opacity: 0.6`／右側 `14px` `#1d1e20` 單環 |
| 選單 | 內距 `4px`，圓角 `12px`，`1px solid #bdbab2`，`#f1efe9`，`0 8px 20px rgb(0 0 0/.14)`；列高 `44px` | 透明／`#e4e1da`／`translateY(1px)` `50ms`／`2px solid #1d1e20` 內縮 `-2px`／`opacity: 0.45`／右側 `14px` `#1d1e20` 轉圈，展開 `100ms` |
| 卡片 | 內距 `18px`，圓角 `14px`，`1px solid #c9c6be`，`#f1efe9`，`--in-pan` | 啞光面／邊框 `#9d9a91`／`translateY(1px)` `60ms`／`2px solid #1d1e20`／`opacity: 0.55`／骨架條 `#d3d0c8` 2 步 `opacity: 0.5↔1` `1s` |
| 核取與單選 | 視覺 `18×18px`（熱區 `44px`），核取圓角 `4px`、單選 `50%`，`1.5px solid #5a5b5e` | 空心 `#fff`／邊框 `#1d1e20`／`scale(0.92)` `60ms`／`2px solid #1d1e20` 偏 `2px`／`opacity: 0.4`／框內 `10px` `#1d1e20` 旋轉弧 |
| 進度 | 條高 `8px`，圓角 `99px`，槽 `#d3d0c8` 內影，填滿 `#1d1e20`（警戒才轉 `#c93d12`） | 實條／無位移／無按壓／無焦點／`opacity: 0.4`／未知進度 `28%` `#1d1e20` 滑塊 `1.1s linear infinite` |
| 提示通知 | 內距 `12px 14px`，圓角 `10px`，`1px solid #bdbab2`，`#f1efe9`，左上角 `6×6px` 狀態圓點 | 進場 `translateY(6px)→0` `120ms`／暫停倒數／關閉鈕 `translateY(1px)` `60ms`／`2px solid #1d1e20`／`opacity: 0.5`／狀態圓點改為 `12px` 轉圈 |

---

### 4. 深海鈦儀表（`titanium`）

- **共通基準**
  - 背景與材質：`#111418` 拉絲鈦灰；面板 `#161a20`，無模糊。
  - 色票：`bg:#111418`、`surface:#161a20`、`ink:#eef2f7`、`muted:#a8b3c2`、`primary:#63c5ff`、`on-primary:#0b1118`、`line:#2b323d`、`elev:#1d232b`、`danger:#ff7b72`。
  - 字型與字重：`system-ui, "PingFang TC", sans-serif`；數據一律 `ui-monospace` `tabular-nums`；標題 `650`、按鈕 `650`。
  - 圓角階層：控件 `8px`／卡片 `10px`／浮層 `10px`。
  - 陰影公式：`--ti-pan: inset 0 1px 0 rgb(255 255 255/.06), 0 4px 14px rgb(0 0 0/.45)`；活躍處僅加 `0 0 10px rgb(99 197 255/.45)`。
  - 手感物理：快而準、幾乎無回彈；按下 `scale(0.985)`、`50ms linear`；狀態過渡 `cubic-bezier(0.2, 0.9, 0.3, 1)`、`110ms`；高頻上限 `120ms`。

| 元件 | 幾何／邊框／陰影／材質 | 六種狀態（平時／滑過／按下／聚焦／停用／載入） |
| --- | --- | --- |
| 按鈕 | 高 `44px`，左右 `18px`，圓角 `8px`，`1px solid #63c5ff`，`#63c5ff` | 冷青實色／亮至 `#7cd0ff`＋`0 0 12px rgb(99 197 255/.4)`／`scale(0.985)` `50ms`／`2px solid #eef2f7` 偏 `2px`／底 `#262d36` 字 `#7b8798` 框 `#353e4a`／左置 `14px` `#0b1118` 單弧環 `0.6s linear infinite` |
| 開關 | 軌 `48×26px` 圓角 `6px`，`1px solid #353e4a`，方珠 `20×20px` 圓角 `4px` | 關 `#1d232b`、開 `#63c5ff`／框亮 `#63c5ff`／珠直移 `90ms` 無拉長／`2px solid #eef2f7`／`opacity: 0.4`／珠停中段 `translateX(11px)`＋`10px` 轉圈 |
| 滑桿 | 軌高 `4px` 圓角 `2px` `#262d36`，填滿 `#63c5ff`，垂直方珠 `12×22px` 圓角 `3px` `#eef2f7` | 靜止／珠亮 `#63c5ff`／寬度不變，外框 `0 0 0 4px rgb(99 197 255/.22)` `50ms`／`2px solid #eef2f7`／`opacity: 0.38`／軌掃 `2px` 亮標記 `1s linear infinite` |
| 分頁 | 底線式，無底槽；列高 `44px`，下緣 `2px solid #63c5ff` 指示條 | 未選 `#a8b3c2`／字 `#eef2f7`＋底 `#1d232b`／`opacity: 0.85` `50ms`／`2px solid #eef2f7` 內縮 `-2px`／`opacity: 0.38`／右側 `12px` `#63c5ff` 單環 |
| 輸入框 | 高 `44px`，圓角 `8px`，`1px solid #2b323d`，底 `#0e1115`，等寬輸入選項 | 佔位 `#8592a6`／框 `#465161`／框 `#63c5ff`／`box-shadow: 0 0 0 2px #63c5ff`／`opacity: 0.45`／右側 `14px` `#63c5ff` 轉圈 |
| 選單 | 內距 `4px`，圓角 `10px`，`1px solid #353e4a`，`#161a20`，`--ti-pan`；列高 `44px` | 透明／`#1d232b`／底 `#262d36` `50ms`／`2px solid #63c5ff` 內縮 `-2px`／`opacity: 0.38`／右側 `14px` `#63c5ff` 轉圈，展開 `90ms` |
| 卡片 | 內距 `16px`，圓角 `10px`，`1px solid #2b323d`，`#161a20`，`--ti-pan` | 靜止／框 `#465161`／`scale(0.994)` `50ms`／`2px solid #63c5ff`／`opacity: 0.5`／骨架條 `#262d36` `opacity: 0.45↔0.9` `1s` |
| 核取與單選 | 視覺 `18×18px`（熱區 `44px`），核取圓角 `3px`、單選 `50%`，`1.5px solid #465161` | 空心／框 `#63c5ff`／`scale(0.92)` `50ms`／`2px solid #eef2f7`／`opacity: 0.4`／框內 `10px` `#63c5ff` 轉圈 |
| 進度 | 條高 `6px`，圓角 `3px`，槽 `#262d36`，填滿 `#63c5ff`＋`0 0 10px rgb(99 197 255/.5)` | 實條／無位移／無按壓／無焦點／`opacity: 0.38`／未知進度 `26%` 亮條 `0.95s linear infinite` 橫移 |
| 提示通知 | 內距 `10px 14px`，圓角 `8px`，`1px solid #353e4a`，左色條 `3px`，`#161a20`，`--ti-pan` | 進場 `translateX(12px)→0` `120ms`／暫停倒數／關閉鈕底 `#262d36` `50ms`／`2px solid #eef2f7`／`opacity: 0.5`／左色條旁 `12px` `#63c5ff` 轉圈 |

---

### 5. 和紙暖木（`washi`）

- **共通基準**
  - 背景與材質：`#f6f1e7` 暖和紙底，`5px solid #8c6e54` 障子頂邊，無陰影堆疊。
  - 色票：`bg:#f6f1e7`、`surface:#ebe2d2`、`ink:#3d2d22`、`muted:#5e4d3f`、`primary:#3f5948`、`on-primary:#f8f5ef`、`cedar:#8c6e54`、`line:#d5c7b2`、`danger:#9c3a2c`。
  - 字型與字重：標題 `"Noto Serif TC", "Songti TC", Georgia, serif` `600`；內文 `system-ui` `400` 行高 `1.8`；按鈕 `600`。
  - 圓角階層：控件 `10px`／卡片 `12px`／浮層 `10px`。
  - 陰影公式：平面紙感，僅浮層加 `0 6px 20px rgb(61 45 34/.12)`。
  - 手感物理：慢而沉穩、無彈跳；按下 `translateY(1px)`＋`opacity: 0.88`、`110ms ease-out`；回彈 `cubic-bezier(0.25, 0.8, 0.3, 1)`、`240ms`（高頻 `180ms`）。

| 元件 | 幾何／邊框／陰影／材質 | 六種狀態（平時／滑過／按下／聚焦／停用／載入） |
| --- | --- | --- |
| 按鈕 | 高 `44px`，左右 `22px`，圓角 `10px`，無框線，`#3f5948` 鼠尾草綠 | 實色／底深 `#33493b`／`translateY(1px) opacity: 0.88` `110ms`／`2px solid #3d2d22` 偏 `3px`／底 `#dfd4c0` 字 `#6e5d4e`／中央 `14px` `#f8f5ef` 單環 `1s linear infinite` |
| 開關 | 軌 `52×28px` 圓角 `99px` `#dfd4c0`，`1px solid #c6b59d`，珠 `22×22px` `#f8f5ef` | 關暖砂、開 `#3f5948`／軌邊 `#8c6e54`／珠平滑 `180ms` 無壓扁／`2px solid #3d2d22`／`opacity: 0.45`／珠停中段 `translateX(12px)` |
| 滑桿 | 軌高 `4px` 圓角 `99px` `#dfd4c0`，填滿 `#3f5948`，珠 `20×20px` `#3f5948` 外嵌 `2px solid #f6f1e7` | 靜止／珠 `scale(1.08)`／`scale(1.12)` `90ms`／`2px solid #3d2d22` 偏 `2px`／`opacity: 0.42`／填滿軌緩慢脈動 `opacity: 0.6↔1` `1.4s` |
| 分頁 | 無框槽，底部 `1px solid #d5c7b2` 分線，選中項下緣 `2px solid #3f5948` | 未選 `#5e4d3f`／字 `#3d2d22`／`opacity: 0.78` `100ms`／`2px solid #3d2d22` 內縮 `-2px`／`opacity: 0.4`／標籤右 `12px` 轉圈，`200ms` 滑移 |
| 輸入框 | 高 `44px`，圓角 `10px`，`1px solid #c6b59d`，底 `#fbf8f2` | 佔位 `#6b5949`／框 `#8c6e54`／框 `#3f5948`／`2px solid #3f5948` 偏 `1px`／底 `#ebe2d2` `opacity: 0.6`／右側 `14px` `#3f5948` 轉圈 |
| 選單 | 內距 `6px`，圓角 `10px`，`1px solid #c6b59d`，`#fbf8f2`，`0 6px 20px rgb(61 45 34/.12)` | 透明／`#ebe2d2`／`opacity: 0.85` `90ms`／`2px solid #3d2d22` 內縮 `-2px`／`opacity: 0.42`／右側 `14px` 轉圈，展開 `200ms` |
| 卡片 | 內距 `20px`，圓角 `12px`，`1px solid #d5c7b2`，上緣 `3px solid #8c6e54`，`#fbf8f2` | 紙面無影／邊框 `#8c6e54`／`translateY(1px)` `110ms`／`2px solid #3d2d22`／`opacity: 0.55`／骨架條 `#e3d8c6` `opacity: 0.45↔0.85` `1.4s` |
| 核取與單選 | 視覺 `19×19px`（熱區 `44px`），核取圓角 `5px`、單選 `50%`，`1.5px solid #8c6e54` | 空心 `#fbf8f2`／底 `#ebe2d2`／`scale(0.92)` `90ms`／`2px solid #3d2d22`／`opacity: 0.42`／框內 `10px` `#3f5948` 轉圈 |
| 進度 | 條高 `5px`，圓角 `99px`，槽 `#dfd4c0`，填滿 `#3f5948` | 實條／無位移／無按壓／無焦點／`opacity: 0.4`／未知進度 `30%` 鼠尾草色條 `1.5s ease-in-out infinite` 往返 |
| 提示通知 | 內距 `12px 16px`，圓角 `10px`，`1px solid #c6b59d`，左色條 `4px solid #3f5948`，`#fbf8f2` | 進場 `translateY(8px)→0` `220ms`／暫停倒數／關閉鈕底 `#ebe2d2` `90ms`／`2px solid #3d2d22`／`opacity: 0.5`／左色條換 `14px` 轉圈 |

---

### 6. 清水模美術館（`concrete`）

- **共通基準**
  - 背景與材質：`#e3e5e8` 建築冷灰配 `1px` 模板垂直分縫；面板 `#eceef2`。
  - 色票：`bg:#e3e5e8`、`surface:#eceef2`、`ink:#1e2024`、`muted:#494e56`、`primary:#223a70`、`on-primary:#ffffff`、`line:#b8bec6`、`danger:#9b2226`。
  - 字型與字重：標題 `"Noto Serif TC", Georgia, serif` `700`；內文 `system-ui` `400`；按鈕 `650`。
  - 圓角階層：全部固定 `2px`（控件／卡片／浮層統一）。
  - 陰影公式：平面量體，僅浮層用 `0 12px 28px rgb(20 24 32/.16)`。
  - 手感物理：沉穩無彈；按下 `translateY(1px)`、`70ms linear`；過渡 `cubic-bezier(0.2, 0.7, 0.2, 1)`、`140ms`；高頻上限 `150ms`。

| 元件 | 幾何／邊框／陰影／材質 | 六種狀態（平時／滑過／按下／聚焦／停用／載入） |
| --- | --- | --- |
| 按鈕 | 高 `44px`，左右 `22px`，圓角 `2px`，無框線，`#223a70` 深群青 | 實色／底深 `#1a2d57`／`translateY(1px)` `70ms`／`2px solid #1e2024` 偏 `3px`／底 `#c4c8ce` 字 `#494e56`／左置 `14px` `#fff` 單環 `0.8s linear infinite` |
| 開關 | 軌 `48×26px` 圓角 `2px`，`1px solid #8c929c`，方塊滑子 `20×20px` 圓角 `1px` | 關 `#d3d7dc`、開 `#223a70`／框 `#1e2024`／直移 `120ms`／`2px solid #1e2024` 偏 `2px`／`opacity: 0.45`／滑子停中段 `translateX(11px)` |
| 滑桿 | 軌高 `4px` 圓角 `0px` `#c4c8ce`，填滿 `#223a70`，矩形珠 `10×22px` `#1e2024` | 靜止／珠底 `#223a70`／寬不變，高增 `24px` `60ms`／`2px solid #223a70` 偏 `2px`／`opacity: 0.4`／軌上 `24%` `#223a70` 條 `1.2s linear infinite` |
| 分頁 | 水平細底線 `1px solid #b8bec6`，選中項底部 `3px solid #223a70` | 未選 `#494e56`／字 `#1e2024`／`opacity: 0.8` `60ms`／`2px solid #1e2024` 內縮 `-2px`／`opacity: 0.4`／右側 `12px` `#223a70` 轉圈 |
| 輸入框 | 高 `44px`，圓角 `2px`，`1px solid #8c929c`，底 `#f5f6f8` | 佔位 `#585e68`／框 `#494e56`／框 `#223a70`／`box-shadow: inset 0 0 0 1px #223a70, 0 0 0 2px #223a70`／底 `#dcdfe4` `opacity: 0.6`／右側 `14px` `#223a70` 轉圈 |
| 選單 | 內距 `4px`，圓角 `2px`，`1px solid #8c929c`，`#f5f6f8`，`0 12px 28px rgb(20 24 32/.16)` | 透明／`#e3e5e8`／底 `#d3d7dc` `60ms`／`2px solid #223a70` 內縮 `-2px`／`opacity: 0.4`／右側 `14px` 轉圈，展開 `120ms` |
| 卡片 | 內距 `22px`，圓角 `2px`，`1px solid #b8bec6`，`#eceef2` | 無陰影／框 `#6b717a`／`translateY(1px)` `70ms`／`2px solid #223a70`／`opacity: 0.52`／骨架條 `#d3d7dc` `opacity: 0.45↔0.9` `1.2s` |
| 核取與單選 | 視覺 `18×18px`（熱區 `44px`），核取 `2px`、單選 `50%`，`1.5px solid #494e56` | 空心 `#fff`／框 `#223a70`／`scale(0.92)` `60ms`／`2px solid #1e2024`／`opacity: 0.4`／框內 `10px` `#223a70` 轉圈 |
| 進度 | 條高 `4px`，圓角 `0px`，槽 `#c4c8ce`，填滿 `#223a70` | 實條／無位移／無按壓／無焦點／`opacity: 0.4`／未知進度 `25%` 群青段 `1.2s linear infinite` 橫移 |
| 提示通知 | 內距 `12px 16px`，圓角 `2px`，`1px solid #b8bec6`，左色條 `4px solid #223a70`，`#f5f6f8` | 進場 `translateY(8px)→0` `150ms`／暫停倒數／關閉鈕底 `#e3e5e8` `60ms`／`2px solid #1e2024`／`opacity: 0.5`／左色條旁 `12px` 轉圈 |

---

### 7. 暗房底片（`darkroom`）

- **共通基準**
  - 背景與材質：`#141210` 暖炭黑底；面板 `#1c1916`，無毛玻璃。
  - 色票：`bg:#141210`、`surface:#1c1916`、`ink:#f1eadf`、`muted:#c2b7a7`、`primary:#e8a958`、`on-primary:#1b1206`、`line:#352f29`、`elev:#2a2520`、`danger:#ff8f82`。
  - 字型與字重：`system-ui, "PingFang TC", sans-serif`；時間碼／數據用 `ui-monospace` `tabular-nums`；標題 `650`、按鈕 `650`。
  - 圓角階層：控件 `8px`／卡片 `10px`／浮層 `10px`。
  - 陰影公式：`--dk-pan: 0 2px 6px rgb(0 0 0/.38), 0 12px 28px -6px rgb(0 0 0/.55)`。
  - 手感物理：平穩克制如電影快門；按下 `scale(0.975)`、`70ms ease-out`；回復 `cubic-bezier(0.22, 0.8, 0.25, 1)`、`160ms`；高頻上限 `170ms`。

| 元件 | 幾何／邊框／陰影／材質 | 六種狀態（平時／滑過／按下／聚焦／停用／載入） |
| --- | --- | --- |
| 按鈕 | 高 `44px`，左右 `20px`，圓角 `8px`，無框，`#e8a958` 琥珀安全燈色 | 實色／底亮 `#f0b86e`／`scale(0.975)` `70ms`／`2px solid #f1eadf` 偏 `2px`／底 `#302a24` 字 `#92877a`／中央 `14px` `#1b1206` 單環 `0.8s linear infinite` |
| 開關 | 軌 `50×28px` 圓角 `99px` `#302a24`，`1px solid #453c33`，珠 `22×22px` `#f1eadf` | 關暖炭、開 `#e8a958`／框 `#695b4e`／直移 `130ms`／`2px solid #e8a958`／`opacity: 0.42`／珠停中段 `translateX(11px)` |
| 滑桿 | 軌高 `6px` 圓角 `3px` `#302a24`，填滿 `#e8a958`，時間碼細珠 `14×22px` 圓角 `4px` `#f1eadf` | 靜止／珠亮 `#e8a958`／`scale(1.08)` `60ms`／`2px solid #e8a958`／`opacity: 0.38`／填滿軌掃琥珀亮段 `1.3s linear infinite` |
| 分頁 | 槽 `#1c1916` 圓角 `8px` `1px solid #352f29` 內距 `3px`，選中 `#2a2520`＋下緣 `2px solid #e8a958` | 未選 `#c2b7a7`／字 `#f1eadf`／`opacity: 0.85` `60ms`／`2px solid #e8a958` 內縮 `-2px`／`opacity: 0.4`／右置 `12px` `#e8a958` 轉圈 |
| 輸入框 | 高 `44px`，圓角 `8px`，`1px solid #453c33`，底 `#12100e` | 佔位 `#9e9282`／框 `#695b4e`／框 `#e8a958`／`box-shadow: 0 0 0 2px #e8a958`／`opacity: 0.45`／右側 `14px` `#e8a958` 轉圈 |
| 選單 | 內距 `5px`，圓角 `10px`，`1px solid #453c33`，`#1c1916`，`--dk-pan` | 透明／`#2a2520`／底 `#38312a` `60ms`／`2px solid #e8a958` 內縮 `-2px`／`opacity: 0.4`／右側 `14px` 轉圈，展開 `140ms` |
| 卡片 | 內距 `18px`，圓角 `10px`，`1px solid #352f29`，`#1c1916`，`--dk-pan` | 靜止／框 `#544a40`／`scale(0.992)` `70ms`／`2px solid #e8a958`／`opacity: 0.5`／骨架條 `#302a24` `opacity: 0.4↔0.85` `1.2s` |
| 核取與單選 | 視覺 `18×18px`（熱區 `44px`），核取 `4px`、單選 `50%`，`1.5px solid #695b4e` | 空心／框 `#e8a958`／`scale(0.92)` `60ms`／`2px solid #f1eadf`／`opacity: 0.4`／框內 `10px` `#e8a958` 轉圈 |
| 進度 | 條高 `6px`，圓角 `3px`，槽 `#302a24`，填滿 `#e8a958` | 實條／無位移／無按壓／無焦點／`opacity: 0.4`／未知進度 `28%` 琥珀亮條 `1.2s linear infinite` |
| 提示通知 | 內距 `12px 14px`，圓角 `8px`，`1px solid #453c33`，左色條 `3px solid #e8a958`，`#1c1916`，`--dk-pan` | 進場 `translateY(8px)→0` `160ms`／暫停倒數／關閉鈕 `#2a2520` `60ms`／`2px solid #f1eadf`／`opacity: 0.5`／左色條旁 `12px` 轉圈 |

---

### 8. 白瓷浮雕（`porcelain`）

- **共通基準**
  - 背景與材質：`#f2efe9` 象牙瓷白底；面板 `linear-gradient(175deg, #fff, #faf8f4)`，無模糊。
  - 色票：`bg:#f2efe9`、`surface:#ffffff`、`ink:#233042`、`muted:#4d5665`、`primary:#1e4b8f`、`on-primary:#ffffff`、`line:#dfd8cc`、`danger:#a8322d`。
  - 字型與字重：標題 `"Noto Serif TC", "Songti TC", Georgia, serif` `650`；內文 `system-ui` `400`；按鈕 `650`。
  - 圓角階層：控件 `14px`／卡片 `20px`／浮層 `18px`。
  - 陰影公式：`--pc-rim: inset 0 1px 0 #ffffff`、`--pc-drop: 0 2px 4px rgb(68 58 46/.06), 0 12px 26px -6px rgb(68 58 46/.14)`、`--pc-btn: inset 0 1px 0 rgb(255 255 255/.3), 0 6px 14px -4px rgb(30 75 143/.45)`。
  - 手感物理：溫潤沉降感；按下 `scale(0.97) translateY(1px)`、`85ms ease-out`；回復 `cubic-bezier(0.22, 0.85, 0.28, 1)`、`200ms`；高頻上限 `190ms`。

| 元件 | 幾何／邊框／陰影／材質 | 六種狀態（平時／滑過／按下／聚焦／停用／載入） |
| --- | --- | --- |
| 按鈕 | 高 `44px`，左右 `22px`，圓角 `14px`，無框，`linear-gradient(180deg, #295ba6, #1e4b8f)`，`--pc-btn` | 窯藍釉面／上移 `-1px` 影 `0 10px 20px -6px rgb(30 75 143/.52)`／`scale(0.97) translateY(1px)` `85ms`／`2px solid #233042` 偏 `3px`／底 `#e4dfd6` 字 `#5d6675` 無影／左置 `14px` `#fff` 轉圈 |
| 開關 | 軌 `52×30px` 圓角 `99px` `#e4dfd6` 內影 `inset 0 1px 2px rgb(68 58 46/.16)`，珠 `24×24px` `#ffffff`＋`--pc-drop` | 關暖白、開 `#1e4b8f`／珠亮度不變，影擴 `+2px`／珠 `scale(1.06)` `80ms`／`2px solid #233042`／`opacity: 0.44`／珠停中段 `translateX(11px)` |
| 滑桿 | 軌高 `8px` 圓角 `99px` `#e4dfd6` 內影，填滿 `#1e4b8f`，瓷珠 `22×22px` `#ffffff`＋`--pc-drop` | 靜止／珠 `scale(1.08)`／`scale(1.16)` `70ms`／`2px solid #1e4b8f` 偏 `2px`／`opacity: 0.4`／填滿軌掃白光帶 `1.4s` |
| 分頁 | 槽 `#eae5dc` 內距 `4px` 圓角 `16px`，選中 `#ffffff`＋`--pc-rim, 0 2px 6px rgb(68 58 46/.1)` | 未選 `#4d5665`／字 `#233042`／`scale(0.97)` `80ms`／`2px solid #1e4b8f` 內縮 `-2px`／`opacity: 0.42`／右側 `12px` `#1e4b8f` 轉圈 |
| 輸入框 | 高 `44px`，圓角 `12px`，`1px solid #dfd8cc`，底 `#ffffff`＋`inset 0 1px 2px rgb(68 58 46/.06)` | 佔位 `#687180`／框 `#bfb5a5`／框 `#1e4b8f`／`box-shadow: 0 0 0 2px #1e4b8f`／底 `#ece8e0` `opacity: 0.6`／右側 `14px` `#1e4b8f` 轉圈 |
| 選單 | 內距 `6px`，圓角 `18px`，`1px solid #fff`，`#faf8f4`，`--pc-drop` | 透明／`#f0ece4`／`scale(0.98)` `70ms`／`2px solid #1e4b8f` 內縮 `-2px`／`opacity: 0.42`／右側 `14px` 轉圈，展開 `170ms` |
| 卡片 | 內距 `20px`，圓角 `20px`，`1px solid #fff`，`--pc-rim, --pc-drop` | 釉面浮起／上移 `-2px` 影加 `4px`／`scale(0.992)` `85ms`／`2px solid #1e4b8f`／`opacity: 0.52`／骨架條 `#e6e1d7` `opacity: 0.45↔0.85` `1.2s` |
| 核取與單選 | 視覺 `20×20px`（熱區 `44px`），核取 `6px`、單選 `50%`，`1.5px solid #9e9689` | 空心 `#fff`／框 `#1e4b8f`／`scale(0.9)` `70ms`／`2px solid #233042`／`opacity: 0.42`／框內 `12px` `#1e4b8f` 轉圈 |
| 進度 | 條高 `8px`，圓角 `99px`，槽 `#e4dfd6` 內影，填滿 `#1e4b8f` | 實條／無位移／無按壓／無焦點／`opacity: 0.4`／未知進度 `30%` 窯藍亮段 `1.3s ease-in-out infinite` |
| 提示通知 | 內距 `12px 16px`，圓角 `16px`，`1px solid #fff`，左色條 `4px solid #1e4b8f`，`#faf8f4`，`--pc-drop` | 進場 `translateY(10px)→0` `190ms`／暫停倒數／關閉鈕底 `#efeae2` `70ms`／`2px solid #233042`／`opacity: 0.5`／左色條旁 `12px` 轉圈 |

---

### 9. 天文星盤（`celestial`）

- **共通基準**
  - 背景與材質：`radial-gradient(circle at 70% 10%, #1f2b4d, #0e1424 68%)`；面板 `#151d33`。
  - 色票：`bg:#0e1424`、`surface:#17213a`、`ink:#f3efe4`、`muted:#bcc5d9`、`primary:#d8b774`、`on-primary:#141a2b`、`brass:rgb(216 183 116/.55)`、`danger:#ff9b90`。
  - 字型與字重：標題 `"Noto Serif TC", "Songti TC", Georgia, serif` `500` 字距 `.12em`；內文 `system-ui` `400`；按鈕 `650`。
  - 圓角階層：控件 `99px`／卡片 `18px`／浮層 `16px`。
  - 陰影公式：`--cl-pan: inset 0 1px 0 rgb(216 183 116/.28), 0 10px 28px -8px rgb(0 0 0/.5)`。
  - 手感物理：如黃銅儀器穩定優雅；按下 `scale(0.97)`、`85ms ease-out`；回復 `cubic-bezier(0.22, 0.85, 0.3, 1)`、`200ms`；高頻上限 `190ms`。

| 元件 | 幾何／邊框／陰影／材質 | 六種狀態（平時／滑過／按下／聚焦／停用／載入） |
| --- | --- | --- |
| 按鈕 | 高 `44px`，左右 `22px`，圓角 `99px`，`1px solid #d8b774`，`#d8b774` 黃銅金 | 實金／底亮 `#e3c68a`＋`0 0 14px rgb(216 183 116/.4)`／`scale(0.97)` `85ms`／`2px solid #f3efe4` 偏 `3px`／底 `#2b3349` 字 `#9aa5be` 框 `#3d465e`／左置 `14px` `#141a2b` 單環 |
| 開關 | 軌 `52×28px` 圓角 `99px`，`1px solid var(--brass)`，珠 `22×22px` `#d8b774` | 關深空 `#17213a`、開 `rgb(216 183 116/.28)`／框 `#d8b774`／珠平推 `160ms`／`2px solid #f3efe4`／`opacity: 0.4`／珠停中段 `translateX(12px)` |
| 滑桿 | 軌高 `2px` `rgb(216 183 116/.3)`，填滿 `#d8b774`，菱形星珠 `16×16px` 旋 `45deg` `#d8b774` | 靜止／珠亮 `#f3efe4`／`scale(1.18)` `70ms`／`2px solid #f3efe4`／`opacity: 0.38`／軌掃黃銅亮點 `1.4s linear infinite` |
| 分頁 | 細線 `1px solid rgb(216 183 116/.28)`，選中項下緣 `2px solid #d8b774` 配 `4px` 菱形中心點 | 未選 `#bcc5d9`／字 `#f3efe4`／`opacity: 0.8` `80ms`／`2px solid #f3efe4` 內縮 `-2px`／`opacity: 0.4`／右置 `12px` `#d8b774` 轉圈 |
| 輸入框 | 高 `44px`，圓角 `12px`，`1px solid var(--brass)`，底 `rgb(14 20 36/.72)` | 佔位 `#9aa5be`／框 `#d8b774`／框 `#f3efe4`／`box-shadow: 0 0 0 2px #d8b774`／`opacity: 0.45`／右側 `14px` `#d8b774` 轉圈 |
| 選單 | 內距 `6px`，圓角 `16px`，`1px solid var(--brass)`，`#141c31`，`--cl-pan` | 透明／`rgb(216 183 116/.14)`／`opacity: 0.82` `70ms`／`2px solid #f3efe4` 內縮 `-2px`／`opacity: 0.4`／右側 `14px` `#d8b774` 轉圈，展開 `180ms` |
| 卡片 | 內距 `20px`，圓角 `18px`，`1px solid var(--brass)`，`#17213a`，`--cl-pan` | 靜止／框 `#d8b774`／`scale(0.992)` `85ms`／`2px solid #f3efe4`／`opacity: 0.5`／骨架條 `rgb(216 183 116/.18)` `opacity: 0.35↔0.8` `1.3s` |
| 核取與單選 | 視覺 `19×19px`（熱區 `44px`），核取 `3px` 單選 `50%`，`1px solid #d8b774` | 空心／底 `rgb(216 183 116/.15)`／`scale(0.9)` `70ms`／`2px solid #f3efe4`／`opacity: 0.4`／框內 `10px` `#d8b774` 轉圈 |
| 進度 | 條高 `2px`，槽 `rgb(216 183 116/.28)`，填滿 `#d8b774`＋`0 0 10px rgb(216 183 116/.6)` | 實線／無位移／無按壓／無焦點／`opacity: 0.38`／未知進度 `22%` 黃銅亮段 `1.4s linear infinite` |
| 提示通知 | 內距 `12px 16px`，圓角 `14px`，`1px solid var(--brass)`，左色條 `2px solid #d8b774`，`#17213a`，`--cl-pan` | 進場 `translateY(8px)→0` `190ms`／暫停倒數／關閉鈕 `opacity: 0.78` `70ms`／`2px solid #f3efe4`／`opacity: 0.5`／左色條旁 `12px` 轉圈 |

---

### 10. 瑞士國際主義（`swiss`）

- **共通基準**
  - 背景與材質：`#f4f4f1` 紙白底；無模糊、無陰影。
  - 色票：`bg:#f4f4f1`、`surface:#ffffff`、`ink:#111111`、`muted:#55554f`、`primary:#d8231c`、`on-primary:#ffffff`、`line:#111111`。
  - 字型與字重：`"Helvetica Neue", Helvetica, Arial, "PingFang TC", sans-serif`；標題 `800` 字距 `-0.03em`；內文 `400`；按鈕 `700`。
  - 圓角階層：全部固定 `0px`。
  - 陰影公式：零陰影（以 `1px` 至 `3px` 實黑線區分層級）。
  - 手感物理：俐落硬切、零彈跳；按下反白或 `translateY(1px)`、`45ms linear`；過渡 `90ms linear`；高頻上限 `100ms`。

| 元件 | 幾何／邊框／陰影／材質 | 六種狀態（平時／滑過／按下／聚焦／停用／載入） |
| --- | --- | --- |
| 按鈕 | 高 `44px`，左右 `20px`，圓角 `0px`，無框，`#d8231c` | 正紅實塊／底 `#111111`／`translateY(1px)` `45ms`／`2px solid #111111` 偏 `3px`／底 `#d9d9d4` 字 `#55554f`／左置 `14px` `#fff` 方塊閃 `0.6s steps(2)` |
| 開關 | 軌 `48×26px` 圓角 `0px`，`2px solid #111111`，方珠 `18×18px` | 關白底黑珠、開 `#d8231c` 底白珠／軌反轉 `opacity: 0.9`／直移 `70ms`／`2px solid #111111` 偏 `2px`／`opacity: 0.4`／珠停中段 `translateX(11px)` |
| 滑桿 | 軌高 `4px` 圓角 `0px` `#d9d9d4`，填滿 `#111111`，方珠 `16×22px` `#d8231c` | 靜止／珠底 `#111111`／無縮放 `45ms`／`2px solid #111111` 偏 `2px`／`opacity: 0.4`／軌掃 `20%` `#d8231c` 實塊 `1s linear infinite` |
| 分頁 | 頂部 `2px solid #111111` 分線，選中項 `#111111` 底白字（或底線 `3px solid #d8231c`） | 未選 `#111111` 透明／下劃 `2px solid #111111`／反白 `45ms`／`2px solid #d8231c` 內縮 `-2px`／`opacity: 0.4`／文字右 `12px` `#fff` 單環 |
| 輸入框 | 高 `44px`，圓角 `0px`，底邊 `2px solid #111111`（其餘無框），底 `#ffffff` | 佔位 `#55554f`／底邊 `#d8231c`／底邊 `#d8231c` `3px`／`outline: 2px solid #111111` 偏 `2px`／底 `#e6e6e2` `opacity: 0.6`／右側 `14px` `#111111` 單環 |
| 選單 | 內距 `0px`，圓角 `0px`，`2px solid #111111`，`#ffffff`，無陰影；列高 `44px` 底線 `1px solid #d9d9d4` | 透明／`#111111` 底 `#f4f4f1` 字／`#d8231c` 底 `#fff` 字 `45ms`／`2px solid #d8231c` 內縮 `-2px`／`opacity: 0.4`／右側 `14px` 單環，展開無位移動畫 |
| 卡片 | 內距 `20px`，圓角 `0px`，頂線 `3px solid #111111`（其餘無框），`#f4f4f1` | 平面無影／頂線改 `#d8231c`／無位移 `45ms`／`2px solid #111111`／`opacity: 0.5`／骨架條 `#d9d9d4` 2 步 `opacity: 0.5↔1` `1s` |
| 核取與單選 | 視覺 `18×18px`（熱區 `44px`），核取 `0px`、單選 `0px` 內圓點區分，`2px solid #111111` | 空心／底 `#e6e6e2`／`#111111` `45ms`／`2px solid #d8231c` 偏 `2px`／`opacity: 0.4`／框內 `10px` 實塊閃 `0.6s steps(2)` |
| 進度 | 條高 `10px`，圓角 `0px`，槽 `#d9d9d4`，填滿 `#111111` | 實條／無位移／無按壓／無焦點／`opacity: 0.4`／未知進度 `25%` `#d8231c` 實塊 `0.9s linear infinite` |
| 提示通知 | 內距 `12px 16px`，圓角 `0px`，`2px solid #111111`，左粗條 `6px solid #d8231c`，`#ffffff` | 直接出現 `opacity: 0→1` `80ms`／暫停倒數／關閉鈕反白 `45ms`／`2px solid #d8231c`／`opacity: 0.5`／左條改 `#111111` 配 `12px` 轉圈 |

---

## 二、其餘風格

### 11. 珍珠灰（`pearl`）

- **共通基準**
  - 背景與材質：`linear-gradient(170deg, #d5d8de, #f3f4f7 40%, #dfe2e8)` 冷銀緞面。
  - 色票：`bg:#eceef2`、`surface:#f8f9fb`、`ink:#1d1f24`、`muted:#4b4f58`、`primary:#23252a`、`on-primary:#ffffff`、`champagne:#efe6cf`、`mist:#cdd8ea`。
  - 字型與字重：`system-ui, "PingFang TC", sans-serif`；標題 `750` 字距 `-0.03em`；內文 `400`；按鈕 `650`。
  - 圓角階層：控件 `23px`／卡片 `22px`／浮層 `20px`。
  - 陰影公式：`--pl-dark: inset 0 1px 0 rgb(255 255 255/.3), 0 1px 2px rgb(40 45 60/.2), 0 6px 14px rgb(40 45 60/.18)`；`--pl-lite: inset 0 1px 0 #fff, 0 1px 2px rgb(40 45 60/.14), 0 6px 14px rgb(40 45 60/.1)`。
  - 手感物理：阻尼緞面；按下 `scale(0.975) translateY(1px)`、`80ms ease-out`；回彈 `cubic-bezier(0.2, 0.8, 0.2, 1)`、`180ms`；高頻上限 `180ms`。

| 元件 | 幾何／邊框／陰影／材質 | 六種狀態（平時／滑過／按下／聚焦／停用／載入） |
| --- | --- | --- |
| 按鈕 | 高 `44px`，左右 `22px`，圓角 `23px`，無框，`linear-gradient(#3a3d44, #1d1f24)`，`--pl-dark` | 深炭膠囊／亮至 `#474b54`／`scale(0.975) translateY(1px)` `80ms`／`2px solid #23252a` 偏 `3px`／底 `#d5d8de` 字 `#555a66`／左置 `14px` `#fff` 轉圈 |
| 開關 | 軌 `52×30px` 圓角 `99px` `#cdd1d9`，珠 `24×24px` `#fff`＋`--pl-lite` | 關冷灰、開 `#23252a`／珠影加 `2px`／直移 `140ms`／`2px solid #23252a`／`opacity: 0.42`／珠停中段 `translateX(11px)` |
| 滑桿 | 軌高 `8px` 圓角 `99px` `#cdd1d9`，填滿 `linear-gradient(90deg, #efe6cf, #cdd8ea, #23252a)`，珠 `22×22px` `#23252a` | 靜止／珠 `scale(1.08)`／`scale(1.16)` `70ms`／`2px solid #23252a` 偏 `2px`／`opacity: 0.4`／軌掃高光帶 `1.3s` |
| 分頁 | 槽 `#dde0e6` 內距 `4px` 圓角 `99px`，選中深炭膠囊 `#23252a` 白字 | 未選 `#4b4f58`／字 `#1d1f24`／`scale(0.97)` `70ms`／`2px solid #23252a` 內縮 `-2px`／`opacity: 0.4`／右置 `12px` `#fff` 轉圈 |
| 輸入框 | 高 `44px`，圓角 `14px`，`1px solid #c9cdd5`，底 `#ffffff`＋`inset 0 1px 2px rgb(40 45 60/.08)` | 佔位 `#616672`／框 `#8e94a0`／框 `#23252a`／`box-shadow: 0 0 0 2px #23252a`／`opacity: 0.5`／右側 `14px` `#23252a` 轉圈 |
| 選單 | 內距 `5px`，圓角 `20px`，`1px solid #fff`，`#f8f9fb`，`--pl-lite` | 透明／`#e7eaef`／`scale(0.98)` `65ms`／`2px solid #23252a` 內縮 `-2px`／`opacity: 0.4`／右側 `14px` 轉圈，展開 `150ms` |
| 卡片 | 內距 `20px`，圓角 `22px`，`1px solid #fff`，`#f8f9fb`，`--pl-lite` | 緞面浮起／上移 `-2px`／`scale(0.992)` `80ms`／`2px solid #23252a`／`opacity: 0.5`／骨架條 `#dfe2e8` `opacity: 0.45↔0.85` `1.2s` |
| 核取與單選 | 視覺 `20×20px`（熱區 `44px`），核取 `6px`、單選 `50%`，`1.5px solid #8e94a0` | 空心 `#fff`／框 `#23252a`／`scale(0.9)` `65ms`／`2px solid #23252a`／`opacity: 0.4`／框內 `10px` `#23252a` 轉圈 |
| 進度 | 條高 `9px`，圓角 `5px`，槽 `#cdd1d9`，填滿 `linear-gradient(90deg, #efe6cf, #cdd8ea, #23252a)` | 實條／無位移／無按壓／無焦點／`opacity: 0.4`／未知進度 `30%` 漸層段 `1.3s linear infinite` |
| 提示通知 | 內距 `12px 16px`，圓角 `18px`，`1px solid #fff`，左色條 `4px solid #23252a`，`#f8f9fb`，`--pl-lite` | 進場 `translateY(8px)→0` `180ms`／暫停倒數／關閉鈕 `#eceef2` `65ms`／`2px solid #23252a`／`opacity: 0.5`／左色條旁 `12px` 轉圈 |

---

### 12. 紙本編輯（`editorial`）

- **共通基準**
  - 背景與材質：`#f3efe6` 米紙底；零陰影、零模糊。
  - 色票：`bg:#f3efe6`、`surface:#faf7f0`、`ink:#22201c`、`muted:#4c473e`、`primary:#22201c`、`on-primary:#f3efe6`、`accent:#a5452c`、`rule:#b9b2a3`。
  - 字型與字重：`"Noto Serif TC", "Songti TC", Georgia, serif`；標題 `600`、內文 `400` 行高 `1.85`；按鈕 `600`。
  - 圓角階層：全部固定 `0px`。
  - 陰影公式：零陰影（浮層加 `1px solid #22201c` 與 `0 8px 24px rgb(34 32 28/.12)`）。
  - 手感物理：如鉛字壓印；按下 `opacity: 0.78`、`80ms linear`；過渡 `160ms ease-out`；高頻上限 `160ms`。

| 元件 | 幾何／邊框／陰影／材質 | 六種狀態（平時／滑過／按下／聚焦／停用／載入） |
| --- | --- | --- |
| 按鈕 | 高 `44px`，左右 `22px`，圓角 `0px`，無框，`#22201c` 墨黑 | 實墨／底 `#a5452c`／`opacity: 0.78` `80ms`／`2px solid #a5452c` 偏 `3px`／底 `#dcd6c8` 字 `#5c564b`／左置 `12px` `#f3efe6` 轉圈 |
| 開關 | **不建議** | 雜誌版面適合文字切換連結（`開啟`／`關閉` 下底線標記），滑動膠囊開關會破壞編輯排版秩序 |
| 滑桿 | 軌高 `1px` `#b9b2a3`，填滿 `2px` `#a5452c`，圓珠 `12×12px` `#22201c` | 靜止／珠 `#a5452c`／`scale(1.2)` `70ms`／`2px solid #a5452c`／`opacity: 0.4`／軌上 `20%` `#a5452c` 細條 `1.4s linear infinite` |
| 分頁 | 無槽，底線 `1px solid #b9b2a3`，選中項下緣 `2px solid #a5452c` | 未選 `#4c473e`／字 `#22201c`／`opacity: 0.72` `70ms`／`2px solid #22201c` 內縮 `-2px`／`opacity: 0.4`／右置 `10px` 轉圈 |
| 輸入框 | 高 `44px`，圓角 `0px`，底邊 `1px solid #22201c`，底透明 | 佔位 `#6b665c`／底邊 `2px solid #22201c`／底邊 `2px solid #a5452c`／`outline: 2px solid #22201c` 偏 `2px`／`opacity: 0.45`／右側 `12px` 轉圈 |
| 選單 | 內距 `6px`，圓角 `0px`，`1px solid #22201c`，`#faf7f0`，`0 8px 24px rgb(34 32 28/.12)` | 透明／字加下底線 `#a5452c`／底 `#eae4d8` `60ms`／`2px solid #a5452c` 內縮 `-2px`／`opacity: 0.4`／右置 `12px` 轉圈 |
| 卡片 | 內距 `20px 0`，圓角 `0px`，僅頂底 `1px solid #b9b2a3`，底透明 | 紙面無框／頂底改 `#22201c`／`opacity: 0.85` `80ms`／`2px solid #22201c`／`opacity: 0.5`／骨架線 `#d6cfc0` `opacity: 0.45↔0.85` `1.3s` |
| 核取與單選 | 視覺 `17×17px`（熱區 `44px`），核取 `0px`、單選 `50%`，`1.2px solid #22201c` | 空心／底 `#eae4d8`／`scale(0.9)` `60ms`／`2px solid #a5452c`／`opacity: 0.4`／框內 `10px` 轉圈 |
| 進度 | 條高 `1px`，槽 `#b9b2a3`，填滿 `3px` 高 `#a5452c`（垂直置中） | 細尺線／無位移／無按壓／無焦點／`opacity: 0.4`／未知進度 `22%` `#a5452c` 段 `1.4s ease-in-out infinite` |
| 提示通知 | 內距 `12px 16px`，圓角 `0px`，`1px solid #b9b2a3`，左線 `3px solid #a5452c`，`#faf7f0` | 淡入 `opacity: 0→1` `180ms`／暫停倒數／關閉鈕底線／`2px solid #22201c`／`opacity: 0.5`／左線旁 `12px` 轉圈 |

---

### 13. 工程藍圖（`blueprint`）

- **共通基準**
  - 背景與材質：`#1c4a86` 圖紙藍加 `16px` 白色 `7%` 方格網線；無圓角、無陰影。
  - 色票：`bg:#1c4a86`、`surface:#123463`、`ink:#eaf2ff`、`muted:#cfe0fa`、`primary:#123463`、`on-primary:#ffffff`、`mark:#ffd84d`。
  - 字型與字重：`ui-monospace, Consolas, "PingFang TC", monospace`；全體 `tabular-nums`；按鈕 `600`。
  - 圓角階層：全部固定 `0px`。
  - 陰影公式：零陰影（以 `1px`／`1.5px` 實線與虛線表達層級）。
  - 手感物理：如製圖儀尺到位；按下反白 `translateY(1px)`、`50ms linear`；過渡 `100ms linear`；高頻上限 `120ms`。

| 元件 | 幾何／邊框／陰影／材質 | 六種狀態（平時／滑過／按下／聚焦／停用／載入） |
| --- | --- | --- |
| 按鈕 | 高 `44px`，左右 `18px`，圓角 `0px`，`1.5px solid #eaf2ff`，`#123463` | 藍底白線／框改 `#ffd84d`／`translateY(1px)` 反白 `#eaf2ff` 底 `#123463` 字 `50ms`／`2px solid #ffd84d` 偏 `3px`／`border-style: dashed; opacity: 0.45`／左置 `12px` `#ffd84d` 轉圈 |
| 開關 | 軌 `50×26px` 圓角 `0px`，`1.5px solid #eaf2ff`，方珠 `18×18px` | 關空心 `#123463`、開實心 `#ffd84d`／框 `#ffd84d`／直移 `90ms`／`2px solid #ffd84d`／`opacity: 0.45`／珠停中段 `translateX(12px)` |
| 滑桿 | 軌高 `2px` `#cfe0fa` 附 `25%` 十字刻度，填滿 `#ffd84d`，空心菱珠 `14×14px` | 靜止／珠實填 `#ffd84d`／`scale(1.15)` `50ms`／`2px solid #ffd84d`／`opacity: 0.4`／斜線條紋 `1s linear infinite` |
| 分頁 | 虛線底邊，選中項 `#123463`＋`1.5px solid #eaf2ff`＋上緣 `2px solid #ffd84d` | 未選 `#cfe0fa`／`border: 1px dashed #8fb4e6`／反白 `50ms`／`2px solid #ffd84d` 內縮 `-2px`／`opacity: 0.4`／右置 `12px` `#ffd84d` 轉圈 |
| 輸入框 | 高 `44px`，圓角 `0px`，`1px solid #eaf2ff`，底 `#123463` | 佔位 `#cfe0fa`／框 `#ffd84d`／框 `2px solid #ffd84d`／`outline: 2px solid #ffd84d` 偏 `2px`／`border-style: dashed; opacity: 0.5`／右側 `12px` `#ffd84d` 轉圈 |
| 選單 | 內距 `4px`，圓角 `0px`，`1.5px solid #eaf2ff`，`#123463`；無陰影 | 透明／`1px dashed #ffd84d`／底 `#eaf2ff` 字 `#123463` `50ms`／`2px solid #ffd84d` 內縮 `-2px`／`opacity: 0.4`／右置 `12px` 轉圈 |
| 卡片 | 內距 `18px`，圓角 `0px`，`1px solid #eaf2ff`，四角 `6px` 十字對位線，`#123463` | 透明圖框／框 `#ffd84d`／無位移／`2px solid #ffd84d`／`opacity: 0.48`／斜紋骨架條 `1.1s linear infinite` |
| 核取與單選 | 視覺 `18×18px`（熱區 `44px`），核取 `0px`（X 線）、單選 `50%`（十字），`1.5px solid #eaf2ff` | 空心／框 `#ffd84d`／`scale(0.92)` `50ms`／`2px solid #ffd84d`／`opacity: 0.4`／框內 `10px` `#ffd84d` 轉圈 |
| 進度 | 條高 `12px`，圓角 `0px`，`1px solid #eaf2ff`，填滿 `45deg` `#ffd84d` 斜線 | 斜線實條／無位移／無按壓／無焦點／`opacity: 0.4`／斜線背景位置 `0.8s linear infinite` 橫移 |
| 提示通知 | 內距 `10px 14px`，圓角 `0px`，`1.5px solid #ffd84d`，`#123463`，附尺寸角標 | 直接顯現 `80ms`／暫停倒數／關閉鈕框 `#ffd84d`／`2px solid #ffd84d`／`opacity: 0.5`／左置 `12px` `#ffd84d` 轉圈 |

---

### 14. 水彩幾何（`watergeo`）

- **共通基準**
  - 背景與材質：`#faf7f3` 紙白底配淡暈染；無強陰影、無模糊。
  - 色票：`bg:#faf7f3`、`surface:#ffffff`、`ink:#3c414d`、`muted:#5b606c`、`primary:#8f3b49`、`on-primary:#ffffff`、`lake:#6fb3bd`、`rule:#4a4f5c`。
  - 字型與字重：標題 `"Noto Serif TC", "Songti TC", Georgia, serif` `400` 字距 `.14em`；內文 `system-ui` `400`；按鈕 `600`。
  - 圓角階層：控件 `24px`／卡片 `18px`／浮層 `16px`。
  - 陰影公式：浮層僅用 `0 8px 24px rgb(60 65 77/.1)`。
  - 手感物理：輕盈暈開；按下 `scale(0.97)`＋`opacity: 0.9`、`100ms ease-out`；回彈 `220ms cubic-bezier(0.25, 0.8, 0.3, 1)`；高頻上限 `190ms`。

| 元件 | 幾何／邊框／陰影／材質 | 六種狀態（平時／滑過／按下／聚焦／停用／載入） |
| --- | --- | --- |
| 按鈕 | 高 `44px`，左右 `24px`，圓角 `24px`，無框，`radial-gradient(90% 140% at 20% 0, #a84c5a, #8f3b49)` | 水紅實色／亮度 `+8%`／`scale(0.97) opacity: 0.9` `100ms`／`2px solid #3c414d` 偏 `3px`／底 `#e6e1dc` 字 `#5b606c`／左置 `14px` `#fff` 轉圈 |
| 開關 | 軌 `52×28px` 圓角 `99px` `#e6e1dc`，`1px solid #b9b6b0`，珠 `22×22px` `#fff` | 關淺沙、開 `#6fb3bd`／珠外圈 `1px solid #4a4f5c`／平推 `170ms`／`2px solid #3c414d`／`opacity: 0.45`／珠停中段 `translateX(12px)` |
| 滑桿 | 軌高 `1px` `#b9b6b0`，填滿 `6px` 高 `#6fb3bd` 膠囊（置中），圓珠 `16×16px` 空心 `1.5px solid #4a4f5c` 白底 | 靜止／珠 `#6fb3bd` 實填／`scale(1.18)` `80ms`／`2px solid #3c414d`／`opacity: 0.4`／湖藍漸層 `1.5s linear infinite` 流動 |
| 分頁 | 無底槽，選中項下緣 `1px solid #8f3b49` 加 `5px` 空心圓點 | 未選 `#5b606c`／字 `#3c414d`／`opacity: 0.78` `80ms`／`2px solid #3c414d` 內縮 `-2px`／`opacity: 0.4`／右置 `10px` 轉圈 |
| 輸入框 | 高 `44px`，圓角 `12px`，`1px solid #b9b6b0`，底 `#ffffff` | 佔位 `#6b707c`／框 `#4a4f5c`／框 `#8f3b49`／`outline: 2px solid #8f3b49` 偏 `1px`／`opacity: 0.48`／右側 `12px` `#8f3b49` 轉圈 |
| 選單 | 內距 `6px`，圓角 `16px`，`1px solid #d5d0c8`，`#ffffff`，`0 8px 24px rgb(60 65 77/.1)` | 透明／`rgb(111 179 189/.16)`／`opacity: 0.84` `80ms`／`2px solid #3c414d` 內縮 `-2px`／`opacity: 0.4`／右置 `12px` 轉圈 |
| 卡片 | 內距 `22px`，圓角 `18px`，`1px solid #c9c4bc`，`#ffffff` | 平面紙卡／框 `#4a4f5c`／`scale(0.992)` `90ms`／`2px solid #8f3b49`／`opacity: 0.52`／淡沙骨架 `opacity: 0.45↔0.85` `1.4s` |
| 核取與單選 | 視覺 `19×19px`（熱區 `44px`），核取 `5px`、單選 `50%`，`1px solid #4a4f5c` | 空心／底 `rgb(221 143 152/.2)`／`scale(0.9)` `80ms`／`2px solid #8f3b49`／`opacity: 0.4`／框內 `10px` 轉圈 |
| 進度 | 條高 `1px`，槽 `#b9b6b0`，填滿 `7px` 高 `linear-gradient(90deg, rgb(111 179 189/.35), #6fb3bd)` | 尺規進度／無位移／無按壓／無焦點／`opacity: 0.4`／`28%` 湖藍暈條 `1.5s ease-in-out infinite` |
| 提示通知 | 內距 `12px 16px`，圓角 `14px`，`1px solid #c9c4bc`，左線 `3px solid #8f3b49`，`#fff` | 淡入 `translateY(8px)→0` `200ms`／暫停倒數／關閉鈕 `#f2ede6`／`2px solid #3c414d`／`opacity: 0.5`／左線旁 `12px` 轉圈 |

---

### 15. 宣紙水墨（`sumi`）

- **共通基準**
  - 背景與材質：`#f3eee1` 生宣紙底；無投影、無規則厚框。
  - 色票：`bg:#f3eee1`、`surface:#faf7ee`、`ink:#1c1b1a`、`muted:#4a4742`、`primary:#a92b24`、`on-primary:#ffffff`、`ink-mid:#8b8780`。
  - 字型與字重：標題 `"Kaiti TC", "DFKai-SB", "Noto Serif TC", serif` `500`；內文 `"Noto Serif TC", serif` `400` 行高 `1.85`；按鈕 `600`。
  - 圓角階層：控件 `3px 5px 4px 6px`（印章微不規則角）／卡片 `0px`。
  - 陰影公式：零陰影。
  - 手感物理：落印沉著；按下 `scale(0.96)`、`90ms ease-out`；回復 `180ms ease-out`；高頻上限 `180ms`。

| 元件 | 幾何／邊框／陰影／材質 | 六種狀態（平時／滑過／按下／聚焦／停用／載入） |
| --- | --- | --- |
| 按鈕 | 高 `44px`，左右 `22px`，圓角 `3px 5px 4px 6px`，無框，`#a92b24` 朱砂 | 印章實色／深至 `#8d221c`／`scale(0.96)` `90ms`／`2px solid #1c1b1a` 偏 `3px`／底 `#dcd6c8` 字 `#5d5952`／左置 `14px` `#fff` 轉圈 |
| 開關 | **不建議** | 現代雙態滑桿與宣紙留白氣質衝突，建議改用雙字印記切換（如「啟」／「止」） |
| 滑桿 | 軌高 `1px` `#8b8780`，填滿 `3px` `#1c1b1a`（右端漸細至 `#8b8780`），圓墨點 `14×14px` | 靜止／墨點擴至 `16px`／`scale(1.15)` `80ms`／`2px solid #a92b24`／`opacity: 0.4`／濃墨段 `1.4s ease-in-out infinite` 往返 |
| 分頁 | 無框，選中項底部 `2px solid #1c1b1a` 搭 `4px` 朱砂點 | 未選 `#4a4742`／字 `#1c1b1a`／`opacity: 0.78` `80ms`／`2px solid #a92b24` 內縮 `-2px`／`opacity: 0.4`／右置 `10px` 轉圈 |
| 輸入框 | 高 `44px`，圓角 `0px`，僅底邊 `1.5px solid #1c1b1a`，底透明 | 佔位 `#6b6760`／底邊 `#a92b24`／底邊 `2px solid #a92b24`／`outline: 2px solid #1c1b1a` 偏 `2px`／`opacity: 0.45`／右置 `12px` `#a92b24` 轉圈 |
| 選單 | 內距 `6px`，圓角 `0px`，`1px solid #1c1b1a`，`#faf7ee` | 透明／字改 `#a92b24` 加左豎 `2px` 墨線／`opacity: 0.78` `70ms`／`2px solid #a92b24` 內縮 `-2px`／`opacity: 0.4`／右置 `12px` 轉圈 |
| 卡片 | 內距 `20px`，圓角 `0px`，無四邊框，僅左或底 `1px solid #8b8780` | 留白宣紙／底線轉 `#1c1b1a`／`opacity: 0.85` `80ms`／`2px solid #a92b24`／`opacity: 0.5`／淡墨條 `opacity: 0.4↔0.8` `1.4s` |
| 核取與單選 | 視覺 `18×18px`（熱區 `44px`），核取 `2px`（朱砂實填）、單選 `50%`，`1.2px solid #1c1b1a` | 空心／框 `#a92b24`／`scale(0.9)` `70ms`／`2px solid #a92b24`／`opacity: 0.4`／框內 `10px` 轉圈 |
| 進度 | 條高 `7px`，中心 `1px` 底線，填滿 `linear-gradient(90deg, #1c1b1a 70%, #8b8780)` | 墨筆進度／無位移／無按壓／無焦點／`opacity: 0.4`／墨條 `25%` 緩慢橫移 `1.5s ease-in-out infinite` |
| 提示通知 | 內距 `12px 16px`，圓角 `0px`，`1px solid #8b8780`，左印 `3px solid #a92b24`，`#faf7ee` | 淡入 `180ms`／暫停倒數／關閉鈕底線／`2px solid #1c1b1a`／`opacity: 0.5`／左印旁 `12px` 轉圈 |

---

### 16. 暮色層疊（`dusk`）

- **共通基準**
  - 背景與材質：`#250f2b` 深莓紫底；面板 `#3b1938`，無毛玻璃。
  - 色票：`bg:#250f2b`、`surface:#3b1938`、`ink:#ffe9c9`、`muted:#e8c4b6`、`primary:#ffc65a`、`on-primary:#3b1430`、`mid:#a83b4e`。
  - 字型與字重：`system-ui, "PingFang TC", sans-serif`；標題 `800`；按鈕 `700`。
  - 圓角階層：控件 `10px`／卡片 `14px`／浮層 `14px`。
  - 陰影公式：`--dk-sh: 0 4px 12px rgb(16 4 22/.4), 0 16px 32px -8px rgb(16 4 22/.52)`。
  - 手感物理：溫暖滑順；按下 `scale(0.97)`、`80ms ease-out`；回復 `190ms cubic-bezier(0.2, 0.8, 0.2, 1)`；高頻上限 `190ms`。

| 元件 | 幾何／邊框／陰影／材質 | 六種狀態（平時／滑過／按下／聚焦／停用／載入） |
| --- | --- | --- |
| 按鈕 | 高 `44px`，左右 `20px`，圓角 `10px`，無框，`linear-gradient(#ffc65a, #f59a45)` | 落日金／亮度 `+8%`＋影 `0 6px 18px -4px rgb(255 198 90/.45)`／`scale(0.97)` `80ms`／`2px solid #ffe9c9` 偏 `3px`／底 `#4d1f45` 字 `#c9a8b8`／左置 `14px` `#3b1430` 轉圈 |
| 開關 | 軌 `52×28px` 圓角 `99px` `#4d1f45`，珠 `22×22px` `#ffe9c9` | 關深莓、開 `#f0703a→#ffc65a`／軌亮一階／平推 `150ms`／`2px solid #ffe9c9`／`opacity: 0.42`／珠停中段 `translateX(12px)` |
| 滑桿 | 軌高 `8px` 圓角 `99px` `#4d1f45`，填滿 `#a83b4e→#f0703a→#ffc65a`，珠 `20×20px` `#ffc65a` | 靜止／珠 `scale(1.1)`／`scale(1.18)` `70ms`／`2px solid #ffe9c9`／`opacity: 0.4`／漸層條 `1.3s linear infinite` |
| 分頁 | 槽 `#3b1938` 內距 `4px` 圓角 `12px`，選中 `#5d2650` 底線 `2px solid #ffc65a` | 未選 `#e8c4b6`／字 `#ffe9c9`／`scale(0.97)` `70ms`／`2px solid #ffc65a` 內縮 `-2px`／`opacity: 0.4`／右置 `12px` `#ffc65a` 轉圈 |
| 輸入框 | 高 `44px`，圓角 `10px`，`1px solid #6e2a4a`，底 `#1c0b21` | 佔位 `#c9a2b2`／框 `#a83b4e`／框 `#ffc65a`／`box-shadow: 0 0 0 2px #ffc65a`／`opacity: 0.48`／右置 `14px` `#ffc65a` 轉圈 |
| 選單 | 內距 `5px`，圓角 `14px`，`1px solid #6e2a4a`，`#3b1938`，`--dk-sh` | 透明／`#5d2650`／底 `#722d60` `60ms`／`2px solid #ffc65a` 內縮 `-2px`／`opacity: 0.42`／右置 `14px` 轉圈 |
| 卡片 | 內距 `18px`，圓角 `14px`，無外框，`#3b1938`，`--dk-sh` | 平塗剪影／亮至 `#472042`／`scale(0.992)` `80ms`／`2px solid #ffc65a`／`opacity: 0.52`／骨架條 `#5d2650` `opacity: 0.45↔0.9` `1.2s` |
| 核取與單選 | 視覺 `20×20px`（熱區 `44px`），核取 `6px`、單選 `50%`，`1.5px solid #a83b4e` | 空心／框 `#ffc65a`／`scale(0.9)` `70ms`／`2px solid #ffe9c9`／`opacity: 0.42`／框內 `10px` `#ffc65a` 轉圈 |
| 進度 | 條高 `10px`，圓角 `5px`，槽 `#4d1f45`，填滿 `#a83b4e→#f0703a→#ffc65a` | 層疊色帶／無位移／無按壓／無焦點／`opacity: 0.4`／亮段 `30%` `1.2s linear infinite` |
| 提示通知 | 內距 `12px 14px`，圓角 `12px`，無框，左色條 `4px solid #ffc65a`，`#3b1938`，`--dk-sh` | 進場 `translateY(8px)→0` `180ms`／暫停倒數／關閉鈕 `#5d2650`／`2px solid #ffe9c9`／`opacity: 0.5`／左色條旁 `12px` 轉圈 |

---

### 17. 色譜海報（`spectrum`）

- **共通基準**
  - 背景與材質：`linear-gradient(#f7dfd3, #ecc0b0)`；零陰影、無模糊。
  - 色票：`bg:#f7dfd3`、`surface:#fff4ee`、`ink:#1d1719`、`muted:#4a3230`、`primary:#8a352b`、`on-primary:#ffffff`、`deep:#3a1c22`。
  - 字型與字重：`system-ui, "Helvetica Neue", sans-serif`；標題 `800`；色碼 `ui-monospace` `tabular-nums`；按鈕 `700`。
  - 圓角階層：控件 `3px`／卡片 `3px`／浮層 `3px`。
  - 陰影公式：零陰影（以 `1px solid #1d1719` 與色階塊區隔）。
  - 手感物理：俐落準確；按下 `translateY(1px)`、`60ms linear`；過渡 `140ms ease-out`；高頻上限 `150ms`。

| 元件 | 幾何／邊框／陰影／材質 | 六種狀態（平時／滑過／按下／聚焦／停用／載入） |
| --- | --- | --- |
| 按鈕 | 高 `44px`，左右 `20px`，圓角 `3px`，無框，`#8a352b` 磚紅 | 實色／底 `#3a1c22`／`translateY(1px)` `60ms`／`2px solid #1d1719` 偏 `3px`／底 `#e2cec6` 字 `#634845`／左置 `14px` `#fff` 轉圈 |
| 開關 | 軌 `50×26px` 圓角 `3px`，`1px solid #1d1719`，方珠 `20×20px` | 關 `#fff4ee`、開 `#8a352b`／框加粗至 `1.5px`／直移 `110ms`／`2px solid #1d1719`／`opacity: 0.42`／珠停中段 `translateX(12px)` |
| 滑桿 | 軌高 `12px`，`linear-gradient(90deg, #f7dfd3, #d58f7c, #9c3f33, #3a1c22)`，垂直指標線 `4×24px` `#fff` 框 `1px solid #1d1719` | 靜止／指標加 `scaleY(1.1)`／`scaleX(1.25)` `50ms`／`2px solid #1d1719`／`opacity: 0.4`／指標往返掃描 `1.4s ease-in-out infinite` |
| 分頁 | 無槽，底線 `1px solid #4a3230`，選中項下緣 `3px solid #8a352b` | 未選 `#4a3230`／字 `#1d1719`／`opacity: 0.78` `60ms`／`2px solid #1d1719` 內縮 `-2px`／`opacity: 0.4`／右置 `10px` 轉圈 |
| 輸入框 | 高 `44px`，圓角 `3px`，`1px solid #4a3230`，底 `#fff4ee` | 佔位 `#634845`／框 `#1d1719`／框 `#8a352b`／`outline: 2px solid #1d1719` 偏 `1px`／`opacity: 0.48`／右置 `12px` `#8a352b` 轉圈 |
| 選單 | 內距 `4px`，圓角 `3px`，`1px solid #1d1719`，`#fff4ee` | 透明／`#f2d5c9`／`#8a352b` 底 `#fff` 字 `60ms`／`2px solid #1d1719` 內縮 `-2px`／`opacity: 0.4`／右置 `12px` 轉圈 |
| 卡片 | 內距 `18px`，圓角 `3px`，頂部 `8px` 刻度尺裝飾線，`1px solid #4a3230`，`#fff4ee` | 平面色卡／框 `#1d1719`／無位移／`2px solid #8a352b`／`opacity: 0.5`／四階色條交替 `opacity: 0.45↔0.9` `1.2s` |
| 核取與單選 | 視覺 `18×18px`（熱區 `44px`），核取 `2px`、單選 `50%`，`1.5px solid #1d1719` | 空心／底 `#f2d5c9`／`scale(0.9)` `60ms`／`2px solid #8a352b`／`opacity: 0.4`／框內 `10px` 轉圈 |
| 進度 | 條高 `22px`，四段硬切色譜（`#f7dfd3 / #d58f7c / #9c3f33 / #3a1c22`），右側 `3px solid #fff` 指標 | 色卡尺／無位移／無按壓／無焦點／`opacity: 0.4`／白指標線 `1.2s ease-in-out infinite` |
| 提示通知 | 內距 `12px 14px`，圓角 `3px`，`1px solid #1d1719`，左色條 `5px solid #8a352b`，`#fff4ee` | 淡入 `160ms`／暫停倒數／關閉鈕反白／`2px solid #1d1719`／`opacity: 0.5`／左條旁 `12px` 轉圈 |

---

## 三、延伸風格

這一節只寫每種風格不同的地方。沒寫到的照下表，其他限制同「共用無障礙與互動紅線」。

| 項目 | 共同值 |
| --- | --- |
| 高度 | 按鈕、輸入框、選單列 `44px`；比 `44px` 小的加透明點擊區 |
| 滑過 | 底色改變一階，不位移 |
| 聚焦 | `2px` 實線外框，用該風格的主色或文字色，偏移 `2px`；有斜切或撕邊的改成內縮 |
| 停用 | `opacity: .45` |
| 載入 | 寬度鎖定，左側 `14px` 轉圈加文字；進度條以同色亮段 `1.2s` 循環 |
| 減少動態 | 位移、殘影與形變歸零，只換顏色 |
| 色票與字型 | 看 `styles.js` 的 `TK`；`style <id>` 會印出整份設計說明 |

### 18. 孔版印刷（`risograph`）

- **材質**：米紙 `#f4eee1`；色塊以 `mix-blend-mode: multiply` 疊印，無模糊。
- **圓角**：控件 `4px`／卡片 `4px`／浮層 `4px`。
- **邊線與陰影**：無陰影；另一色實心錯位 `3px 3px 0 #f2594b`。
- **手感**：按下錯位縮為 `1px 1px`，`70ms`；放開 `140ms`。

| 元件 | 外觀 |
| --- | --- |
| 按鈕 | `#23568f` 實色、白字，錯位底珊瑚 |
| 開關 | 軌 `50×26px` 網點底，珠 `20px` 實色圓，開時珊瑚 |
| 滑桿 | 軌高 `6px` 網點，填滿 `#f2594b`，珠 `18px` 港藍 |
| 分頁 | 選中整塊港藍、白字，未選無底 |
| 輸入框 | 底 `#fbf7ee`，`2px solid #23568f` |
| 選單 | 底 `#fbf7ee`，選中列珊瑚網點底 |
| 卡片 | `2px solid #23568f`，圖用雙色疊印 |
| 核取與單選 | `20px` 方框 `2px`，勾用珊瑚並偏 `1px` |
| 進度 | 高 `12px`，網點槽，填滿珊瑚 |
| 提示通知 | 左側 `8px` 專色條，字用墨色 |

### 19. 裝飾藝術（`artdeco`）

- **材質**：漆黑 `#14110d`；黃銅細線三條一組，間距 `5px`。
- **圓角**：不用圓角；四角斜切 `8px`。
- **邊線與陰影**：無陰影；`1px` 黃銅外框再加一圈 `3px` 外的暗金線。
- **手感**：按下底色 `#fff3d6`，不位移，`90ms`。

| 元件 | 外觀 |
| --- | --- |
| 按鈕 | 黃銅實色、黑字、斜切角 |
| 開關 | 軌 `54×26px` 斜切，珠是 `18px` 菱形 |
| 滑桿 | 軌為 `1px` 黃銅線三條，珠 `18px` 菱形 |
| 分頁 | 選中下方三條短線，字黃銅 |
| 輸入框 | 底 `#1d1912`，下框三線 |
| 選單 | 外框雙線，選中列孔雀綠 |
| 卡片 | 上緣階梯切角，置中排版 |
| 核取與單選 | `20px` 菱形框，選中填黃銅 |
| 進度 | 高 `9px`，`4px` 一格的短柱 |
| 提示通知 | 上緣三線，圖示放扇形裡 |

### 20. 新粗野主義（`neobrutal`）

- **材質**：奶白 `#fff9e8`；純色平塗。
- **圓角**：全部 `0`。
- **邊線與陰影**：`2.5px solid #141414`，實心影 `4px 4px 0 #141414`。
- **手感**：按下平移 `4px 4px`、影歸零，`80ms`。

| 元件 | 外觀 |
| --- | --- |
| 按鈕 | 檸檬黃底黑字 |
| 開關 | 軌 `52×28px` 黑框，珠 `20px` 方塊 |
| 滑桿 | 軌高 `10px` 黑框，珠 `20×24px` 白底黑框 |
| 分頁 | 選中塊檸檬黃並貼平，其餘有影 |
| 輸入框 | 白底黑框，聚焦底 `#fff3bf` |
| 選單 | 黑框加影，選中列天藍 |
| 卡片 | 白底黑框加影 |
| 核取與單選 | `22px` 方框，勾用 `3px` 粗線 |
| 進度 | 高 `16px` 黑框，填滿天藍 |
| 提示通知 | 左側整塊狀態色，黑線分隔 |

### 21. 字符畫（`ascii`）

- **材質**：近黑 `#0f1411`；不畫圖形，全部用字元。
- **圓角**：不用圓角。
- **邊線與陰影**：`1px dashed #33423a` 或以 `+` `-` `\|` 拼框。
- **手感**：按下反白，`60ms`，無位移。

| 元件 | 外觀 |
| --- | --- |
| 按鈕 | `[ 文字 ]`，滑過反白 |
| 開關 | `[ON ]` 與 `[ OFF]`，寬度固定 |
| 滑桿 | `----\|----` 一格一字，數字在右 |
| 分頁 | 選中前加 `>`，其餘縮排一格 |
| 輸入框 | 前綴 `$`，游標是方塊 |
| 選單 | 每列前加編號 |
| 卡片 | 以字元框住，標題嵌在上框線 |
| 核取與單選 | `[x]` 與 `( )`、`(*)` |
| 進度 | `####....`，右側寫百分比 |
| 提示通知 | 前綴 `[ok]`、`[!!]` |

### 22. 包浩斯（`bauhaus`）

- **材質**：米紙 `#f2ebdc`；紅黃藍黑平塗。
- **圓角**：方形 `0`、可按的端點 `50%`。
- **邊線與陰影**：無陰影、無框線，只有色塊。
- **手感**：按下圓形端點縮到 `.86`，`80ms`。

| 元件 | 外觀 |
| --- | --- |
| 按鈕 | 黑長方形接 `30px` 紅圓 |
| 開關 | 軌 `52×26px` 黑，珠 `20px` 圓，開時黃 |
| 滑桿 | 軌高 `4px` 黑線，珠是 `22px` 紅圓 |
| 分頁 | 選中下方一塊 `6px` 黃條 |
| 輸入框 | 底 `#faf6ec`，左側 `6px` 藍條 |
| 選單 | 選中列左側放三角形記號 |
| 卡片 | 左側 `14px` 色柱，柱的顏色代表類別 |
| 核取與單選 | 核取用方、單選用圓，`20px` |
| 進度 | 高 `14px`，尾端 `14px` 紅塊 |
| 提示通知 | 方、圓、三角對應成功、提示、警告 |

### 23. 構成主義（`constructivism`）

- **材質**：粗紙 `#ece0ca`；朱紅與墨黑平塗。
- **圓角**：全部 `0`，右緣斜切 `10px`。
- **邊線與陰影**：無陰影；`3px solid #1a1715`。
- **手感**：按下斜切收為 `4px`，`80ms`。

| 元件 | 外觀 |
| --- | --- |
| 按鈕 | 黑底紙色字，右緣斜切 |
| 開關 | 軌 `54×24px` 平行四邊形，珠同角度 |
| 滑桿 | 軌高 `6px` 黑，填滿紅楔形 |
| 分頁 | 選中紅底斜切 |
| 輸入框 | 底 `#f6eedd`，下框 `3px` |
| 選單 | 選中列紅底，箭形指向文字 |
| 卡片 | 標題壓紅色斜條，內文水平 |
| 核取與單選 | `20px` 方框 `3px`，選中填紅 |
| 進度 | 高 `12px`，前緣斜切 |
| 提示通知 | 左側紅楔形指向標題 |

### 24. 世紀中期現代（`midcentury`）

- **材質**：燕麥 `#f5ecd9`；低飽和平塗。
- **圓角**：三角 `22px`、一角 `6px`。
- **邊線與陰影**：無框線、無陰影。
- **手感**：按下 `scale(.97)`，`90ms`。

| 元件 | 外觀 |
| --- | --- |
| 按鈕 | 湖綠白字，左下小圓角 |
| 開關 | 軌 `52×26px` 芥末，珠 `20px` 燕麥 |
| 滑桿 | 軌高 `4px`，珠為 `22px` 磚橘卵形 |
| 分頁 | 選中底色 `#ecd9b4` |
| 輸入框 | 底 `#fdf8ec`，下框 `2px` 柚木 |
| 選單 | 選中列芥末淡底 |
| 卡片 | 細腳：下緣兩條 `3×18px` 斜線 |
| 核取與單選 | `20px`，核取 `6px 6px 6px 2px` |
| 進度 | 高 `10px`，磚橘、芥末、湖綠三段 |
| 提示通知 | 左側一片葉形色塊 |

### 25. 微縮場景（`diorama`）

- **材質**：暖霧 `#efe4d6`；紙模型質感，光從左上。
- **圓角**：控件 `10px`／卡片 `16px`。
- **邊線與陰影**：厚度 `0 5px 0` 深一階；落地影 `0 10px 16px -2px rgb(74 58 49/.35)`。
- **手感**：按下下沉 `4px`、厚度剩 `1px`，`80ms`。

| 元件 | 外觀 |
| --- | --- |
| 按鈕 | 磚色積木，下緣 `5px` 厚度 |
| 開關 | 軌凹下，珠是 `22px` 有厚度的方塊 |
| 滑桿 | 凹槽 `10px`，珠為小積木 |
| 分頁 | 選中的那塊抬高 `3px` |
| 輸入框 | 凹下 `inset 0 2px 3px` |
| 選單 | 像一塊板子，選中列凹下 |
| 卡片 | 厚 `6px` 的板，圖上下移軸模糊 |
| 核取與單選 | `22px` 凹格，選中放一塊積木 |
| 進度 | 高 `12px` 凹槽，填滿草地綠 |
| 提示通知 | 厚 `4px` 小牌子，由上落下 `160ms` |

### 26. 低多邊形（`lowpoly`）

- **材質**：深潭 `#122e42`；每片單色，無描邊。
- **圓角**：控件 `6px`／卡片 `8px`。
- **邊線與陰影**：無陰影；對角分兩片，明度差一階。
- **手感**：按下兩片明度對調，`80ms`。

| 元件 | 外觀 |
| --- | --- |
| 按鈕 | 日光色，對角兩片 |
| 開關 | 珠是六邊形 `20px` |
| 滑桿 | 填滿分四段明度，珠六邊形 |
| 分頁 | 選中塊對角兩片湖綠 |
| 輸入框 | 底 `#1d435a` |
| 選單 | 選中列左側三角 |
| 卡片 | 圖為三角面，文字在素面上 |
| 核取與單選 | `20px` 切角方框，選中填日光 |
| 進度 | 高 `12px`，尾端斜切，每 `25%` 一階 |
| 提示通知 | 左側三角色塊依狀態換色 |

### 27. 生成藝術（`generative`）

- **材質**：素紙 `#f3f1ec`；細線插圖，種子固定。
- **圓角**：全部 `0`。
- **邊線與陰影**：`1px solid #2d3440`，無陰影。
- **手感**：滑過填滿、按下字轉朱，`80ms`。

| 元件 | 外觀 |
| --- | --- |
| 按鈕 | 鉛筆灰實色、細字重 |
| 開關 | 軌為 `1px` 框，珠 `16px` 實心 |
| 滑桿 | 每 `6px` 一刻，填滿為朱紅刻線 |
| 分頁 | 選中底線 `1px`，其餘無 |
| 輸入框 | 下框 `1px` |
| 選單 | 列間細線，選中列左側朱點 |
| 卡片 | 上緣 `1px` 線，角落標種子編號 |
| 核取與單選 | `18px` 細框，選中填實 |
| 進度 | 高 `16px` 直線陣列，已完成為朱 |
| 提示通知 | 上緣細線，右側等寬時間 |

### 28. 液態金屬（`liquidchrome`）

- **材質**：近黑 `#111215`；金屬只給主按鈕與一個物件。
- **圓角**：控件 `22px`／卡片 `20px`。
- **邊線與陰影**：`inset 0 0 0 1px #474e5b`；金屬件影 `0 6px 18px rgb(0 0 0/.5)`。
- **手感**：按下反射帶下移 `4px`，`90ms`。

| 元件 | 外觀 |
| --- | --- |
| 按鈕 | 亮銀急轉漸層、黑字 |
| 開關 | 軌深灰，珠為 `22px` 水銀球 |
| 滑桿 | 軌高 `6px`，填滿銀色，珠水銀球 |
| 分頁 | 選中為深灰膠囊加銀邊 |
| 輸入框 | 底 `#1d2026` 細框 |
| 選單 | 選中列 `#23262d`，左側銀線 |
| 卡片 | 深灰平面，不反光 |
| 核取與單選 | `20px` 細框，選中填銀配黑勾 |
| 進度 | 高 `10px`，銀色急轉漸層 |
| 提示通知 | 左側 `3px` 銀條 |

### 29. 絨毛（`plush`）

- **材質**：燕麥奶 `#f4e8db`；毛邊只在圖與大按鈕。
- **圓角**：控件 `22px`／卡片 `28px`。
- **邊線與陰影**：上緣內亮 `inset 0 2px 4px`、下緣內暗，外影 `0 6px 12px -2px`。
- **手感**：按下內凹、`scale(.97)`，`120ms`。

| 元件 | 外觀 |
| --- | --- |
| 按鈕 | 蜜桃深色、白字，圓胖 |
| 開關 | 軌 `58×32px` 凹槽，珠 `26px` 絨球 |
| 滑桿 | 凹槽 `14px`，珠 `26px` |
| 分頁 | 選中為凸起的奶油色團 |
| 輸入框 | 凹下、底 `#fff8ee` |
| 選單 | 每列 `48px`，選中列微凸 |
| 卡片 | 厚實圓角，內距 `20px` |
| 核取與單選 | `24px` 凹格，選中鼓起 |
| 進度 | 高 `18px` 凹槽，填滿苔綠 |
| 提示通知 | 圓胖小卡，由下鼓起 `180ms` |

### 30. 新藝術（`artnouveau`）

- **材質**：蘆葦 `#f3ecda`；植物長曲線當外框。
- **圓角**：三角 `22px`、一角 `4px`，像葉子。
- **邊線與陰影**：無陰影；次要框 `1.5px solid #a9553a`。
- **手感**：按下底色深一階，`90ms`。

| 元件 | 外觀 |
| --- | --- |
| 按鈕 | 橄欖綠白字，葉形 |
| 開關 | 軌 `52×26px`，珠是 `20px` 花苞形 |
| 滑桿 | 軌為一條由細變粗的線，珠舊金 |
| 分頁 | 選中下方一條捲曲短線 |
| 輸入框 | 下框 `1.5px`，聚焦時變粗 |
| 選單 | 選中列左側一片葉 |
| 卡片 | 外框是一條不中斷的曲線 |
| 核取與單選 | `20px` 葉形框，選中填赤陶 |
| 進度 | 高 `8px`，橄欖到舊金 |
| 提示通知 | 左側一枝莖，花的顏色對應狀態 |

### 31. 麥克筆（`marker`）

- **材質**：畫紙 `#fbfaf6`；筆觸平行、交疊變深。
- **圓角**：每角不同，`4px` 到 `12px`。
- **邊線與陰影**：次要框 `2px solid #22252b`，無陰影。
- **手感**：按下多一層筆觸（深一階），`80ms`。

| 元件 | 外觀 |
| --- | --- |
| 按鈕 | 藍綠一筆塗滿、白字 |
| 開關 | 軌手繪框，開時塗滿 |
| 滑桿 | 軌細線，填滿橘紅粗筆 |
| 分頁 | 選中下方螢光黃粗筆 |
| 輸入框 | 手繪框 `2px` |
| 選單 | 選中列螢光黃底 |
| 卡片 | 標題底下一道粗筆 |
| 核取與單選 | `20px` 手繪框，勾出框一點 |
| 進度 | 高 `14px`，橘紅筆觸 |
| 提示通知 | 左側一段粗筆，顏色對應狀態 |

### 32. 分離派（`secession`）

- **材質**：石膏 `#f6f3ea`；大量留白，裝飾集中一處。
- **圓角**：全部 `0`。
- **邊線與陰影**：`1px solid #1c1a17`，無陰影。
- **手感**：按下金色方條由 `4px` 變 `8px`，`90ms`。

| 元件 | 外觀 |
| --- | --- |
| 按鈕 | 黑底，左側 `4px` 金條 |
| 開關 | 軌 `52×26px` 細框，珠 `18px` 黑方 |
| 滑桿 | 軌 `1px`，已選為一排金方格 |
| 分頁 | 選中上緣三個 `6px` 方格 |
| 輸入框 | 下框 `1px`，聚焦時變金 |
| 選單 | 選中列左側三方格 |
| 卡片 | 上緣一列黑白格，內距 `24px` |
| 核取與單選 | `18px` 方框，選中填黑 |
| 進度 | 高 `12px`，`10px` 金方格 |
| 提示通知 | 上緣黑白格，內文置左 |

### 33. 白晝柔光（`daylight`）

- **材質**：近白紙面 `#fbfbfc`；色光最多兩團，模糊到看不出邊，停在沒有字的角落。
- **圓角**：控件 `99px`、卡片 `22px`。
- **邊線與陰影**：`1px solid rgb(26 34 51/.14)`，無陰影。
- **手感**：按下 `opacity .82`，`90ms`；放開 `180ms ease-out`。
- **字重**：大標細明體 `300`，要強調的詞 `600`；`18px` 以下的字用黑體 `400`。

| 元件 | 外觀 |
| --- | --- |
| 按鈕 | 深墨 `#1a2233` 膠囊、白字 |
| 開關 | 軌 `52×30px` 細框，開時填深墨 |
| 滑桿 | 軌 `2px`，珠 `20px` 白底細框 |
| 分頁 | 選中下方 `1px` 深墨線 |
| 輸入框 | 只留下框 `1px`，聚焦時 `2px` |
| 選單 | 白底細框，選中列字重 `600` |
| 卡片 | 白底細框，內距 `24px` |
| 核取與單選 | `20px` 細框，選中填深墨 |
| 進度 | 高 `2px`，深墨 |
| 提示通知 | 白底細框，左側一點 `8px` 狀態色 |
