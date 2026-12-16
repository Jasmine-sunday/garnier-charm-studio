/*! Adapted from plushies 0.1.0-alpha.0 by Patrick Rathje. MIT licence.
MIT License

Copyright (c) 2026 Patrick Rathje

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
function furShells(three, base, shells = FUR_SHELLS) {
  const pos = base.getAttribute("position");
  const nor = base.getAttribute("normal");
  const baseIndex = base.getIndex();
  const count = pos.count;
  const layers = shells + 1;
  const positions = new Float32Array(count * layers * 3);
  const normals = new Float32Array(count * layers * 3);
  const shell = new Float32Array(count * layers);
  for (let l = 0;l < layers; l++) {
    positions.set(pos.array, l * count * 3);
    normals.set(nor.array, l * count * 3);
    shell.fill(l, l * count, (l + 1) * count);
  }
  const src = baseIndex ? Array.from(baseIndex.array) : Array.from({ length: count }, (_, i) => i);
  const index = new Uint32Array(src.length * layers);
  for (let l = 0;l < layers; l++) {
    for (let i = 0;i < src.length; i++)
      index[l * src.length + i] = src[i] + l * count;
  }
  const g = new three.BufferGeometry;
  g.setAttribute("position", new three.BufferAttribute(positions, 3));
  g.setAttribute("normal", new three.BufferAttribute(normals, 3));
  g.setAttribute("shell", new three.BufferAttribute(shell, 1));
  const uv=new Float32Array(count*layers*2);
  for(let i=0;i<layers;i++)uv.set(base.attributes.uv.array,i*count*2);
  g.setAttribute('uv',new three.BufferAttribute(uv,2));
  g.setIndex(new three.BufferAttribute(index, 1));
  g.userData.indexPerLayer = src.length;
  return g;
}
var RIG = {
  sky: ["#fffaf2", 0.5],
  ground: ["#6e655d", 0.5],
  key: { dir: [-300, 420, 520], color: "#fff4e4", power: 0.78 },
  rim: { dir: [380, 260, -420], color: "#ffffff", power: 0.8 },
  fill: { dir: [420, -120, 400], color: "#e8eeff", power: 0.2 }
};
var FUR_VERTEX = `
attribute float shell;
varying vec2 vPrint;
uniform float uFur;
uniform float uLayers;
uniform vec3 uGravity;
uniform float uRoot;
uniform vec3 uColor;
uniform vec3 uSheen;
uniform vec3 uSky;
uniform vec3 uGround;
uniform vec3 uKeyDir;
uniform vec3 uKeyColor;
uniform vec3 uRimDir;
uniform vec3 uRimColor;
uniform vec3 uFillDir;
uniform vec3 uFillColor;
uniform float uSheenAmt;
uniform float uMottle;
uniform float uBias;
varying float vShell;
varying vec3 vBase;
varying vec3 vBaseNormal;
varying vec3 vLit;
float mottleHash(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
// Smooth 3D value noise — only evaluated per vertex, so it is cheap.
float mottleNoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(mottleHash(i), mottleHash(i + vec3(1, 0, 0)), f.x),
        mix(mottleHash(i + vec3(0, 1, 0)), mottleHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(mottleHash(i + vec3(0, 0, 1)), mottleHash(i + vec3(1, 0, 1)), f.x),
        mix(mottleHash(i + vec3(0, 1, 1)), mottleHash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
void main() {
  vPrint=uv;
  vShell = min(1.0, shell / uLayers);
  vec3 n = normalize(normal);
  vBase = position;
  vBaseNormal = n;
  vec3 p = position + n * uFur * vShell + uGravity * uFur * vShell * vShell;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec4 shaded = mv;
  // Slide along the view ray: same pixel on screen, nearer depth.
  mv.xyz += normalize(-mv.xyz) * uBias;
  gl_Position = projectionMatrix * mv;
  mv = shaded;

  // Shading in view space (normalMatrix stays right under squash).
  vec3 N = normalize(normalMatrix * n);
  vec3 V = normalize(-mv.xyz);
  vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
  vec3 K = normalize((viewMatrix * vec4(uKeyDir, 0.0)).xyz);
  vec3 R = normalize((viewMatrix * vec4(uRimDir, 0.0)).xyz);
  vec3 F = normalize((viewMatrix * vec4(uFillDir, 0.0)).xyz);
  vec3 ambient = mix(uGround, uSky, dot(N, up) * 0.5 + 0.5);
  // Wrapped diffuse: light bleeds round the terminator the way it does
  // through fibres, instead of a hard plastic falloff.
  float key = max(0.0, (dot(N, K) + 0.4) / 1.4);
  float rim = max(0.0, dot(N, R));
  float fill = max(0.0, dot(N, F));
  float grazing = pow(1.0 - max(0.0, dot(N, V)), 2.0);
  float blotch = 1.0;
  if (uMottle > 0.0) {
    blotch = 1.0 + uMottle * (mottleNoise(position * 5.0) + 0.5 * mottleNoise(position * 13.0) - 0.75) * 1.6;
  }
  vec3 lit = uColor * blotch * (ambient + uKeyColor * key + uFillColor * fill)
    + uSheenAmt * (uSheen * grazing * (0.35 + 0.5 * key)
    + uRimColor * uSheen * rim * (0.35 + grazing));
  // Roots sit in the shade of the strands around them.
  vLit = lit * mix(uRoot, 1.08, pow(vShell, 0.7));
}
`;
var FUR_FRAGMENT = `
uniform float uFur;
uniform float uStrand;
varying vec2 vPrint;
uniform sampler2D artwork;
uniform bool printed;
varying float vShell;
varying vec3 vBase;
varying vec3 vBaseNormal;
varying vec3 vLit;
float plushHash(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
// One jittered strand per lattice cell: (coverage of this pixel, strand height).
// The strand is a cylinder along the surface normal, so its radius is measured
// in the tangent plane — measured in 3D, every place where the surface crosses
// a cell boundary would read as "between strands" and draw a bald contour line.
// Its edge is blurred over one pixel (px = cells per pixel), not cut.
vec2 plushStrand(vec3 q, float t, vec3 n, float px) {
  vec3 c = floor(q);
  vec3 f = fract(q) - 0.5;
  f -= (vec3(plushHash(c + 1.7), plushHash(c + 4.3), plushHash(c + 7.9)) - 0.5) * 0.45;
  f -= n * dot(f, n);
  float h = 0.35 + 0.65 * plushHash(c);
  if (t > h) return vec2(0.0);
  float r = 0.62 * (1.0 - 0.85 * t / h);
  return vec2(clamp((r - length(f)) / px + 0.5, 0.0, 1.0), h);
}
void main() {
  vec3 q = vBase / uStrand;
  // Strands narrower than a couple of pixels can't be drawn one by one — they
  // would turn into per-pixel noise that crawls as the plush moves — so the
  // pattern fades into its average: how much of each shell strands cover
  // (fitted to plushStrand) and how tall they are there.
  float px = max(max(length(dFdx(q)), length(dFdy(q))), 1e-4);
  float fine = smoothstep(0.45, 1.1, px);
  float tone;
  float alpha = 1.0;
  if (vShell > 0.0) {
    if (uFur < 1e-4) discard;
    vec3 n = normalize(vBaseNormal);
    vec2 a = plushStrand(q, vShell, n, px);
    vec2 b = plushStrand(q + vec3(0.5, 0.31, 0.77), vShell, n, px);
    vec2 s = a.x > b.x ? a : b;
    alpha = mix(s.x, exp(-pow(vShell / 0.48, 2.1)), fine);
    if (alpha < 0.004) discard;
    tone = 0.9 + 0.2 * mix(s.y, 0.74 + 0.24 * vShell * vShell, fine);
  } else {
    tone = 0.92 + 0.12 * mix(plushHash(floor(q * 1.7)), 0.5, fine);
  }
  vec4 ink = printed ? texture2D(artwork,vPrint) : vec4(1.);
  if(ink.a < .035) discard;
  gl_FragColor = linearToOutputTexel(vec4(vLit * ink.rgb * tone, alpha*ink.a));
}
`;
function rigColor(three, hex, power) {
  return new three.Color(hex).multiplyScalar(power);
}
function furMaterial(three, opts) {
  const dir = (d) => new three.Vector3(d[0], d[1], d[2]).normalize();
  const uniforms = {
    uFur: { value: opts.length },
    uStrand: { value: opts.strand },
    uGravity: { value: new three.Vector3(0, -(opts.gravity ?? 0.35), 0) },
    uRoot: { value: opts.root ?? 0.58 },
    uLayers: { value: opts.layers ?? FUR_SHELLS },
    uColor: { value: new three.Color("#ffffff") },
    uSheen: { value: new three.Color("#ffffff") },
    uSheenAmt: { value: opts.sheen ?? 1 },
    uMottle: { value: opts.mottle ?? 0 },
    uBias: opts.bias ?? { value: 0 },
    uSky: { value: rigColor(three, RIG.sky[0], RIG.sky[1]) },
    uGround: { value: rigColor(three, RIG.ground[0], RIG.ground[1]) },
    uKeyDir: { value: dir(RIG.key.dir) },
    uKeyColor: { value: rigColor(three, RIG.key.color, RIG.key.power) },
    uRimDir: { value: dir(RIG.rim.dir) },
    uRimColor: { value: rigColor(three, RIG.rim.color, RIG.rim.power) },
    uFillDir: { value: dir(RIG.fill.dir) },
    uFillColor: { value: rigColor(three, RIG.fill.color, RIG.fill.power) }
  };
  const material = new three.ShaderMaterial({
    uniforms,
    vertexShader: FUR_VERTEX,
    fragmentShader: FUR_FRAGMENT,
    transparent: true
  });
  return { material, uniforms };
}

// Keep the portable materials on a second group sharing the source geometry.
export function dress(T,base){
 const live=new T.Group();live.name=base.name;live.userData={...base.userData};
 const lengths={'Porcelain back':.085,'Rounded bezel':.091,'Bunny inlay':.033,
 'Flip cap':.074,'Tube back':.074,'Owl print':.064,'Heat seal':.064,
 'Glass vial':.075,'Screw collar':.061,'Squeeze bulb':.054,
 'Clear flask':.081,'Coloured closure':.069,'Flip lid':.058,'Eyelet seat':.036,
 'Moon pendant':.065,'Mist can':.067,'Kitten foil':.045,'Clear cover':.05,
 'Printed artwork':.016,'Pump ferrule':.032};
 for(const original of base.children){
   const o=original.clone(),length=lengths[o.name],m=o.material;
   live.add(o);
   if(!length)continue;
   const graphic=o.name==='Printed artwork',foil=o.name==='Kitten foil';
   const bunny=o.name==='Bunny inlay';
   const layers=length>.05?14:7;
   const fur=furMaterial(T,{length,strand:graphic?.009:.015,gravity:.48,root:.57,layers,
     sheen:m.map?.17:.73,mottle:m.map?.055:.105,bias:{value:0}});
   const u=fur.uniforms;
   u.uColor.value.copy(m.color);
   u.uSheen.value.copy(m.color).lerp(new T.Color(0xffffff),.19);
   u.printed={value:!!m.map};u.artwork={value:m.map||null};
   // Seat printed fibres above the undercoat along each local normal.
   const lift=bunny?.081:graphic?(base.name==='serum'?.077:.084):foil?.069:0;
   if(lift){
     fur.material.vertexShader=FUR_VERTEX.replace('position + n * uFur','position + n * '+lift+' + n * uFur');
   }
   if(bunny){
     fur.material.fragmentShader=FUR_FRAGMENT.replace('if(ink.a',`
       vec2 d=vPrint-.5;
       float rim=length(d);
       float cord=smoothstep(.477,.481,rim)*(1.-smoothstep(.491,.496,rim));
       ink.rgb=mix(ink.rgb,vec3(1.,.59,.69)*(.87+.13*cos(atan(d.y,d.x)*210.)),cord);
       if(ink.a`);
   }
   o.geometry=furShells(T,o.geometry,layers);o.material=fur.material;
   o.renderOrder=graphic||foil||bunny?6:2;
 }
 return live;
}
