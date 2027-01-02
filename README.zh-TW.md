<p align="center">
  <img src="brand/icon.svg" width="128" height="128" alt="curiobox">
</p>

<h1 align="center">curiobox</h1>

<p align="center"><a href="README.md">English</a> | 繁體中文</p>

<p align="center">
  <a href="https://github.com/xjin9612/curiobox/actions/workflows/ci.yml"><img src="https://github.com/xjin9612/curiobox/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT"></a>
</p>

curiobox 是原生網頁元件庫。挑一個元件，複製檔案就能用，不需要安裝套件，也不需要建置。

![收藏頁：各種元件直接排成一面牆，每一個都能動手玩](docs/screenshots/home.png)

- **元件**：涵蓋表單、導覽、圖表、版面、AI 對話與動態效果。
- **款式**：按鈕、開關、輸入框等常用元件，每種都有多款外觀。同名的款式是同一套風格，可以整組使用。
- **整頁範例**：營運儀表板、密集後台、小工具牆、今天的行程，以及服務壞一部分時的出貨台，可以直接改。
- **配色**：深淺都有，只換元件的顏色；在收藏頁可以直接套用到整頁。
- **設計風格**：附配色、拆解、CSS 與 AI 提示詞。
- **規範**：每條都能切換「沒做」與「有做」，自己操作看看差在哪。
- **動效與版面配方**：原生寫法與互動原則。
- **AI skill**：讓 AI 助理挑選並取用以上內容。

![款式頁：同一種開關的多款外觀](docs/screenshots/looks.png)

## 看收藏頁

