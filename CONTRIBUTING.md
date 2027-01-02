# 開發指南

## 資料夾

| 位置 | 內容 |
|---|---|
| `effects/` | 特效與共用核心 `core.js` |
| `components/` | 一般元件與共用底層 `ui.js` |
| `looks/` | 款式，一款一個檔案；分區設定在 `looks/index.js` |
| `examples/` | 整頁範例；清單在 `examples/index.js` |
| `styles/` | 設計風格 `styles.js`、配色與頁面背景 `palettes.js`、各類元件的外觀數值 `parts.md` |
| `motion/` | 動效與版面配方、互動原則；清單在 `index.txt` |
| `tools/` | 本機伺服器、產生與打包 skill、截圖、量動畫掉不掉格（`frames.py`）、比較 skill 的成效、色階 `ramp.mjs` |
| `rules/` | 設計規範 `rules.js`、可操作的示範 `demos.js`、自動檢查 `check.js`、例外名單 `exempt.js` 與情境對照表 `picks.js` |
| `skill/` | AI skill 的說明與工具 |
| `catalog.js` | 收藏頁的元件清單、參數與提示詞 |
| `wall.js` | 元件牆的順序與底色；大小在 `wall-sizes.js`，由工具產生 |
| `brand/` | 圖示 `icon.svg` 與社群圖 `social.html`；PNG 由工具產生 |

## 本機預覽

```
python3 tools/serve.py
```

打開 <http://localhost:8000>。瀏覽器每次都會確認檔案有沒有更新，改完重新整理就看得到。

## 共用規則

設計規範（圓角、間距、觸控區、動效時間等）寫在 `rules/rules.js`，收藏頁的「規範」、skill 與自動檢查都讀這一份。下面是在這個專案裡怎麼做：

- 面板圓角 28px，內距 15px 加 1px 邊線，貼著面板邊緣的按鈕、欄位、卡片用 12px，三個數字剛好同心。浮層是 20px 與 7px 加 1px 邊線，裡面同樣用 12px。
- 清單的一列用 `display:grid` 加 `align-items:start; align-content:center`：控制項用 `margin-top: calc((1lh - 高度) / 2)` 對齊標題第一行，單行時整列仍然置中；旁邊只有文字時改用 `align-items:baseline`。
- 間距用 4 的倍數。有 1px 邊線的框，內距少 1px，從外緣量起才是 4 的倍數。
- 兩個圖示會互換時用 `Curio.swap`，疊在同一格交叉淡化。整頁換色用 `Curio.reveal(按下的按鈕, 換色的函式)`。浮層要讓後面那一塊跟著縮小時用 `Curio.recede`，由使用的人寫 `recede="main"` 指定；縮放會讓那一塊裡固定定位的頂欄跑位，玻璃的模糊也會失效。
- 要跟伺服器同步的操作，先改畫面，再等 `el.save`；失敗時退回並說明原因，寫法參考 `effects/like.js`。
- 大小不能突然改變：
  - 錯誤、提示、每次長短不同的說明，用 `Curio.room(this, 節點, ...可能的句子)` 先留好最長那句的高度。
  - 該展開的，外框會自己滑過去，底層已經處理，不用另外寫。
  - 選中的字要變粗時用 `-webkit-text-stroke:.35px`，不改 `font-weight`，寬度才不會變。
