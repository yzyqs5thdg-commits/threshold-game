/**
 * The drop itself: one WebGL picture of glass or sealing wax. The front page moves it about,
 * and scripts/seals.mjs uses the same code to make the seal pictures in public/seals.
 */
export type Rgb = readonly [number, number, number];
export type DropLook = {
  /** Radius, in CSS pixels. */
  r: number;
  t: number;
  stir: number;
  dx: number;
  dy: number;
  /** 0 is glass, 1 is wax. */
  morph: number;
  flash: number;
  /** How much red ink the glass holds, 0 to 1. */
  ink: number;
  paper: Rgb;
  wax: Rgb;
  /** Where on the screen it is, -0.5 to 0.5, for the light. */
  sx: number;
  sy: number;
};

export const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as unknown as Rgb;

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;
const FRAG = `
precision highp float;
uniform float uBox, uR, uT, uStir, uMorph, uFlash, uPx, uFill, uInk;
uniform vec2 uDir, uSun;
uniform vec3 uPaper, uWax;
uniform sampler2D uUnder, uMark;
const vec3 INK=vec3(.082,.125,.110), PINE=vec3(.059,.365,.302), MINT=vec3(.498,.816,.741), RED=vec3(.753,.231,.176), GOLD=vec3(.690,.514,.153);

float hash(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x), f.y);
}
float fbm(vec2 p){ return .55*noise(p)+.30*noise(p*2.1+7.)+.15*noise(p*4.3+3.); }

float edge(float a){
  float glass = 1. + (.022+uStir*.05)*sin(a*2.+uT*.9) + .014*sin(a*3.-uT*1.3) + uStir*.03*sin(a*5.+uT*4.);
  float wax = 1. + .050*sin(a*3.+.6) + .034*sin(a*5.+2.1) + .020*sin(a*8.+4.);
  return mix(glass, wax, uMorph);
}
// Speed pulls the drop out along its path.
vec2 squash(vec2 q){
  float along = dot(q,uDir); vec2 side = q-uDir*along;
  return uDir*along/(1.+uStir*.20) + side*(1.+uStir*.12);
}
float height(vec2 q0){
  vec2 q = squash(q0);
  float r = length(q)/edge(atan(q.y,q.x+1e-5));
  float glass = sqrt(max(0.,1.-r*r));
  float wax = .30*sqrt(clamp((1.-r)*4.5,0.,1.)) - .10*smoothstep(.76,.66,r);
  float mark = 0.;
  if (uMorph > .3) { vec2 m = q0/1.06*.5+.5; mark = texture2D(uMark,m).r; }
  wax += .085*mark*smoothstep(.72,.62,r);
  return mix(glass, wax, smoothstep(0.,1.,uMorph));
}
// A studio made of soft boxes, for the reflections.
float box(vec3 r, vec3 d, float a, float b){ return smoothstep(a,b,dot(r,normalize(d))); }
vec3 studio(vec3 r){
  vec3 c = mix(vec3(.60,.66,.64), vec3(1.), smoothstep(-.5,.9,-r.y+r.z*.3));
  c = mix(c, INK, .85*smoothstep(.30,.0,abs(r.y-.30+.10*sin(r.x*3.+uT*.3)))*smoothstep(.92,.3,r.z));
  c += 1.7*box(r,vec3(-.55+uSun.x,-.75+uSun.y,.45),.90,.94);
  c += .8*box(r,vec3(.75+uSun.x,-.25+uSun.y,.5),.955,.975);
  c = mix(c, MINT*1.1, .75*box(r,vec3(.45,.85,.25),.72,.98));
  return c;
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uBox-gl_FragCoord.y) - uBox*.5;
  vec2 q = p/uR;
  if (dot(q,q) > 2.4) { gl_FragColor = vec4(0.); return; }
  vec2 s = squash(q);
  float rad = length(s)/edge(atan(s.y,s.x+1e-5));
  float cover = smoothstep(1.+1.2*uPx/uR, 1.-1.2*uPx/uR, rad);

  // The shadow on the paper, with light gathered through the glass inside it.
  vec2 sq = q-vec2(.10,.24)*mix(1.,.38,uMorph);
  float sh = smoothstep(1.22,.45,length(sq))*mix(.20,.36,uMorph);
  vec3 shade = mix(mix(INK,PINE,.55), INK, uMorph);
  vec4 under = vec4(shade*sh, sh);
  if (cover < .003) { gl_FragColor = under; return; }

  float e = 1.6*uPx/uR;
  float h = height(q);
  vec2 g = vec2(height(q+vec2(e,0.))-height(q-vec2(e,0.)), height(q+vec2(0.,e))-height(q-vec2(0.,e)))/(2.*e);
  vec3 n = normalize(vec3(-g*mix(1.,1.25,uMorph),1.));
  float tilt = 1.-n.z;
  vec3 refl = reflect(vec3(0.,0.,-1.), n);

  // Glass: the page bent through it, darker where it is thick, a reflection on top.
  vec2 bend = -n.xy*pow(tilt,1.35)*uR*.95;
  vec2 base = p*.985;
  #define SEE(k) texture2D(uUnder, vec2(.5)+(base+bend*k)/uBox)
  vec3 seen = uFill > .5 ? vec3(SEE(.95).r, SEE(1.).g, SEE(1.05).b) : uPaper;
  // Ink the drop has taken in: it curls about, and fills the glass as uInk goes to 1.
  if (uInk > .005) {
    vec2 w = q*1.5;
    float f = fbm(w + vec2(uT*.16,-uT*.11) + 1.5*fbm(w*1.4-uT*.13));
    float d = smoothstep(-.14,.14,(f-.22)*1.8-(1.-uInk*1.15));
    seen = mix(seen, RED*(.62+.55*h), d*.94);
  }
  vec3 glass = seen*mix(vec3(1.), vec3(.50,.70,.65), pow(tilt,1.5));
  float fres = .035+.80*pow(tilt,2.6);
  glass = mix(glass, studio(refl), clamp(fres,0.,1.));
  glass += 1.0*box(refl,vec3(-.50+uSun.x,-.62+uSun.y,.62),.955,.972)*.9;
  glass += MINT*.55*pow(tilt,1.4)*smoothstep(.35,1.,dot(normalize(n.xy+1e-5),normalize(vec2(.45,.9))));
  glass = mix(glass, glass*vec3(1.,.93,.80)+GOLD*.10, smoothstep(.55,.95,tilt)*(1.-smoothstep(.95,1.,tilt)));
  glass = mix(glass, RED, uFlash*(.25+.55*tilt));

  // Wax: soft, lit from above, a little light inside it.
  vec3 tone = uWax;
  vec3 L = normalize(vec3(-.5+uSun.x,-.75+uSun.y,.75));
  float dif = clamp(dot(n,L),0.,1.);
  float spec = pow(clamp(dot(refl,L),0.,1.),26.);
  float sheen = pow(clamp(dot(refl,L),0.,1.),4.);
  vec3 wax = tone*(.34+.86*dif) + tone*.16*(1.-h*2.) + vec3(1.,.92,.86)*(spec*.55+sheen*.10);

  vec3 col = mix(glass, wax, smoothstep(.18,.62,uMorph));
  gl_FragColor = vec4(mix(under.rgb, col, cover), mix(under.a, 1., cover));
}`;


