// <curio-unwrap once="tablet">內容</curio-unwrap>  撕保護膜；新東西第一次打開時蓋著一層膜，從右上角拉開；once 給一個名字，撕過就記在這個瀏覽器，下次不再出現，不寫就每次都有；事件 done；el.reset() 重新貼上
(() => {
  const { Effect, define, calm, clamp } = Curio, KEY = 'curio-unwrap:';
  define('curio-unwrap', class extends Effect {
    static html = `<style>
:host{color-scheme:var(--curio-scheme,dark);position:relative;display:block;width:100%;max-width:340px;border-radius:24px;overflow:hidden;-webkit-tap-highlight-color:transparent}
.in{min-height:190px}.demo{display:grid;align-content:space-between;gap:24px;min-height:190px;padding:20px;color:#fff;font:16px/1.5 system-ui,-apple-system,"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif;background:radial-gradient(90% 120% at 100% 0,#ff9a6b,transparent 60%),linear-gradient(150deg,#27336f,#6a3b78)}.demo b{display:block;font-size:40px;font-weight:300;line-height:1.1}.demo p{margin:0}
.f,.b{position:absolute;inset:0;pointer-events:none;user-select:none;-webkit-user-select:none}.f{pointer-events:auto;background:repeating-linear-gradient(115deg,rgb(255 255 255/.05) 0 2px,transparent 2px 7px),linear-gradient(115deg,rgb(190 220 255/.2),rgb(255 255 255/.42) 38%,rgb(190 220 255/.16) 46%,rgb(255 255 255/.26) 72%,rgb(200 225 255/.2)),rgb(150 185 225/.14);-webkit-backdrop-filter:blur(1.5px) saturate(80%);backdrop-filter:blur(1.5px) saturate(80%)}
.b{filter:drop-shadow(-3px 5px 7px rgb(0 0 0/.36))}.b i{position:absolute;inset:0;background:linear-gradient(var(--a,135deg),rgb(255 255 255/.96) calc(var(--m,50%) - 40px),rgb(214 228 246/.95) var(--m,50%),rgb(238 245 253/.92) calc(var(--m,50%) + 26px))}
button{position:absolute;z-index:2;right:0;top:0;width:88px;height:64px;padding:0;border:0;border-radius:0 24px 0 24px;background:none;cursor:grab;touch-action:none;color:#fff;font:650 14px/1 system-ui,"Noto Sans TC",sans-serif}button:active{cursor:grabbing}button span{position:absolute;right:8px;top:8px;padding:12px 12px;border-radius:8px 18px 8px 8px;background:#2769d8;box-shadow:0 2px 8px rgb(0 0 0/.3);transition:opacity .16s}button:focus-visible{outline:3px solid #fff;outline-offset:-4px}.go span{opacity:0}.off .f,.off .b,.off button{display:none}
</style><div class="w"><div class="in"><slot><div class="demo"><p>新平板，第一次開機</p><div><b>哈囉</b><p>先把這層膜撕掉</p></div></div></slot></div><div class="f"></div><div class="b"><i></i></div><button type="button" aria-label="撕開保護膜"><span aria-hidden="true">撕開</span></button></div>`;
    mount() {
      const q = s => this.root.querySelector(s), w = q('.w'), f = q('.f'), b = q('.b'), flap = q('.b i'), g = q('button'), name = this.getAttribute('once'); let W = 0, H = 0, x = 0, y = 0, held = null, raf = 0;
      let gone = false; try { gone = !!name && localStorage.getItem(KEY + name) === '1'; } catch {} w.classList.toggle('off', gone);
      const poly = P => P.length ? `polygon(${P.map(([a, c]) => `${a.toFixed(1)}px ${c.toFixed(1)}px`).join(',')})` : 'polygon(0 0)';
      // 右上角被拉到 (x, y)：摺線是兩點的中垂線，一側還貼著，另一側翻過來
      const put = (a, c) => {
        x = a; y = c; const dx = W - x, dy = -y, d = Math.hypot(dx, dy); w.classList.toggle('go', d > 6); if (d < 1) { f.style.clipPath = ''; b.style.visibility = 'hidden'; return; } b.style.visibility = '';
        const nx = dx / d, ny = dy / d, mx = (W + x) / 2, my = y / 2, side = p => (p[0] - mx) * nx + (p[1] - my) * ny, R = [[0, 0], [W, 0], [W, H], [0, H]], cut = keep => { const o = []; R.forEach((p, i) => { const n = R[(i + 1) % 4], s = side(p) * keep, t = side(n) * keep; if (s >= 0) o.push(p); if (s * t < 0) { const u = s / (s - t); o.push([p[0] + (n[0] - p[0]) * u, p[1] + (n[1] - p[1]) * u]); } }); return o; };
        f.style.clipPath = poly(cut(-1)); const back = cut(1).map(p => { const s = side(p) * 2; return [p[0] - nx * s, p[1] - ny * s]; }); flap.style.clipPath = poly(back); flap.style.setProperty('--a', Math.atan2(nx, -ny) * 180 / Math.PI + 'deg'); const L = Math.abs(W * nx) + Math.abs(H * ny), at = ((mx - W / 2) * nx + (my - H / 2) * ny + L / 2) / L * 100; flap.style.setProperty('--m', at + '%');
      };
      const size = () => { W = this.clientWidth; H = this.clientHeight; }, glide = (a, c, ms, then) => { cancelAnimationFrame(raf); const x0 = x, y0 = y, t0 = performance.now(), D = calm.matches ? 1 : ms; const go = n => { const u = clamp((n - t0) / D), e = 1 - (1 - u) ** 3; put(x0 + (a - x0) * e, y0 + (c - y0) * e); if (u < 1) raf = requestAnimationFrame(go); else then?.(); }; raf = requestAnimationFrame(go); };
      const off = () => { glide(-W * 1.15, H * 1.25, 420, () => { w.classList.add('off'); try { if (name) localStorage.setItem(KEY + name, '1'); } catch {} this.emit('done', {}); }); };
      g.onpointerdown = e => { if (e.button) return; e.preventDefault(); cancelAnimationFrame(raf); size(); g.setPointerCapture(e.pointerId); Curio.grip(g, e.pointerId); held = [e.clientX, e.clientY, false]; if (!w.classList.contains('go')) { x = W; y = 0; } }; g.onpointermove = e => { if (!held) return; const dx = e.clientX - held[0], dy = e.clientY - held[1]; if (Math.hypot(dx, dy) > 4) held[2] = true; put(Math.min(W - 1, W + dx), Math.max(0, dy)); };
      g.onpointerup = g.onpointercancel = e => { if (!held) return; const go = held[2] && e.type === 'pointerup' && (W - x) / W + y / H > .62; if (go) off(); else if (held[2]) glide(W, 0, 280); this.pulled = held[2] && e.type === 'pointerup'; held = null; }; g.onclick = () => { if (this.pulled) { this.pulled = false; return; } size(); x = W; y = 0; off(); };
      this.reset = () => { try { if (name) localStorage.removeItem(KEY + name); } catch {} cancelAnimationFrame(raf); size(); w.classList.remove('off'); put(W, 0); }; this.halt = () => cancelAnimationFrame(raf); size(); put(W, 0);
    }
    clean() { this.halt?.(); super.clean(); }
  });
})();
