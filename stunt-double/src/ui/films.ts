/** Draws the films onto one canvas so that one can melt into the next. Returns null where the browser cannot do it, and the plain videos show instead. */
export interface Screen { draw: (o: { from: HTMLVideoElement; to: HTMLVideoElement; mix: number; speed: number; time: number; mouse: [number, number]; press: number }) => void; end: () => void }

const VERT = "attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
const FRAG = `precision highp float;varying vec2 u;uniform sampler2D a,b;uniform vec2 res,mouse;uniform float mixing,speed,time,press;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float cloud(vec2 p){return n(p)*.6+n(p*2.1+7.)*.3+n(p*4.3+3.)*.1;}
/* Wide screens: the object sits right of center so the words have room. Tall screens: it sits in the upper part. */
vec3 film(sampler2D t,vec2 q,float split){
  float ar=16./9.,wide=step(1.,res.x/res.y);
  float tall=min(max(res.y,res.x/ar),res.x*mix(2.05,9.,wide)/ar);vec2 size=vec2(tall*ar,tall)/res;
  vec2 mid=mix(vec2(.5,.66),vec2(.65,.5),wide);vec2 c=(q-mid)/size+.5;
  vec2 e=smoothstep(vec2(0.),vec2(.2,.14),c)*smoothstep(vec2(0.),vec2(.02,.14),1.-c);float edge=mix(e.x*e.y,smoothstep(0.,.2,c.x),wide);
  vec2 d=vec2(split,split*.3);
  return vec3(texture2D(t,c+d).r,texture2D(t,c).g,texture2D(t,c-d).b)*edge;}
void main(){
  float asp=res.x/res.y;vec2 q=u;float w=cloud(vec2(q.x*asp,q.y)*2.2+vec2(time*.04,-time*.06));
  vec2 dm=(q-mouse)*vec2(asp,1.);float r=length(dm);float lens=exp(-r*r*22.)*press;q+=normalize(dm+1e-4)/vec2(asp,1.)*sin(r*34.-time*5.)*lens*.012;
  float hump=sin(mixing*3.14159);vec2 flow=vec2(w-.5,cloud(vec2(q.x*asp,q.y)*2.2+11.)-.5);
  float split=hump*.0016+speed*.0;
  float m=smoothstep(0.,1.,clamp(mixing*2.1-w*1.1,0.,1.));
  vec3 A=film(a,q+flow*mixing*.55+vec2(0.,mixing*.08),split),B=film(b,q-flow*(1.-mixing)*.55-vec2(0.,(1.-mixing)*.08),split);
  vec3 c=mix(A,B,m);float rim=smoothstep(.0,.5,m)*smoothstep(1.,.5,m);c+=rim*hump*mix(vec3(.16,.2,.32),vec3(.36,.12,.07),w)*.55*(.3+length(A+B)*.5);
  /* Dark where the menu, the words and the timeline sit. */
  float wide=step(1.,asp);c*=mix(mix(.0,1.,smoothstep(.36,.62,u.y)),mix(.16,1.,smoothstep(.14,.52,u.x+max(0.,u.y-.62)*.8)),wide);c*=mix(.1,1.,smoothstep(.08,.33,u.y))*mix(.16,1.,smoothstep(.02,.15,1.-u.y));
  gl_FragColor=vec4(c,1.);}`;

export function screen(canvas: HTMLCanvasElement): Screen | null {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const make = (kind: number, text: string) => { const s = gl.createShader(kind)!; gl.shaderSource(s, text); gl.compileShader(s); return s; };
  const prog = gl.createProgram()!; gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
  const at = (n: string) => gl.getUniformLocation(prog, n), U = { a: at("a"), b: at("b"), res: at("res"), mouse: at("mouse"), mixing: at("mixing"), speed: at("speed"), time: at("time"), press: at("press") };
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.uniform1i(U.a, 0); gl.uniform1i(U.b, 1);
  // One texture for each film. Until a film has loaded it shows the film's still picture, so there is never a black screen.
  const kept = new Map<HTMLVideoElement, WebGLTexture>(), stills = new Map<HTMLVideoElement, HTMLImageElement>(), shown = new Map<HTMLVideoElement, number | string>();
  const bind = (unit: number, v: HTMLVideoElement) => {
    gl.activeTexture(gl.TEXTURE0 + unit); let t = kept.get(v);
    if (!t) { t = gl.createTexture()!; kept.set(v, t); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(3)); for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]] as const) gl.texParameteri(gl.TEXTURE_2D, k, x); }
    gl.bindTexture(gl.TEXTURE_2D, t);
    const put = (what: HTMLVideoElement | HTMLImageElement, as: number | string) => { if (shown.get(v) !== as) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, what); shown.set(v, as); } };
    if (v.readyState >= 2) return put(v, v.currentTime);
    if (typeof shown.get(v) === "number" || !v.poster) return;
    let still = stills.get(v); if (!still) { still = new Image(); still.src = v.poster; stills.set(v, still); }
    if (still.complete && still.naturalWidth) put(still, "still");
  };
  return {
    draw(o) {
      const k = Math.min(devicePixelRatio, 2), w = Math.round(canvas.clientWidth * k), h = Math.round(canvas.clientHeight * k);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      bind(0, o.from); bind(1, o.to);
      gl.uniform2f(U.res, w, h); gl.uniform2f(U.mouse, ...o.mouse); gl.uniform1f(U.mixing, o.mix); gl.uniform1f(U.speed, o.speed); gl.uniform1f(U.time, o.time); gl.uniform1f(U.press, o.press); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    end() { for (const t of kept.values()) gl.deleteTexture(t); },
  };
}
