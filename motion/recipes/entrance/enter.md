# 進場淡入上移

區塊首次進入視窗時淡入並輕微上移，播完立即解除觀察。

## 適用情境

- 頁面主視覺以下的段落、指標卡與說明區塊。
- 不適合放進首屏最核心標題，避免延誤主要內容顯示。

## 實作重點

- 初始隱藏狀態只在 JS 確定執行後加上（例如在 `<html>` 標記 `.js-motion`），避免停用 JS 時內容永久隱形。
- 只動畫 `transform` 與 `opacity`，進入視窗後呼叫 `unobserve`。
- 減少動態時直接套用可見狀態，不做位移動畫。

## 原生範例

```html
<section class="reveal-item">
  <h2>段落標題</h2>
  <p>這裡是需要進場顯示的內容。</p>
</section>

<style>
  .js-motion .reveal-item {
    opacity: 0;
    transform: translateY(20px);
    transition: opacity 520ms cubic-bezier(0.2, 0.8, 0.2, 1),
                transform 520ms cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  .js-motion .reveal-item.is-shown {
    opacity: 1;
    transform: none;
  }
  @media (prefers-reduced-motion: reduce) {
    .js-motion .reveal-item {
      opacity: 1;
      transform: none;
      transition: none;
    }
  }
</style>

<script>
  document.documentElement.classList.add('js-motion');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = document.querySelectorAll('.reveal-item');

  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('is-shown'));
  } else {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-shown');
        io.unobserve(entry.target);
      }
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(el => io.observe(el));
  }
</script>
```

## 參數調整

- 沉穩：位移 `14px`，時長 `620ms`。
- 俐落：位移 `20px`，時長 `420ms`。
- 門檻：高大區塊改用 `threshold: 0.05`，避免矮螢幕永遠觸發不了。

## 無障礙與效能

- 未啟用 JS 或瀏覽器不支援 `IntersectionObserver` 時內容直接可見。
- 每個元素僅觸發一次，不隨反覆捲動閃爍。
