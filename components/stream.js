// <curio-stream text="…">  串流文字；一小段一小段浮現，往上捲時不搶捲軸；看得懂 Markdown，寫到一半的粗體、表格、程式碼不會先露出符號；接真正的串流：el.push(文字)，寫完呼叫 el.end()；事件 end
Curio.ui('stream', {
  props: { text: '**可以改，而且只要動一個設定。**目前的逾時是 5 秒，尖峰時段資料庫要 6 到 8 秒才回應，所以才會偶爾失敗。\n\n| 時段 | 回應時間 | 失敗 |\n|---|---|---|\n| 早上 | 1.2 秒 | 0 次 |\n| 晚上八點 | 7.6 秒 | 41 次 |\n\n把 `timeout` 調到 15 秒：\n\n```json\n{ "timeout": 15 }\n```\n\n1. 改完重新載入設定就生效\n2. 觀察一天的紀錄\n3. 還有失敗，再去看**慢查詢**' },
  css: `:host{--w:480px}.card{position:relative;height:var(--h,232px)}.s{height:100%;overflow:auto;padding:16px 16px;line-height:1.75;border-radius:12px}${Curio.MD}.s i{display:inline-block;width:9px;height:9px;margin-inline-start:4px;border-radius:50%;background:var(--ac);animation:p 1s infinite}@keyframes p{50%{opacity:.3}}.end{position:absolute;right:10px;bottom:10px;min-height:44px;padding:0 16px;box-shadow:var(--lift)}.r{margin-top:12px;display:flex;gap:8px}`,
  html: `<div class="card"><div class="s" tabindex="0" role="log" aria-label="回答"><div class="md"></div></div><button class="b end" type="button" hidden>跳到最新</button></div><div class="r"><button class="b q re" type="button">重播</button><button class="b q st" type="button">停止</button></div>`,
  mount() {
    const s = this.$('.s'), end = this.$('.end'), dot = document.createElement('i'), w = Curio.writer(this.$('.md'), dot); let stick = true, t, all = '', live = false;
    // 離底部超過 24px 就算使用者正在往回看
    s.onscroll = () => { stick = s.scrollHeight - s.scrollTop - s.clientHeight < 24; end.hidden = stick; }; end.onclick = () => { stick = true; s.scrollTop = s.scrollHeight; end.hidden = true; };
    const show = (on, cut) => { live = on; this.$('.st').disabled = !on; if (s.scrollHeight - s.scrollTop - s.clientHeight >= 24) stick = false; end.hidden = stick; w.set(all, on, cut); if (stick) s.scrollTop = s.scrollHeight; };
    this.push = x => { clearTimeout(t); all += x; show(true); }; this.end = cut => { show(false, cut === true); this.emit('end', { text: all }); };
    const stop = () => { clearTimeout(t); if (live) this.end(true); };
    this.play = () => { clearTimeout(t); all = ''; stick = true; end.hidden = true; const W = this.p('text').match(/[\s\S]{1,4}[，。：；、！？]?/gu) || []; let i = 0; const go = () => { if (i >= W.length) return this.end(); this.push(W[i++]); t = this.later(go, /[，。：；！？]/.test(W[i - 1]) ? 170 : 45); }; go(); };
    // 收藏頁的靜止預覽直接放寫好的樣子
    this.still = () => { all = this.p('text'); show(false); s.scrollTop = 0; };
    this.$('.re').onclick = () => this.play(); this.$('.st').onclick = stop;
  },
  update() { if (this.hasAttribute('data-idle')) this.still(); else this.play(); }
});
