---
name: curiobox
description: 使用者自己的元件庫 curiobox（原生網頁元件、設計風格、配色、動效與版面配方）。只要是在做網頁、介面、儀表板、後台、表單、AI 對話介面、動效，或提到「我的元件庫」「curiobox」「curio-」「毛玻璃」「設計風格」「配色」「套某某風格」，都先用這個 skill 挑現成元件和風格，再決定要不要自己寫。也用在改善、重新設計已經有的頁面，以及新增或修改元件庫裡的元件與風格。
---

# curiobox

使用者自己維護的元件庫。元件是原生 Web Components，標籤是 `<curio-名稱>`，沒有外部依賴、不用建置，放進任何框架都能用。先從這裡挑，挑不到再自己寫，這樣作品之間的手感才一致，已經處理好的鍵盤操作和手機手勢也不會重做。

這份 skill 的版本是 {{版本}}。指令需要 Python 3.10 以上，只用標準函式庫；`check` 與 `keep` 另外需要電腦上有 Chrome、Edge 或 Chromium。

元件庫放在 `library/`。使用者手邊若有更新的專案資料夾，以那份為準：指令加 `--lib <資料夾>`。

## 先看適不適合

這幾種情況不要用這裡的元件，直接裝成熟的套件，並告訴使用者原因：

- **上萬筆的表格**：需要虛擬捲動、凍結欄位、欄位分組時，用專門的表格套件。這裡的 `datatable` 適合幾百筆以內；只是要捲很長的名單，可以用 `longlist`。
- **跨容器拖曳**：從一個清單拖到另一個不相干的清單、巢狀拖放、拖到畫布上，用 dnd-kit 這類拖放套件。同一份清單排序用 `sortable`，看板用 `kanban`。
- **複雜圖表**：雙軸、對數軸、K 線、地理投影、十條以上的線，用專門的圖表套件。這裡的圖表負責一眼看懂的那幾種。
- **專案已經有自己的元件庫**：照專案的，不要混用兩套手感；可以只借規範和動效配方。

## 先決定這一頁是哪一種

說服、操作、閱讀、體驗，四種頁面的首屏、風格與動效都不一樣。先選一種，再挑元件；混在一起時，照使用者打開這一頁要做的第一件事決定。

{{用途}}

選定用途後執行 `python3 scripts/curiobox.py recent --for 操作`：同一個專案用過的風格會叫你沿用；新的專案會列出最近用過的，並建議一組至少兩樣不同的。使用者有指定風格、配色或排法時，一律照指定的。

## 流程

0. **先對情境**：不確定要用哪一個時，看下面的「選哪一個」，或執行 `python3 scripts/curiobox.py pick 日期`。

1. **找元件**：頁面上每一塊有行為的東西（選單、分頁、篩選、表格、對話框、日期、上傳、輸入框）先各找一次，找得到就用，不要自己重寫；只有單純的文字、圖片與排版才手寫。`python3 scripts/curiobox.py search 選單 表單`。中文關鍵字可以給多個，不給就列出全部。使用者說的是感覺（「很擠」「沒重點」「像 AI 做的」）時，照樣拿去搜，會給一到三個改法和相關規範。英文術語（scrim、bento grid、chips）也直接搜，會說明對應的元件或配方。
2. **看用法**：`python3 scripts/curiobox.py info select table`。會列出屬性、事件、資料格式。不要憑印象猜屬性名稱。
3. **挑款式**：`python3 scripts/curiobox.py look button` 列出同一個元件的多款外觀。有款式的元件：button、switch、slider、progress、menu、tabs、choice、field、card、notice；同名款式是同一套風格，可以整組一起用。`deskcal` 也有款式，但自成一組，不跟其他元件配套。先挑和專案最接近的，再改那個款式檔的顏色與圓角；行為不用動。用法是 `<curio-button look="industrial">`，取出時寫 `button:industrial`。
4. **取出檔案**：
   - 一般專案：`python3 scripts/curiobox.py copy select table button:industrial --to <專案資料夾>`
   - 單一 HTML 檔：`python3 scripts/curiobox.py bundle select table --out curio.js`，把整份內容貼進 `<script>`。
   兩種都會自動帶上共用檔，`copy` 會印出載入順序，第一行是頁面的明暗，要一起貼；深色頁加 `--scheme dark`，跟著系統寫 `--scheme "light dark"`。專案裡已經有內容不同的同名檔案時會停下來列出來：先看那些檔案有沒有專案自己的修改，問過使用者再加 `--force`。
