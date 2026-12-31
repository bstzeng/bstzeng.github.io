import * as THREE from 'three';
// 單一材質＋貼圖陣列：aC 顏色、aL（層, AO, 自發光, 室內程度）。室內程度越高，越不受日光影響，改由最近的 6 盞燈照明
export const NL = 6;
export const U = { uC: { value: null }, uN: { value: null }, uR: { value: new Float32Array(128) }, uT: { value: 0 }, uDay: { value: 1 }, uAmb: { value: new THREE.Color(.5, .45, .4) }, uLP: { value: Array.from({ length: NL }, () => new THREE.Vector4(0, 0, 0, 0)) }, uLC: { value: Array.from({ length: NL }, () => new THREE.Color(1, .83, .6)) } };
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('貼圖載入失敗 ' + src)); i.src = src; });
export async function loadTextures(base, n, low, step) {
  const sheets = Math.ceil(n / 16);
  const mk = async (k, S) => { const D = new Uint8Array(S * S * 4 * sheets * 16), c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true });
    for (let s = 0; s < sheets; s++) { const im = await load(new URL(`${k}${s}.webp`, base).href); for (let i = 0; i < 16; i++) { x.drawImage(im, i % 4 * 512 + .5, (i >> 2) * 512 + .5, 511, 511, 0, 0, S, S); D.set(x.getImageData(0, 0, S, S).data, (s * 16 + i) * S * S * 4); } step(1 / sheets / 2); await new Promise(r => setTimeout(r)); }
    const t = new THREE.DataArrayTexture(D, S, S, sheets * 16); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = low ? 2 : 6; t.needsUpdate = true; return t; };
  U.uC.value = await mk('c', low ? 256 : 512); U.uN.value = await mk('n', 256);
}
// sp：{ water:[層], macro:[層], macroBy:層, win:[層]（窗：白天透亮、夜裡暗）, frag:'額外著色' }
export function makeMaterial(sp = {}, opt = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .8, metalness: 0, ...opt }); const is = a => a && a.length ? '(' + a.map(l => `gLay==${l}.`).join('||') + ')' : 'false';
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aC; attribute vec4 aL; varying vec2 vU; varying vec3 vC; varying vec4 vL; varying vec3 vW;`).replace('#include <begin_vertex>', `#include <begin_vertex>
vU=uv; vC=aC.rgb; vL=aL; vW=(modelMatrix*vec4(position,1.)).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
precision highp sampler2DArray; uniform sampler2DArray uC; uniform sampler2DArray uN; uniform vec4 uR[32]; uniform float uT; uniform float uDay; uniform vec3 uAmb; uniform vec4 uLP[${NL}]; uniform vec3 uLC[${NL}];
varying vec2 vU; varying vec3 vC; varying vec4 vL; varying vec3 vW; float gMet; float gLay; vec3 gTex; float gInd;`)
      .replace('#include <map_fragment>', `gLay=floor(vL.x+.5); gInd=vL.w/255.; vec2 tu=vec2(vU.x,-vU.y); if(${is(sp.water)}){ tu+=vec2(uT*.02,uT*.013); }
