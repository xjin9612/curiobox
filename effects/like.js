// <curio-like count="128" liked color="#ff4d6d" burst="14" fail>  按讚數字；按下馬上變色，背景再送出，失敗就退回並說明原因；可把 el.save 設成非同步函式，收到 { liked, count }，回傳數字就用它當新的讚數，丟出錯誤就退回；事件 change、saved、fail，detail 有 liked 與 count；fail 是示範失敗
(() => {
  const { Effect, define, calm, esc } = Curio, WHY = '連線中斷，沒有存到';
  define('curio-like', class extends Effect {
    static observedAttributes = ['count', 'liked', 'color', 'burst'];
    static html = `<style>
:host{color-scheme:var(--curio-scheme,dark);position:relative;display:inline-block;-webkit-tap-highlight-color:transparent}
.h{position:relative;display:flex;align-items:center;gap:16px;min-height:72px;padding:0 28px 0 24px;border-radius:36px;background:linear-gradient(155deg,light-dark(rgb(255 255 255/.8),rgb(255 255 255/.24)),light-dark(rgb(255 255 255/.3),rgb(255 255 255/.07))),light-dark(rgb(236 240 249/.7),rgb(24 25 31/.55));-webkit-backdrop-filter:blur(22px) saturate(170%);backdrop-filter:blur(22px) saturate(170%);color:light-dark(#161c2e,#f3f7fd);border:1px solid light-dark(rgb(18 28 56/.16),rgb(255 255 255/.26));box-shadow:inset 0 1px 0 light-dark(#fff,rgb(255 255 255/.45)),0 1px 2px light-dark(rgb(18 28 56/.14),rgb(0 0 0/.34)),0 4px 8px light-dark(rgb(18 28 56/.08),rgb(0 0 0/.22)),0 12px 24px -2px light-dark(rgb(18 28 56/.1),rgb(0 0 0/.28)),0 28px 56px -8px light-dark(rgb(18 28 56/.14),rgb(0 0 0/.4));font:700 32px/1 system-ui,sans-serif;font-variant-numeric:tabular-nums;cursor:pointer;touch-action:manipulation;transition:scale .12s}
.h:active{scale:.96}button:focus-visible{outline:3px solid currentColor;outline-offset:4px}
svg{width:36px;height:36px;fill:none;stroke:currentColor;stroke-width:2;overflow:visible;transition:fill .08s,stroke .08s}[aria-pressed=true] svg{fill:var(--c);stroke:var(--c)}
.n{display:flex;height:1.2em;line-height:1.2;overflow:hidden}.n span{display:block}
b{position:absolute;left:42px;top:50%;width:9px;height:9px;margin:-4.5px;border-radius:50%;pointer-events:none}
/* 失敗的說明浮在下面，不推動旁邊的內容 */
.m{position:absolute;z-index:3;left:50%;top:calc(100% + 8px);translate:-50% 0;display:flex;align-items:center;width:max-content;max-width:min(340px,92vw);padding-inline-start:16px;border:1px solid light-dark(rgb(18 28 56/.14),rgb(255 255 255/.24));border-radius:16px;background:light-dark(rgb(255 255 255/.97),rgb(24 25 31/.94));box-shadow:0 4px 8px light-dark(rgb(18 28 56/.1),rgb(0 0 0/.3)),0 16px 32px -4px light-dark(rgb(18 28 56/.22),rgb(0 0 0/.5));color:light-dark(#a3281f,#ffc4be);font:14px/1.5 system-ui,-apple-system,"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif}.m:empty{display:none}
.m button{flex:none;min-height:44px;padding:0 16px;border:0;border-radius:15px;background:none;color:light-dark(#161c2e,#f3f7fd);font:inherit;font-weight:650;text-decoration:underline;text-underline-offset:4px;cursor:pointer}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style><button class="h" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.6 3.5 9.3A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.3c0 6.3-8.5 11.2-8.5 11.2z"/></svg><span class="n" aria-hidden="true"></span></button><div class="m" role="status"></div>`;
    get now() { return { liked: this.hasAttribute('liked'), count: Math.max(0, Math.round(this.num('count', 0))) }; }
    put({ liked, count }) { this.toggleAttribute('liked', liked); this.setAttribute('count', count); }
    mount() {
      this.btn = this.root.querySelector('.h'); this.note = this.root.querySelector('.m'); this.shown = null; this.kept = null; this.busy = false; this.update();
      this.btn.onclick = () => this.press(!this.hasAttribute('liked'));
    }
    press(liked) {
      const was = this.now, now = { liked, count: Math.max(0, was.count + (liked ? 1 : -1)) };
      this.note.replaceChildren(); this.kept ??= was; this.put(now); if (liked) this.pop(); this.emit('change', now);
      // 停手一下才送；送的途中又改了，等這次結束再送最後的樣子
      clearTimeout(this.wait); if (this.save || this.hasAttribute('fail')) this.wait = setTimeout(() => this.send(), 250); else this.kept = null;
    }
    async send() {
      if (this.busy) return; const want = this.now, kept = this.kept; if (!kept || want.liked === kept.liked) { this.kept = null; return; }
      this.busy = true; let real, why = null;
      try { real = await (this.save ? this.save(want) : new Promise((_, no) => { this.job = setTimeout(no, 700); })); } catch (e) { why = e?.message || WHY; }
      this.busy = false; if (!this.isConnected) return; const same = this.now.liked === want.liked;
      if (why !== null) {
        // 後來又改回去的話，跟原本一樣，不用說明
        this.put(kept); this.kept = null; if (!same) return; this.emit('fail', { ...kept, reason: why });
        // 英文的錯誤訊息是給工程師看的，換成看得懂的說法
        this.note.innerHTML = `<span>${esc(/[^\x00-\x7f]/.test(why) ? why : WHY)}</span><button type="button">再試一次</button>`; this.note.lastChild.onclick = () => { this.btn.focus({ preventScroll: true }); this.press(want.liked); }; return;
      }
      if (same) { this.kept = null; if (Number.isFinite(real)) this.put({ liked: want.liked, count: real }); this.emit('saved', this.now); } else { this.kept = want; this.send(); }
    }
    update() {
      if (!this.btn) return;
      const { count: n, liked } = this.now, text = n.toLocaleString('en-US'), old = this.shown;
      this.btn.style.setProperty('--c', this.str('color', '#ff4d6d'));
      this.btn.setAttribute('aria-pressed', liked); this.btn.setAttribute('aria-label', `喜歡，目前 ${text}`);
      if (old === n) return;
      const box = this.root.querySelector('.n'), before = old === null ? '' : old.toLocaleString('en-US');
      box.replaceChildren(...[...text].map((ch, i) => {
        const s = document.createElement('span'); s.textContent = ch;
        // 只有變動的位數會滾動
        if (old !== null && !calm.matches && before[before.length - text.length + i] !== ch) s.animate([{ translate: `0 ${n > old ? 100 : -100}%`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.9,.3,1.25)' });
        return s;
      }));
      this.shown = n;
    }
    pop() {
      if (calm.matches) return;
      this.root.querySelector('svg').animate([{ scale: .5 }, { scale: 1.32 }, { scale: .94 }, { scale: 1 }], { duration: 460, easing: 'ease-out' });
      const n = Math.max(0, Math.min(40, this.num('burst', 14))), hue = [this.str('color', '#ff4d6d'), '#ffb703', '#7c5cff', '#22b8a6'];
      for (let i = 0; i < n; i++) {
        const p = document.createElement('b'), a = i / n * 6.283 + Math.random() * .4, d = 44 + Math.random() * 34;
        p.style.background = hue[i % 4]; this.btn.append(p);
        p.animate([{ translate: '0 0', scale: 1 }, { translate: `${Math.cos(a) * d}px ${Math.sin(a) * d}px`, scale: 1, offset: .6 }, { translate: `${Math.cos(a) * d * 1.1}px ${Math.sin(a) * d * 1.1 + 14}px`, scale: 0 }], { duration: 620 + Math.random() * 200, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => p.remove();
      }
    }
  });
})();