5. **選風格**（使用者有指定，或整頁還沒定調時）：`python3 scripts/curiobox.py style` 列出全部，`style swiss` 看配色、手法、該避開的做法與 CSS。
   只想換顏色、不換長相：`python3 scripts/curiobox.py palette` 列出配色，`palette cobalt` 印出整頁要貼的 CSS，深淺都有。使用者給了主色時，`node scripts/ramp.mjs '#2f6fe4'` 算出 11 階，標明哪幾階能當文字，以及淺色與深色頁各把哪一階用在頁底、元件底、滑過、選中、邊框、實色、文字；照著用，不要自己猜。使用者想用照片的顏色時，用 `palette` 元件取色，複製出來的格式可以直接貼進 `palettes.js`。
6. **找動效**（元件庫沒有、但需要某個動作時）：`python3 scripts/curiobox.py motion 捲動` 找配方，`motion pin-scrub` 看全文。`motion layout` 是版面排法：便當盒、瀑布流、蜂窩，各寫了適合放什麼。標了「已有元件」的先用元件。
7. **打開來看**：在電腦、平板（768px）與手機寬度各看一次，實際點過，再交付。能在頁面裡執行 JS 時，載入 `library/rules/rules.js` 與 `library/rules/check.js`，再執行 `ruleCheck()`，會列出圓角、間距、觸控區、數字寬度不符合規則的元素；`await ruleSteady()` 會按下每一顆按鈕，看換字時寬度有沒有變，只在測試資料上用。
8. **檢查整頁**：`python3 scripts/curiobox.py check 頁面.html`。在 320px 寬打開頁面（放在指定寬度的框裡量，媒體查詢也照這個寬度），找沒換掉的示範內容、對比不足、橫向捲動、卡片包卡片、標題跳級、搶眼特效太多、停用沒說原因、自動存與按鈕存混用、整排按鈕只有字、字級超過六種、置中的標題有句號、對話框裡又放對話框、同一層的間距不一樣、左緣差 1 到 3px、用 Tab 走到的位置被貼住的頂列或底列蓋住、捲動時掉格；再換成 1280px 看字級，以及宣傳頁有沒有連三段同一種排法。每條說明在哪裡、怎麼改。電腦正在忙時，捲動那一項只註明不準，不算沒過。整頁捲得越長跑越久，約 10 到 30 秒。頁面引用上層資料夾的檔案時加 `--root <網站根目錄>`。它只回報，改完再跑一次到沒有為止；真的要留的，向使用者說明原因。不要掛成每次結束自動執行。
9. **記下這次用了什麼**：`python3 scripts/curiobox.py remember --style swiss --palette graphite --hero '左邊清單、右邊細節'`。只記名稱，放在使用者家目錄，跨專案共用；`--hero` 用上面列的說法。
10. **收尾**：看下面的「把使用者的糾正變成規則」。

## 改舊頁

使用者給的是已經有的頁面時，照這個順序，不要一打開就重寫：

1. **先拍下現在的樣子**：電腦、平板與手機寬度各一張，之後要拿來對照。另存一份舊頁面，用 `python3 scripts/curiobox.py keep 舊.html` 列出它的文字、數字、日期、連結與欄位；看起來本來就有錯的，列給使用者看，不自己改。
2. **列問題並排輕重**：先跑 `python3 scripts/curiobox.py check 頁面.html`，再自己用過一遍。分三級：做不到事情的（按不到、看不清楚、手機撐破）、容易做錯的（主次不分、狀態看不出來）、只是不好看的。列給使用者看，寫出你打算改哪幾項。
3. **先改共用的**：字級、間距、顏色、圓角改成幾個變數，全站一起變。很多單一元件的問題到這一步就不見了。
4. **再改單一元件**：從最重的那一級開始，找得到現成元件就換掉，一次換一個，換完馬上操作一次。
5. **核對內容**：`python3 scripts/curiobox.py keep 舊.html 新.html` 比對兩頁，列出少了、改了、數字換了主人、要點開才看得到的。少了與換了主人的都要改回來；「請自己確認」的（例如數字畫成圖），逐項看過再告訴使用者。
6. **交出改前改後**：同樣的寬度、同樣的資料，截圖並排；每個大改動寫一句理由，沒改的問題也列出來。

