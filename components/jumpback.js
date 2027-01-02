// <curio-jumpback>  回到剛才；跳到別段後浮出一顆按鈕，帶你回原來的位置；el.items = [[標題, 內文], …]，內文用 [標題] 連到那一段
Curio.ui('jumpback', {
  solid: true,
  css: `.card{position:relative;height:214px;overflow:hidden}.s{height:100%;overflow:auto;padding:16px 20px 60px}.s:focus-visible{outline-offset:-4px;border-radius:28px}h3{font-size:17px;margin:20px 0 4px}h3:first-child{margin-top:0}a{color:var(--ac);font-weight:600}.back{position:absolute;left:0;right:0;bottom:10px;width:fit-content;margin:auto;transition:transform .28s var(--ez),visibility .28s;transform:translateY(160%);visibility:hidden;box-shadow:var(--lift)}.on{transform:none;visibility:visible}.hit{animation:h 1.4s}@keyframes h{0%,40%{background:light-dark(#ffe58a,rgb(255 214 110/.34))}100%{background:none}}`,
  html: el => `<div class="card"><div class="s" tabindex="0" role="region" aria-label="說明文件">${(el.items || [['安裝', '下載後直接打開就能用，不需要建置。設定檔的格式請看[設定檔]，遇到問題看[常見問題]。'], ['啟動', '用瀏覽器打開首頁。第一次會建立資料夾，大約花 10 秒。之後每次啟動都會檢查版本，並提示有沒有更新可以安裝。'], ['設定檔', '放在專案根目錄，每行一個設定。改完重新整理頁面就會生效，不用重新啟動。'], ['常見問題', '畫面空白時，先確認瀏覽器是最新版，再清除快取。']]).map(([t, x], i, L) => `<h3 id="h${i}" tabindex="-1">${Curio.esc(t)}</h3><p>${Curio.esc(x).replace(/\[(.+?)\]/g, (m, w) => { const k = L.findIndex(y => Curio.esc(y[0]) === w); return k < 0 ? m : `<a href="#" data-to="h${k}">${w}</a>`; })}</p>`).join('')}</div><button class="b back" type="button">${Curio.icon('undo')}回到剛才</button></div>`,
  mount() {
    const s = this.$('.s'), b = this.$('.back'); let old = null, link = null; const ease = Curio.calm.matches ? 'auto' : 'smooth';
    s.onclick = e => { const a = e.target.closest('[data-to]'); if (!a) return; e.preventDefault(); old = s.scrollTop; link = a; const t = this.$('#' + a.dataset.to); s.scrollTo({ top: t.offsetTop - 12, behavior: ease }); t.focus({ preventScroll: true }); t.classList.remove('hit'); t.offsetWidth; t.classList.add('hit'); b.classList.add('on'); };
    b.onclick = () => { s.scrollTo({ top: old, behavior: ease }); link?.focus({ preventScroll: true }); b.classList.remove('on'); };
  }
});
