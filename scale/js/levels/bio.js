// 生物尺度：細胞、葉子表面（氣孔）、葉子與瓢蟲
import * as THREE from 'three';
import { rng, gauss, pointsMaterial, makePoints, glowSprite, lumpyGeometry, fbm3, canvasTex, noise3 } from '../util.js';

// 「圓角方塊」：超橢球
function superBox(sx, sy, sz, e = 0.22, seg = 48) {
  const g = new THREE.SphereGeometry(1, seg, seg * 0.75);
  const p = g.attributes.position;
  const f = (v) => Math.sign(v) * Math.pow(Math.abs(v), e);
  for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)) * sx, f(p.getY(i)) * sy, f(p.getZ(i)) * sz);
  g.computeVertexNormals();
  return g;
}

// ============ 植物細胞，單位：微米 µm ============
export function buildCell(ctx) {
  const scene = new THREE.Scene();
  const bg = new THREE.Color(0xc4d8b0);
  scene.background = bg;
  scene.fog = new THREE.FogExp2(0xc4d8b0, 0.006);
  const fog = scene.fog;
  scene.environment = ctx.roomEnv;
  scene.environmentIntensity = 0.6;
  const labels = [];
  const r = rng(31);
  const NUC = new THREE.Vector3(0, -1.6, 0), NR = 3.1;

  // 染色質：細胞核裡纏成一團的細絲，其中一條穿過原點
  const chromMat = new THREE.MeshStandardMaterial({ color: 0x6a4fb8, roughness: 0.55, emissive: 0x150a30 });
  const chromGeos = [];
  for (let k = 0; k < 70; k++) {
    let p = k === 0 ? new THREE.Vector3(-0.9, 0, 0) : NUC.clone().add(new THREE.Vector3(gauss(r), gauss(r), gauss(r)).multiplyScalar(1.2));
    let d = k === 0 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(gauss(r), gauss(r), gauss(r)).normalize();
    const pts = [p.clone()];
    for (let s = 0; s < 70; s++) {
      if (!(k === 0 && s < 5)) d.add(new THREE.Vector3(gauss(r), gauss(r), gauss(r)).multiplyScalar(0.55)).normalize();
      p = p.clone().addScaledVector(d, 0.22);
      const off = p.clone().sub(NUC);
      if (off.length() > NR * 0.88) { d.addScaledVector(off.normalize(), -1.2).normalize(); p.sub(off.multiplyScalar(0.05)); }
      pts.push(p);
    }
    chromGeos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.035, 6));
  }
  chromGeos.forEach((g) => scene.add(new THREE.Mesh(g, chromMat)));
  labels.push({ text: '染色質（DNA 纏成的細絲）', at: new THREE.Vector3(0.5, 0.25, 0.3), sMin: -6.4, sMax: -5.4 });

  const nucleolus = new THREE.Mesh(lumpyGeometry(0.95, 4, 0.12, 2, 3), new THREE.MeshStandardMaterial({ color: 0x3d2a6e, roughness: 0.7 }));
  nucleolus.position.copy(NUC).add(new THREE.Vector3(0.9, -0.8, 0.6));
  scene.add(nucleolus);
  const env = new THREE.Mesh(new THREE.SphereGeometry(NR, 64, 48), new THREE.MeshPhysicalMaterial({
    color: 0xb9a6e8, roughness: 0.25, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false, clearcoat: 0.6 }));
  env.position.copy(NUC);
  scene.add(env);
  // 核孔
  const pores = new THREE.InstancedMesh(new THREE.TorusGeometry(0.06, 0.025, 6, 12), new THREE.MeshStandardMaterial({ color: 0x8a73c8 }), 260);
  const dm = new THREE.Object3D();
  for (let i = 0; i < 260; i++) {
    const n = new THREE.Vector3(gauss(r), gauss(r), gauss(r)).normalize();
    dm.position.copy(NUC).addScaledVector(n, NR);
    dm.lookAt(NUC); dm.updateMatrix(); pores.setMatrixAt(i, dm.matrix);
  }
  scene.add(pores);
  labels.push({ text: '細胞核', at: NUC.clone().add(new THREE.Vector3(-2.4, 2.2, 0)), sMin: -5.6, sMax: -4.0 });

  // 細胞：中間一個加上周圍 8 個鄰居
  const CW = 11, CH = 14, CD = 11, CY = -5;
  const wallGeo = superBox(CW, CH, CD, 0.25);
  const wallMat = new THREE.MeshPhysicalMaterial({ color: 0xa6cf86, roughness: 0.3, transparent: true, opacity: 0.28,
    side: THREE.DoubleSide, depthWrite: false, clearcoat: 0.4, sheen: 0.6, sheenColor: new THREE.Color(0.8, 1, 0.7) });
  const cells = [];
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const c = new THREE.Vector3(i * (CW * 2 + 0.6) + (j ? 0.8 : 0), CY + (i + j) * 0.7, j * (CD * 2 + 0.6));
    const m = new THREE.Mesh(wallGeo, wallMat);
    m.position.copy(c); m.renderOrder = 2;
    scene.add(m);
    cells.push(c);
  }
  labels.push({ text: '細胞壁', at: new THREE.Vector3(CW, CY + 6, CD * 0.3), sMin: -5.2, sMax: -3.9 });
  // 液泡
  const vac = new THREE.Mesh(superBox(CW * 0.72, CH * 0.62, CD * 0.72, 0.5, 32), new THREE.MeshPhysicalMaterial({
    color: 0xd8f0ff, roughness: 0.1, transparent: true, opacity: 0.16, depthWrite: false, clearcoat: 1 }));
  vac.position.set(0, CY - 3.5, 0);
  scene.add(vac);
  labels.push({ text: '液泡（裝水的大袋子）', at: new THREE.Vector3(-3, CY - 6, 3), sMin: -5.0, sMax: -4.0, cls: 'sm' });

  // 葉綠體：沿著細胞壁慢慢流動（細胞質流動）
  const grana = canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#5fa83a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      g.fillStyle = `rgba(${20 + Math.random() * 30},${70 + Math.random() * 40},20,0.85)`;
      for (let k = 0; k < 5; k++) g.fillRect(x, y + k * 3, 9, 2);
    }
  });
  const chlGeo = new THREE.SphereGeometry(1, 24, 16);
  chlGeo.scale(1.9, 0.75, 1.15);
  const NCH = 70;
  const chl = new THREE.InstancedMesh(chlGeo, new THREE.MeshStandardMaterial({ map: grana, roughness: 0.55, emissive: 0x0c2a05 }), NCH * cells.length);
  const chlData = [];
  for (let c = 0; c < cells.length; c++) for (let i = 0; i < NCH; i++) {
    chlData.push({ c, th: r() * Math.PI * 2, y: (r() * 2 - 1) * 0.8, sp: (0.04 + r() * 0.03) * (c % 2 ? 1 : -1), roll: r() * 6 });
  }
  const sqPos = (th) => {
    const cx = Math.cos(th), sz = Math.sin(th);
    const f = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.25);
    return [f(cx), f(sz)];
  };
  function placeChl(time) {
    chlData.forEach((D, i) => {
      const th = D.th + time * D.sp;
      const [px, pz] = sqPos(th);
      dm.position.set(cells[D.c].x + px * (CW - 1.1), cells[D.c].y + D.y * (CH - 2), cells[D.c].z + pz * (CD - 1.1));
      dm.rotation.set(0, -th, D.roll * 0.2);
      dm.updateMatrix();
      chl.setMatrixAt(i, dm.matrix);
    });
    chl.instanceMatrix.needsUpdate = true;
  }
  placeChl(0);
  scene.add(chl);
  labels.push({ text: '葉綠體（把陽光變成養分）', at: new THREE.Vector3(CW - 1, CY + 2, -2), sMin: -5.3, sMax: -3.9 });

  // 粒線體
  const mitGeo = new THREE.CapsuleGeometry(0.35, 1.2, 6, 12);
  const mit = new THREE.InstancedMesh(mitGeo, new THREE.MeshStandardMaterial({ color: 0xe0866a, roughness: 0.5 }), 40);
  for (let i = 0; i < 40; i++) {
    dm.position.set((r() - 0.5) * CW * 1.4, CY + 3 + (r() - 0.5) * 8, (r() - 0.5) * CD * 1.4);
    if (dm.position.distanceTo(NUC) < NR + 0.8) dm.position.x += 6;
    dm.rotation.set(r() * 6, r() * 6, r() * 6); dm.updateMatrix(); mit.setMatrixAt(i, dm.matrix);
  }
  scene.add(mit);
  const mi = new THREE.Vector3(); dm.position.toArray(); mit.getMatrixAt(3, dm.matrix); mi.setFromMatrixPosition(dm.matrix);
  labels.push({ text: '粒線體（發電廠）', at: mi, sMin: -5.2, sMax: -4.2, cls: 'sm' });
  // 細胞質裡的小顆粒
  const P = [], C = [], S = [];
  for (let i = 0; i < 4000; i++) {
    P.push((r() - 0.5) * CW * 1.8, CY + (r() - 0.5) * CH * 1.8, (r() - 0.5) * CD * 1.8);
    C.push(0.25, 0.35, 0.15); S.push(0.05 + r() * 0.08);
  }
  scene.add(makePoints(P, C, S, pointsMaterial({ additive: false, minPx: 1, maxPx: 12, opacity: 0.6 })));

  scene.add(new THREE.HemisphereLight(0xffffff, 0x88aa77, 1.3));
  const key = new THREE.DirectionalLight(0xfffbe8, 2.0); key.position.set(8, 30, 10); scene.add(key);
  function update({ time, d }) { placeChl(time); fog.density = 0.16 / d; }
  return {
    id: 'cell', name: '細胞', short: '細胞', icon: '🦠', k: -4.6, unit: 1e-6, scene, labels, update,
    bloom: [0.15, 0.4, 1.2], exposure: 1.0,
    sizeText: '大約 0.00003 公尺（30 微米）',
    body: '我們飛出細胞核，來到一個葉子裡的植物細胞。綠色的小豆子是葉綠體，會用陽光、水和二氧化碳做出養分，還會沿著細胞壁慢慢流動喔！',
    fact: '你的身體大約有 30 兆個細胞，比全世界的人口多 3000 倍以上！',
  };
}