原有的功能、網址、文案、埋點與品牌（標誌、主色、字型）不動。要拿掉功能，或覺得品牌色對比不夠時，先問使用者。

## 選哪一個

元件很多，名字看起來都可以。照要做的事選，不要照長相選。

{{情境}}

## 要不要跳訊息

先問要不要顯示，再問用哪一種。`python3 scripts/curiobox.py tell --mine --act --later` 會直接回答；四個旗標是：畫面上已經看得到結果，又不必給復原鈕（`--seen`）、是剛才的動作造成的（`--mine`）、需要處理（`--act`）、可以晚點再看（`--later`；現在不說會影響他接下來要做的事，就不能晚點）。

{{訊息}}

訊息上有按鈕時，消失之後別的地方還要找得到同一個動作。

## 使用者說的感覺

使用者很少說「間距不對」，會說「很擠」。先照這張表改，不要用加特效來回應。

{{症狀}}

## 圖表放得下多少資料

先數有幾筆，再決定用哪種圖。`python3 scripts/curiobox.py fit donut 8` 會說能不能用、改用什麼。換了圖要告訴使用者原因。

{{資料量}}

## 接上真的資料

所有元件都能直接換資料，不用改檔案。不給資料就會顯示示範內容（「觀測站」「小安」之類），放進使用者的頁面前一定要換掉。格式看 `info` 的第一行說明和「預設值」。

隨時都可以設定，設完自動重畫：

```js
const t = document.querySelector('curio-kanban');
t.items = [['要做', ['改登入頁']], ['進行中', [], 3], ['完成', []]];
t.addEventListener('move', e => console.log(e.detail));
```

不想寫 JS 時，直接寫在標籤裡，鍵名用 `items`、`data`、`labels`、`text`：

```html
<curio-sidebar><script type="application/json">{ "items": [["首頁", "home"], ["訂單", "cart", 3]] }</script></curio-sidebar>
```

放進 `<form>` 時，加上 `name` 就會跟著送出，必填寫 `required`，`<label for>`、`fieldset disabled` 與重設按鈕都有作用：

```html
<form action="/orders" method="post">
  <curio-select name="slot" label="配送時段" options="上午,下午,晚上" required></curio-select>
  <curio-daterange name="stay" value="2030/1/2到2030/1/5"></curio-daterange>
  <curio-button type="submit">送出</curio-button>
</form>
```

- 每個元件都能寫 `disabled why="先選日期，時段才會打開"`：原因顯示在下面，鍵盤停得到。只是還沒填完就不要停用，讓人按了再指出哪裡要改；沒有權限的動作直接不放。
- 表單元件都能寫 `readonly`（也可以加 `why`）：看得清楚、可以複製，照樣送出。整頁都不能改時直接用文字顯示，不要排一整列唯讀的輸入框。
- `tabs`、`pager`、`filter`、`datatable` 加 `url="名稱"`，選了什麼就寫進網址，重新整理、上一頁、把連結傳給別人都一樣；預設不寫。`datatable` 的搜尋字可能有個資，另外加 `url-find` 才會寫。
- 刪除分三級：`confirm` 與 `datatable` 能復原的直接刪，救不回來的寫明後果再問一次，會連帶刪掉別的東西就要輸入名稱（`datatable` 用 `risk="type"`，單一按鈕用 `dialog` 的 `match`）。
- 複選送出多筆同名的值。日期範圍、數值範圍這類有好幾個值的，用底線接在後面：`stay_from`、`stay_to`、`price_low`、`price_high`。
- 目前的值用 `el.value` 讀寫，範圍類是物件，例如 `{ from: '2030-01-02', to: '2030-01-05' }`。放進表單又沒給值時就是空的，不會送出示範內容。下拉選單的「不指定」與「請選擇」開頭的選項算沒填。格式不對（算式不完整、驗證碼少幾位）也會擋下送出，並說明原因。