- 按鈕會換成更長的字時，在 `mount` 先呼叫 `Curio.steady(按鈕, '最長的那句')`。
- 陰影用 `--lift`、`--drop`、`--float`，都是多層疊加，不要自己寫單層陰影。
- 拖曳用 `Curio.drag`。元件佔滿畫面寬度時加 `hold: true`，手指按住 220 毫秒才開始拖，直接滑動仍然捲頁。
- 拖到一半元件被停用或變成唯讀時，拖曳當場結束，不再改值，也不發事件。放手才算數的不用處理，會照 `cancel` 回到拖之前；邊拖邊改值的給 `lock` 收掉拖曳中的樣子，值留在當下，沒有要收的就給空函式。不用 `Curio.drag` 而自己聽指標的，在 `pointerdown` 呼叫 `Curio.grip(節點, e.pointerId, 停手的函式)`。
- 能拖的都要有點的做法：`Curio.drag` 給 `tap`，搬東西的接 `Curio.mover`（點一下就出現一排搬動按鈕，按完焦點留在那一項），滑桿類點軌道直接到位。
- 拖曳要給 `cancel`：瀏覽器中途接手時回到按下前的樣子，不能當成放手。滑動關閉或換頁用 `Curio.swiped(距離, 速度)` 判斷，短距離快甩算數，最後往回甩就取消。
- 浮層用 `Curio.place`，會跟著頁面捲動；很高的浮層加 `data-fit`，放不下時往畫面裡移。不能蓋住按下的那一塊時加 `data-beside`，左右放得下就放旁邊；加 `data-above` 先放上方。貼著螢幕邊緣的東西加上 `--safe-t`、`--safe-r`、`--safe-b`、`--safe-l`，讓開瀏海與手勢區。
- 觸控裝置上輸入框的字級至少 16px，不然 iPhone 點下去會放大整頁。Enter 的作用跟平常不同時，在標籤寫 `enterkeyhint`。
- 分步驟的畫面用 `Curio.turn`，往前往後的方向、連按與焦點都處理好了。
- 卡號、電話、統一編號：顯示用 `Curio.digits`，整理使用者打的字用 `Curio.tidy`。
- 玻璃的折射用 `Curio.refract`，畫不出來或跟不上時會自己退回模糊；款式檔寫 `glass` 就會套用。
- 會捲動的地方不寫 `scrollbar-width: thin` 與 `scrollbar-color`，Chrome 看到就會忽略底層的細捲軸 `::-webkit-scrollbar`；要藏起捲軸才寫 `scrollbar-width: none`。
- 名稱後面的數量另外包一層 `<span>`，給底色、小 2px、等寬數字，跟名稱隔 8px。
- 能按的東西要有底、框或底線；只有圖示的 `.x` 單獨放著時補上框線。
- 選中的樣子和滑過的樣子會同時出現：`:hover` 的底色要排除選中的，寫死的深色底要用 `light-dark()`。
- 排成等寬格子的清單用 `this.even(格子, 最小寬度)` 分欄，最後一列才不會只剩一個。
- 日期用 `Curio.dates`：`read` 看懂使用者打的字，`iso` 轉成 `2027-01-05`，`wall` 把某個時區的當地時間換成時刻；時間用 `time` 看懂、`clock` 寫成 12 或 24 小時制。只有日期的值不經過 `toISOString`，換時區打開才不會差一天。
- 日曆、時間選擇器可以放進別的元件，不要另外畫一份；日曆加 `flat` 就沒有外框。
- 唯讀時還要能按的按鈕（換月份、翻頁）加 `data-see`。
- 著色器量距離用 `distance`，不寫 `acos(dot())` 與 `fwidth`：Windows 的 Direct3D 會算錯，測試環境看不出來。
- 影片與聲音用 `Curio.buffering` 顯示在等資料。
- 東西從哪來、往哪去，要看得出來：面板從按鈕或卡片長出來用 `Curio.morph`，清單換順序用 `Curio.shift`，圖表換資料用 `Curio.flow`。三個都能中途折返，鍵盤觸發或減少動態時直接到位，不用另外處理。
- SVG 會跟著容器縮小時，用 `Curio.legible(this, svg)`，字級寫 `calc(12px*var(--z,1))`。
- 使用者的資料長短不一定。名稱只能一行時加 `class="cut"`，放不下就用刪節號；圖片用 `Curio.pic`，會先佔位置、由模糊變清楚，讀不到時顯示說明與重試，並加上很淡的內框（去背圖與 logo 給 `clear: true`）；SVG 裡的字用 `Curio.clip` 截短。清單用編號認每一筆，不要用名稱當鍵。
- 刪東西用 `Curio.undos(this, 按鈕要放的節點, 說明換字的函式)`，連刪幾筆都救得回原位，放回來的用 `Curio.found` 亮一下；救不回來的用 `Curio.sure` 寫明後果，會連帶刪掉別的東西就給 `match`，要輸入名稱才會執行。
- 鍵盤刪掉一筆時，拿掉節點之前先呼叫 `Curio.pass(this, 那一筆, '同一顆按鈕的選擇器', { undo, title })`，焦點會移到下一筆、復原或標題。展開才出現的區塊，`visibility` 只在收起時加過渡，焦點才移得過去。
- 篩選、排序、頁碼這類「看到哪裡」的狀態用 `Curio.addr` 寫進網址，使用的人寫 `url="名稱"` 才會動；可能有個資的不寫。
- `disabled`、`why`（停用或唯讀的原因）、`readonly` 由底層處理，每個元件都有。元件自己的 `props` 寫了 `disabled` 就要自己停用。送出鈕不因為沒填完而停用。
- 等待用 `Curio.waiting(this, 節點, '正在上傳 3 張')`，花掉的時間用 `Curio.lasted(毫秒)`，全庫寫法才會一致。
- 按鈕的顏色、陰影、縮放在 180 毫秒內完成。用 `Curio.keyed()` 判斷是不是鍵盤觸發，是的話直接到位；`Curio.place` 與 `Curio.morph` 已經處理好。
- 對話框關到一半還蓋著頁面時，用 `Curio.thru` 讓點擊傳到後面；`Curio.morph` 已經內建。
- `Curio.loop` 的函式在畫面不動時回傳 `false` 就會停，使用者操作時呼叫 `this.anim.wake()` 再動起來。
- 掛在 `window`、元件外層或 `this.root` 上的監聽用 `this.listen`，換資料重畫時才會收掉。等非同步結果時，回來先確認畫面還是同一份，例如 `this.$('.L') === box`。
- 元件從頁面拿掉再放回去會重新 `mount`，記在 `this` 上用來比對的舊值要在 `mount` 開頭清掉。
- 會跟著時間變的字用 `Curio.beat(this, 函式)`：整頁共用一個計時器，函式回傳還有幾毫秒會變，分頁藏起來時停下。不要各自開 `setInterval`。
- 圖表的數字用 `Curio.num` 與 `Curio.short`，刻度用 `Curio.ticks`。資料先過 `Curio.nums`，空的變成 `null`，不當成 0；`Curio.runs` 分成一段一段來畫，`Curio.holes` 是中間缺掉的地方，鋪 `--miss` 斜線。
- 一列只有一個去處時用 `Curio.lane(清單, 列, 主要連結)`，整列都能點，選字、列裡的按鈕、Ctrl 與中鍵都處理好了。
- 對話框裡還有下一步時用 `Curio.pages` 在同一個框裡換頁，不再開第二個；`Curio.guard` 問「還沒存，要放棄嗎」，`Curio.escape` 處理 Esc。`Curio.sure` 在對話框裡會自己蓋在同一個框上。
- 從照片取色用 `Curio.photo`。
- 一段一段寫出來的回答用 `Curio.writer`。自己寫入文字的容器加 `data-live`，裡面的字才不會回頭換行；輸入框與 `contenteditable` 由底層處理。
- 中英文之間的空隙由瀏覽器加，文字裡不用自己打空格；會跳動的數字加 `num`，寬度才不會變。
- 使用者的資料放進 HTML 前一律經過 `Curio.esc`，數字也要。顏色用 `Curio.tone(值, 預設)`，連結用 `Curio.link(網址)`，不能用的值會換掉。
- 顏色都要有深淺兩種：先用共用變數（`--ink`、`--mu`、`--sf`、`--tip`、`--tint`、`--well`、`--ok`、`--warn`、`--bad`、`--sh1`～`--sh5`），沒有合適的才寫 `light-dark(淺色,深色)`。系統的「增加對比」也只換這些變數，用變數的元件不用另外處理。固定深色的場景與圖片上的控制列，在容器加 `color-scheme:dark;color:#fff`。畫布用 `Curio.light(this)` 判斷，換深淺時會呼叫元件的 `hue()`。
- 玻璃靠 `backdrop-filter` 模糊後面的內容。外層有 `filter`、`mask`、半透明的 `opacity` 或 `will-change` 時，模糊會失效。

