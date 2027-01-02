// <curio-silk color-a color-b color-c speed="1" folds="3">  流動絲綢背景
(() => {
  const { Effect, loop, shader, rgb, define } = Curio;
  const FRAG = `
uniform vec3 a,b,k;uniform float folds;uniform vec2 m;
float h(vec2 p){ // 用幾層互相扭曲的正弦波堆出布面高度
  p.x+=.35*sin(p.y*1.7+t*.31)+.12*m.x;p.y+=.28*sin(p.x*1.3-t*.23)+.12*m.y;
  p.x+=.2*sin(p.y*2.9-t*.19);
  return sin(p.x*folds+p.y*1.4+t*.35)*.6+sin(p.x*folds*1.9-p.y*2.1-t*.27)*.28;
}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*res)/res.y*2.;p=mat2(.82,-.57,.57,.82)*p;
  float e=.012,z=h(p);vec3 n=normalize(vec3(z-h(p+vec2(e,0.)),z-h(p+vec2(0.,e)),e*1.5));
  vec3 l=normalize(vec3(-.45,.6,.7));float d=max(0.,dot(n,l)),s=pow(max(0.,dot(reflect(-l,n),vec3(0.,0.,1.))),18.);
  vec3 c=mix(a,b,smoothstep(-.7,.75,z));
  gl_FragColor=vec4(c*(.28+.85*d)+k*s*.6+k*.12*(1.-n.z),1.);
}`;
  define('curio-silk', class extends Effect {
    static observedAttributes = ['color-a', 'color-b', 'color-c', 'speed', 'folds'];
    static html = `<style>:host{display:block;height:100%;min-height:200px;background:#8f2447}canvas{display:block;width:100%;height:100%;border-radius:inherit}</style><canvas aria-hidden="true"></canvas>`;
    mount() {
      this.fx = shader(this.root.querySelector('canvas'), FRAG); if (!this.fx) return;
      let time = 4, m = [0, 0], to = [0, 0];
      this.onpointermove = e => { const b = this.getBoundingClientRect(); to = [(e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2]; };
      this.onpointerleave = () => { to = [0, 0]; };
      this.anim = loop(this, (_, dt) => {
        time += dt * this.num('speed', 1); m = m.map((v, i) => v + (to[i] - v) * .05);
        this.fx.draw({ t: time, m, folds: this.num('folds', 3), a: rgb(this.str('color-a', '#5c1030')), b: rgb(this.str('color-b', '#e8486a')), k: rgb(this.str('color-c', '#ffd9c2')) });
      });
    }
    update() { this.anim?.wake(); }
  });
})();
