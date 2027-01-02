# 卡片輕浮與多層陰影

滑過卡片時輕微上抬並加深多層疊加陰影，呈現克制的立體層次。

## 適用情境

- 可點擊的功能卡、方案卡、文章清單卡片。
- 不可點擊的純資訊框不要做上浮，避免誤導使用者。

## 實作重點

- 使用三層疊加陰影（貼地層緊深、外擴層柔和淡出），不要只寫單一模糊陰影。
- 位移幅度維持在 `-3px` 到 `-5px`，避免卡片彼此重疊。

## 原生範例

```html
<a class="lift-card" href="#detail">
  <h3>即時狀態監控</h3>
  <p>每隔五分鐘更新一次彙整指標。</p>
</a>

<style>
  .lift-card {
    display: block;
    padding: 20px;
    border-radius: 18px;
    text-decoration: none;
    color: inherit;
    border: 1px solid rgb(255 255 255 / 0.14);
    background: rgb(22 24 32 / 0.85);
    box-shadow:
      0 1px 2px rgb(0 0 0 / 0.34),
      0 4px 8px rgb(0 0 0 / 0.22);
    transition: transform 240ms cubic-bezier(0.2, 0.8, 0.2, 1),
                box-shadow 260ms ease,
                border-color 240ms ease;
  }
  @media (hover: hover) {
    .lift-card:hover {
      transform: translateY(-4px);
      border-color: rgb(255 255 255 / 0.32);
      box-shadow:
        0 2px 4px rgb(0 0 0 / 0.36),
        0 10px 20px -2px rgb(0 0 0 / 0.28),
        0 24px 44px -8px rgb(0 0 0 / 0.4);
    }
  }
  .lift-card:active { transform: translateY(-1px); }
  @media (prefers-reduced-motion: reduce) {
    .lift-card { transition: border-color 200ms ease; transform: none !important; }
  }
</style>
```

## 參數調整

- 密集列表：`translateY(-2px)`；展示卡片：`translateY(-4px)`。
- 若外層有玻璃背景，同步微亮 `border-color` 效果比大幅拉高陰影更細緻。

## 無障礙與效能

- `:active` 微沉回饋讓滑鼠點擊具有明確壓感。
- 避免同時對大量卡片設定 `will-change: transform, box-shadow`。
