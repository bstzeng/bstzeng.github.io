import * as THREE from 'three';
import { NAMES, ROUGH, L } from './layers.js';
export const U = { uC: { value: null }, uN: { value: null }, uR: { value: new Float32Array(64) }, uIn: { value: 0 }, uT: { value: 0 }, uLamp: { value: new THREE.Vector3() }, uLampI: { value: 0 } };
ROUGH.forEach((r, i) => U.uR.value[i] = r);
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('貼圖載入失敗 ' + src)); i.src = src; });
export async function loadTextures(low, step) {
  const mk = async (k, S) => { const D = new Uint8Array(S * S * 4 * 64), c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true });
    for (let s = 0; s < 4; s++) { const im = await load(new URL(`../tex/${k}${s}.webp`, import.meta.url).href); for (let i = 0; i < 16; i++) { x.drawImage(im, i % 4 * 512 + .5, (i >> 2) * 512 + .5, 511, 511, 0, 0, S, S); D.set(x.getImageData(0, 0, S, S).data, (s * 16 + i) * S * S * 4); } step(); await new Promise(r => setTimeout(r)); }
    const t = new THREE.DataArrayTexture(D, S, S, 64); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = low ? 2 : 6; t.needsUpdate = true; return t; };
  U.uC.value = await mk('c', low ? 256 : 512); U.uN.value = await mk('n', 256);
}
export function makeMaterial(opt = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .8, metalness: 0, ...opt }); const low = opt.userLow; 
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aC; attribute vec4 aL; varying vec2 vU; varying vec3 vC; varying vec4 vL; varying vec3 vW;`).replace('#include <begin_vertex>', `#include <begin_vertex>
vU=uv; vC=aC.rgb; vL=aL; vW=(modelMatrix*vec4(position,1.)).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
precision highp sampler2DArray; uniform sampler2DArray uC; uniform sampler2DArray uN; uniform float uR[64]; uniform float uIn; uniform float uT; uniform vec3 uLamp; uniform float uLampI;
varying vec2 vU; varying vec3 vC; varying vec4 vL; varying vec3 vW; float gMet; float gLay; vec3 gTex; float gWin=0.;`)
      .replace('#include <map_fragment>', `gLay=floor(vL.x+.5); vec2 tu=vec2(vU.x,-vU.y); if(gLay==${L.water}.){ tu+=vec2(uT*.012,uT*.008); }
vec4 tc=texture(uC,vec3(tu,gLay)); vec3 tx=tc.rgb*tc.rgb*(tc.rgb*.305+.695)*1.0; vec3 nm=texture(uN,vec3(tu,gLay)).rgb;
if(gLay==${L.paveBrick}.||gLay==${L.ground}.||gLay==${L.paveStone}.||gLay==${L.wallRed}.||gLay==${L.brickBig}.||gLay==${L.marble}.){ float mac=texture(uC,vec3(tu*.073,${L.ground}.)).g; tx*=.55+mac*1.05; }
if(gLay==${L.roofY}.||gLay==${L.roofEdge}.) tx*=vec3(1.02,.8,.56);
if(gLay==${L.leaves}.){ float e_=vL.z/255.; if(texture(uC,vec3(tu*.9,gLay),-1.).g<.13+e_*e_*.42) discard; tx*=2.1*(1.1-.35*(1.-e_)); }
if(vL.w>250.&&(gLay==${L.leafA}.||gLay==${L.leafB}.||gLay==${L.leafC}.||gLay==${L.winA}.||gLay==${L.winB}.||gLay==${L.winC}.)){ gWin=1.-smoothstep(.24,.58,tc.r); tx=mix(tx*.3,vec3(.75,.76,.74),gWin); }
gTex=tx; diffuseColor.rgb=tx*vC*vC; gMet=nm.b*step(.02,nm.b);`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(uR[int(gLay)],.34,gMet);`)
      .replace('#include <metalnessmap_fragment>', `float metalnessFactor=gMet*.85;`)
      .replace('#include <normal_fragment_maps>', `{ vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition); vec2 s0=dFdx(tu),s1=dFdy(tu); vec3 N=normal; vec3 q1p=cross(q1,N),q0p=cross(N,q0); vec3 T=q1p*s0.x+q0p*s1.x,B=q1p*s0.y+q0p*s1.y; float dt=max(dot(T,T),dot(B,B)); float sc=dt==0.?0.:inversesqrt(dt); vec2 n2=(nm.rg*2.-1.); n2.y=-n2.y; if(gLay==${L.water}.) n2=(texture(uN,vec3(tu*1.7-uT*.01,gLay)).rg+nm.rg-1.)*.6; normal=normalize(T*sc*n2.x+B*sc*n2.y+N*sqrt(max(.05,1.-dot(n2,n2)))); }`)
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=gTex*vC*(gLay==${L.leaves}.?0.:vL.z/255.)*2.2*(1.-gWin)+vec3(.66,.72,.78)*gWin;`)
      .replace('#include <aomap_fragment>', `float ao_=vL.y/255.; vec3 inT=mix(vec3(1.),vec3(.56,.46,.36),step(140.,vL.w)); reflectedLight.indirectDiffuse*=ao_*inT; reflectedLight.indirectSpecular*=mix(ao_,1.,.25*gMet)*inT;
{ vec3 ld=uLamp-vW; float d2=dot(ld,ld); vec3 l=normalize((viewMatrix*vec4(ld,0.)).xyz); float at=uLampI*vL.w/255./(1.+d2*.045); float nl=dot(normal,l)*.5+.5; vec3 hv=normalize(l+normalize(vViewPosition)); float sp=pow(max(dot(normal,hv),0.),mix(60.,14.,roughnessFactor)); vec3 lc=vec3(1.,.83,.6); reflectedLight.directDiffuse+=lc*diffuseColor.rgb*(1.-gMet*.6)*at*nl; reflectedLight.directSpecular+=lc*mix(vec3(.05),diffuseColor.rgb*1.6,gMet)*sp*at*(1.3-roughnessFactor)*1.6; }`);
  }; m.customProgramCacheKey = () => 'gg'; return m; }
