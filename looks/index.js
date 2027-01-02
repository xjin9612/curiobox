// 款式分區。款式頁、複製出來的用法與提示詞都由這裡產生：
// looks 是 looks/<id>/ 底下的檔名；more 是同用途、但操作方式不同的元件；wide 讓示範直排，每個元件撐滿寬度
// demo 是款式卡上的示範，一個字串一排；use 是複製出來的寫法；one 是「取用」視窗裡的那一個。標籤都不寫 look，由款式頁補上
// solo 是自成一組外觀、不跟著整套風格換的
// set 是「取用」視窗的調整項目：text 文字、pick 單選、flag 勾選、range 數值；attr 是改哪個屬性，省略時改標籤裡的文字
// ask 是提示詞的開頭與結尾，中間放各款式的 prompt
// 卡片示範用的照片：桌上的三件陶器
const POTS = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 270'%3E%3Cdefs%3E%3ClinearGradient id='a' x2='1' y2='1'%3E%3Cstop stop-color='%23e9ddca'/%3E%3Cstop offset='1' stop-color='%23b9a288'/%3E%3C/linearGradient%3E%3ClinearGradient id='b'%3E%3Cstop stop-color='%23f7f1e6'/%3E%3Cstop offset='.5' stop-color='%23d9cbb6'/%3E%3Cstop offset='1' stop-color='%23907a62'/%3E%3C/linearGradient%3E%3ClinearGradient id='c'%3E%3Cstop stop-color='%237d97a8'/%3E%3Cstop offset='.5' stop-color='%23486577'/%3E%3Cstop offset='1' stop-color='%23243846'/%3E%3C/linearGradient%3E%3ClinearGradient id='d'%3E%3Cstop stop-color='%23c98d66'/%3E%3Cstop offset='1' stop-color='%236f3f28'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath fill='url(%23a)' d='M0 0h480v270H0z'/%3E%3Cpath fill='%23fff' opacity='.28' d='M0 0h210L90 200H0z'/%3E%3Cpath fill='%238d745b' d='M0 200h480v70H0z'/%3E%3Cpath fill='%23000' opacity='.2' d='M150 206h260l40 16H190z'/%3E%3Cpath fill='url(%23b)' d='M128 212c-34-18-40-66-14-92 10-10 12-26 8-44h44c-4 18-2 34 8 44 26 26 20 74-14 92z'/%3E%3Cpath fill='url(%23c)' d='M222 214c-10-10-20-30-20-56h92c0 26-10 46-20 56z'/%3E%3Cpath fill='url(%23d)' d='M330 212c-12-30-14-86-2-128h40c12 42 10 98-2 128z'/%3E%3Cpath fill='none' stroke='%23e9ddca' stroke-opacity='.5' stroke-width='3' d='M325 120h46M323 132h50'/%3E%3C/svg%3E";
window.ZONES = [
  {
    id: 'button', name: '按鈕',
    looks: ['nightglass', 'liquidglass', 'industrial', 'titanium', 'washi', 'concrete', 'darkroom', 'porcelain', 'celestial', 'swiss'],
    more: ['button', 'submit', 'pushbtn', 'hold', 'slide', 'dragcancel', 'stamp', 'splitbutton', 'copy', 'notchdial', 'like'],
    demo: [
      '<curio-button>送出訂單</curio-button><curio-button kind="second">稍後再說</curio-button><curio-button kind="quiet">取消</curio-button>',
      '<curio-button icon="mail">寄出</curio-button><curio-button kind="second" icon="edit" only label="編輯"></curio-button><curio-button kind="danger" icon="trash" only label="刪除"></curio-button><curio-button kind="danger">刪除專案</curio-button>',
      '<curio-button busy>儲存變更</curio-button><curio-button disabled>不能按</curio-button>'
    ],
    use: '<curio-button>送出訂單</curio-button>\n<curio-button kind="second">稍後再說</curio-button>\n<curio-button kind="danger" icon="trash" only label="刪除"></curio-button>',
    one: '<curio-button>送出訂單</curio-button>',
    set: [
      { type: 'text', name: '文字', value: '送出訂單' },
      { type: 'pick', name: '層級', attr: 'kind', of: [['primary', '主要'], ['second', '次要'], ['quiet', '安靜'], ['danger', '危險']] },
      { type: 'flag', name: '狀態', of: [['icon', '圖示', 'mail'], ['busy', '載入'], ['disabled', '停用'], ['undo', '可反悔']] }
    ],
    ask: ['做一個按鈕，外觀如下：', '要有主要、次要、安靜、危險四種層級，以及滑過、按下、聚焦、停用、載入狀態；載入時寬度不變並擋住重複點擊，觸控區至少 44px，文字對比至少 4.5:1，支援減少動態。']
  },
  {
    id: 'switch', name: '開關', wide: true,
    looks: ['nightglass', 'liquidglass', 'industrial', 'titanium', 'washi', 'concrete', 'darkroom', 'porcelain', 'celestial', 'swiss'],
    more: ['switch', 'jelly', 'cord', 'toggles', 'settings', 'theme', 'env'],
    demo: [
      '<curio-switch checked>公開頁面</curio-switch>',
      '<curio-switch>夜間提醒</curio-switch>',
      '<curio-switch busy>自動備份，等待確認</curio-switch>',
      '<curio-switch checked disabled>由管理員設定</curio-switch>'
    ],
    use: '<curio-switch checked>公開頁面</curio-switch>\n<curio-switch only label="夜間提醒"></curio-switch>',
    one: '<curio-switch checked>公開頁面</curio-switch>',
    set: [
      { type: 'text', name: '文字', value: '公開頁面' },
      { type: 'flag', name: '狀態', of: [['checked', '開啟'], ['only', '只留開關'], ['busy', '等待確認'], ['disabled', '停用']] }
    ],
    ask: ['做一個開關，用原生 button 加 role="switch"，外觀如下：', '點一下切換，也可以用手指拖著滑塊走，放手時靠近哪一邊就停哪一邊，動畫中途再按會從當下的位置折返。要有滑過、按下、聚焦、停用與等待確認狀態；等待時停在中間，失敗就回到原位。開與關不能只靠顏色分辨，觸控區至少 44px，支援減少動態。']
  },
  {
    id: 'slider', name: '滑桿', wide: true,
    looks: ['nightglass', 'liquidglass', 'industrial', 'titanium', 'washi', 'concrete', 'darkroom', 'porcelain', 'celestial', 'swiss'],
    more: ['slider', 'elastic', 'tide', 'range', 'scrub', 'ruler', 'dial', 'notchdial', 'stepper', 'xypad'],
    demo: [
      '<curio-slider value="64">音量</curio-slider>',
      '<curio-slider value="3" min="1" max="5" unit=" 級" ticks="5">風速</curio-slider>',
      '<curio-slider value="30" disabled>由系統調整</curio-slider>'
    ],
    use: '<curio-slider value="64">音量</curio-slider>\n<curio-slider value="3" min="1" max="5" unit=" 級" ticks="5">風速</curio-slider>',
    one: '<curio-slider value="64">音量</curio-slider>',
    set: [
      { type: 'text', name: '文字', value: '音量' },
      { type: 'range', name: '數值', attr: 'value', min: 0, max: 100, value: 64 },
      { type: 'pick', name: '每格', attr: 'step', of: [['1', '1'], ['10', '10'], ['25', '25']] },
      { type: 'pick', name: '刻度', attr: 'ticks', of: [['0', '不顯示'], ['5', '5 道'], ['11', '11 道']] },
      { type: 'flag', name: '狀態', of: [['bare', '只留軌道'], ['disabled', '停用']] }
    ],
    ask: ['做一個單值滑桿，用 role="slider"，外觀如下：', '點軌道時滑塊滑過去，不放手可以接著拖；每格較粗時一格一格卡上去。手指直向滑動只捲頁面，不改數值。方向鍵一格、Shift 加方向鍵十格，有焦點時滾輪也能調。要有滑過、拖動、聚焦、停用狀態，觸控區高度至少 44px，支援減少動態。']
  },
  {
    id: 'progress', name: '進度', wide: true,
    looks: ['nightglass', 'liquidglass', 'industrial', 'titanium', 'washi', 'concrete', 'darkroom', 'porcelain', 'celestial', 'swiss'],
    more: ['progress', 'rings', 'loaders', 'steps', 'route', 'voyage', 'quota', 'liquid', 'skeleton', 'upload', 'deploy'],
    demo: [
      '<curio-progress value="64" left="12" step="上傳圖片">備份進度</curio-progress>',
      '<curio-progress step="正在連線">不知道還要多久</curio-progress>',
      '<curio-progress value="38" stuck step="卡在「檢查附件」，會繼續重試">匯入資料</curio-progress>',
      '<curio-progress value="100" step="全部存好了">匯出報表</curio-progress>'
    ],
    use: '<curio-progress value="64" left="12" step="上傳圖片">備份進度</curio-progress>\n<curio-progress step="正在連線">不知道還要多久</curio-progress>\n<curio-progress value="38" bare label="匯入資料"></curio-progress>',
    one: '<curio-progress value="64" left="12" step="上傳圖片">備份進度</curio-progress>',
    set: [
      { type: 'text', name: '文字', value: '備份進度' },
      { type: 'range', name: '做到哪', attr: 'value', min: 0, max: 100, value: 64 },
      { type: 'pick', name: '目前步驟', attr: 'step', of: [['上傳圖片', '上傳圖片'], ['檢查結果', '檢查結果'], ['', '不顯示']] },
      { type: 'flag', name: '狀態', of: [['stuck', '卡住'], ['bare', '只留進度條']] }
    ],
    ask: ['做一個進度條，用 role="progressbar"，外觀如下：', '除了百分比，還要顯示剩餘時間與目前步驟。要有四種狀態：進行中、不知道還要多久、卡住（換樣式並說明卡在哪）、完成；狀態不能只靠顏色分辨。數值往前跳時從當下的位置接著走，支援減少動態。']
  },
  {
    id: 'menu', name: '選單', wide: true,
    looks: ['nightglass', 'liquidglass', 'industrial', 'titanium', 'washi', 'concrete', 'darkroom', 'porcelain', 'celestial', 'swiss'],
    more: ['menu', 'select', 'submenu', 'context', 'combo', 'cascader', 'treeselect', 'command', 'radial', 'splitbutton', 'wheel'],
    demo: [
      '<curio-menu></curio-menu><curio-menu pick label="重複" value="每週一"></curio-menu>',
      '<curio-menu inline label="專案操作" value="建立副本"></curio-menu>'
    ],
    use: '<curio-menu label="專案操作"></curio-menu>\n<curio-menu pick label="重複" options="每天,每週一,不重複" value="每週一"></curio-menu>\n<script>\n  document.querySelector(\'curio-menu\').items = [[\'重新命名\', \'edit\', \'R\'], [\'移到封存\', \'folder\', \'\', \'off\'], \'-\', [\'刪除專案\', \'trash\', \'\', \'danger\']];\n</script>',
    one: '<curio-menu label="專案操作"></curio-menu>',
    set: [
      { type: 'text', name: '按鈕文字', attr: 'label', value: '專案操作' },
      { type: 'flag', name: '樣子', of: [['pick', '挑一個值'], ['inline', '直接攤開'], ['icon', '圖示', 'settings'], ['disabled', '停用']] }
    ],
    ask: ['做一個選單，外觀如下：', '滑鼠按下就展開，不放手直接滑到選項上放開就算選了；手指點完才展開。指到的那一列有一塊底跟著移動。支援上下鍵、打字跳到選項、Esc 關閉並把焦點還給按鈕。要能當動作選單（menu），也能挑一個值（listbox，選中的打勾）；選項有一般、停用、危險三種。每列至少 44px 高，放不下時改往上展開。']
  },
  {
    id: 'tabs', name: '分頁', wide: true,
    looks: ['nightglass', 'liquidglass', 'industrial', 'titanium', 'washi', 'concrete', 'darkroom', 'porcelain', 'celestial', 'swiss'],
    more: ['tabs', 'pilltabs', 'segment', 'toggles', 'tabbar', 'crumbs', 'viewswitch'],
    demo: [
      '<curio-tabs options="總覽,活動,設定,成員" value="總覽" badges=",3" disabled="成員" busy="設定"></curio-tabs>',
      '<curio-tabs options="總覽,活動,帳單,通知" value="活動" icons="home,chart,file,bell"></curio-tabs>'
    ],
    use: '<curio-tabs options="總覽,活動,設定,成員" value="總覽" badges=",3" disabled="成員"></curio-tabs>',
    one: '<curio-tabs options="總覽,活動,設定,成員" value="總覽" badges=",3"></curio-tabs>',
    set: [
      { type: 'text', name: '分頁清單', attr: 'options', value: '總覽,活動,設定,成員' },
      { type: 'pick', name: '目前分頁', attr: 'value', of: [['總覽', '總覽'], ['活動', '活動'], ['設定', '設定'], ['成員', '成員']] },
      { type: 'flag', name: '狀態', of: [['disabled', '停用成員', '成員'], ['busy', '載入設定', '設定']] }
    ],
    ask: ['做一個分頁列，用 role="tablist" 與 role="tab"，外觀如下：', '指示器跟著選中項的寬度與位置連續滑動，快速連點時從當下位置接著走；放不下時自動收進「更多」選單，選中項永遠留在外面。支援 icon、數字徽章、停用與載入態、方向鍵切換，觸控區至少 44px，文字對比至少 4.5:1，支援減少動態。']
  },
  {
    id: 'choice', name: '核取與單選', wide: true,
    looks: ['nightglass', 'liquidglass', 'industrial', 'titanium', 'washi', 'concrete', 'darkroom', 'porcelain', 'celestial', 'swiss'],
    more: ['check', 'radio', 'choice', 'toggles', 'acl', 'chipbar', 'select'],
    demo: [
      '<curio-choice type="check" label="通知管道" options="電子郵件,推播通知,簡訊,站內提醒,每週摘要" value="電子郵件,推播通知" all off="每週摘要" busy="站內提醒"></curio-choice>',
      '<curio-choice type="radio" label="顯示密度" options="標準,緊湊" value="標準"></curio-choice>'
    ],
    use: '<curio-choice type="check" label="通知管道" options="電子郵件,站內提醒,每週摘要" value="電子郵件" all></curio-choice>\n<curio-choice type="radio" label="顯示密度" options="標準,緊湊" value="標準"></curio-choice>',
    one: '<curio-choice type="check" label="通知管道" options="電子郵件,站內提醒,每週摘要" value="電子郵件" all></curio-choice>',
    set: [
      { type: 'text', name: '標題', attr: 'label', value: '通知管道' },
      { type: 'pick', name: '類型', attr: 'type', of: [['check', '核取方塊'], ['radio', '單選按鈕']] },
      { type: 'flag', name: '狀態', of: [['all', '顯示全選'], ['off', '停用一項', '每週摘要'], ['busy', '載入', '站內提醒']] }
    ],
    ask: ['做一個核取與單選選項組，內部使用原生 input，外觀如下：', '整列至少 44px 可點；check 模式支援全選與半選（indeterminate），要有平時、滑過、按下、聚焦、停用與載入狀態；停用文字對比至少 4.5:1，外部改 value 不掉焦點，支援減少動態。']
  },
  {
    id: 'field', name: '輸入框', wide: true,
    looks: ['nightglass', 'liquidglass', 'industrial', 'titanium', 'washi', 'concrete', 'darkroom', 'porcelain', 'celestial', 'swiss'],
    more: ['field', 'inline', 'inputgroup', 'select', 'combo', 'timepicker', 'money', 'password', 'tags', 'mentions', 'longtext', 'otp'],
    demo: [
      '<curio-field label="顯示名稱" value="林書安" icon="user" clear count max="20" hint="會顯示在公開頁面"></curio-field>',
      '<curio-field label="電子郵件" value="hello@" error="少了網域，例如 name@example.com" icon="mail"></curio-field>',
      '<curio-field label="系統編號" value="PRJ-204" disabled hint="建立後無法修改"></curio-field>',
      '<curio-field label="網域名稱" value="studio" unit=".app" busy hint="檢查是否可用中"></curio-field>'
    ],
    use: '<curio-field label="電子郵件" icon="mail" clear hint="用來收登入連結"></curio-field>\n<curio-field label="密碼" type="password" hint="至少 8 個字元"></curio-field>\n<curio-field label="備註" area count max="120"></curio-field>',
    one: '<curio-field label="顯示名稱" value="林書安" icon="user" clear count max="20" hint="會顯示在公開頁面"></curio-field>',
    set: [
      { type: 'text', name: '標籤', attr: 'label', value: '顯示名稱' },
      { type: 'flag', name: '狀態', of: [['error', '錯誤', '格式不正確'], ['busy', '載入'], ['disabled', '停用'], ['clear', '可清除'], ['area', '多行'], ['count', '字數']] }
    ],
    ask: ['做一個輸入框，外觀如下：', '支援 label（正確連結原生 input 或 textarea）、hint、error（aria-invalid 與 aria-describedby）、前置 icon、後置 unit、可清除按鈕、type=password 顯示切換、area 多行自動長高、count 加 max 字數計數、busy（用 readOnly 保留焦點）、disabled 與 required。外部改 value 時更新但不跳動使用者游標，中文輸入法組字中不觸發驗證。要有平時、聚焦、錯誤、停用、載入狀態，觸控區至少 44px，文字對比至少 4.5:1。']
  },
  {
    id: 'card', name: '卡片', wide: true,
    looks: ['nightglass', 'liquidglass', 'industrial', 'titanium', 'washi', 'concrete', 'darkroom', 'porcelain', 'celestial', 'swiss'],
    more: ['card', 'tilt', 'deck', 'carousel', 'filecard', 'ticket', 'foldcard', 'expand', 'cardindex', 'flipcard', 'spotlight', 'strip'],
    demo: [
      `<curio-card image="${POTS}" num="01" badge="展期中" heading="秋季陶藝展" note="10 月 18 日・二樓展廳" href="#exhibition">展出十二位陶藝家的新作與手稿。</curio-card>`,
      '<curio-card num="02" badge="剩 3 位" heading="器物工作坊" note="週六 14:00・限 16 人" selectable selected>親手體驗拉坯與釉色試燒。<button slot="actions" type="button">查看</button></curio-card>',
      '<curio-card num="03" heading="已額滿場次" note="11 月 2 日" disabled>下一梯次將於下週開放登記。</curio-card>',
      '<curio-card num="04" heading="載入中卡片" note="同步資料" busy>正在讀取展覽資訊。</curio-card>'
    ],
    use: '<curio-card image="photo.jpg" num="01" badge="精選" heading="秋季陶藝展" note="10 月 18 日・二樓展廳" href="#exhibition">\n  展出十二位陶藝家的新作與手稿。\n  <button slot="actions" type="button">收藏</button>\n</curio-card>',
    one: '<curio-card num="01" badge="展期中" heading="秋季陶藝展" note="10 月 18 日・二樓展廳" selectable>展出十二位陶藝家的新作與手稿。<button slot="actions" type="button">查看</button></curio-card>',
    set: [
      { type: 'text', name: '標題', attr: 'heading', value: '秋季陶藝展' },
      { type: 'flag', name: '狀態', of: [['selectable', '可選取'], ['selected', '已選中'], ['busy', '載入'], ['disabled', '停用'], ['badge', '徽章', '精選']] }
    ],
    ask: ['做一張內容卡片，外觀如下：', '支援 heading、note、image／media（沒圖也要好看）、badge、num、href（用覆蓋整張卡片的連結，不巢狀互動元素，slot 裡的按鈕仍可獨立點）、selectable／selected（aria-pressed）、busy（骨架屏不改變卡片尺寸）、disabled。要有滑過、按下、聚焦、選中、停用與載入狀態，觸控區至少 44px，文字對比至少 4.5:1。']
  },
  {
    id: 'notice', name: '提示通知', wide: true,
    looks: ['nightglass', 'liquidglass', 'industrial', 'titanium', 'washi', 'concrete', 'darkroom', 'porcelain', 'celestial', 'swiss'],
    more: ['notice', 'callout', 'banner', 'countdown', 'result', 'offline', 'status', 'island', 'dismiss', 'alerts'],
    demo: [
      '<curio-notice kind="info" heading="已同步 12 筆變更" action="復原" seconds="8" remain="5" paused closable>所有檔案已寫入雲端。</curio-notice>',
      '<curio-notice kind="ok" heading="備份完成" closable>共儲存 34 張圖片。</curio-notice>',
      '<curio-notice kind="danger" heading="連線中斷" action="重試" closable>請確認網路後再試一次。</curio-notice>',
      '<curio-notice kind="warn" heading="正在套用設定" busy>完成後會自動更新畫面。</curio-notice>'
    ],
    use: '<curio-notice kind="info" heading="已同步 12 筆變更" action="復原" seconds="6" closable>\n  所有檔案已寫入雲端。\n</curio-notice>',
    one: '<curio-notice kind="info" heading="已同步 12 筆變更" action="復原" seconds="8" remain="5" paused closable>所有檔案已寫入雲端。</curio-notice>',
    set: [
      { type: 'text', name: '標題', attr: 'heading', value: '已同步 12 筆變更' },
      { type: 'pick', name: '語意', attr: 'kind', of: [['info', '資訊'], ['ok', '完成'], ['warn', '警告'], ['danger', '危險']] },
      { type: 'flag', name: '狀態', of: [['closable', '可關閉'], ['action', '動作鈕', '復原'], ['busy', '載入'], ['paused', '暫停倒數']] }
    ],
    ask: ['做一則提示通知，外觀如下：', '支援 info、ok、warn、danger 四種語意（danger 用 role=alert，其他 role=status；狀態不能只靠顏色分辨），seconds 倒數在指標停留或焦點進入時暫停並呈現剩餘進度，支援橫向滑走關閉（沒滑夠彈回）、action 動作鈕、closable 關閉鈕、busy、close() 與 show()；close 事件的 detail.reason 區分 button、action、swipe、timeout；關閉時先滑出再收起高度，下面的內容平順補上。按鈕觸控區至少 44px，文字對比至少 4.5:1。']
  },
  {
    id: 'deskcal', name: '桌曆', solo: true,
    looks: ['garden', 'tile', 'moon', 'puppy', 'bold', 'planner'],
    more: ['calendar', 'daylist', 'festival', 'foldcard'],
    demo: ['<curio-deskcal></curio-deskcal>'],
    use: '<curio-deskcal></curio-deskcal>',
    one: '<curio-deskcal></curio-deskcal>',
    set: [
      { type: 'pick', name: '一頁放', attr: 'unit', of: [['month', '一個月'], ['day', '一天']] },
      { type: 'pick', name: '一週從', attr: 'start', of: [['0', '星期日'], ['1', '星期一']] }
    ],
    ask: ['做一個線圈桌曆 Web Component，外觀如下：', '正面平視、橫式，不畫桌面和背景。抓住紙往上掀，紙跟著手捲起來，過一半或快甩就翻過線圈落到後面，往下拉翻回來；右下角的紙角點了也會翻。方向鍵換頁、Home 回到今天，支援減少動態，不看的時候不耗電。日期用程式算，十二個月循環到別的年份也對。']
  }
];
