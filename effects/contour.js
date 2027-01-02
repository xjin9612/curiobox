// <curio-contour lines="12" color-a color-b speed="1">  等高線背景，游標處會隆起
(() => {
  const { Effect, loop, shader, rgb, define } = Curio;
  const FRAG = `
uniform vec3 a,b;uniform float lines;uniform vec2 m;uniform float lift;
float r(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(r(i),r(i+vec2(1.,0.)),f.x),mix(r(i+vec2(0.,1.)),r(i+1.),f.x),f.y);}
float land(vec2 p){return n(p*1.5+t*.04)*.66+n(p*3.1-t*.03+7.)*.26+n(p*6.3+3.)*.08;}
void main(){
  vec2 p=gl_FragCoord.xy/res.y,q=m*vec2(res.x/res.y,1.);float h=land(p+2.)+lift*.42*exp(-dot(p-q,p-q)*13.);
  // 用相鄰像素的高度差換算線寬，坡度再陡線也一樣細
  float e=1./res.y,v=h*lines;vec2 g=vec2(land(p+2.+vec2(e,0.))+lift*.42*exp(-dot(p+vec2(e,0.)-q,p+vec2(e,0.)-q)*13.)-h,land(p+2.+vec2(0.,e))+lift*.42*exp(-dot(p+vec2(0.,e)-q,p+vec2(0.,e)-q)*13.)-h)*lines;
  float w=max(length(g),1e-4),d=abs(fract(v-.5)-.5)/w,k=floor(v+.5),bold=step(mod(k,4.),.5);
  float line=1.-smoothstep(.6+bold*.9,1.6+bold*1.1,d);
  vec3 c=mix(a,a*1.35+b*.12,floor(v)/lines);
  gl_FragColor=vec4(mix(c,b,line*(.55+.45*bold)),1.);
}`;
  define('curio-contour', class extends Effect {
    static observedAttributes = ['lines', 'color-a', 'color-b', 'speed'];
    static html = `<style>:host{display:block;height:100%;min-height:200px;background:#1f4d3a}canvas{display:block;width:100%;height:100%;border-radius:inherit}</style><canvas aria-hidden="true"></canvas>`;
    mount() {
      this.fx = shader(this.root.querySelector('canvas'), FRAG, 2); if (!this.fx) return;
      let time = 5, m = [.6, .5], to = [.6, .5], lift = 0, up = 0;
      this.onpointermove = e => { const b = this.getBoundingClientRect(); to = [(e.clientX - b.left) / b.width, 1 - (e.clientY - b.top) / b.height]; if (lift < .05) m = to.slice(); up = 1; }; this.onpointerleave = this.onpointercancel = () => { up = 0; };
      this.anim = loop(this, (_, dt) => { time += dt * this.num('speed', 1); lift += (up - lift) * .07; m = m.map((v, i) => v + (to[i] - v) * .12); this.fx.draw({ t: time, m, lift, lines: this.num('lines', 12), a: rgb(this.str('color-a', '#1f4d3a')), b: rgb(this.str('color-b', '#f3e9c6')) }); });
    }
    update() { this.anim?.wake(); }
  });
})();