直接看[線上版](https://xjin9612.github.io/curiobox/)，或下載這個 repo，在資料夾裡啟動本機伺服器，再打開 <http://localhost:8000>：

```
python3 tools/serve.py
```

直接用瀏覽器打開 `index.html` 也能看，但不能在頁面上讀取原始碼。

一打開就是整面元件牆，可以直接在牆上玩；沒有想法時按「換一批」重新洗牌。搜尋認得中英文俗稱（例如 dropdown、彈窗、圓餅圖），也能依用途分類看。每一格都能直接複製用法；點名稱可以調參數，並看原始碼與 AI 提示詞。

## 用在自己的網頁

1. 把 `effects/core.js`、`components/ui.js` 和要用的元件檔複製到你的專案，資料夾結構保持不變。
2. 寫明頁面是淺色還是深色，再依序載入、寫標籤。沒寫時元件是深色，放在淺色頁會看不清楚：

```html
<style>:root { --curio-scheme: light; color-scheme: light; }</style>
<script src="effects/core.js"></script>
<script src="components/ui.js"></script>
<script src="components/select.js"></script>
<curio-select label="配送時段" options="上午,下午,晚上"></curio-select>
```

放在 `effects/` 的特效只需要 `core.js`。每個檔案開頭的註釋寫著屬性、資料格式與事件。

### 放進表單

可以輸入的元件都能放進 `<form>`。加上 `name` 就會送出，`required`、重設與 `<label for>` 和瀏覽器自己的欄位一樣：

```html
<script src="components/button.js"></script>
<form action="/orders" method="post">
  <curio-select name="slot" label="配送時段" options="上午,下午,晚上" required></curio-select>
  <curio-button type="submit">送出</curio-button>
</form>
```

### 選款式

多載入一個款式檔，再用 `look` 指定：

```html
<script src="components/button.js"></script>
<script src="looks/button/industrial.js"></script>
<curio-button look="industrial" kind="second" icon="mail">寄出</curio-button>
```

| 用途 | 元件 | 用途 | 元件 |
|---|---|---|---|
| 按鈕 | `button` | 分頁 | `tabs` |
| 開關 | `switch` | 核取與單選 | `choice` |
| 滑桿 | `slider` | 輸入框 | `field` |
| 進度 | `progress` | 卡片 | `card` |
| 選單 | `menu` | 提示通知 | `notice` |

### 從整頁範例開始

`examples/dashboard.html` 是完整的營運儀表板：換日期時所有卡片一起換資料，卡片可以拖動，手機會改成一欄。把檔案裡的示範資料換成自己的就能用。資料很多、整天開著處理的畫面，從 `examples/admin.html` 開始：只用一條線分區，一個畫面看得完。版面規則寫在 [skill/layout.md](skill/layout.md)。

![營運儀表板範例：指標卡、時序圖、佔比、漏斗、排行、量表與訂單表格](docs/screenshots/dashboard.png)

### 換成自己的資料

不給資料時，元件會顯示示範內容。用 `el.items`、`el.data`、`el.labels` 或 `el.text` 換成自己的，畫面會自動更新：

```html
<script src="components/series.js"></script>
<curio-series label="營收" unit="元"></curio-series>
<script>
  const chart = document.querySelector('curio-series');
  chart.labels = ['11/1', '11/2', '11/3'];
  chart.data = [['本期', '#8ab6ff', [42000, 45800, 51200]]];
</script>
```

也可以寫在標籤裡：

```html
<script src="components/kanban.js"></script>
<curio-kanban>
  <script type="application/json">{ "items": [["要做", ["改登入頁"]], ["完成", []]] }</script>
</curio-kanban>
```

### 換顏色

沒有指定款式的元件讀以下 CSS 變數，寫在 `:root` 或任何外層都可以：

| 變數 | 用途 |
|---|---|
| `--curio-ink`、`--curio-muted` | 文字、次要文字 |
| `--curio-accent`、`--curio-on-accent` | 主色、主色上的字 |
| `--curio-surface`、`--curio-surface-2` | 內嵌面、較亮的內嵌面。元件放在有顏色的底上時，給半透明的白，例如 `rgb(255 255 255/.5)` |
| `--curio-field` | 輸入框的底 |
| `--curio-line`、`--curio-edge` | 細線、控制項邊框 |
| `--curio-pane`、`--curio-blur` | 玻璃底色、模糊程度 |
| `--curio-danger` | 錯誤與刪除 |
| `--curio-scheme` | `dark`（預設）、`light`，寫 `light dark` 就跟著系統 |

一般元件是毛玻璃，要放在有光影或圖片的背景上才看得出質感。要淺色版就在頁面加一行；款式（`look`）自帶顏色，不跟著換：

```css
:root { --curio-scheme: light; color-scheme: light }
```

想直接用配好的顏色，收藏頁「設計風格」最上面的配色都能複製 CSS；有喜歡的照片時，用同一區的「照片配色」產生自己的一套，照片不會離開瀏覽器。自己有主色時，用工具算出 11 階，並看淺色與深色頁各把哪一階用在底色、邊框、實色與文字：

```
node tools/ramp.mjs '#2f6fe4'
```

`tabbar`、`dirtybar`、`toasts`、`speeddial` 加 `fixed` 會貼著螢幕邊緣，頁面的 `viewport` 寫上 `viewport-fit=cover` 才會讓開手機的瀏海與手勢區。

元件會自己加一層玻璃底；放進你自己的面板時，在標籤加 `plain` 拿掉。

## 給 AI 用

產生 skill，放進 AI 助理的 skill 資料夾：

```
node tools/build-skill.mjs
```

輸出在 `dist/curiobox/`，包含使用說明、搜尋與取用元件的指令，以及一份元件庫複本。

做完的頁面可以檢查，找沒換掉的示範內容、對比不足、手機橫向捲動、卡片包卡片、標題跳級與太多搶眼特效。需要電腦上有 Chrome、Edge 或 Chromium，只回報、不改檔案：

```
python3 dist/curiobox/scripts/curiobox.py check 頁面.html
```

## 瀏覽器支援

自動測試只在 Chromium 執行，Firefox 與 Safari 沒有驗證過。系統設定減少動態或減少透明度時，會自動關掉動畫或改成實色。

## 開發

新增元件、款式、風格，以及測試與發布方式，寫在 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 授權

[MIT](LICENSE)