- 改資料要重新指定整份（`el.items = [...]`）。直接 `el.items.push()` 不會重畫。重畫會回到初始狀態，所以拖曳、勾選之後的結果要從事件存下來。
- 圖示寫名字：`home`、`grid`、`folder`、`chat`、`settings`、`search`、`plus`、`user`、`bell`、`mail`、`image`、`music`、`camera`、`mic`、`link`、`edit`、`trash`、`copy`、`save`、`open`、`undo`、`download`、`upload`、`bookmark`、`star`、`heart`、`calendar`、`chart`、`check`、`file`、`cart`、`info`、`dot`、`sun`、`moon`、`play`、`pause`、`prev`、`next`、`left`、`right`、`up`、`down`、`close`、`refresh`。沒有合適的就給 24×24 的 SVG path。
- 圖片欄位給網址；留空會顯示替代圖，正式頁面要補上真的圖。也可以給 `{ src, small, w, h, color }`：`w`、`h` 先佔好位置，`small` 是模糊的小圖，圖片慢慢載到時才不會跳。
- `audio`、`video`、`crop` 要給 `src`；`upload`、`message` 要設 `el.task`；`voice` 要自己接麥克風，把音量寫進 `el.level`。沒接的時候是模擬的，不能當成真的功能交付。
- `like`、`cart`、`savestate` 的 `el.save` 接真的伺服器：先改畫面再送出，丟出錯誤就會退回；`new Error('已經賣完了')` 這種中文訊息會直接顯示給使用者看。
- 手機要貼滿螢幕時，`viewport` 加 `viewport-fit=cover`；`tabbar`、`dirtybar`、`toasts`、`speeddial` 加 `fixed` 會貼著螢幕邊緣並讓開手勢區。
- `dialog`、`sheet`、`drawer`、`expand` 加上 `recede="main"`，打開時頁面會退後一步。那一塊裡面有固定定位的頂欄或玻璃時不要用。
- 少數提示字、按鈕字仍是固定的（例如「拖動卡片，方向鍵也可以移」）。做完對照畫面看一遍，不合適再改檔案。

## 放對背景

一般元件是毛玻璃，背後要有光影或圖片才看得出質感，放在純黑或純白上會像一塊灰板。最簡單的背景：

```css
body{background:radial-gradient(60vw 40vw at 15% 0,#4b3fd6,transparent 65%),radial-gradient(50vw 40vw at 95% 30%,#1f6fb8,transparent 65%),#0c0d10;color:#f3f5f9}
```

- 頁面背景只在一個角落放光，正文底下保持平的，再疊很淡的雜訊，漸層才不會出現一圈圈的色階。配色的 CSS 已經這樣寫；要自己調，載入 `library/styles/palettes.js` 後呼叫 `backdrop({ bg: [淺, 深], glow: [淺, 深] }, { corner: 'left top', size: 62 })`，會傳回 `background` 的值。
- 元件有預設最大寬度（多半 340px）。要跟著欄位撐滿，在頁面 CSS 寫 `curio-select, curio-field { max-width: none }`，把用到的都列進去。
- 外層不要用 `filter`、`mask`、半透明 `opacity` 或 `will-change`，會讓模糊失效。
- 放進自己的面板時，標籤加 `plain`，拿掉元件自帶的玻璃底。
- 換色用 CSS 變數，寫在 `:root`：`--curio-ink`、`--curio-muted`、`--curio-accent`、`--curio-on-accent`、`--curio-surface`、`--curio-surface-2`、`--curio-field`、`--curio-line`、`--curio-edge`、`--curio-pane`、`--curio-blur`、`--curio-danger`。
- 淺色頁面在 `:root` 寫 `--curio-scheme:light;color-scheme:light`，元件整套換成淺色；寫 `light dark` 跟著系統。頁面背景用很淡的色塊，例如 `radial-gradient(60vw 40vw at 15% 0,#d9e4ff,transparent 65%),#eef1f7`。自己覆寫的顏色要兩種都給，寫成 `light-dark(淺色,深色)`。款式（`look`）自帶顏色，不跟著換；淺色頁面用 `porcelain`、`swiss`、`concrete`、`washi` 這幾款。
- 特效類（`library/effects/`）的顏色不讀這些變數，要用各自的屬性調。

風格和元件是兩件事：元件預設是毛玻璃，選了別的風格時，用上面的變數把顏色調過去。底色是淺的風格先把 `--curio-scheme` 設成 `light`；差太多就改用風格的 CSS 自己寫簡單元件，不要硬套。

## 排版

做儀表板、後台或整頁版面時，先讀 `layout.md`：間距、圓角、顏色、圖示、資料，照順序一次只修一件。使用者說畫面「很平」「像 AI 做的」，也從這裡開始查，不要先加特效。

