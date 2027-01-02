// <curio-prism ribs="14" spread="1" speed="1">  直紋玻璃後面的光譜
(() => {
  const { Effect, loop, shader, define } = Curio;
  const FRAG = `
uniform float ribs,spread;uniform vec2 m;
vec3 spec(float x){return clamp(vec3(1.5-abs(4.*x-3.),1.5-abs(4.*x-2.),1.5-abs(4.*x-1.)),0.,1.);}
void main(){
  vec2 u=gl_FragCoord.xy/res;float w=res.x/res.y,n=max(2.,floor(ribs)),f=fract(u.x*n)-.5;
  // 每一條玻璃像小凸透鏡，把背後的光往兩側推
  float x=u.x+f*(1.9/n)*(1.+1.5*spread);
  float y=u.y+.05*sin(x*5.+t*.5);
  float beam=.5+.24*sin(x*3.1+t*.42)+.14*sin(x*6.7-t*.31)+.12*m.y;
  float q=(y-beam)*(2.6/(.35+spread))+.5;
  vec3 c=spec(clamp(q,0.,1.))*smoothstep(-.12,.22,q)*smoothstep(1.12,.78,q);
  c+=vec3(.95,.98,1.)*.55*exp(-pow((q-.5)*3.4,2.))*(.6+.4*sin(x*4.+t*.6+m.x*2.));
  c+=vec3(.05,.07,.13)*(1.2-u.y);
  c*=.72+.42*(1.-pow(abs(f)*2.,3.));c+=.1*smoothstep(.46,.5,f);
  gl_FragColor=vec4(c,1.);
}`;
  define('curio-prism', class extends Effect {
    static observedAttributes = ['ribs', 'spread', 'speed'];
    static html = `<style>:host{display:block;height:100%;min-height:200px;background:#0b0f1c}canvas{display:block;width:100%;height:100%;border-radius:inherit}</style><canvas aria-hidden="true"></canvas>`;
    mount() {
      this.fx = shader(this.root.querySelector('canvas'), FRAG); if (!this.fx) return;
      let time = 3, m = [0, 0], to = [0, 0];
      this.onpointermove = e => { const b = this.getBoundingClientRect(); to = [(e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2]; };
      this.onpointerleave = () => { to = [0, 0]; };
      this.anim = loop(this, (_, dt) => { time += dt * this.num('speed', 1); m = m.map((v, i) => v + (to[i] - v) * .06); this.fx.draw({ t: time, m, ribs: this.num('ribs', 14), spread: this.num('spread', 1) }); });
    }
    update() { this.anim?.wake(); }
  });
})();
