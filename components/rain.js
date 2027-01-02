// <curio-rain amount=".5" color="#7a8cff">  雨窗；水珠會折射後面的燈光，用游標可以擦開
(() => {
  const { Effect, shader, loop, define, rgb } = Curio;
  define('curio-rain', class extends Effect {
    static observedAttributes = ['amount', 'color'];
    static html = `<style>:host{display:block;height:100%;min-height:200px;background:#0a0d18;touch-action:pan-y}canvas{display:block;width:100%;height:100%;border-radius:inherit}</style><canvas class="gl" aria-hidden="true"></canvas>`;
    mount() {
      const cv = this.root.querySelector('canvas'), W = 96, H = 54, m = document.createElement('canvas'); m.width = W; m.height = H; const mx = m.getContext('2d'); let last;
      this.fx = shader(cv, `uniform float am;uniform vec3 col;uniform sampler2D wipe;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 city(vec2 u,float b){vec3 c=mix(vec3(.02,.03,.07),col*.28,smoothstep(1.1,-.1,u.y));for(float i=0.;i<34.;i++){float a=h(vec2(i,1.7)),e=h(vec2(i,8.1)),r=mix(.012,.05,h(vec2(i,3.)))+b*.035;vec2 p=vec2(a*2.2-.1,e*.62+.05);p.x+=sin(t*.05+i)*.03;float d=length(u-p);vec3 k=mix(vec3(1.,.72,.42),mix(col,vec3(1.,.35,.5),h(vec2(i,5.))),step(.45,h(vec2(i,9.))));c+=k*smoothstep(r,r*mix(.8,.25,b),d)*mix(.8,.34,b);}return c;}
vec3 layer(vec2 u,float s,float T){vec2 a=vec2(s*1.6,s*.62);vec2 g=u*a;float id=floor(g.x);g.y+=T*.32+h(vec2(id,2.))*9.;vec2 i=floor(g),f=fract(g)-.5;float n=h(i);if(n>am)return vec3(0.);float ph=fract(T*.16+n*7.);float y=.42-smoothstep(0.,.85,ph)*.84;float x=(h(i+3.)-.5)*.55+sin(g.y*7.+n*9.)*.05;vec2 q=(f-vec2(x,y))/a;float d=smoothstep(.032,.006,length(q)*(1.+.25*n));vec2 tr=(vec2(f.x-x,fract(g.y*5.)-.5))/vec2(a.x,a.y*5.);float tt=smoothstep(.011,.002,length(tr))*step(y,f.y)*smoothstep(.45,.0,f.y-y);return vec3((q*d+tr*tt)*24.,max(d,tt));}
vec2 dots(vec2 u,float s,out float m){vec2 g=u*s,i=floor(g),f=fract(g)-.5;float n=h(i+17.);vec2 o=(vec2(n,h(i+31.))-.5)*.6;float r=.06+.26*pow(fract(n*17.),2.);float life=fract(t*.045+n*5.);m=step(n,am)*smoothstep(r,r*.35,length(f-o))*smoothstep(0.,.08,life)*smoothstep(1.,.75,life);return (f-o)*m;}
void main(){vec2 v=gl_FragCoord.xy/res,u=gl_FragCoord.xy/res.y;float w=texture2D(wipe,v).r;vec3 a=layer(u,4.,t)+layer(u*1.2+7.3,5.,t*1.2);float m;vec2 d=dots(u,15.,m);vec2 n=a.xy*.035+d*.42;float k=clamp(a.z+m*(1.-w),0.,1.);float blur=clamp(1.-w-k,0.,1.);vec3 c=city(u-n*2.6,blur);c+=vec3(.05,.06,.08)*blur;c+=k*smoothstep(.2,.9,dot(normalize(vec3(n*60.,1.)),normalize(vec3(-.4,.7,.6))))*.3+k*vec3(.03,.035,.05);gl_FragColor=vec4(c,1.);}`);
      if (!this.fx) return; const gl = this.fx.gl, tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); mx.lineCap = 'round'; mx.fillStyle = '#000'; mx.fillRect(0, 0, W, H);
      const rub = (a, b) => { mx.strokeStyle = 'rgb(255 255 255/.55)'; mx.lineWidth = 9; mx.filter = 'blur(2px)'; mx.beginPath(); mx.moveTo(...a); mx.lineTo(...b); mx.stroke(); mx.filter = 'none'; }; this.onpointermove = e => { const r = this.getBoundingClientRect(), p = [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; if (last) rub(last, p); last = p; }; this.onpointerleave = this.onpointercancel = () => { last = null; }; let dry = 0; this.anim = loop(this, (t, dt) => { dry += dt; if (dry > .1) { dry = 0; mx.fillStyle = 'rgb(0 0 0/.035)'; mx.fillRect(0, 0, W, H); } gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, m); this.fx.draw({ t, am: Math.max(0, Math.min(1, this.num('amount', .5))), col: rgb(this.str('color', '#7a8cff')) }); });
    }
    update() { this.anim?.wake(); }
  });
})();
