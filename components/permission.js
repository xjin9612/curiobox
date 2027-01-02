// <curio-permission kind="camera">  權限被擋；分清楚還沒問、被拒絕、裝置沒有三種，被拒絕時指出去哪裡開，開好回來自己更新；kind 是 camera、microphone、notifications、geolocation；denied 直接看被拒絕的樣子
// 說明用途寫在屬性 why，替代做法的文字寫在 other；事件 grant、alternative（按了替代做法）；el.task = async () => 自己要權限，丟出錯誤就算失敗
(() => {
const KIND = {
  camera: { name: '相機', icon: 'camera', why: '拍一張收據，金額會自己填好', other: '改成上傳照片', none: '這台裝置沒有相機', ask: () => navigator.mediaDevices.getUserMedia({ video: true }).then(s => s.getTracks().forEach(t => t.stop())) },
  microphone: { name: '麥克風', icon: 'mic', why: '用說的記下待辦，不用打字', other: '改用打字', none: '這台裝置沒有麥克風', ask: () => navigator.mediaDevices.getUserMedia({ audio: true }).then(s => s.getTracks().forEach(t => t.stop())) },
  notifications: { name: '通知', icon: 'bell', why: '包裹到了就告訴你，其他事不打擾', other: '改寄電子郵件', none: '這個瀏覽器不支援通知', ask: async () => { const r = await Notification.requestPermission(); if (r !== 'granted') throw Object.assign(new Error(r), { name: r === 'denied' ? 'NotAllowedError' : 'AbortError' }); } },
  geolocation: { name: '位置', icon: 'M12 21s7-6.5 7-11a7 7 0 0 0-14 0c0 4.5 7 11 7 11zM12 7.500a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z', why: '列出離你最近的門市', other: '自己選地區', none: '這台裝置拿不到位置', ask: () => new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, e => no(Object.assign(new Error(e.message), { name: e.code === 1 ? 'NotAllowedError' : e.code === 2 ? 'NotFoundError' : 'TimeoutError' })), { timeout: 15000 })) }
};
// 每種瀏覽器打開的地方不一樣；照順序比對
const UA = navigator.userAgent, WHERE = /iPhone|iPad/.test(UA) ? n => ['打開「設定」App', '找到這個瀏覽器', `打開「${n}」`] : /Firefox/.test(UA) ? n => ['點網址列左邊的圖示', `找到「${n}」，按旁邊的叉叉清除封鎖`, '重新按一次下面的按鈕'] : /^((?!Chrom).)*Safari/.test(UA) ? n => ['選單列點「Safari」→「設定」→「網站」', `左邊選「${n}」`, '把這個網站改成「允許」'] : n => ['點網址列左邊的圖示', `把「${n}」打開`, '回到這裡，畫面會自己更新'];
Curio.ui('permission', {
  props: { kind: 'camera', why: '', other: '', denied: false },
  css: `:host{--w:380px}.o{display:grid;gap:16px}.how{display:grid;gap:12px}.h{display:grid;grid-template-columns:56px minmax(0,1fr);align-items:center;gap:4px 16px}.ic{position:relative;display:grid;place-items:center;width:56px;height:56px;border-radius:12px;background:var(--sf2);color:var(--ink);transition:background-color .2s}.ic svg{width:26px;height:26px}.ic::after{content:"";position:absolute;inset:50% auto auto 50%;width:0;height:3px;border-radius:2px;background:var(--bad);translate:-50% -50%;rotate:-45deg;outline:2px solid color-mix(in srgb,var(--pane),light-dark(#fff,#23252d) 60%);transition:width .24s var(--ez)}.denied .ic::after,.none .ic::after{width:42px}.granted .ic{background:color-mix(in srgb,var(--ok) 22%,transparent);color:var(--ok)}h3{font-size:19px;line-height:1.4}.h p{color:var(--mu);font-size:15px}
ol{display:grid;gap:8px;counter-reset:n}li{display:flex;gap:12px;align-items:baseline;font-size:15px;counter-increment:n}li::before{content:counter(n);display:grid;place-items:center;flex:none;width:24px;height:24px;border-radius:50%;background:var(--sf2);font-size:13px;font-weight:650}
.bar{display:flex;align-items:center;gap:8px;height:40px;padding:0 12px 0 4px;border-radius:20px;background:var(--sf);box-shadow:inset 0 0 0 1px var(--ln);color:var(--mu);font-size:14px;overflow:hidden}.bar i{position:relative;display:grid;place-items:center;flex:none;width:32px;height:32px;border-radius:50%;background:var(--ac);color:var(--on)}.bar i svg.i{width:18px;height:18px}.bar i::after{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 2px var(--ac);animation:ping 1.8s var(--ez) 3 both}@keyframes ping{from{opacity:.9}to{opacity:0;transform:scale(1.5)}}
.r{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:8px}.r .b{padding:0 12px}`,
  html: `<div class="o"><div class="h"><span class="ic" aria-hidden="true"></span><div role="status"><h3></h3><p></p></div></div><div class="how" hidden><div class="bar" aria-hidden="true"><i>${Curio.icon('settings')}</i><span class="cut"></span></div><ol></ol></div><div class="r"><button class="b go" type="button"></button><button class="b q alt" type="button"></button></div></div>`,
  mount() {
    this.was = undefined; const o = this.$('.o'), go = this.$('.go'), how = this.$('.how'); let state = 'ask', busy = false, turn = 0; const K = () => KIND[this.p('kind')] || KIND.camera;
    this.draw = () => {
      const k = K(), s = this.p('denied') ? 'denied' : state; o.className = `o ${s}`; const icon = this.$('.ic'); if (icon.dataset.k !== k.icon) { icon.dataset.k = k.icon; icon.innerHTML = Curio.icon(k.icon); }
      this.$('h3').textContent = s === 'granted' ? `${k.name}可以用了` : s === 'denied' ? `${k.name}被擋住了` : s === 'none' ? k.none : `要用${k.name}`; this.$('.h p').textContent = s === 'denied' ? '網站不能自己打開，要你動手一次。' : s === 'none' ? '接上之後會自己更新，也可以先用下面的做法。' : this.p('why') || k.why;
      how.hidden = s !== 'denied'; if (!how.hidden) { this.$('.bar').hidden = !/網址列/.test(WHERE(k.name)[0]); this.$('.bar span').textContent = location.host || 'example.com'; this.$('ol').innerHTML = WHERE(k.name).map(x => `<li><span>${Curio.esc(x)}</span></li>`).join(''); }
      go.hidden = s === 'granted' || s === 'none'; go.textContent = busy ? '等你按允許' : s === 'denied' ? '我開好了' : `允許使用${k.name}`; go.disabled = busy; this.$('.alt').textContent = this.p('other') || k.other;
    };
    const set = s => { if (s === state) return; const was = state; state = s; this.draw(); if (s === 'granted' && was !== 'granted') this.emit('grant', { kind: this.p('kind') }); };
    // 有些瀏覽器問不到目前狀態，就當作還沒問
    this.look = async () => {
      const mine = ++turn, kind = this.p('kind'); let next = 'ask'; if (kind === 'notifications' && !('Notification' in window) || kind === 'geolocation' && !navigator.geolocation || /camera|microphone/.test(kind) && !navigator.mediaDevices?.getUserMedia) next = 'none';
      else { try { const q = await navigator.permissions.query({ name: kind }); if (mine !== turn) return; if (this.q !== q) { if (this.q) this.q.onchange = null; this.q = q; q.onchange = () => this.look(); } next = { granted: 'granted', denied: 'denied' }[q.state] || 'ask'; } catch {} if (next !== 'denied' && /camera|microphone/.test(kind)) try { const D = await navigator.mediaDevices.enumerateDevices(), want = kind === 'camera' ? 'videoinput' : 'audioinput'; if (D.length && !D.some(x => x.kind === want)) next = 'none'; } catch {} }
      if (mine === turn && !busy) set(next); else if (mine === turn) this.draw();
    };
    go.onclick = async () => {
      if (this.p('denied')) { this.removeAttribute('denied'); return this.look(); } busy = true; this.draw(); let next; try { await (this.task ? this.task() : K().ask()); next = 'granted'; } catch (e) { next = e?.name === 'NotAllowedError' || e?.name === 'SecurityError' ? 'denied' : /NotFound|Overconstrained|DevicesNotFound/.test(e?.name) ? 'none' : 'ask'; }
      busy = false; turn++; if (next === state) this.draw(); set(next); if (!go.hidden) go.focus({ preventScroll: true }); else this.$('.alt').focus({ preventScroll: true });
    };
    this.$('.alt').onclick = () => this.emit('alternative', { kind: this.p('kind') });
    this.listen(document, 'visibilitychange', () => { if (!document.hidden) this.look(); }); this.listen(window, 'focus', () => this.look()); if (navigator.mediaDevices?.addEventListener) this.listen(navigator.mediaDevices, 'devicechange', () => this.look()); this.ends.push(() => { if (this.q) this.q.onchange = null; this.q = null; });
  },
  update() { this.draw(); if (this.was !== this.p('kind')) { this.was = this.p('kind'); this.look(); } }
});
})();
