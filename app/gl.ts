// Rendu de la scène : un mur, des écrans et le portrait, tous éclairés par les mêmes lampes.
// Unités : pixels CSS, origine au centre de la fenêtre, y vers le bas, z vers la caméra.

export type Vec3 = [number, number, number];
// wash : part de la lampe qui atteint le mur (un contre-jour n’éclaire que lui)
export type Lamp = { at: Vec3; color: Vec3; reach: number; wash: number };
export type Panel = {
  key: string;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  ry: number;
  rx: number;
  bend: number;
  light: number;
  blur: number;
  front: boolean;
};
export type Frame = {
  w: number;
  h: number;
  lamps: Lamp[];
  portrait: { x: number; y: number; w: number; h: number; fade: number; melt: number; tilt: number };
  ambient: number;
  wall: Vec3;
  panels: Panel[];
};

export const LAMPS = 6;
const TONE = `vec3 tone(vec3 c){return pow(clamp(c/(c*.25+1.)*1.25,0.,1.),vec3(1./2.2));}`;
const HEAD = `#version 300 es
precision highp float;
`;

const WALL_VS = `${HEAD}in vec2 a;void main(){gl_Position=vec4(a*2.-1.,0.,1.);}`;
const WALL_FS = `${HEAD}
uniform vec2 res;uniform vec2 view;uniform vec3 at[${LAMPS}];uniform vec3 col[${LAMPS}];uniform vec3 wall;
out vec4 o;${TONE}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
  vec2 f=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res;
  vec3 w=vec3((f-.5)*view*1.35,-view.y*.62);
  // le mur se courbe vers le sol, comme un fond de studio
  float s=smoothstep(.62,1.05,f.y);w.z+=s*view.y*.5;
  vec3 c=wall*(1.-.55*s);
  float R=view.y*.62;
  for(int i=0;i<${LAMPS};i++){vec3 d=at[i]-w;float k=R*R/(R*R+dot(d,d));c+=col[i]*k*k*k*(1.-.5*s);}
  vec2 v=(f-.5)*vec2(1.05,1.);c*=1.-.62*smoothstep(.2,.95,length(v)*1.35);
  vec3 r=tone(c);
  float n=hash(gl_FragCoord.xy)+hash(gl_FragCoord.xy+57.)-1.;
  o=vec4(r+n*(.0105+.012*r),1.);
}`;

const PANEL_VS = `${HEAD}in vec2 a;
uniform vec2 view;uniform float eye;uniform vec3 at;uniform vec2 size;uniform vec2 rot;uniform float bend;
out vec2 uv;out vec3 pos;
void main(){
  uv=a;vec2 q=(a-.5)*size;float e=(a.x-.5)*2.;vec3 p=vec3(q,-bend*size.x*e*e);
  float cy=cos(rot.x),sy=sin(rot.x);p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);
  float cx=cos(rot.y),sx=sin(rot.y);p=vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);
  p+=at;pos=p;
  gl_Position=vec4(p.x*2./view.x,-p.y*2./view.y,0.,(eye-p.z)/eye);
}`;
const PANEL_FS = `${HEAD}in vec2 uv;in vec3 pos;uniform sampler2D tex;uniform vec2 size;uniform float light;uniform float blur;uniform float radius;
out vec4 o;${TONE}
void main(){
  vec2 q=abs((uv-.5)*size)-size*.5+radius;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
  float aa=max(fwidth(d),.6)*(1.+blur*2.);
  float m=1.-smoothstep(-aa,0.,d);if(m<.004)discard;
  vec3 c=pow(texture(tex,uv,blur).rgb,vec3(2.2))*light;
  c+=vec3(.55)*light*(1.-smoothstep(0.,1.6,-d))*.18;
  o=vec4(tone(c)*m,m);
}`;
const FACE_FS = `${HEAD}in vec2 uv;in vec3 pos;uniform sampler2D tex;uniform sampler2D relief;
uniform vec3 lamp[${LAMPS}];uniform vec3 col[${LAMPS}];uniform float reach[${LAMPS}];uniform float ambient;uniform float fade;uniform float melt;
out vec4 o;${TONE}
void main(){
  vec4 t=texture(tex,uv);if(t.a<.004)discard;
  vec3 a=pow(t.rgb,vec3(2.2));
  vec3 n=normalize(texture(relief,uv).xyz*2.-1.);n.y=-n.y;
  vec3 c=vec3(ambient);
  for(int i=0;i<${LAMPS};i++){
    vec3 d=lamp[i]-pos;float q=length(d);
    float l=clamp((dot(n,d/q)+.14)/1.14,0.,1.);
    c+=col[i]*pow(l,1.3)/(1.+q*q/(reach[i]*reach[i]));
  }
  c*=1.-fade*smoothstep(.62,1.,uv.y);
  float m=t.a*(1.-melt*smoothstep(.66,.98,uv.y));
  o=vec4(tone(a*c)*m,m);
}`;

type GL = WebGL2RenderingContext;
function program(gl: GL, vs: string, fs: string) {
  const p = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, "a");
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(p) || "shader");
  }
  const at = new Map<string, WebGLUniformLocation | null>();
  return {
    p,
    u: (name: string) => {
      if (!at.has(name)) at.set(name, gl.getUniformLocation(p, name));
      return at.get(name)!;
    },
  };
}

