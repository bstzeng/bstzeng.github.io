/** 3D 小人：person({shirt,pants,skin,hair,long}) → Group（腳底在原點，面向 +z），run(phase,amp)、arm(l,r) */
import { THREE, mat, mesh } from "./kit3d.js";
export function person({ shirt = 0xe8402a, pants = 0xffffff, skin = 0xf0c090, hair = 0x4a2e1a, sock = 0xffffff } = {}) {
  const G = new THREE.Group(), B = new THREE.Group(); G.add(B); const lim = (r, h, m, m2) => { const p = new THREE.Group(); p.add(mesh(new THREE.CapsuleGeometry(r, h * .42, 4, 10), mat(m), 0, -h * .25, 0)); p.add(mesh(new THREE.CapsuleGeometry(r * .86, h * .42, 4, 10), mat(m2), 0, -h * .72, 0)); return p; };
  B.add(mesh(new THREE.CapsuleGeometry(.2, .36, 6, 14), mat(shirt), 0, 1.16, 0)); B.add(mesh(new THREE.CylinderGeometry(.2, .23, .24, 14), mat(pants), 0, .84, 0)); B.add(mesh(new THREE.SphereGeometry(.18, 18, 14), mat(skin), 0, 1.64, 0)); const h = mesh(new THREE.SphereGeometry(.195, 18, 12, 0, 6.3, 0, 1.55), mat(hair), 0, 1.66, -.02); h.rotation.x = -.35; B.add(h);
  for (const s of [-1, 1]) B.add(mesh(new THREE.SphereGeometry(.022, 8, 6), mat(0x1a1a1a), s * .065, 1.66, .17, false));
  const L = [-1, 1].map((s) => { const l = lim(.085, .8, skin, sock); l.position.set(s * .11, .82, 0); l.add(mesh(new THREE.BoxGeometry(.13, .09, .25), mat(0x22222a), 0, -.78, .05)); G.add(l); return l; }); const A = [-1, 1].map((s) => { const a = lim(.06, .6, shirt, skin); a.position.set(s * .27, 1.38, 0); B.add(a); return a; });
  G.B = B; G.L = L; G.A = A; G.run = (p, a = 1) => { const s = Math.sin(p) * a; L[0].rotation.x = s * .8; L[1].rotation.x = -s * .8; A[0].rotation.x = -s * .7; A[1].rotation.x = s * .7; B.position.y = Math.abs(Math.cos(p)) * .05 * a; B.rotation.x = .12 * a; }; G.arm = (l, r) => { if (l) A[0].rotation.set(...l); if (r) A[1].rotation.set(...r); }; return G;
}
