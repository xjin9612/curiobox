// <curio-savestate offline>  儲存狀態；停手就自動存，離線時先留著，連線後補存；可把 el.save 設成非同步函式
Curio.ui('savestate', {
  props: { offline: false },
  css: `textarea{width:100%;height:104px;padding:16px;border:1.5px solid var(--ed);border-radius:12px;background:var(--sf);resize:none}.r{display:flex;align-items:center;justify-content:space-between;margin-top:8px}.s{display:flex;align-items:center;gap:8px;font-size:15px}i{width:13px;height:13px;border-radius:50%;border:2.5px solid var(--ac);background:var(--ac);transition:background-color .2s}[data-s=edit] i{border-color:var(--warn);background:none}[data-s=busy] i{border-right-color:transparent;background:none;animation:r .8s linear infinite}[data-s=off] i{border-color:var(--mu);background:none;border-style:dotted}@keyframes r{to{rotate:1turn}}label{display:flex;align-items:center;gap:8px;min-height:44px;font-size:15px;cursor:pointer}input{width:20px;height:20px;accent-color:var(--ac)}`,
  html: `<textarea aria-label="筆記">停止打字後會自己存起來。</textarea><div class="r"><span class="s" data-s="ok" role="status"><i></i><span>已儲存</span></span><label><input type="checkbox">模擬離線</label></div>`,
  mount() {
    const s = this.$('.s'), t = this.$('.s span'), box = this.$('input'); let dirty = false, wait, turn = 0, lost = 0;
    let w = null; const set = (k, x) => { w?.stop(); w = null; s.dataset.s = k; if (k === 'busy') w = Curio.waiting(this, t, x); else t.textContent = x; }, off = () => this.p('offline') || !navigator.onLine;
    const save = async () => { clearTimeout(wait); if (off()) return set('off', '離線，先存在這台裝置'); const id = ++turn; set('busy', '正在儲存'); try { await (this.save ? this.save(this.$('textarea').value) : new Promise(r => this.later(r, 700))); if (id === turn) { dirty = false; lost = 0; set('ok', '已儲存'); this.emit('saved', {}); } } catch { if (id === turn) { set('edit', '儲存失敗，會再試一次'); wait = this.later(save, Math.min(30, 2 * 2 ** lost++) * 1000); } } };
    this.$('textarea').oninput = () => { dirty = true; turn++; set(off() ? 'off' : 'edit', off() ? '離線，先存在這台裝置' : '有修改'); clearTimeout(wait); wait = this.later(save, 900); };
    this.flip = () => { box.checked = this.p('offline'); if (off()) set('off', dirty ? '離線，先存在這台裝置' : '離線'); else if (dirty) save(); else set('ok', '已儲存'); };
    box.onchange = () => this.toggleAttribute('offline', box.checked); this.listen(window, 'online', () => this.flip()); this.listen(window, 'offline', () => this.flip());
  },
  update() { this.flip(); }
});