## 新增一個元件

1. 一般元件放 `components/<名稱>.js`，用 `Curio.ui('<名稱>', { props, css, html, mount, update })`；特效放 `effects/<名稱>.js`，繼承 `Curio.Effect`。元件自己就是面板時，設 `solid: true`。
2. 檔案開頭用註解寫用法、資料格式與事件。
3. 在 `catalog.js` 加一筆，寫明俗稱（`aka`，中英文都要）、參數和 AI 提示詞，再把 id 排進最後面的 `KINDS`；會跟別的元件搞混時，在 `rules/picks.js` 加一筆情境。一般元件要加 `dir: 'components'`；裡面用到別的元件時寫 `with: ['calendar']`，要展示別的元件加上它時寫 `demo: 'calendar festival'`。
4. 執行 `uv run python tools/sizes.py` 重量元件牆的大小。填滿整格的場景在 `wall.js` 的 `fill` 寫高度；想讓人一打開就看到，把 id 加進 `first`；替還沒出現的東西留了位置、看起來沒置中的，在 `nudge` 寫要挪幾像素。圖塊不能用 `zoom` 或 `scale` 縮小，浮層和拖曳的位置會對不上。
5. 在 `tests/test_interact.py` 加操作測試；能換資料的元件，在 `tests/test_data.py` 的 `CASES` 加一筆，壓力測試會用同一筆灌最糟的資料；圖表在 `tests/test_charts*.py` 檢查有沒有畫對。