// ============ 葉子表面（表皮細胞與氣孔），單位：毫米 mm ============
const VORO = /* glsl */`
  vec2 hash2(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
  float hash1(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
  float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(hash1(i), hash1(i+vec2(1,0)), f.x), mix(hash1(i+vec2(0,1)), hash1(i+vec2(1,1)), f.x), f.y); }
  // 回傳：x 到邊界距離、yz 細胞中心相對位置、w 細胞編號雜湊
  vec4 voro(vec2 x){
    vec2 n = floor(x), f = fract(x), mg, mr; float md = 8.0;
    for (int j=-1;j<=1;j++) for (int i=-1;i<=1;i++){ vec2 g = vec2(i,j); vec2 o = hash2(n+g)*0.85+0.075; vec2 rr = g+o-f; float d = dot(rr,rr); if(d<md){ md=d; mr=rr; mg=g; } }
    md = 8.0;
    for (int j=-2;j<=2;j++) for (int i=-2;i<=2;i++){ vec2 g = mg+vec2(i,j); vec2 o = hash2(n+g)*0.85+0.075; vec2 rr = g+o-f;
      if (dot(mr-rr,mr-rr) > 0.00001) md = min(md, dot(0.5*(mr+rr), normalize(rr-mr))); }
    return vec4(md, mr, hash1(n+mg));
  }
  // 表皮高度：拼圖狀細胞隆起、氣孔的兩個保衛細胞
  vec4 leafH(vec2 p){ // 回傳：高度、種類(0 表皮 1 保衛細胞 2 氣孔)、邊界距離、細胞雜湊
    vec2 x = p / 0.06;
    vec2 w = vec2(vnoise(x*3.1), vnoise(x*3.1+17.0)) - 0.5;
    vec2 xw = x + w * 0.32 + 0.06*vec2(sin(x.y*11.0), cos(x.x*11.0));
    vec4 v = voro(xw);
    float b = v.x;
    float h = pow(smoothstep(0.0, 0.32, b), 0.6) * 0.010;
    float kind = 0.0;
    vec2 q = vec2(9.0); float ang = 0.0;
    if (v.w < 0.13) { q = -v.yz; ang = v.w * 40.0; }
    vec2 e0 = (p - vec2(0.13, 0.07)) / 0.06; if (dot(e0, e0) < 0.4) { q = e0; ang = 0.6; v.w = 0.05; }
    vec2 e1 = (p - vec2(-0.31, -0.22)) / 0.06; if (dot(e1, e1) < 0.4) { q = e1; ang = 2.1; v.w = 0.05; }
    if (q.x < 8.0) {
      q = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * q;
      float l1 = 1.0 - pow(q.x/0.42, 2.0) - pow((q.y-0.12)/0.12, 2.0);
      float l2 = 1.0 - pow(q.x/0.42, 2.0) - pow((q.y+0.12)/0.12, 2.0);
      float g = max(l1, l2);
      if (g > 0.0) { h = max(h * 0.6, 0.004 + sqrt(g) * 0.010); kind = 1.0; }
      float pore = 1.0 - pow(q.x/0.28, 2.0) - pow(q.y/0.03, 2.0);
      if (pore > 0.0) { h = 0.0; kind = 2.0; }
      else if (g <= 0.0 && v.w < 0.13 && length(q) < 0.6) h *= 0.75;
    }
    return vec4(h, kind, b, v.w);
  }`;
