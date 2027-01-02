# 雙層文字上捲替換

懸停或聚焦連結時，原文字往上滑出、底部替身文字同步升入原位。

## 適用情境

- 主導覽列短詞、行動呼籲按鈕（2 到 6 個字）。
- 不適合長標題或含換行的段落。

## 實作重點

- 外層設定 `overflow: clip` 與固定行高，內部 `::after` 讀取 `data-label` 作為替身文字。
- 螢幕閱讀器只讀實際文字內容，替身文字放進偽元素以免重複朗讀。

## 原生範例

```html
<a class="roll-link" href="#work" data-label="查看作品">
  <span>查看作品</span>
</a>

<style>
  .roll-link {
    position: relative;
    display: inline-grid;
    overflow: clip;
    line-height: 1.3;
    color: inherit;
    text-decoration: none;
    font-weight: 650;
  }
  .roll-link > span,
  .roll-link::after {
    grid-area: 1 / 1;
    transition: transform 280ms cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  .roll-link::after {
    content: attr(data-label);
    transform: translateY(110%);
    color: #8ab8ff;
  }
  @media (hover: hover) {
    .roll-link:hover > span { transform: translateY(-110%); }
    .roll-link:hover::after { transform: translateY(0); }
  }
  .roll-link:focus-visible > span { transform: translateY(-110%); }
  .roll-link:focus-visible::after { transform: translateY(0); }
  @media (prefers-reduced-motion: reduce) {
    .roll-link > span, .roll-link::after { transition: none; }
  }
</style>
```

## 參數調整

- 俐落導覽：`240ms`；展示按鈕：`320ms`。
- 若要逐字錯開滾動，可改用多個 `span` 搭配 `--i` 延遲（僅限短英文單詞）。

## 無障礙與效能

- 使用 `attr(data-label)` 只需單一 DOM 節點且只動畫 `transform`。
- 確保 `data-label` 與內部文字完全一致。
