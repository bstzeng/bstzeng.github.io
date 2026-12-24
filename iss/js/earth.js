// 地球：由太空站高度直接對地球做光線求交；日夜、雲、海面反光、大氣邊緣、夜燈、氣輝與星星
import * as THREE from 'three';
export const E = { uDay: { value: null }, uMix: { value: null }, uM: { value: new THREE.Matrix3() }, uSun: { value: new THREE.Vector3(.4, .8, -.4).normalize() }, uH: { value: 418 }, uCl: { value: 0 } };
const FR = `precision highp float; varying vec3 vD; uniform sampler2D uDay,uMix; uniform mat3 uM; uniform vec3 uSun; uniform float uH,uCl; const float R=6371.; const float PI=3.14159265;
float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec3 sky(vec3 d){ vec3 c=vec3(0.); float s=dot(d,uSun); c+=vec3(1.,.97,.9)*(smoothstep(.99994,.99998,s)*60.+pow(max(s,0.),2600.)*5.+pow(max(s,0.),220.)*.35); vec3 q=d*170.; vec3 i=floor(q); float r=h3(i); if(r>.985){ vec3 o=i+.5+(vec3(h3(i+3.1),h3(i+7.7),h3(i+5.3))-.5)*.6; float l=length(q-o); c+=vec3(.9,.95,1.)*smoothstep(.16,0.,l)*(r-.985)*46.*mix(.75,.16,smoothstep(-.35,.1,uSun.y)); } return c; }
void main(){ vec3 d=normalize(vD); vec3 o=vec3(0.,R+uH,0.); float b=dot(o,d),c=uH*(2.*R+uH),D=b*b-c; vec3 col;
 vec3 pc=o+d*max(0.,-b); float alt=length(pc)-R; vec3 nc=pc/length(pc); float dl=smoothstep(-.32,.12,dot(nc,uSun));
 if(b<0.&&D>0.){ float t=-b-sqrt(D); vec3 p=o+d*t,n=p/R; vec3 e=uM*n; float la=asin(clamp(e.y,-1.,1.)),lo=atan(e.z,e.x); vec2 uv=vec2(.5-lo/(2.*PI),.5+la/PI); vec2 gx=dFdx(uv),gy=dFdy(uv); gx.x-=floor(gx.x+.5); gy.x-=floor(gy.x+.5);
  vec3 k=textureGrad(uDay,uv,gx,gy).rgb; k=k*k*(k*.3+.7); vec4 m=textureGrad(uMix,uv+vec2(uCl,0.),gx,gy); float sea=smoothstep(.012,.05,k.b-k.r*.55-k.g*.35)*step(k.g,.06);
  float far=clamp(1.-t/3200.,0.,1.); vec3 q=e*640.; float f1=ns(q),f2=ns(q*2.7+3.),f3=ns(q*6.9+9.); float dt=(f1*.5+f2*.32+f3*.18);
  k*=mix(1.,.62+.76*dt,far*(1.-sea)); k=mix(k,vec3(.009,.034,.085)*(.8+.3*dt)+k*.5,sea);
  float cl=m.g; vec3 cq=e*260.; float cn=ns(cq)*.45+ns(cq*2.9+4.)*.3+ns(cq*8.1)*.16+ns(cq*19.)*.09; cl=smoothstep(.12,.95,cl*1.05+(cn-.5)*1.15*smoothstep(.02,.35,cl)*mix(.5,1.,far)); 
  float mu=dot(n,uSun),day=smoothstep(-.06,.22,mu); vec3 sc=mix(vec3(1.,.45,.2),vec3(1.),smoothstep(0.,.32,mu)); vec3 v=-d,h=normalize(v+uSun); float gl=(pow(max(dot(n,h),0.),70.)*.42+pow(max(dot(n,h),0.),9.)*.09)*(.4+1.15*dt); 
  col=k*max(mu,0.)*1.75*sc; col+=sea*(1.-cl)*gl*sc*day*vec3(1.,.95,.85); col=mix(col,vec3(1.02,1.03,1.06)*(max(mu,0.)*1.28+.012)*sc,cl*.94);
  float mv=max(dot(n,v),0.),hz=pow(1.-mv,3.2); vec3 at=mix(vec3(.10,.24,.55),vec3(.42,.62,.92),hz); col=mix(col,at*day*1.02,clamp(.10+hz*.86,0.,.92)*day);
  float nt=1.-smoothstep(-.12,.06,mu); float li=m.r; float sk=ns(e*2600.); sk=mix(.8,sk*sk*2.6,clamp(1.-t/1500.,0.,1.)); col+=mix(vec3(1.,.62,.26),vec3(1.,.86,.6),li)*li*li*1.7*nt*(1.-cl*.8)*(.35+.9*dt)*sk; col+=vec3(.012,.018,.035)*nt*(k*2.+cl*.5+.2);
  col+=vec3(.12,.34,.95)*hz*hz*day*.35; } else { col=sky(d); if(b<0.){ float g=exp(-max(alt,0.)/17.); col=mix(col,mix(vec3(.18,.42,1.),vec3(.75,.9,1.),g*g)*1.15,g*dl); float tw=exp(-pow((dot(nc,uSun)+.05)/.12,2.)); col+=mix(vec3(1.,.38,.10),vec3(.25,.45,1.),smoothstep(5.,40.,alt))*exp(-max(alt,0.)/14.)*tw*1.2; col+=vec3(.16,.42,.13)*exp(-pow((alt-92.)/9.,2.))*(1.-dl)*.22; } }
 gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
export function earth(low, base) { const ld = (n, s) => new Promise((ok, no) => new THREE.TextureLoader().load(new URL(n, base).href, t => { t.wrapS = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = low ? 2 : 8; t.colorSpace = THREE.NoColorSpace; void s; ok(t); }, undefined, () => no(new Error('地球貼圖載入失敗')))); const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: E, vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: FR }); return Promise.all([ld(low ? 'day_s.webp' : 'day.webp'), ld('mix.webp')]).then(([a, b]) => { E.uDay.value = a; E.uMix.value = b; const d = new THREE.Mesh(new THREE.SphereGeometry(900, 40, 24), m); d.frustumCulled = false; d.renderOrder = -1; return d; }); }
// 軌道：傾角 51.6°；回傳星下點
const inc = 51.6 * Math.PI / 180; export const orb = { a: 0, node: 0 };
export function orbit() { const { a, node } = orb, ca = Math.cos(a), sa = Math.sin(a), ci = Math.cos(inc), si = Math.sin(inc), r = (x, y, z) => { const c = Math.cos(node), s = Math.sin(node); return [x * c + z * s, y, -x * s + z * c]; }; // 地球座標：y 北、x 經度 0、−z 東經 90
  const U = r(ca, sa * si, -sa * ci), F = r(-sa, ca * si, -ca * ci), S = [F[1] * U[2] - F[2] * U[1], F[2] * U[0] - F[0] * U[2], F[0] * U[1] - F[1] * U[0]]; E.uM.value.set(S[0], U[0], -F[0], S[1], U[1], -F[1], S[2], U[2], -F[2]); return { lat: Math.asin(U[1]) * 57.2958, lon: Math.atan2(-U[2], U[0]) * 57.2958 }; }
