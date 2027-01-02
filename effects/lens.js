// <curio-lens zoom="2" size="36" src="圖片網址">  讀圖鏡；一塊可拖動的玻璃磚，壓在哪裡就放大哪裡，四周斜邊會折光
(() => {
  const { Effect, loop, shader, clamp, define, calm } = Curio;
  // 沒給 src 時，畫一張夜間路線圖；站名刻意很小，要透過鏡片才讀得到
  function scene() {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 1024;
    const x = c.getContext('2d'); x.fillStyle = '#0e131d'; x.fillRect(0, 0, 2048, 1024);
    x.fillStyle = '#151c29'; for (let i = 0; i < 26; i++) for (let j = 0; j < 13; j++) { const k = (i * 7 + j * 13) % 5; if (k) x.fillRect(i * 80 + 5, j * 80 + 5, k === 1 ? 34 : 70, k === 2 ? 30 : 70); }
    const trace = P => { x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); };
    x.lineJoin = x.lineCap = 'round'; x.strokeStyle = '#1b3550'; x.lineWidth = 92; trace([[-60, 700], [420, 760], [820, 640], [1240, 700], [1640, 560], [2120, 600]]); x.stroke();
    const LINES = [
      ['#ff8b5e', [[180, 160], [520, 160], [840, 480], [1180, 480], [1500, 800], [1880, 800]], ['北丘', '磚廠', '植物園', '鐘樓', '南埔', '機廠']],
      ['#5fd0c5', [[160, 860], [460, 860], [840, 480], [1000, 320], [1420, 320], [1840, 320]], ['渡口', '舊倉', '', '山腳', '天文台', '東林']],
      ['#f3c969', [[620, 900], [920, 900], [1180, 640], [1180, 480], [1180, 240], [1420, 100]], ['堤岸', '花市', '橋頭', '', '書庫', '後山']],
      ['#a78bfa', [[1880, 480], [1660, 480], [1500, 640], [1500, 800], [1300, 930]], ['港南', '燈塔街', '市集', '', '河口']]
    ];
    LINES.forEach(([k, P]) => { x.strokeStyle = '#0e131d'; x.lineWidth = 26; trace(P); x.stroke(); x.strokeStyle = k; x.lineWidth = 13; trace(P); x.stroke(); });
    x.font = '600 19px system-ui,"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif'; x.textBaseline = 'middle';
    LINES.forEach(([k, P, N]) => P.forEach(([a, b], i) => { x.fillStyle = '#0e131d'; x.beginPath(); x.arc(a, b, 15, 0, 7); x.fill(); x.fillStyle = '#f5f7fb'; x.beginPath(); x.arc(a, b, 9, 0, 7); x.fill(); if (!N[i]) return; x.fillStyle = '#e8edf7'; x.fillText(N[i], a + 21, b - 21); x.font = '500 11px ui-monospace,monospace'; x.fillStyle = k; x.fillText(`${String(i * 4 + 6).padStart(2, '0')}:${String((i * 17 + a) % 60 | 0).padStart(2, '0')}`, a + 21, b - 4); x.font = '600 19px system-ui,"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif'; }));
    return c;
  }
  const FRAG = `
uniform sampler2D img;uniform vec2 c,ts;uniform float r,zoom;
vec3 at(vec2 q){vec2 k=(q-res*.5)/max(res.x/ts.x,res.y/ts.y)/ts+.5;return texture2D(img,clamp(k,.001,.999)).rgb;}
// 圓角方磚的距離場：負值在磚內
float slab(vec2 p){vec2 b=vec2(r*1.2,r*.8)-r*.36,a=abs(p)-b;return length(max(a,0.))+min(max(a.x,a.y),0.)-r*.36;}
void main(){
  vec2 q=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),v=q-c;float d=slab(v);
  vec2 n=normalize(vec2(slab(v+vec2(1.,0.))-slab(v-vec2(1.,0.)),slab(v+vec2(0.,1.))-slab(v-vec2(0.,1.)))+1e-5);
  float s=slab(v-vec2(0.,r*.12));vec3 bg=at(q)*(1.-.5*smoothstep(r*.2,-r*.12,s));
  // 磚面平整，只有四周一圈斜邊會把光折彎；三個色版折的角度略有不同
  float e=smoothstep(-r*.3,0.,d);vec2 m=v/zoom+n*e*e*r*.34;float k=e*r*.03;
  vec3 g=vec3(at(c+m-n*k).r,at(c+m).g,at(c+m+n*k).b);
  float up=dot(n,normalize(vec2(-.45,-.9)));
  g=g*(1.-.25*e)+.035+e*e*(.5*max(0.,up)+.16*max(0.,-up));
  g+=.1*smoothstep(.03,0.,abs(dot(v/r,normalize(vec2(1.,.55)))+.42)-.05)*(1.-e);
  gl_FragColor=vec4(mix(g,bg,smoothstep(-1.5,1.,d)),1.);
}`;
  define('curio-lens', class extends Effect {
    static observedAttributes = ['zoom', 'size', 'src'];
    static html = `<style>
:host{display:block;height:100%;min-height:200px}
button{display:block;width:100%;height:100%;padding:0;border:0;border-radius:inherit;overflow:hidden;background:#0e131d;cursor:grab;touch-action:pan-y}
button:active{cursor:grabbing}button:focus-visible{outline:3px solid #fff;outline-offset:-5px}canvas{display:block;width:100%;height:100%}button{position:relative}.no{position:absolute;inset:0;display:grid;place-content:center;color:#dfe5f2;font:15px/1.5 system-ui,"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif}.no[hidden]{display:none}
</style><button type="button" aria-label="讀圖鏡，可拖動，也可用方向鍵移動"><canvas></canvas><span class="no" role="status" hidden>圖片讀不到</span></button>`;
    mount() {
      const btn = this.root.querySelector('button');
      this.fx = shader(this.root.querySelector('canvas'), FRAG, 2);
      if (!this.fx) return;
      let x = .4, y = .47, tx = x, ty = y, vx = 0, vy = 0, grab = null;
      this.load();
      this.anim = loop(this, () => {
        if (!this.size) return false;
        // 彈簧追上目標位置
        if (calm.matches) { x = tx; y = ty; } else { vx = (vx + (tx - x) * .16) * .7; vy = (vy + (ty - y) * .16) * .7; x += vx; y += vy; }
        const w = this.root.querySelector('canvas').width || 1, h = this.root.querySelector('canvas').height || 1;
        this.fx.draw({ ts: this.size, c: [x * w, y * h], r: Math.min(w, h) * clamp(this.num('size', 36), 15, 60) / 100 * .8, zoom: clamp(this.num('zoom', 2), 1.1, 4) });
        return Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(vx) + Math.abs(vy) > 1e-4;
      });
      // 手指要按在鏡片上才拖動，按在其他地方照常捲動頁面
      const hit = p => { const b = btn.getBoundingClientRect(), r = Math.min(b.width, b.height) * clamp(this.num('size', 36), 15, 60) / 100 * .8; return Math.abs(p.clientX - b.left - tx * b.width) < r * 1.2 && Math.abs(p.clientY - b.top - ty * b.height) < r * .8; };
      btn.addEventListener('touchstart', e => { if (hit(e.touches[0])) e.preventDefault(); }, { passive: false });
      btn.onpointerdown = e => { if (e.pointerType === 'touch' && !hit(e)) return; const b = btn.getBoundingClientRect(); grab = [e.clientX - tx * b.width, e.clientY - ty * b.height, e.clientX, e.clientY]; btn.setPointerCapture(e.pointerId); Curio.grip(btn, e.pointerId); };
      btn.onpointermove = e => { if (!grab) return; const b = btn.getBoundingClientRect(); tx = clamp((e.clientX - grab[0]) / b.width); ty = clamp((e.clientY - grab[1]) / b.height); this.anim.wake(); };
      // 沒有拖就放開：鏡子滑到點的地方
      btn.onpointerup = btn.onpointercancel = e => { if (grab && e.type === 'pointerup' && Math.hypot(e.clientX - grab[2], e.clientY - grab[3]) < 4) { const b = btn.getBoundingClientRect(); tx = clamp((e.clientX - b.left) / b.width); ty = clamp((e.clientY - b.top) / b.height); this.anim.wake(); } grab = null; };
      btn.onkeydown = e => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (m) { e.preventDefault(); tx = clamp(tx + m[0] * .06); ty = clamp(ty + m[1] * .06); this.anim.wake(); } };
    }
    load() {
      const src = this.str('src', ''), say = this.root.querySelector('.no'); this.loaded = src;
      const put = (im, w, h) => { const g = this.fx?.gl; if (!g) return; g.bindTexture(g.TEXTURE_2D, this.fx.pic ??= g.createTexture()); say.hidden = true; [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(([k, v]) => g.texParameteri(g.TEXTURE_2D, k, v)); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im); if (!src) { g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); } this.size = [w, h]; this.anim?.wake(); };
      if (!src) { const s = scene(); put(s, s.width, s.height); return; }
      const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { if (this.loaded === src) put(im, im.naturalWidth, im.naturalHeight); }; im.onerror = () => { if (this.loaded === src) say.hidden = false; }; im.src = src;
    }
    update() { if (this.fx && this.loaded !== this.str('src', '')) this.load(); this.anim?.wake(); }
  });
})();