中文字型一整套有好幾 MB，預設用系統字型。一定要用特別的字型時，只切出用到的字；語言切換鈕上的「日」「한」這種單一個字，用系統字型或 SVG。

## 動效怎麼挑

`motion/` 是 curiobox 自寫的原生 HTML/CSS/JS 動效與版面配方，零外部依賴。查到之後可以直接貼進任何網頁專案，並搭配 `prefers-reduced-motion` 降級。

挑手勢時想使用者本來就在做什麼：過程和變化用捲動推進，物件轉動就直接用手轉那個物件，幾選一就按下去。滑桿只用來調數量，拿來轉東西或播動畫，會被當成進度條而沒人碰。細節看 `library/motion/principles.md`。

一個畫面只留一個主角動作，其他安靜。每加一個效果先問：拿掉它，意思、狀態或品牌感會不會少？不會就拿掉。

## 使用者定下的規則

自己寫新東西時也照做。`python3 scripts/curiobox.py rule 圓角` 看某一條的理由，以及哪些元件已經照做、可以直接拿來用。

{{規範}}

### 不要有 AI 味

交出去之前逐條看一次，中了就改掉：

| 看到這個 | 改成 |
|---|---|
| 藍紫漸層底 | 中性的底色，只在一個角落放一點光；主色只給按鈕和狀態 |
| 漸層字 | 單一顏色，用大小和粗細分輕重 |
| 到處發光 | 光只在操作的那一下出現，靜止時不發光 |
| 表情符號當圖示 | 同一套線條的 SVG 圖示，或乾脆不放 |
| 大寫、字距拉開的小標 | 拿掉；標題自己就說得清楚 |
| 三張一樣大的卡片 | 照重要性排大小，最重要的那個佔最多位置 |
| 假數字（10,000＋ 用戶、99.9%） | 用使用者給的資料；沒有就留空，並說明要填什麼 |
| 每一塊都包一層卡片 | 用間距分組，真的需要分開時才加框 |
| 提示框左邊一條彩色粗邊 | 淡底色加圖示與文字，四邊一樣粗；引用文字的左線可以留 |
| 每個圖示都墊一塊彩色底 | 同一個顏色的線條圖示；只有要分類時才用底色 |
| 說明文字把標題或按鈕再講一次 | 刪掉；只留格式要求、費用、期限、按下去的後果、為什麼要填 |
| 每一列都有彩色狀態標籤 | 正常的用一般文字，只有延誤、失敗、逾期才加底色 |

### 原則

- 陰影用多層疊加，不要單層。元件內用 `--lift`、`--drop`、`--float`。
- 動畫要說明一件事：東西從哪來、還剩多久、能不能反悔。純裝飾的只放背景和文字特效。
- 服務壞一部分時，壞掉的那塊用 `errorpage block` 說「暫時讀不到」，其他照常；整頁範例在 `library/examples/degraded.html`。
- 文字對比至少 4.5:1，狀態不只靠顏色，支援「減少動態效果」。
- 不抄別人的程式碼與素材，不畫現有作品的角色或商標。
- 介面文字用台灣繁體中文、全形標點。

## 把使用者的糾正變成規則

做完之後，回頭看這次對話裡使用者說過「不要這樣」、或自己動手改過的地方。

1. 只收使用者說過或改過的。沒人提過的「好習慣」不要加。
2. 逐條列出來，寫成一句做得到、看得出有沒有照做的話，附上使用者當時的原話。
3. 問使用者哪幾條要留下。沒有同意就不寫。
4. 同意的先想能不能用程式檢查：能的寫成專案的測試或檢查腳本，不能的才寫進專案的 `AGENTS.md` 或 `CLAUDE.md`。
5. 跟舊規則衝突時，兩條一起列出來，讓使用者選，不要自己蓋掉。

沒有任何糾正時，這一步直接跳過，不必說明。

## 節制

一頁裡會動的東西挑一兩個主角就好。`library/` 裡很多元件都很搶眼，全放上去會互相打架。

## 新增或修改元件、風格

先讀 `library/CONTRIBUTING.md` 的「共用規則」和「新增一個元件」，再找一個相近的元件當範本。改完在專案根目錄跑同一份文件「測試」列的指令。

skill 裡的 `library/` 是一份複本。改了元件庫之後，在專案根目錄執行 `node tools/build-skill.mjs`，重新產生這個 skill。