export function createDrop(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const make = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(prog, 0, "a");
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const names = ["uBox", "uR", "uT", "uStir", "uMorph", "uFlash", "uPx", "uFill", "uInk", "uDir", "uSun", "uPaper", "uWax", "uUnder", "uMark"] as const;
  const u = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(prog, n)])) as Record<(typeof names)[number], WebGLUniformLocation | null>;
  const tex = [gl.createTexture(), gl.createTexture()];
  const load = (unit: number, src: HTMLCanvasElement) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex[unit]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  };
  gl.uniform1i(u.uUnder, 0);
  gl.uniform1i(u.uMark, 1);

  return {
    /** Press the F into the wax. Call once the fonts are in. */
    mark() {
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      const g = c.getContext("2d")!;
      g.fillRect(0, 0, 256, 256);
      g.fillStyle = g.shadowColor = "#fff";
      g.shadowBlur = 5;
      g.textAlign = "center";
      g.font = 'italic 500 150px "Newsreader Variable", Georgia, serif';
      g.fillText("F", 126, 178);
      load(1, c);
    },
    /** `under` is the page redrawn beneath the glass, or null where there is only paper. */
    draw(o: DropLook, px: number, under: HTMLCanvasElement | null) {
      if (under) load(0, under);
      gl.viewport(0, 0, canvas.width, canvas.width);
      gl.uniform1f(u.uBox, canvas.width);
      gl.uniform1f(u.uR, o.r * px);
      gl.uniform1f(u.uT, o.t);
      gl.uniform1f(u.uStir, o.stir);
      gl.uniform1f(u.uMorph, o.morph);
      gl.uniform1f(u.uFlash, o.flash);
      gl.uniform1f(u.uPx, px);
      gl.uniform1f(u.uFill, under ? 1 : 0);
      gl.uniform1f(u.uInk, o.ink);
      gl.uniform2f(u.uDir, o.dx, o.dy);
      gl.uniform2f(u.uSun, o.sx * -0.35, o.sy * -0.35);
      gl.uniform3f(u.uPaper, ...o.paper);
      gl.uniform3f(u.uWax, ...o.wax);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
