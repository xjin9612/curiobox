# 逐詞捲動點亮

長段落隨著捲動進度由暗轉亮，引導視線自然閱讀完整句子。

## 適用情境

- 品牌主張、核心摘要或章節導語（約 15 到 40 個詞）。
- 未點亮文字仍須保持基本可辨識度，不可降到完全透明。

## 實作重點

- 將每個詞包成 `<span>`，依視窗捲動位置換算進度並分配給每個詞的 `opacity`。
- 未點亮詞保持 `opacity: 0.25` 以上；減少動態時全段 `opacity: 1`。

## 原生範例

```html
<section class="lit-band">
  <p class="lit-text">
    <span>好用的</span> <span>工具</span> <span>安靜地</span> <span>留在</span>
    <span>手邊，</span> <span>只在</span> <span>需要的</span> <span>那一刻</span>
    <span>清楚回應。</span>
  </p>
</section>

<style>
  .lit-band {
    min-height: 120svh;
    display: grid;
    align-content: center;
    padding-inline: max(24px, 8vw);
  }
  .lit-text {
    max-width: 24ch;
    margin: 0 auto;
    font-size: clamp(1.75rem, 4vw, 2.75rem);
    line-height: 1.45;
    font-weight: 700;
  }
  .lit-text > span {
    opacity: 0.25;
    transition: opacity 180ms ease;
  }
  @media (prefers-reduced-motion: reduce) {
    .lit-text > span { opacity: 1 !important; transition: none; }
  }
</style>

<script>
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.lit-text').forEach((para) => {
    const words = [...para.querySelectorAll('span')];
    let raf = 0;
    const update = () => {
      raf = 0;
      if (reduce.matches) { words.forEach(w => { w.style.opacity = '1'; }); return; }
      const r = para.getBoundingClientRect();
      const start = innerHeight * 0.85;
      const end = innerHeight * 0.25;
      const p = Math.min(1, Math.max(0, (start - r.top) / (start - end + r.height * 0.5)));
      const head = p * words.length;
      words.forEach((w, i) => {
        const local = Math.min(1, Math.max(0, head - i));
        w.style.opacity = (0.25 + local * 0.75).toFixed(2);
      });
    };
    update();
    addEventListener('scroll', () => { raf ||= requestAnimationFrame(update); }, { passive: true });
    addEventListener('resize', update, { passive: true });
  });
</script>
```

## 參數調整

- 提高起讀點 `0.85` 改為 `0.7`，讓使用者滑到段落靠中才開始點亮。
- 詞數超過 50 時改用一句一單位，減少細碎 DOM 節點。

## 無障礙與效能

- 未變亮文字保留可讀性，螢幕閱讀器仍會完整讀出整段內容。
- 減少動態模式下全部維持 `opacity: 1`。
