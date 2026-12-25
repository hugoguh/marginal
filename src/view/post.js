/* The pixel look: the scene is drawn small, then this adds outlines, glow and a dithered palette. */
const VERTEX = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const FRAGMENT = `varying vec2 u;uniform sampler2D t,d;uniform vec2 s;uniform float n,f,cc,tm;
float z(vec2 p){float q=texture2D(d,p).x;return n*f/(f-q*(f-n));}
float by(vec2 p){vec2 a=floor(mod(p,4.));float v=0.;vec2 b=floor(mod(a,2.)),c=floor(a/2.);v=mod(b.x*2.+b.y*3.,4.)*4.+mod(c.x*2.+c.y*3.,4.);return v/16.-.47;}
void main(){vec3 c=texture2D(t,u).rgb;float a=z(u),l=z(u-vec2(s.x,0)),r=z(u+vec2(s.x,0)),o=z(u+vec2(0,s.y)),b=z(u-vec2(0,s.y));
float e=max(max(a-l,a-r),max(a-o,a-b))/a;float lap=(l+r+o+b-4.*a)/a;c*=1.-.62*smoothstep(.012,.032,e);c+=c*.22*smoothstep(.006,.016,lap)*(1.-step(.012,e));
vec3 g=vec3(0);for(int i=0;i<16;i++){float k=float(i);float an=k*2.4;vec2 q=vec2(cos(an),sin(an))*sqrt(k+1.)*2.6;vec3 h=texture2D(t,u+q*s).rgb;g+=h*smoothstep(.9,1.,min(h.r,h.g))*step(h.b,.8);}c+=g/16.*vec3(.5,.36,.24);
c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.16);c=(c-.5)*1.08+.5;vec2 v=u-.5;c*=1.-dot(v,v)*.42;
if(cc>.5){float y=dot(c,vec3(.35,.5,.15));c=vec3(.62,1.,.86)*(y*1.05+.03);c*=.93+.07*step(1.,mod(gl_FragCoord.y+floor(tm*8.),3.));}
c=floor(c*22.+.5+by(gl_FragCoord.xy)*.85)/22.;gl_FragColor=vec4(c,1.);}`;
export function createPost(T, renderer, camera, w, h) {
  const make = () => {
    const r = new T.WebGLRenderTarget(w, h, { minFilter: T.NearestFilter, magFilter: T.NearestFilter });
    r.depthTexture = new T.DepthTexture(w, h);
    r.depthTexture.type = T.UnsignedIntType;
    return r;
  };
  let target = make();
  const uniforms = {
    t: { value: target.texture },
    d: { value: target.depthTexture },
    s: { value: new T.Vector2(1 / w, 1 / h) },
    n: { value: camera.near },
    f: { value: camera.far },
    cc: { value: 0 },
    tm: { value: 0 },
  };
  const material = new T.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, depthTest: false, depthWrite: false });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  const flat = new T.Scene();
  flat.add(quad);
  const eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const drop = () => {
    target.depthTexture.dispose();
    target.dispose();
  };
  return {
    render(scene, cam, { green, time }) {
      uniforms.cc.value = green ? 1 : 0;
      uniforms.tm.value = time;
      renderer.setRenderTarget(target);
      renderer.render(scene, cam);
      renderer.setRenderTarget(null);
      renderer.render(flat, eye);
    },
    resize(nw, nh) {
      w = nw;
      h = nh;
      drop();
      target = make();
      uniforms.t.value = target.texture;
      uniforms.d.value = target.depthTexture;
      uniforms.s.value.set(1 / w, 1 / h);
    },
    dispose() {
      drop();
      material.dispose();
      quad.geometry.dispose();
    },
  };
}