vec4 tc=texture(uC,vec3(tu,gLay)); vec3 tx=tc.rgb*tc.rgb*(tc.rgb*.305+.695); vec3 nm=texture(uN,vec3(tu,gLay)).rgb;
if(${is(sp.macro)}){ float mac=texture(uC,vec3(tu*.073,${sp.macroBy || 0}.)).g; tx*=.6+mac*.9; }
if(${is(sp.win)}) tx*=mix(vec3(.05,.07,.12),vec3(1.),uDay);
${sp.frag || ''}
gTex=tx; diffuseColor.rgb=tx*vC*vC; gMet=nm.b*step(.02,nm.b);`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(uR[int(gLay)>>2][int(gLay)&3],.32,gMet);`)
      .replace('#include <metalnessmap_fragment>', `float metalnessFactor=gMet*.85;`)
      .replace('#include <normal_fragment_maps>', `{ vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition); vec2 s0=dFdx(tu),s1=dFdy(tu); vec3 N=normal; vec3 q1p=cross(q1,N),q0p=cross(N,q0); vec3 T=q1p*s0.x+q0p*s1.x,B=q1p*s0.y+q0p*s1.y; float dt=max(dot(T,T),dot(B,B)); float sc=dt==0.?0.:inversesqrt(dt); vec2 n2=(nm.rg*2.-1.); n2.y=-n2.y; if(${is(sp.water)}) n2=(texture(uN,vec3(tu*1.7-uT*.017,gLay)).rg+nm.rg-1.)*.7; normal=normalize(T*sc*n2.x+B*sc*n2.y+N*sqrt(max(.05,1.-dot(n2,n2)))); }`)
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=gTex*vC*(vL.z/255.)*2.2;`)
      .replace('#include <aomap_fragment>', `float ao_=vL.y/255.; reflectedLight.directDiffuse*=1.-gInd; reflectedLight.directSpecular*=1.-gInd; reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,diffuseColor.rgb*(1.-gMet*.6)*uAmb,gInd)*ao_; reflectedLight.indirectSpecular*=mix(ao_,1.,.25*gMet)*mix(vec3(1.),uAmb*(.35+gMet),gInd);
{ vec3 V=normalize(vViewPosition); float sh=mix(60.,12.,roughnessFactor), sk=(1.3-roughnessFactor)*1.5; vec3 kd=diffuseColor.rgb*(1.-gMet*.6), ks=mix(vec3(.05),diffuseColor.rgb*1.6,gMet);
for(int i=0;i<${NL};i++){ float I=uLP[i].w; if(I<.004) continue; vec3 ld=uLP[i].xyz-vW; float d2=dot(ld,ld); vec3 l=normalize((viewMatrix*vec4(ld,0.)).xyz); float at=I/(1.+d2*.13)*(gInd*.75+.25)*smoothstep(196.,64.,d2); float nl=max(0.,dot(normal,l)*.72+.28); vec3 hv=normalize(l+V); reflectedLight.directDiffuse+=uLC[i]*kd*at*nl*mix(ao_,1.,.5); reflectedLight.directSpecular+=uLC[i]*ks*pow(max(dot(normal,hv),0.),sh)*at*sk; } }`);
  }; m.customProgramCacheKey = () => 'tour'; return m; }
// 燈：取離鏡頭最近的幾盞，亮度漸變避免跳動
const slot = Array.from({ length: NL }, () => ({ l: null, w: 0 }));
export function lampTick(list, x, y, z, dt) { // list: [{x,y,z,I,c}]
  const best = []; for (const l of list) { const dy = (l.y - y - 1.2) * 1.8, d = (l.x - x) ** 2 + dy * dy + (l.z - z) ** 2; if (d > 330) continue; let i = best.length; while (i && best[i - 1][0] > d) i--; best.splice(i, 0, [d, l]); if (best.length > NL) best.pop(); }
  const want = new Set(best.map(b => b[1])); for (const s of slot) if (s.l && !want.has(s.l)) { s.w -= dt * 3; if (s.w <= 0) { s.l = null; s.w = 0; } } else if (s.l) { s.w = Math.min(1, s.w + dt * 3); want.delete(s.l); }
  for (const l of want) { const s = slot.find(s => !s.l); if (!s) break; s.l = l; s.w = Math.min(1, dt * 3); }
  slot.forEach((s, i) => { const p = U.uLP.value[i], l = s.l; if (!l) { p.w = 0; return; } p.set(l.x, l.y, l.z, l.I * s.w * (l.f ? .86 + .14 * Math.sin(U.uT.value * 11 + l.x * 7) * Math.sin(U.uT.value * 5.3 + l.z) : 1)); U.uLC.value[i].set(l.c || 0xffd8a0); }); }
