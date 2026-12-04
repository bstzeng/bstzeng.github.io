// 飛船與人造天體模型（單位：公里，真實大小）
import * as THREE from 'three';

const M = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.4, ...opts });
const GLOW = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });

function box(w, h, d, mat) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); }
function cyl(r1, r2, h, mat, seg = 24) { return new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat); }

// 玩家的飛船：流線型、約 42 公尺長，機頭朝 −Z
export function makeShip() {
  const S = 0.001; // 以公尺建模，再換成公里
  const g = new THREE.Group();
  const hull = M('#dfe6ef', { metalness: 0.6, roughness: 0.25 });
  const dark = M('#2a3140', { metalness: 0.7, roughness: 0.35 });
  const accent = M('#3fd7ff', { emissive: '#0aa6d6', emissiveIntensity: 0.9 });
  // 機身：拉長的水滴形
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), hull);
  body.scale.set(4.2, 2.4, 21);
  g.add(body);
  const spine = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), dark);
  spine.scale.set(1.6, 1.4, 14);
  spine.position.set(0, 1.9, 3);
  g.add(spine);
  // 駕駛艙罩
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), M('#0b1a2a', { metalness: 0.9, roughness: 0.05, emissive: '#06324a', emissiveIntensity: 0.6 }));
  canopy.scale.set(2.2, 1.5, 5.5);
  canopy.position.set(0, 1.7, -10);
  g.add(canopy);
  // 後掠翼
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, -6); wingShape.lineTo(15, 6); wingShape.lineTo(15, 10); wingShape.lineTo(0, 12); wingShape.lineTo(0, -6);
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.6, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.2, bevelSegments: 1 });
  wingGeo.rotateX(Math.PI / 2);
  for (const s of [1, -1]) {
    const w = new THREE.Mesh(wingGeo, hull);
    w.scale.set(s, 1, 1);
    w.position.set(s * 2.5, -0.3, 0);
    g.add(w);
    const stripe = box(0.3, 0.25, 14, accent);
    stripe.position.set(s * 10, 0.2, 5.5);
    stripe.rotation.y = s * -0.55;
    g.add(stripe);
    // 翼端引擎
    const pod = cyl(1.3, 1.6, 9, dark);
    pod.rotation.x = Math.PI / 2;
    pod.position.set(s * 15.5, 0, 9);
    g.add(pod);
    const pg = new THREE.Mesh(new THREE.CircleGeometry(1.15, 24), GLOW('#7fe9ff'));
    pg.position.set(s * 15.5, 0, 13.55);
    g.add(pg);
  }
  // 垂直尾翼
  const fin = box(0.5, 6, 8, hull);
  fin.position.set(0, 4.5, 14);
  fin.rotation.x = -0.35;
  g.add(fin);
  // 主引擎
  const eng = cyl(2.6, 3.2, 4, dark);
  eng.rotation.x = Math.PI / 2;
  eng.position.set(0, 0, 20);
  g.add(eng);
  const flame = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32), GLOW('#9ff3ff'));
  flame.position.set(0, 0, 22.05);
  g.add(flame);
  // 引擎噴流（強度隨油門變化）
  const plumeMat = new THREE.MeshBasicMaterial({ color: '#5fe2ff', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
  const plume = new THREE.Mesh(new THREE.ConeGeometry(2.3, 14, 24, 1, true), plumeMat);
  plume.rotation.x = -Math.PI / 2;
  plume.position.set(0, 0, 29);
  g.add(plume);
  // 導航燈
  const red = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 8), GLOW('#ff3b3b'));
  red.position.set(-15.2, 0.2, 2);
  const grn = red.clone(); grn.material = GLOW('#3bff6b'); grn.position.x = 15.2;
  g.add(red, grn);
  g.scale.setScalar(S);
  g.userData = { plume, plumeMat, lights: [red, grn] };
  return g;
}

function solarPanel(w, h, mat) {
  const p = box(w, 0.05, h, mat);
  return p;
}