export function buildLeafSurface(ctx) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x14240f);
  const labels = [];
  const SIZE = 14;
  const geo = new THREE.PlaneGeometry(SIZE, SIZE, 560, 560);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uLight: { value: new THREE.Vector3(0.5, 0.8, 0.35).normalize() }, uBg: { value: new THREE.Color(0x14240f) }, uCam: { value: new THREE.Vector3() } },
    vertexShader: VORO + `
      varying vec3 vP;
      void main(){ vec3 p = position; p.y += leafH(p.xz).x - 0.012; vP = p; gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0); }`,
    fragmentShader: VORO + `
      uniform vec3 uLight, uBg, uCam; varying vec3 vP;
      void main(){
        vec4 H = leafH(vP.xz);
        vec3 P = vec3(vP.x, H.x, vP.z);
        vec3 N = normalize(cross(dFdx(P), dFdy(P)));
        if (N.y < 0.0) N = -N;
        vec3 base = mix(vec3(0.50, 0.70, 0.34), vec3(0.60, 0.77, 0.42), H.w);
        float wall = 1.0 - smoothstep(0.0, 0.05, H.z);
        base = mix(base, vec3(0.22, 0.38, 0.12), wall * 0.85);
        if (H.y > 0.5 && H.y < 1.5) {
          float sp = step(0.62, fract(sin(dot(floor(P.xz*900.0), vec2(12.9,78.2)))*43758.5));
          base = mix(vec3(0.22, 0.50, 0.12), vec3(0.10, 0.30, 0.05), sp);
        }
        if (H.y > 1.5) base = vec3(0.05, 0.08, 0.03);
        vec3 V = normalize(uCam - vP);
        float dif = max(dot(N, uLight), 0.0);
        float wrap = max(dot(N, uLight) * 0.5 + 0.5, 0.0);
        vec3 Hh = normalize(uLight + V);
        float spec = pow(max(dot(N, Hh), 0.0), 60.0) * 0.35;
        float sss = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.25;
        vec3 col = base * (0.18 + 0.5 * dif + 0.3 * wrap) + vec3(1.0, 1.0, 0.95) * spec + vec3(0.35, 0.6, 0.2) * sss;
        float d = length(vP.xz);
        col = mix(col, uBg, smoothstep(${(SIZE * 0.3).toFixed(1)}, ${(SIZE * 0.48).toFixed(1)}, d));
        gl_FragColor = vec4(col, 1.0);
      }`,
    extensions: { derivatives: true },
  });
  const plane = new THREE.Mesh(geo, mat);
  scene.add(plane);

  // 葉毛
  const hairMat = new THREE.MeshPhysicalMaterial({ color: 0xf4fbe8, roughness: 0.3, transparent: true, opacity: 0.85, clearcoat: 1 });
  const r = rng(4);
  const hairs = [[0.9, -0.5], [-1.1, 0.9], [1.4, 1.1], [-0.6, -1.4], [2.2, -0.6], [-2.3, -0.2], [0.3, 2.3], [-1.9, 2.0], [3.2, 1.6], [-3.4, -1.8], [2.8, -2.4]];
  hairs.forEach(([x, z], i) => {
    const pts = [];
    const dir = new THREE.Vector3(gauss(r) * 0.5, 1, gauss(r) * 0.5).normalize();
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      pts.push(new THREE.Vector3(x + dir.x * t * 0.5 + t * t * 0.18, t * 0.42 * (0.8 + (i % 3) * 0.2), z + dir.z * t * 0.5));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tg = new THREE.TubeGeometry(curve, 30, 1, 10);
    const pa = tg.attributes.position, uvs = tg.attributes.uv;
    const c = new THREE.Vector3();
    for (let k = 0; k < pa.count; k++) {
      const u = uvs.getX(k);
      c.copy(curve.getPointAt(Math.min(u, 1)));
      const v = new THREE.Vector3(pa.getX(k), pa.getY(k), pa.getZ(k)).sub(c);
      v.normalize().multiplyScalar(0.014 * (1 - u * 0.92));
      pa.setXYZ(k, c.x + v.x, c.y + v.y, c.z + v.z);
    }
    tg.computeVertexNormals();
    const m = new THREE.Mesh(tg, hairMat);
    scene.add(m);
    if (i === 0) labels.push({ text: '葉毛', at: pts[8], sMin: -3.7, sMax: -2.4, cls: 'sm' });
  });
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445533, 1.2));
  const dl = new THREE.DirectionalLight(0xffffff, 2); dl.position.set(5, 8, 3.5); scene.add(dl);
  labels.push({ text: '表皮細胞（像拼圖一樣）', at: new THREE.Vector3(-0.09, 0, -0.06), sMin: -4.1, sMax: -3.0 });
  labels.push({ text: '氣孔：葉子的「鼻孔」', at: new THREE.Vector3(0.13, 0.0, 0.07), sMin: -3.8, sMax: -2.7 });
  function update({ cam }) { mat.uniforms.uCam.value.copy(cam.position); }
  return {
    id: 'leafsurf', name: '葉子的表面', short: '葉面', icon: '🔬', k: -3.3, unit: 1e-3, scene, labels, update,
    bloom: [0.1, 0.3, 1.5], exposure: 1.0,
    sizeText: '大約 0.0005 公尺（0.5 毫米）',
    body: '用放大鏡看葉子的表面：一塊塊像拼圖的表皮細胞中間，藏著很多小嘴巴一樣的「氣孔」。葉子就是用氣孔呼吸，吸進二氧化碳、吐出氧氣。',
    fact: '一片葉子上可能有幾十萬個氣孔！天氣太熱太乾的時候，氣孔會關起來，避免水分跑掉。',
  };
}