可以輸入的元件要寫 `form: el => 目前的值`，放進 `<form>` 就會送出；值有問題時在 `mount` 裡設 `this.flaw = () => 原因`；值不只存在 `value` 屬性時，再設 `this.fill = 值 => 畫面換成這個值`。加一筆到 `tests/test_forms.py` 的 `CASES`。

輸入框的 `keydown` 先用 `Curio.typing(e)` 判斷是不是在組字，選字的 Enter 才不會被當成送出。

示範內容寫成預設值（`this.items || [...]`），不要寫死。`html` 需要用到資料時寫成函式 `el => '...'`。

`items`、`data`、`labels`、`text` 是保留的屬性，元件內部不要拿來存別的東西。屬性名稱不要用瀏覽器內建的，例如 `title`、`lang`、`before`、`after`。

圖示可以寫名字，清單在 `effects/core.js` 的 `GLYPH`，或給 24×24 的 SVG path。箭頭這類不對稱的圖形，重心的校正值寫在同一處的 `NUDGE`，不要在元件裡各自調。

## 新增一款外觀

行為（鍵盤、載入、防連點、無障礙）寫在元件裡，外觀各自一個檔案。

1. 複製 `looks/<元件>/` 裡最接近的一款，用 `Curio.look('<元件>', '<款式>', { name, note, bg, prompt, css })` 註冊。`css` 要涵蓋平時、滑過、按下、聚焦、停用、載入六種狀態，數值參考 `styles/parts.md`。
2. 每款要有自己的結構與手感，不能只換顏色。滑過效果包在 `@media (hover: hover)` 裡；按下與放開用 `transition`，中途才打斷得了。
3. 變數名避開共用底層用掉的 `--ink`、`--on`、`--ac`、`--mu`、`--ln`、`--sf` 等，清單在 `components/ui.js` 開頭。
4. 把檔名加進 `looks/index.js` 該區的 `looks`。要開新的一區，再填示範、用法與調整項目，欄位說明在檔案開頭。

元件要支援款式時，`html` 依 `el.skin` 輸出給款式用的結構，並在 `css` 寫好排版骨架。開關、滑桿、進度的位置放在 `--at`（0～1）：拖動時由元件寫入，平時由款式訂過渡。

桌曆的款式不寫 `css`，改寫頁面、紙背、底座與線圈四段 SVG，欄位說明在 `components/deskcal.js` 的「一款外觀」。這一區在 `looks/index.js` 標了 `solo`，不會出現在整套風格裡。

## 新增一種設計風格

在 `styles/styles.js` 照現有格式寫一筆 `add({...})`，並在同檔案的 `TK` 補上底色、面板、文字、次要文字、主色、主色上的字、圓角和標題字型。插圖只畫原創的簡單圖形，不畫現有作品的角色或畫面。

同檔案的 `USE` 寫明屬於哪一種用途，收藏頁依這個篩選。

名稱、示範文案和說明，加入前要跟參考來源逐句比對，不能有相同的句子或標題。

10 類元件的外觀數值一併寫進 `styles/parts.md`。

## 新增一條規範

1. 在 `rules/rules.js` 加一筆：`say` 寫規則，能寫數字就寫數字；`why` 寫理由；`uses` 列出照做的元件。
2. 在 `rules/demos.js` 加同名的示範。只差「沒做／有做」這一件事，要能實際操作，用 `:host([data-on])` 或 `on()` 區分。同一檔案的 `S` 也加一筆：`[沒做時的說明, 有做時的說明, 自動示範]`，自動示範是 `async p => {...}`，用 `p.click`、`p.wait` 演一次差別。
3. 在 `tests/test_rules.py` 加 `test_<id>`，兩種狀態都操作一次，確認「有做」符合規則寫的數字。

自動檢查量到不符合時，先改元件。確定不該照規則的，在 `rules/exempt.js` 加一筆並寫明理由；之後不再需要的例外，測試會要求刪掉。

## 圖示與截圖