// Une bande de 24 colonnes : assez pour courber un écran.
function strip(gl: GL, n: number) {
  const v: number[] = [];
  for (let i = 0; i <= n; i++) v.push(i / n, 0, i / n, 1);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, (n + 1) * 2);
}

function lampArrays(lamps: Lamp[]) {
  const at = new Float32Array(LAMPS * 3);
  const col = new Float32Array(LAMPS * 3);
  const wash = new Float32Array(LAMPS * 3);
  const reach = new Float32Array(LAMPS).fill(1);
  lamps.slice(0, LAMPS).forEach((l, i) => {
    at.set(l.at, i * 3);
    col.set(l.color, i * 3);
    wash.set(l.color.map((c) => c * l.wash), i * 3);
    reach[i] = l.reach;
  });
  return { at, col, wash, reach };
}

export function createRenderer(wallCanvas: HTMLCanvasElement, castCanvas: HTMLCanvasElement) {
  const wg = wallCanvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
  const cg = castCanvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!wg || !cg) return null;
  const wall = program(wg, WALL_VS, WALL_FS);
  const drawWall = strip(wg, 1);
  const panel = program(cg, PANEL_VS, PANEL_FS);
  const face = program(cg, PANEL_VS, FACE_FS);
  const drawStrip = strip(cg, 24);
  cg.enable(cg.BLEND);
  cg.blendFunc(cg.ONE, cg.ONE_MINUS_SRC_ALPHA);
  const aniso = cg.getExtension("EXT_texture_filter_anisotropic");
  const textures = new Map<string, WebGLTexture>();

  function setTexture(key: string, source: TexImageSource) {
    const gl = cg!;
    let t = textures.get(key);
    if (!t) {
      t = gl.createTexture()!;
      textures.set(key, t);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    } else gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  function resize(w: number, h: number, dpr: number) {
    // Changer la taille d’un canvas l’efface : on n’y touche que si elle change vraiment.
    if (wallCanvas.width === w && wallCanvas.height === h && castCanvas.width === Math.round(w * dpr)) return;
    wallCanvas.width = w;
    wallCanvas.height = h;
    castCanvas.width = Math.round(w * dpr);
    castCanvas.height = Math.round(h * dpr);
  }

  function drawPanel(f: Frame, p: Panel, eye: number) {
    const gl = cg!;
    const t = textures.get(p.key);
    if (!t || p.z > eye - 60 || p.light <= 0.002) return;
    gl.useProgram(panel.p);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.uniform2f(panel.u("view"), f.w, f.h);
    gl.uniform1f(panel.u("eye"), eye);
    gl.uniform3f(panel.u("at"), p.x, p.y, p.z);
    gl.uniform2f(panel.u("size"), p.w, p.h);
    gl.uniform2f(panel.u("rot"), p.ry, p.rx);
    gl.uniform1f(panel.u("bend"), p.bend);
    gl.uniform1f(panel.u("light"), p.light);
    gl.uniform1f(panel.u("blur"), p.blur);
    gl.uniform1f(panel.u("radius"), Math.min(18, p.w * 0.028));
    drawStrip();
  }

  function draw(f: Frame) {
    const { at, col, wash, reach } = lampArrays(f.lamps);
    const eye = f.h * 1.55;
    wg!.viewport(0, 0, wallCanvas.width, wallCanvas.height);
    wg!.useProgram(wall.p);
    wg!.uniform2f(wall.u("res"), wallCanvas.width, wallCanvas.height);
    wg!.uniform2f(wall.u("view"), f.w, f.h);
    wg!.uniform3fv(wall.u("at[0]"), at);
    wg!.uniform3fv(wall.u("col[0]"), wash);
    wg!.uniform3fv(wall.u("wall"), f.wall);
    drawWall();

    const gl = cg!;
    gl.viewport(0, 0, castCanvas.width, castCanvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0);
    const order = [...f.panels].sort((a, b) => a.z - b.z);
    for (const p of order) if (!p.front) drawPanel(f, p, eye);

    const base = textures.get("face");
    const relief = textures.get("relief");
    if (base && relief) {
      const p = f.portrait;
      gl.useProgram(face.p);
      gl.uniform2f(face.u("view"), f.w, f.h);
      gl.uniform1f(face.u("eye"), eye);
      gl.uniform3f(face.u("at"), p.x, p.y, 0);
      gl.uniform2f(face.u("size"), p.w, p.h);
      gl.uniform2f(face.u("rot"), p.tilt, 0);
      gl.uniform1f(face.u("bend"), 0.03);
      gl.uniform1i(face.u("tex"), 0);
      gl.uniform1i(face.u("relief"), 1);
      gl.uniform3fv(face.u("lamp[0]"), at);
      gl.uniform3fv(face.u("col[0]"), col);
      gl.uniform1fv(face.u("reach[0]"), reach);
      gl.uniform1f(face.u("ambient"), f.ambient);
      gl.uniform1f(face.u("fade"), p.fade);
      gl.uniform1f(face.u("melt"), p.melt);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, relief);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, base);
      drawStrip();
    }
    for (const p of order) if (p.front) drawPanel(f, p, eye);
  }

  function dispose() {
    for (const t of textures.values()) cg!.deleteTexture(t);
    textures.clear();
    for (const q of [panel, face]) cg!.deleteProgram(q.p);
    wg!.deleteProgram(wall.p);
  }

  return { setTexture, resize, draw, dispose, ready: (k: string) => textures.has(k) };
}