// ============ 一片葉子和瓢蟲，單位：公分 cm ============
function leafTextures() {
  const W = 2048, H = 1228;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const hc = document.createElement('canvas'); hc.width = W; hc.height = H;
  const hg = hc.getContext('2d');
  const half = (u) => 0.46 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.85) * (1 - 0.1 * u);
  const outline = (ctx2) => {
    ctx2.beginPath();
    for (let i = 0; i <= 200; i++) { const u = i / 200; ctx2.lineTo(u * W, H / 2 - half(u) * H * (1 + 0.015 * Math.sin(u * 80))); }
    for (let i = 200; i >= 0; i--) { const u = i / 200; ctx2.lineTo(u * W, H / 2 + half(u) * H * (1 + 0.015 * Math.sin(u * 77 + 1))); }
    ctx2.closePath();
  };
  outline(g);
  const gr = g.createLinearGradient(0, 0, W, H);
  gr.addColorStop(0, '#3f7d22'); gr.addColorStop(0.5, '#4f9a2c'); gr.addColorStop(1, '#3a7420');
  g.fillStyle = gr; g.fill();
  g.save(); outline(g); g.clip();
  // 斑駁顏色
  const im = g.getImageData(0, 0, W, H);
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
    const i = (y * W + x) * 4;
    if (!im.data[i + 3]) continue;
    const n = fbm3(x / 90, y / 90, 3.3, 3) * 22 + noise3(x / 9, y / 9, 1.1) * 5;
    im.data[i] = Math.max(0, im.data[i] + n * 0.6); im.data[i + 1] = Math.max(0, im.data[i + 1] + n); im.data[i + 2] = Math.max(0, im.data[i + 2] + n * 0.3);
  }
  g.putImageData(im, 0, 0);
  // 邊緣稍黃
  g.lineWidth = 14; g.strokeStyle = 'rgba(160,170,60,0.35)'; outline(g); g.stroke();
  hg.fillStyle = '#808080'; hg.fillRect(0, 0, W, H);
  const r = rng(8);
  const vein = (pts, w, col) => {
    for (const [ctx2, c] of [[g, col], [hg, '#5a5a5a']]) {
      ctx2.strokeStyle = c; ctx2.lineWidth = w; ctx2.lineCap = 'round';
      ctx2.beginPath(); pts.forEach(([x, y], i) => (i ? ctx2.lineTo(x, y) : ctx2.moveTo(x, y))); ctx2.stroke();
    }
  };
  // 細脈網
  for (let i = 0; i < 2600; i++) {
    let x = r() * W, y = H / 2 + (r() - 0.5) * H * 0.85;
    const pts = [[x, y]];
    let a = r() * Math.PI * 2;
    for (let k = 0; k < 4; k++) { a += (r() - 0.5) * 1.6; x += Math.cos(a) * 16; y += Math.sin(a) * 16; pts.push([x, y]); }
    vein(pts, 1.2, 'rgba(150,200,90,0.28)');
  }
  // 側脈
  for (let k = 1; k <= 10; k++) for (const sgn of [-1, 1]) {
    const u0 = 0.06 + k * 0.083;
    const pts = [];
    for (let t = 0; t <= 1.0001; t += 0.05) {
      const u = u0 + t * 0.2 + t * t * 0.06;
      const hw = half(Math.min(u, 0.999)) * t * 0.93;
      pts.push([u * W, H / 2 + sgn * hw * H]);
    }
    vein(pts, 7 - k * 0.35, 'rgba(170,215,105,0.75)');
  }
  vein([[0, H / 2], [W * 0.5, H / 2 + 2], [W * 0.97, H / 2]], 18, 'rgba(190,225,120,0.95)');
  g.restore();
  // 法線貼圖
  const hd = hg.getImageData(0, 0, W, H).data;
  const nc = document.createElement('canvas'); nc.width = W; nc.height = H;
  const ng = nc.getContext('2d');
  const nim = ng.createImageData(W, H);
  const hgt = (x, y) => hd[(Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))) * 4] / 255;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (hgt(x + 1, y) - hgt(x - 1, y)) * 6, dy = (hgt(x, y + 1) - hgt(x, y - 1)) * 6;
    const il = 1 / Math.sqrt(dx * dx + dy * dy + 1);
    const i = (y * W + x) * 4;
    nim.data[i] = (-dx * il * 0.5 + 0.5) * 255; nim.data[i + 1] = (-dy * il * 0.5 + 0.5) * 255; nim.data[i + 2] = (il * 0.5 + 0.5) * 255; nim.data[i + 3] = 255;
  }
  ng.putImageData(nim, 0, 0);
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const nmap = new THREE.CanvasTexture(nc); nmap.anisotropy = 8;
  return { map, nmap, half };
}
export function leafBend(x, z) { // x：沿葉脈 −5～5，z：橫向
  return Math.abs(z) * 0.16 - 0.012 * x * x + 0.04 * x - 0.02 * z * z;
}
export function buildLeaf(ctx) {
  const scene = new THREE.Scene();
  const labels = [];
  // 背景：模糊的花園
  scene.background = canvasTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#a9cbe3'); gr.addColorStop(0.45, '#7fae6a'); gr.addColorStop(1, '#2f5a22');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const { map, nmap } = leafTextures();
  const geo = new THREE.PlaneGeometry(10, 6, 200, 120);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  const OX = 0.6, OZ = 0.7;
  const oy = leafBend(OX, OZ);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    p.setXYZ(i, x - OX, leafBend(x, z) - oy, z - OZ);
  }
  geo.computeVertexNormals();
  const leafMat = new THREE.MeshPhysicalMaterial({ map, normalMap: nmap, normalScale: new THREE.Vector2(0.8, 0.8), alphaTest: 0.5,
    transparent: false, side: THREE.DoubleSide, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35, sheen: 0.3, sheenColor: new THREE.Color(0.6, 0.9, 0.4) });
  const leaf = new THREE.Mesh(geo, leafMat);
  leaf.castShadow = true; leaf.receiveShadow = true;
  scene.add(leaf);
  // 第二片葉子在下面
  const leaf2 = new THREE.Mesh(geo, leafMat);
  leaf2.position.set(-2.5, -3.2, 3.8); leaf2.rotation.set(0.15, 2.3, -0.1); leaf2.receiveShadow = true;
  scene.add(leaf2);
  // 葉柄與枝條
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x5b4632, roughness: 0.9 });
  const stem = new THREE.CatmullRomCurve3([new THREE.Vector3(-5 - OX, leafBend(-5, 0) - oy, -OZ), new THREE.Vector3(-6.5 - OX, -1.4 - oy, -OZ + 0.3), new THREE.Vector3(-8.5, -4.6, 0)]);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(stem, 30, 0.12, 8), new THREE.MeshStandardMaterial({ color: 0x6f8a3a, roughness: 0.6 })));
  const twig = new THREE.CatmullRomCurve3([new THREE.Vector3(-22, -10, -8), new THREE.Vector3(-8.5, -4.7, 0), new THREE.Vector3(0, -8, 9), new THREE.Vector3(8, -12, 20)]);
  const tw = new THREE.Mesh(new THREE.TubeGeometry(twig, 60, 0.35, 12), barkMat);
  tw.castShadow = true;
  scene.add(tw);

  // 露珠
  const dropMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transmission: 1, thickness: 0.3, ior: 1.33, clearcoat: 1 });
  for (const [x, z, s] of [[2.2, -1.1, 0.22], [-1.6, 0.9, 0.15], [3.1, 0.2, 0.1], [-0.6, -1.4, 0.12]]) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(s, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), dropMat);
    d.scale.y = 0.75;
    d.position.set(x - OX, leafBend(x, z) - oy - 0.01, z - OZ);
    scene.add(d);
  }

  // 瓢蟲
  const bug = new THREE.Group();
  const shellTex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#c4160d'; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,90,60,0.4)'); gr.addColorStop(0.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(60,0,0,0.6)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#111';
    for (const [u, v, rr] of [[0.25, 0.18, 22], [0.75, 0.18, 22], [0.12, 0.38, 26], [0.38, 0.36, 26], [0.62, 0.36, 26], [0.88, 0.38, 26], [0.5, 0.12, 30]]) {
      g.beginPath(); g.ellipse(u * w, v * h, rr * 1.4, rr, 0, 0, Math.PI * 2); g.fill();
    }
    g.fillRect(0.495 * w, 0, 0.01 * w, h * 0.5);
    g.fillRect(0, 0, w, 3);
  });
  shellTex.wrapS = THREE.RepeatWrapping; shellTex.offset.x = 0.25;
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshPhysicalMaterial({ map: shellTex, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 }));
  shell.scale.set(0.62, 0.5, 0.75);
  shell.castShadow = true;
  bug.add(shell);
  const under = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 12), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.5 }));
  under.scale.set(0.58, 0.12, 0.7); bug.add(under);
  const headTex = canvasTex(128, 64, (g, w, h) => {
    g.fillStyle = '#121212'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f1efe6'; g.beginPath(); g.ellipse(w * 0.3, h * 0.35, 12, 9, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(w * 0.7, h * 0.35, 12, 9, 0, 0, 7); g.fill();
  });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), new THREE.MeshPhysicalMaterial({ map: headTex, roughness: 0.3, clearcoat: 0.8 }));
  head.scale.set(1.25, 0.8, 0.9); head.position.set(0, 0.06, 0.4); bug.add(head);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x0d0d0d, roughness: 0.6 });
  const legs = [];
  for (let i = 0; i < 6; i++) {
    const sd = i < 3 ? 1 : -1, z = 0.2 - (i % 3) * 0.2;
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(sd * 0.15, 0.02, z), new THREE.Vector3(sd * 0.38, 0.08, z + 0.05), new THREE.Vector3(sd * 0.48, -0.06, z + 0.08)]);
    const l = new THREE.Mesh(new THREE.TubeGeometry(c, 10, 0.018, 5), legMat);
    bug.add(l); legs.push(l);
  }
  for (const sd of [-1, 1]) {
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(sd * 0.07, 0.1, 0.55), new THREE.Vector3(sd * 0.14, 0.16, 0.68), new THREE.Vector3(sd * 0.2, 0.15, 0.76)]);
    bug.add(new THREE.Mesh(new THREE.TubeGeometry(c, 8, 0.01, 4), legMat));
  }
  bug.scale.setScalar(1.05);
  scene.add(bug);
  labels.push({ text: '瓢蟲', at: bug, sMin: -1.9, sMax: -0.2 });
  labels.push({ text: '葉脈（運送水分的管子）', at: new THREE.Vector3(1.5 - OX, leafBend(1.5, 0) - oy + 0.05, -OZ), sMin: -1.7, sMax: -0.5, cls: 'sm' });
  labels.push({ text: '露珠', at: new THREE.Vector3(2.2 - OX, leafBend(2.2, -1.1) - oy + 0.25, -1.1 - OZ), sMin: -1.8, sMax: -0.8, cls: 'sm' });

  // 散景（背景模糊光點）
  const r = rng(12);
  for (let i = 0; i < 70; i++) {
    const a = r() * Math.PI * 2, rad = 25 + r() * 50;
    const col = new THREE.Color().setHSL(0.18 + r() * 0.15, 0.55, 0.35 + r() * 0.35);
    const s = glowSprite(col, 8 + r() * 18, 0.3 + r() * 0.35);
    s.material.blending = THREE.NormalBlending; s.material.opacity = 0.55;
    s.position.set(Math.cos(a) * rad, -20 + r() * 35, Math.sin(a) * rad);
    scene.add(s);
  }
  scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x3b5a2a, 1.1));
  const sun = new THREE.DirectionalLight(0xfff3dd, 3.0);
  sun.position.set(6, 14, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  const legBase = legs.map((l) => l.rotation.x);
  function update({ time }) {
    const a = time * 0.18;
    const x = Math.cos(a) * 1.7 + 0.4, z = Math.sin(a) * 1.0 - 0.1;
    const X = x + OX, Z = z + OZ;
    bug.position.set(x, leafBend(X, Z) - oy + 0.05, z);
    const dx = -Math.sin(a) * 1.7, dz = Math.cos(a) * 1.0;
    bug.rotation.set(0, Math.atan2(dx, dz), 0);
    const slope = (leafBend(X + 0.1, Z) - leafBend(X - 0.1, Z)) / 0.2;
    bug.rotation.z = Math.sign(Z) * -0.15;
    bug.rotation.x = -slope * 0.5;
    legs.forEach((l, i) => { l.rotation.x = legBase[i] + Math.sin(time * 9 + i * 2.1) * 0.15; });
  }
  return {
    id: 'leaf', name: '一片葉子', short: '葉子', icon: '🍃', k: -1.0, unit: 1e-2, scene, labels, update,
    bloom: [0.15, 0.4, 1.3], exposure: 1.0, elMin: 0.25,
    sizeText: '大約 10 公分',
    body: '現在可以用眼睛看到啦！這是一片樹葉，上面有一隻小瓢蟲在散步。葉子上一條條的葉脈，就像水管一樣把水送到每一個細胞。',
    fact: '剛剛看到的幾十萬個氣孔、上億個細胞，全部都藏在這一片小小的葉子裡。',
  };
}