export function makeCraftModel(kind) {
  const S = 0.001;
  const g = new THREE.Group();
  const metal = M('#c9ccd2');
  const panel = M('#1c2c5c', { metalness: 0.3, roughness: 0.4, emissive: '#0a1430', emissiveIntensity: 0.4 });
  const gold = M('#d9a23a', { metalness: 0.9, roughness: 0.3 });
  if (kind === 'iss') {
    const truss = box(109, 2, 2, metal); g.add(truss);
    for (const x of [-48, -34, 34, 48]) for (const z of [-1, 1]) {
      const p = solarPanel(12, 34, panel); p.position.set(x, 0, z * 19); g.add(p);
    }
    const mods = [[0, 0, 0, 4.2, 30], [0, 0, 18, 4.2, 12], [0, 0, -18, 4.2, 14]];
    for (const [x, y, z, r, l] of mods) { const c = cyl(r / 2, r / 2, l, M('#e4e6ea')); c.rotation.x = Math.PI / 2; c.position.set(x, y - 3, z); g.add(c); }
    const rad = box(14, 0.1, 6, M('#f2f2f2')); rad.position.set(-20, -3, 6); g.add(rad);
  } else if (kind === 'jwst') {
    // 五層遮陽罩（菱形）＋ 金色六角形主鏡
    const shape = new THREE.Shape();
    shape.moveTo(-10.5, 0); shape.lineTo(0, 7); shape.lineTo(10.5, 0); shape.lineTo(0, -7); shape.lineTo(-10.5, 0);
    for (let k = 0; k < 5; k++) {
      const s = new THREE.Mesh(new THREE.ShapeGeometry(shape), M('#c9b2d9', { side: THREE.DoubleSide, metalness: 0.8, roughness: 0.2 }));
      s.rotation.x = -Math.PI / 2; s.position.y = -1 + k * 0.25; s.scale.setScalar(1 - k * 0.04); g.add(s);
    }
    const mirror = new THREE.Group();
    const hex = new THREE.CylinderGeometry(0.66, 0.66, 0.1, 6);
    const coords = [[0, 0]];
    for (let r = 1; r <= 2; r++) for (let k = 0; k < 6 * r; k++) {
      const a = (k / (6 * r)) * Math.PI * 2;
      coords.push([Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15]);
    }
    coords.slice(1, 19).forEach(([x, z]) => { const h = new THREE.Mesh(hex, gold); h.rotation.x = Math.PI / 2; h.position.set(x, z, 0); mirror.add(h); });
    mirror.position.set(0, 4, 0);
    mirror.rotation.x = -0.2;
    g.add(mirror);
    const sec = cyl(0.05, 0.05, 7, metal); sec.rotation.x = Math.PI / 2; sec.position.set(0, 4, -3.5); g.add(sec);
  } else if (kind === 'voyager') {
    const dish = new THREE.Mesh(new THREE.SphereGeometry(1.85, 24, 8, 0, Math.PI * 2, 0, 0.6), M('#eeeeee', { side: THREE.DoubleSide }));
    dish.rotation.x = Math.PI; g.add(dish);
    const bus = cyl(0.9, 0.9, 0.5, metal, 10); bus.position.y = -0.6; g.add(bus);
    const boom = box(0.08, 0.08, 13, metal); boom.position.set(0, -0.6, 6.5); g.add(boom);
    const rtg = box(0.08, 0.08, 4, metal); rtg.position.set(2, -0.6, -1); rtg.rotation.y = 1; g.add(rtg);
    const rec = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), gold); rec.position.set(0.95, -0.6, 0); rec.rotation.y = Math.PI / 2; g.add(rec);
  } else if (kind === 'rover') {
    const bodyB = box(2.7, 1, 3, M('#e6e6e6')); bodyB.position.y = 1.1; g.add(bodyB);
    const mast = cyl(0.08, 0.08, 1.4, metal); mast.position.set(0.8, 2.3, -1); g.add(mast);
    const head = box(0.6, 0.3, 0.3, metal); head.position.set(0.8, 3.0, -1); g.add(head);
    for (const x of [-1.4, 1.4]) for (const z of [-1.2, 0, 1.2]) { const w = cyl(0.26, 0.26, 0.4, M('#444')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.26, z); g.add(w); }
  } else if (kind === 'lander') {
    const base = cyl(2.1, 2.1, 1.6, gold, 8); base.position.y = 1.6; g.add(base);
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + Math.PI / 4;
      const leg = cyl(0.08, 0.08, 2.6, metal); leg.position.set(Math.cos(a) * 2.3, 0.9, Math.sin(a) * 2.3); leg.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); g.add(leg);
      const pad = cyl(0.45, 0.45, 0.08, metal); pad.position.set(Math.cos(a) * 3.0, 0.04, Math.sin(a) * 3.0); g.add(pad);
    }
    const pole = cyl(0.03, 0.03, 2.2, metal); pole.position.set(5, 1.1, 2); g.add(pole);
    const flag = box(1.2, 0.8, 0.02, M('#f5f5f5', { emissive: '#333' })); flag.position.set(5.6, 1.8, 2); g.add(flag);
  }
  g.scale.setScalar(S);
  return g;
}
