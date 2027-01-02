// 規範的唯一來源：收藏頁的「規範」、skill 的規則清單與自動檢查（check.js）都讀這一份
// say 是規則本身，寫得出數字就寫數字；why 是理由；hint 是示範旁的提示；uses 是照做的元件；check 是自動檢查用的數值；base 是每一頁都要做到的
(() => {
  const RULES = [], kind = (name, list) => list.forEach(r => RULES.push({ kind: name, uses: '', ...r }));

  kind('版面', [
    { id: 'concentric', base: true, name: '內外圓角同心', say: '內圓角 = 外圓角 − 間距；算出來小於 4px 時用 4px。', why: '兩條弧共用一個圓心，轉角的留白才會一樣寬。', hint: '拉動間距', check: { min: 4, off: 1 } },
    { id: 'four', base: true, name: '間距是 4 的倍數', say: '間距只用 4 的倍數，常用 4、8、12、16、24；分隔線與圖表色塊之間的縫不算。', why: '左右兩欄各差一兩個像素時，看不出錯在哪，只覺得沒對齊。', hint: '按「量間距」', check: { step: 4 } },
    { id: 'group', base: true, name: '間距表示關係', say: '標籤離自己的欄位 8px，離下一組 24px 以上。', why: '距離一樣時，分不出標籤屬於上面還是下面那一欄。', hint: '看標籤像是誰的', uses: 'field settings address', check: { times: 2 } },
    { id: 'even', base: true, name: '同一層的間距一樣', say: '同一層的區塊用同一個間距，寫在外層的 gap。要分組時，組間至少是組內的兩倍，例如組內 8px、組間 24px。', why: '一段 24、一段 28，看不出是故意的，只覺得哪裡歪掉。', hint: '哪兩塊離得比較開？', uses: 'dash' },
    { id: 'edge', name: '照片加一圈很淡的內框', say: '照片用 outline: 1px solid 加 outline-offset: -1px，淺色頁用黑 10%，深色頁用白 10%，圓角跟外框一樣；不佔版面。去背圖、logo、連續的影格與化進背景的照片不加。', why: '白底的照片放在白頁上，看不出照片到哪裡結束。', hint: '哪一張看得到邊？', uses: 'cart masonry lightbox card avatars palette' },
    { id: 'firstline', base: true, name: '控制項對齊標題第一行', say: '標題有兩行，或下面還有說明時，旁邊的勾選框、開關、標籤、數值對齊標題第一行的中心，不對齊整塊的中間；同一列只用一種對法。頭像或圖示配兩行短字時可以置中。', why: '對齊整塊中間時，每一列的勾選框高低不一，掃過去要一直重新找位置。', hint: '拉窄，看勾選框停在哪', uses: 'check choice settings alerts ranklist plan', check: { off: 3 } },
    { id: 'align', base: true, name: '左緣只留一條線', say: '同一欄的左緣在同一條線上。看得見外框的（卡片、填滿的按鈕、輸入框、標籤），外框放在線上；看不見的（無框按鈕、單獨的圖示、滑過才出現底色的列），字或圖示放在線上，底色往外延伸，按得到的範圍仍有 44px。兩側沒有空間往外延伸時，改成標題跟著縮排。', why: '無框按鈕的內距看不見，照外框對齊，字就比標題縮進去一截，看起來像沒對準。', hint: '檔名跟標題對齊嗎？', uses: 'thread acl datatable' },
    { id: 'still', base: true, name: '內容不自己移位', say: '錯誤、提示、載入中的字先留好位置，出現前後高度差是 0；圖片先用長寬比佔位，頁面上的元件都載好才一起出現。看細節、換檢視時內容換在原地，外框高度不變；真的要展開就平順地長高。', why: '下面的按鈕往下跳一格，正要按的人就按錯了。', hint: '按送出，看按鈕有沒有跑掉', uses: 'field password cron' },
    { id: 'scroll', name: '捲軸退到旁邊', say: '細細一條、圓頭、沒有箭頭，滑過時變深；在圓角面板裡，頭尾讓開圓角。一塊裡面只有一層捲動，能換在原地或平順長高的，就不要冒出捲軸。', why: '系統的捲軸帶著箭頭和灰底，會把圓角切掉，看起來像破圖。', hint: '捲捲看', uses: 'scrollarea longlist datatable' },
    { id: 'footer', name: '頁尾也有主次', say: '頁尾只放一件最想讓人做的事，做成自己的一塊；連結各佔一列並寫一句說明；授權這類字最小，放最下面。', why: '按鈕和說明隨便排成一行，看起來像沒做完。', hint: '哪一個最重要？', uses: '' }
  ]);

  kind('按鈕與導覽', [
    { id: 'press', base: true, name: '看得出能按', say: '能按的東西要有底、框或底線，只有字不算。選中的用實色或浮起來，不能只把字加粗。主導覽和篩選要長得不一樣：導覽是一條凹槽，篩選是一個一個的小牌；後面還有的，邊緣淡出並放一個箭頭。', why: '看起來像說明文字的按鈕，沒有人會去按。', hint: '哪些能按？試著按按看', uses: 'segment tabs chipbar tabbar' },
    { id: 'touch', base: true, name: '按得到的範圍有 44px', say: '圖示可以小，能點的範圍至少 44 × 44px。', why: '手指比游標粗，範圍太小會一直落空。', hint: '點圖示的邊緣', uses: 'icons share datatable', check: { size: 44 } },
    { id: 'rowlink', base: true, name: '整列都能點', say: '一列只有一個去處時，整列都能點，不要只靠右邊的小連結。列裡另有按鈕或勾選框時，按它們不會觸發整列；拖著選字不算點；Ctrl 或中鍵能開新分頁；鍵盤走到一列只停一次。', why: '看起來是一整列，卻只有右邊兩個字能按，會一直點空。', hint: '點名字旁邊的空白', uses: 'datatable recap inbox' },
    { id: 'pad', name: '文字按鈕的左右留白是上下的兩倍', say: '文字按鈕左右留白是上下的兩倍；只放圖示的按鈕四邊相等。', why: '四邊一樣寬時，字會像是卡在框裡。', hint: '換幾種字數看看', uses: 'button' },
    { id: 'line', name: '分頁底線滑過去', say: '只有一條底線，換分頁時滑到新的位置。', why: '看得出往左還是往右，也更容易記住自己在第幾頁。', hint: '換分頁', uses: 'tabs' },
    { id: 'reason', base: true, name: '停用要說原因', say: '送出鈕不因為沒填完就停用，按了再指出哪裡要改。真的要停用時，旁邊寫原因和怎麼解除；沒有權限的動作不顯示，不是變灰。', why: '灰掉的按鈕不會說話，使用者只能猜少了什麼。', hint: '不填直接送出', uses: 'errors field button review' },
    { id: 'save', name: '自動存或按鈕存，選一種', say: '開關、分段、單選下拉改了就存；文字、勾選、多選用按鈕存。同一區只用一種，存不起來時內容留著。', why: '兩種混在一起時，分不清剛剛改的到底存了沒。', hint: '改兩樣東西，再按重新整理', uses: 'settings savestate dirtybar switch' }
  ]);

  kind('文字與數字', [
    { id: 'tabular', name: '跳動的數字要等寬', say: '會變的數字寫 font-variant-numeric: tabular-nums。', why: '每個數字寬度不同時，計時的字會左右抖。', hint: '按開始', uses: 'countdown counter kpi', check: { off: .5 } },
    { id: 'legible', base: true, name: '看到的字不小於 12px', say: '以畫面上的大小為準，縮小的圖表也算；要靠它做判斷的數字不小於 14px。', why: '樣式寫 12px，圖縮小後可能只剩 6px。', hint: '把圖縮小', uses: 'gauge funnel curve', check: { px: 12 } },
    { id: 'tally', base: true, name: '數量不跟名稱混在一起', say: '名稱後面的數量做成小標籤：有自己的底、字小 2px、等寬數字，跟名稱隔 8px。', why: '一樣的字連在一起時，「規範 45」會被讀成名稱的一部分。', hint: '哪些是名稱，哪些是數量？', uses: 'chipbar tabs kanban' },
    { id: 'exception', base: true, name: '狀態標籤只給例外', say: '清單裡大多數都正常時，正常的用一般文字帶過；只有延誤、失敗、逾期這些要處理的，才用有底色的標籤。真的要逐筆比對狀態時可以每筆都標，正常的用中性色。', why: '每一列都有彩色標籤，要處理的那兩筆就藏在裡面了。', hint: '哪一筆要處理？', uses: 'datatable' },
    { id: 'echo', base: true, name: '刪掉重複的說明', say: '說明文字只是把標題或按鈕再講一次，就刪掉。要留的是格式要求、費用、期限、按下去的後果，以及為什麼要填。', why: '每一欄都有說明，真正要看的那一句就沒人讀了。', hint: '哪一句是新的？', uses: 'field settings result' },
    { id: 'cjk', name: '中文排版', say: '標題用 text-wrap: balance，寫完不再變的內文用 pretty，並加 line-break: strict；內文一行 34 到 40 個字，寬度用 ic 當單位；中英文之間用 text-autospace: normal；標點全形，強調用粗細，不用斜體；置中的標題結尾不放句號，標題字距不縮。', why: '標題最後一行只剩一個字很難看；中文沒有斜體，瀏覽器硬拉出來的會變形；1ch 是數字 0 的寬度，換算成中文每種字型都不一樣；英文標題常用的 -0.03em 會讓中文擠在一起。', hint: '拉動寬度', uses: 'prose callout notice', check: { half: '[,;!?()]' } },
    { id: 'flow', base: true, name: '正在出現的字不回頭換行', say: '一段一段寫出來的回答、正在打字的欄位用 text-wrap-style: stable；標題才用 balance，寫完不再變的內文才用 pretty。', why: 'pretty 與 balance 每多一個字就把前面幾行重排一次，正在讀的字會跳到別行。', hint: '按重播，盯著第一行的行尾', uses: 'stream message editor' },
    { id: 'count', name: '數字滾到新的值', say: '數字改變時滾過去，600ms 內停下。', why: '看得出是變多還是變少，不用自己記住舊的數字。', hint: '換一個月', uses: 'counter kpi' },
    { id: 'decode', name: '換句子時一個字一個字解開', say: '只用在標題或一句話，600ms 內全部看得懂。', why: '換掉的文字會被注意到，又不需要整塊移動。', hint: '按下一句', uses: 'decode' }
  ]);

  kind('按下之後', [
    { id: 'optimistic', base: true, name: '先變色，再同步', say: '按下 100ms 內就變；背景再送出，失敗時退回並說明原因。', why: '等伺服器回應才變，會以為沒按到而再按一次。', hint: '按讚；也試試失敗', uses: 'like' },
    { id: 'steady', name: '按鈕換字，寬度不變', say: '載入中、完成這幾種文字疊在同一格，按鈕寬度取最長的。', why: '按鈕一縮，旁邊的東西跟著跑，下一下就按錯。', hint: '按儲存，看旁邊那顆', uses: 'button submit savestate seats', check: { off: .5 } },
    { id: 'submit', name: '載入圈畫成勾', say: '等待的圈直接收成勾，留在同一個位置。', why: '等待和結果是同一件事，不用重新找答案在哪。', hint: '按送出', uses: 'submit' },
    { id: 'swap', name: '圖示替換帶一點模糊', say: '兩個圖示疊在同一格，120ms 內交叉淡化，模糊最多 4px。', why: '直接換會閃一下，像畫面壞掉。', hint: '按複製', uses: 'copy submit icons' },
    { id: 'waiting', base: true, name: '等待要說在等什麼', say: '寫出正在做什麼；超過 2 秒加上「已 N 秒」，知道還要多久就寫「還要 N 秒」。AI、上傳、部署、儲存用同一種寫法。', why: '只有「載入中」時，分不清是慢還是當掉了。', hint: '按開始，等三秒', uses: 'savestate upload deploy think toolcard' },
    { id: 'shake', name: '輸入錯誤晃一下', say: '晃 300ms，同時寫出原因並選取舊的內容，直接重打就好。', why: '只變紅容易漏看，色弱的人也分不出來。', hint: '輸入四個數字', uses: 'otp password' },
    { id: 'cart', name: '加入購物車看得到結果', say: '商品縮小飛進購物車，600ms 內數字更新。', why: '眼睛跟著商品走，就知道東西去了哪裡。', hint: '按加入', uses: 'cart' }
  ]);

  kind('刪除、訊息與出錯', [
    { id: 'friction', base: true, name: '阻力跟著後果走', say: '能復原的直接做，再給「復原」，不問；救不回來的多一步，寫明後果；會連帶刪掉別的東西，要輸入名稱才能按。付款用滑動確認。換頁、關閉、返回不問，除非有還沒存的內容。', why: '每件事都問「確定嗎」，久了就會不看直接按。', hint: '三個動作都試試', uses: 'confirm dialog datatable dismiss hold slide' },
    { id: 'hold', name: '按住才做', say: '救不回來、又不想跳出視窗時用：按住 800ms 才做，途中放開就取消。會連帶刪掉別的東西時不用這個，改成輸入名稱。', why: '點錯一下不會出事，也不用再跳一個確認視窗。', hint: '點一下，再按住試試', uses: 'hold context' },
    { id: 'gap', name: '刪掉一筆，下面補上來', say: '下面的項目 300ms 內滑上來，不要瞬間跳。', why: '瞬間跳一格時，會以為刪錯了一筆。', hint: '刪掉中間那筆', uses: 'dismiss confirm' },
    { id: 'heir', base: true, name: '刪掉一筆後，焦點移到下一筆', say: '用鍵盤刪掉、封存、收掉一筆後，焦點移到下一筆的同一顆按鈕；沒有下一筆就移到「復原」，沒有「復原」就移到清單標題。焦點不能掉到 body。先移焦點再拿掉那一筆；展開時才出現的按鈕要先看得見，才移得過去。', why: '焦點不見之後，鍵盤與讀螢幕的人要從頁面最上面重新走一次。', hint: '選一個刪除鈕，按 Enter', uses: 'swipe dismiss confirm tearlist masonry tags rows' },
    { id: 'tell', base: true, name: '先問要不要顯示訊息', say: '畫面上已經看得到結果，又不必給復原鈕，就不用再跳訊息。要顯示時依序問：是剛才的動作造成的嗎、需要處理嗎、可以晚點再看嗎（現在不說會影響他接下來要做的事，就不能晚點）。訊息上有按鈕時，消失後別的地方還要找得到那個動作。', why: '每做一件事都跳通知，真正重要的那一則就沒人看了。', hint: '兩顆按鈕都按按看', uses: 'toasts notice banner dialog' },
    { id: 'stack', name: '通知疊成一疊', say: '新的疊在最上面，最多露出三張，點開才全部展開。', why: '連續來五則時，不會把底下的內容整個蓋住。', hint: '多按幾次', uses: 'toasts' },
    { id: 'partial', base: true, name: '壞一塊，不要整頁都換掉', say: '主要內容還在就留著；壞掉的那塊寫「暫時讀不到」，不能顯示成「沒有資料」或 0。導覽一直在，讀不到的數量徽章先收起來。', why: '顯示成 0 會讓人以為真的沒有，做出錯的決定。', hint: '把庫存弄壞', uses: 'errorpage dash' }
  ]);

  kind('從哪來、往哪去', [
    { id: 'origin', name: '選單從按下的地方長出來', say: 'transform-origin 設在觸發的按鈕上。', why: '從正中間冒出來的選單，看不出是哪顆按鈕叫的。', hint: '左右兩顆都按按看', uses: 'menu select popconfirm' },
    { id: 'expand', name: '卡片自己長成內頁', say: '內頁從那張卡片放大，關閉時縮回原處。', why: '知道自己從哪裡進來，回去時不會迷路。', hint: '點一張卡片', uses: 'expand lightbox' },
    { id: 'stagger', name: '內容依序進場', say: '只用在第一次載入的列表：每筆晚 40ms，最多排五筆，其餘一起出現。', why: '有先後順序，眼睛會從第一筆開始看。', hint: '按重新載入', uses: 'notice' },
    { id: 'recede', name: '開對話框時，後面退一步', say: '後面變暗並縮到 0.97，跟對話框同時開始、同時結束。', why: '前後拉開距離，就知道現在該處理哪一層。', hint: '打開對話框', uses: 'dialog sheet drawer expand' },
    { id: 'inplace', base: true, name: '對話框裡不再疊對話框', say: '需要下一步時，在同一個框裡換頁，左上角可以返回；填過的內容留著，焦點回到原本的按鈕，框的大小不變。唯一例外是「還沒存，要放棄嗎」，也在同一個框裡問。', why: '疊到第二層，就不知道關掉哪一個會回到哪裡。', hint: '選付款方式，再返回', uses: 'dialog sheet drawer' },
    { id: 'theme', name: '換深淺色時，從按鈕擴散', say: '圓心在按下的按鈕，500ms 內鋪滿。', why: '整頁瞬間變白會刺眼，也看不出是誰換的。', hint: '切換深淺', uses: 'theme' }
  ]);

  kind('手勢與指標', [
    { id: 'lift', name: '拖起來要浮高', say: '拿起時放大到 1.03 並加深陰影，其他項目讓位。', why: '沒有浮起來，會分不出哪一個在手上。', hint: '拖動一列', uses: 'sortable kanban' },
    { id: 'swipe', name: '滑開才露出操作', say: '往左滑露出按鈕，超過一半就停在打開的位置。', why: '每一列都擺滿按鈕，反而看不到內容。', hint: '往左滑', uses: 'swipe' },
    { id: 'center', name: '輪播中間那張放大', say: '中間 1，兩側 0.84，隨捲動連續變化。', why: '一樣大時，不知道現在選的是哪一張。', hint: '左右滑動', uses: 'carousel' },
    { id: 'stretch', name: '捲到底會拉開再彈回', say: '越拉越重，最多 60px，放手 400ms 內回到原位。', why: '硬停住時，分不清是到底了還是當掉了。', hint: '拖到最底再往上拉', uses: 'scrollarea pull' },
    { id: 'aim', name: '斜著滑進子選單不誤關', say: '游標往子選單的兩個角之間走時，等 300ms 再換。', why: '最短的路是斜線，不應該逼人走直角。', hint: '從「匯出」斜滑到最下面一項', uses: 'submenu' },
    { id: 'tip', name: '提示等一次，之後立刻出現', say: '第一次等 500ms，移到隔壁時馬上換。', why: '第一次等是怕誤觸；已經在看提示了，就不用再等。', hint: '從左滑到右', uses: 'tooltip' },
    { id: 'fan', name: '頭像滑過時攤開', say: '滑過或點一下就攤開並顯示名字，旁邊的內容不移動。', why: '疊在一起省空間，但看不出是誰。', hint: '移到頭像上', uses: 'avatars' }
  ]);

  kind('節奏', [
    // 單位是毫秒：[最短, 最長]
    { id: 'timing', name: '動效時間表', say: '提示 80–120ms、按鈕 120–180ms、選單 150–250ms、對話框 200–400ms；離場比進場快。', why: '進場要看清楚東西從哪來；離場時已經決定好了，不要再讓人等。', hint: '開關各試一次', uses: 'dialog menu', times: { tip: [80, 120], button: [120, 180], menu: [150, 250], dialog: [200, 400] } },
    { id: 'often', base: true, name: '一天用上百次的，不播動畫', say: '快捷鍵與鍵盤叫出來的面板直接出現；滑鼠點開的才播；完成大事時才可以誇張。', why: '每次多等 0.3 秒，一天一百次就是半分鐘。', hint: '用 Tab 移到按鈕，連按 Enter', uses: 'command menu' },
    { id: 'together', name: '好幾樣一起動，只有一個主角', say: '主角移動，配角只淡入，其他不動；容器進場時裡面的內容已經在，出現的當下就能點，離場一起走。選單、搜尋結果、分頁內容不做依序進場；真的要依序，每個隔 30–80ms，全部 300ms 內。', why: '每樣都在動，眼睛不知道該看哪裡，還要等最後一個到才敢按。', hint: '打開後馬上點「復原」', uses: 'sheet dialog menu' }
  ]);

  // 給 AI 看的純文字；skill 與收藏頁的「複製整份」用同一份
  const text = list => (list.some(r => r.base) ? `**每一頁都要做到**，其他的用到時再看：${list.filter(r => r.base).map(r => r.name).join('、')}。\n\n` : '') + [...new Set(list.map(r => r.kind))].map(k => `### ${k}\n\n${list.filter(r => r.kind === k).map(r => `- **${r.name}**：${r.say}`).join('\n')}`).join('\n\n');
  window.RULES = RULES; window.rulesText = text;
})();