| 改了什麼 | 執行 |
|---|---|
| `brand/` 的圖示或社群圖 | `uv run python tools/brand.py` |
| README 用到的畫面 | `uv run python tools/screenshots.py` |

## 測試

需要 [uv](https://docs.astral.sh/uv/) 與 Node.js，版本寫在 `.python-version` 與 `.node-version`，CI 讀同一份：

```
uv sync
npm ci
uv run playwright install chromium
uv run pytest -n auto
```

| 檔案 | 檢查 |
|---|---|
| `test_smoke.py` | 整頁捲過每個元件：載入錯誤、版面溢出、無障礙 |
| `test_interact.py` | 用滑鼠與鍵盤實際操作 |
| `test_forms.py` | 放進 `<form>`：送出的值、必填、重設、停用、標籤 |
| `test_layout.py` | 窄容器與靜止預覽的版面 |
| `test_browse.py` | 收藏頁：元件牆不留洞、洗牌、搜尋、分類、直接玩、直接複製、各種寬度與網址 |
| `test_dates.py` | 日期輸入、日期時間、選星期：看得懂的寫法、閏年與跨年、時區與夏令時間 |
| `test_agenda.py` | 行程檢視：排版、拖曳、鍵盤、跨日與時區、存檔失敗退回 |
| `test_everyday.py` | 欄位列、通知中心、QR code、一維條碼（用解碼讀回來） |
| `test_focus.py` | 用鍵盤拿掉一筆後，焦點移到下一筆或復原，不掉回頁面最上層 |
| `test_firstline.py` | 勾選框、開關、標籤、數值對齊標題第一行，每款選項外觀也量 |
| `test_panzoom.py` | 平移縮放：以游標與手指為中心、拖不出邊界、不攔住捲頁、換圖與隱藏時留在原處 |
| `test_photos.py` | 全白、全黑的照片邊緣看得出來，圓角貼合，去背圖不加框 |
| `test_typing.py` | 邊寫邊出字與打字：已經出現的字不換到別行 |
| `test_editor.py` | 富文字編輯器：快捷寫法、工具列、注音組字、貼上清理、圖片、復原、Markdown 來回 |
| `test_deskcal.py` | 桌曆：手勢、連翻、跨年與閏年、農曆、減少動態、離開畫面就停 |
| `test_life.py` | 生活與影音：選座位、票卡夾、簽名、影音播放 |
| `test_play.py` | 特效：鍵盤操作、減少動態的替代、沒在動就停止重畫 |
| `test_desk.py` | 後台與資料：關係圖、裁剪、桑基圖、地球、圖表切換 |
| `test_ai.py` | AI 工作介面：並行任務、排隊、串到一半的 Markdown、錄音 |
| `test_gallery.py` | 收藏頁：規範切換看得出差別、自動示範、導覽與數量的樣式、圖塊跟著內容長高、分類頁不空一整欄、浮層貼著按鈕 |
| `test_light.py` | 深淺色：文字與圖示對比、貼到全白或全黑的頁面、畫布跟著換、記得選了哪一個 |
| `test_palettes.py` | 配色與色階：對比、套用與還原 |
| `test_recipes.py` | 動效與版面配方：範例跑得起來、不撐寬頁面 |
| `test_hands.py` | 用滑鼠操作後的樣子：選中又滑到、拖起來、內容變少、重來一次 |
| `test_wrap.py` | 窄寬度下按鈕、數字與單位不折行 |
| `test_morph.py` | 面板從來源長出來、縮回去：位置、中途折返、焦點、減少動態 |
| `test_details.py` | 高級感細節：失敗退回、飛進購物車、背景後退、換色擴散、頭像攤開 |
| `test_rule_check.py` | 把每個元件與每款外觀畫出來量：圓角同心、間距、觸控區、數字等寬、中文排版、按鈕換字不變寬 |
| `test_jump.py` | 按每顆按鈕、滑過去，大小都不能突然改變 |
| `test_still.py` | 錯誤訊息、慢速載入、打開對話框時，其他東西不移位 |
| `test_taps.py` | 不用拖也做得到：點一下出現搬動按鈕、點軌道到位、焦點與唸出的位置 |
| `test_gesture.py` | 快甩、往回甩、瀏覽器中途接手、拖到一半被停用或變成唯讀 |
| `test_mobile.py` | 輸入框不放大整頁、鍵盤的確認鍵、讓開手勢區 |
| `test_shared.py` | 按下縮放、換步驟、圖片載入、圖示重心、長號碼、找游標 |
| `test_trouble.py` | 閒置登出、權限被擋、離線排隊、重試、打錯字、緩衝 |
| `test_scenes.py` | 側欄即時資訊、照片融成漸層、繳帳單、玻璃折射，對比用截圖的像素量 |
| `test_agentwork.py` | 核准、計畫、變更紀錄、放手程度、上下文、離開期間 |
| `test_states.py` | 每個表單元件的唯讀、停用原因；連刪幾筆都救得回來 |
| `test_systems.py` | 刪除分級、送出前確認、寫進網址、表格的密度與選取範圍、訊息選擇、用症狀找改法 |
| `test_page_check.py` | 整頁檢查抓得到、不誤報；用途、資料量與風格紀錄 |
| `test_stress.py` | 每個元件灌最糟的資料：超長英文、空白、負數、破圖、一千筆 |
| `test_edge.py` | 惡意字串不會執行、拿掉再放回去不變、連點與中途換資料、不動時停止重畫 |
| `test_redraw.py` | 換資料重畫後不留下舊的監聽，沒做完的舊動作不寫進新內容 |
| `test_interrupt.py` | 開到一半按 Esc、一秒內切五次、關閉途中點後面 |
| `test_timing.py` | 按鈕、選單、對話框的動畫時間，鍵盤打開的不播 |
| `test_release.py` | 發布用的 zip：解壓到別的地方、用 Python 3.10，每個指令都能跑 |
| `test_skill.py` | 產生出來的 skill：情境對照表、說明與指令 |
| `test_keep.py` | 改版前後比對：少了、改了、數字換了主人、收起來與畫成圖的都說得對，同一頁不誤報 |
| `test_rules.py` | 規範：每條示範實際操作，沒做與有做要量得出差別 |
| `test_data.py` | 換成別的資料後示範字消失、特殊字元有跳脫 |
| `test_looks*.py` | 款式各區的尺寸、狀態回饋、操作、鍵盤與無障礙 |
| `test_charts*.py` | 圖表有沒有畫對：寬度、高度、角度、刻度，以及負數、空資料與大數字 |
| `test_examples.py` | 整頁範例的版面、換資料、匯出與無障礙 |
| `test_admin.py` | 密集後台範例：一個畫面看得完、線只有一條、左緣對齊、總計跟著篩選 |
| `test_touch.py` | 用手指手勢：頁面捲得動、長按能拖 |
| `test_changed.py` | `--changed` 有沒有挑對測試 |

`-n auto` 在本機開到核心數的 1.5 倍，CI 照核心數。要同時做別的事時改用 `-n 4`。

平常改元件，只跑受影響的測試：

```
uv run pytest -n auto --changed
```

- 每個測試通過或略過時，會記下它讀過的檔案當時的內容，存在 `.pytest_cache`。之後只跑內容有變的測試，通過之後就不再跑。
- 沒有紀錄的新測試、上次沒通過的測試一定跑。第一次還沒有紀錄，會跑全部。
- 會另開程序的測試看不出讀了什麼，專案裡任何檔案改了都會跑。
- 改到每個元件都用的 `effects/core.js`、`components/ui.js` 時，幾乎等於跑全部。
- 可以搭配 `-k`、`--part`，不能搭配 `--times`。
- CI 一律跑全部。

只跑一個元件：`uv run pytest -k kanban`。拆開跑：`uv run pytest -n auto --part 1/4`，CI 用四台機器各跑一份。時好時壞的測試連跑 20 次：`uv run pytest -k peel_regrab --times 20`，在 GitHub 上是 `gh workflow run ci.yml -f only=peel_regrab -f times=20`。

改了 `skill/` 或 `rules/picks.js`，用固定的題目比較有沒有變好。每一題會開兩次 claude，會花用量：

```
uv run python tools/eval_skill.py --only 訂單後台 咖啡新品
uv run python tools/eval_skill.py --mode with --against dist/eval/<上一次>
```

結果在 `dist/eval/`，截圖並排。沒有比上一次好，就把改動退回去。

## README

`README.md` 是英文，`README.zh-TW.md` 是繁體中文，改一份時同步另一份。

## 發布

推送到 `main` 後，CI 通過才會部署收藏頁。

推送 `v1.2.3` 格式的標籤後，GitHub Actions 會跑測試，並用 `tools/pack-skill.sh` 把 skill 打包成 `curiobox-skill-v1.2.3.zip` 放進 Release。安裝程式依賴這個檔名與最上層的 `curiobox/`。
