import { boot, clamp, rnd, pick, sfx, buzz, ease, lerp, damp, noise, tone } from "../kit/kit.js";
import { THREE, stage, mat, mesh, box, ball as sphere, canvasTex, skyDome, Sparks, ray } from "../kit/kit3d.js";
import { makeChibi } from "../../sportkit/kit.js";
const GW = 7.32, GH = 2.44, SPOT = 11, R = .17; // 球略放大，手機上比較清楚
let g, S, ballM, keeper, kicker, net, sp, gloves, trailM, phase = "idle", t = 0, turn = 0, res = [[], []], lv = 1, path = [], shot, dive, cx, msgT = 0, line, aimRing, saveP = { x: 0, y: 1.1 }, crowd, cam = { p: new THREE.Vector3(0, 2.1, 16), l: new THREE.Vector3(0, 1.2, 0) }, netP, adb;
const CH = (o) => { const q = makeChibi(o); q.g.userData = q; return q.g; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function build() {
  S = stage(g.cv, { bg: 0x0c1633, fog: [0x14234a, 40, 95], sun: 0xe8f0ff, sunI: 2.3, hemi: [0xbcd2ff, 0x2c5a30, 1.5], fov: 42, shadow: 13, sunPos: [-9, 17, 12] }); const s = S.s; s.add(skyDome("#060b20", "#1c2f63", "#1c2f63"));
  const grass = canvasTex(256, 256, (c) => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? "#2f9144" : "#35a04c"; c.fillRect(0, i * 64, 256, 64); } for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${rnd() < .5 ? "255,255,180" : "0,40,0"},.07)`; c.fillRect(rnd(256), rnd(256), 2, 3); } }, [10, 10]);
  const gr = mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: grass, roughness: 1 }), 0, 0, 5); gr.castShadow = false; s.add(gr);
  const ln = (w, d, x, z) => { const m = mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf4fff4 }), x, .012, z, false); s.add(m); };
  ln(60, .12, 0, 0); ln(18.3, .12, 0, 5.5); ln(.12, 5.5, -9.15, 2.75); ln(.12, 5.5, 9.15, 2.75); ln(40, .12, 0, 16.5); s.add(mesh(new THREE.CircleGeometry(.14, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, .014, SPOT, false));
  const post = mat(0xffffff, { roughness: .35 }); const p = (h, x, y, z, rz) => { const m = mesh(new THREE.CylinderGeometry(.07, .07, h, 14), post, x, y, z); m.rotation.z = rz || 0; s.add(m); }; p(GH, -GW / 2, GH / 2, 0); p(GH, GW / 2, GH / 2, 0); p(GW + .14, 0, GH, 0, Math.PI / 2);
  const nt = canvasTex(64, 64, (c) => { c.clearRect(0, 0, 64, 64); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 3; c.strokeRect(0, 0, 64, 64); }, [1, 1]); const nm = (a, b) => { const q = nt.clone(); q.repeat.set(a, b); q.needsUpdate = true; return new THREE.MeshBasicMaterial({ map: q, transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: .75 }); };
  const bg = new THREE.PlaneGeometry(GW, GH, 30, 12); net = new THREE.Mesh(bg, nm(30, 10)); net.position.set(0, GH / 2, -1.9); netP = bg.attributes.position.array.slice(); s.add(net); for (const q of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, GH), nm(8, 10)); m.rotation.y = Math.PI / 2; m.position.set(q * GW / 2, GH / 2, -.95); s.add(m); } const tp = new THREE.Mesh(new THREE.PlaneGeometry(GW, 1.9), nm(30, 8)); tp.rotation.x = Math.PI / 2; tp.position.set(0, GH, -.95); s.add(tp);
  // 看台與觀眾
  const st = mat(0x223056); for (const side of [0, -1, 1, 2]) for (let i = 0; i < 6; i++) { const m = box(side ? 40 : 60, 1.1, 1.7, st, 0, 0, 0, false); if (side === 2) m.position.set(0, .8 + i * 1.1, 27 + i * 1.7); else if (side) { m.rotation.y = Math.PI / 2; m.position.set(side * (17 + i * 1.7), .8 + i * 1.1, 6); } else m.position.set(0, .8 + i * 1.1, -9 - i * 1.7); s.add(m); }
  const cg = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.24, .4, 3, 8), new THREE.MeshStandardMaterial({ roughness: 1 }), 1500), o = new THREE.Object3D(), col = new THREE.Color(); crowd = { m: cg, d: [] }; for (let i = 0; i < 1500; i++) { const r = i % 6, k = Math.floor(i / 6) % 10; const d = k < 6 ? [rnd(-28, 28), 1.9 + r * 1.1, k < 4 ? -9 - r * 1.7 : 27 + r * 1.7] : [(k < 8 ? -1 : 1) * (17 + r * 1.7), 1.9 + r * 1.1, rnd(-10, 24)]; crowd.d.push([...d, rnd(6.28)]); o.position.set(...d); o.updateMatrix(); cg.setMatrixAt(i, o.matrix); cg.setColorAt(i, col.set(pick(["#ff5d5d", "#ffd23f", "#f7f7f7", "#4d96ff", "#ff9f5d", "#42c98b", "#c86bff"]))); } s.add(cg);
  const ad = canvasTex(1024, 64, (c) => { c.fillStyle = "#ffd23f"; c.fillRect(0, 0, 1024, 64); c.fillStyle = "#13204a"; c.font = '900 40px "Noto Sans TC",sans-serif'; c.textBaseline = "middle"; for (let i = 0; i < 4; i++) c.fillText("NEON//LAB  ⚽", i * 256 + 14, 34); }, [2, 1]); s.add(adb = mesh(new THREE.BoxGeometry(34, .9, .15), new THREE.MeshBasicMaterial({ map: ad }), 0, .45, -5.5, false));
  for (const q of [-1, 1]) for (const z of [-14, 20]) { s.add(box(.4, 16, .4, 0x3a4668, q * 27, 8, z, false)); const L = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 2.6), new THREE.MeshBasicMaterial({ color: 0xffffff })); L.position.set(q * 26, 16.5, z); L.lookAt(0, 0, 8); s.add(L); }
  const bt = canvasTex(256, 128, (c) => { c.fillStyle = "#fff"; c.fillRect(0, 0, 256, 128); c.fillStyle = "#20222c"; for (let i = 0; i < 18; i++) { const y = [16, 45, 83, 112][i % 4], x = i * 53 % 256; c.beginPath(); for (let k = 0; k < 5; k++) c.lineTo(x + Math.cos(k * 1.257) * 12, y + Math.sin(k * 1.257) * 10); c.fill(); } });
  ballM = mesh(new THREE.SphereGeometry(R, 24, 18), new THREE.MeshStandardMaterial({ map: bt, roughness: .45 }), 0, R, SPOT); s.add(ballM);
  keeper = CH({ shirt: 0xffc21f, shorts: 0x1c1f2e, hair: 0x2a1c16, style: "short" }); keeper.scale.setScalar(1.85); kicker = CH({ shirt: 0xe8384f, shorts: 0xffffff, hair: 0x4b2c17, style: "spiky" }); kicker.scale.setScalar(1.75); s.add(keeper, kicker);
  gloves = new THREE.Group(); for (const q of [-1, 1]) { const m = new THREE.Group(), y = mat(0x37d67a, { roughness: .5 }), w = mat(0xffffff); const pm = mesh(new THREE.SphereGeometry(.2, 18, 12), y); pm.scale.set(1, 1.1, .5); m.add(pm); for (let i = 0; i < 4; i++) { const f = mesh(new THREE.CapsuleGeometry(.05, .16, 4, 8), i % 2 ? w : y, (i - 1.5) * .095, .25 - Math.abs(i - 1.5) * .02, 0); m.add(f); } const th = mesh(new THREE.CapsuleGeometry(.055, .12, 4, 8), y, -q * .2, .05, 0); th.rotation.z = q * .9; m.add(th); const cu = mesh(new THREE.CylinderGeometry(.13, .15, .16, 14), w, 0, -.24, 0); m.add(cu); m.position.x = q * .27; m.rotation.z = -q * .12; gloves.add(m); } gloves.visible = false; s.add(gloves);
  line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 30 }, () => V(0, -9, 0))), new THREE.LineBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .9 })); line.frustumCulled = false; s.add(line);
  aimRing = new THREE.Mesh(new THREE.RingGeometry(.2, .28, 28), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, side: THREE.DoubleSide })); aimRing.visible = false; s.add(aimRing); sp = new Sparks(s, 260, .22);
}
const at = (sh, k) => { const u = 1 - k; const cv = 4 * k * u * sh.c; return V(lerp(sh.x0, sh.x, k) + cv, lerp(R, sh.y, k) + 4 * k * u * sh.lift, lerp(SPOT, sh.z1 ?? 0, k)); };
function hud() { const f = (a) => a.map((v) => (v ? "●" : "○")).join("") || "–"; g.hud("me", f(res[0].slice(-5))); g.hud("ai", f(res[1].slice(-5))); }
function next() {
  const [a, b] = res, A = a.filter(Boolean).length, B = b.filter(Boolean).length, n = Math.max(a.length, b.length), la = Math.max(0, 5 - a.length), lb = Math.max(0, 5 - b.length);
  const done = a.length <= 5 && b.length <= 5 && n <= 5 && (la || lb) ? A > B + lb || B > A + la : a.length === b.length && A !== B;
  if (done) { const win = A > B; return g.end({ title: win ? "你贏了！" : "這次輸了", sub: `${A} 比 ${B}`, win, score: win ? g.load("streak" + lv, 0) + 1 : undefined, ...(g.save("streak" + lv, win ? g.load("streak" + lv, 0) + 1 : 0), {}) }); }
  turn = a.length <= b.length ? 0 : 1; t = 0; path = []; shot = null; dive = null; phase = turn ? "runup" : "aim"; ballM.position.set(0, R, SPOT); ballM.visible = true; aimRing.visible = false; line.visible = false; gloves.visible = !!turn; keeper.visible = !turn; saveP = { x: 0, y: 1.1 }; kicker.visible = !!turn; kicker.position.set(1.2, 0, SPOT + 3.2); keeper.position.set(0, 0, .15); keeper.rotation.set(0, 0, 0); if (a.length === 5 && b.length === 5) g.toast("驟死賽！"); else g.toast(turn ? "換你守門" : "換你踢");
}
function shoot(tx, ty, curve, pow) { shot = { x0: 0, x: tx, y: ty, c: curve, lift: .25 + (1 - pow) * .9, T: lerp(.92, .52, pow), k: 0 }; phase = "fly"; t = 0; sfx.hit(1); noise(.12, { vol: .5, f: 300, to: 90, type: "lowpass" }); buzz(20); }
function result(goal, how) {
  res[turn].push(goal); hud(); phase = "after"; t = 0; const good = turn === 0 ? goal : !goal; g.toast(how, 1300); g.fx.shake = 0;
  if (goal) { noise(1.1, { vol: turn ? .16 : .4, f: 900, to: 500, q: .5 }); } if (good) { sfx.good(); buzz(50); sp.burst(ballM.position.x, 1.6, 0, ["#ffd23f", "#ff5d73", "#fff", "#38d6c4"], 60, 7, 1.3, 7); } else sfx.bad();
}
boot({
  id: "penalty", title: "十二碼罰球大戰", three: true, tag: "踢五球、守五球。平手就驟死，直到分出勝負。",
  theme: { a: "#ffd23f", b: "#ff5d73", bg: "#0b1530", on: "#1a1405" }, hud: { me: "你", ai: "對手" }, fmt: (v) => `${v} 連勝`,
  how: [["⚽", "從球往球門<b>滑一筆</b>，畫弧線就踢出香蕉球，滑越快球越強"], ["🧤", "守門時<b>拖曳手套</b>去擋球，注意球會轉彎"]],
  modes: [{ id: "0", name: "友誼賽", sub: "門將反應慢" }, { id: "1", name: "聯賽", sub: "勢均力敵" }, { id: "2", name: "世界盃", sub: "會猜你習慣" }],
  init(k) { g = k; build(); gloves.visible = false; kicker.position.set(-1, 0, SPOT + 1.4); kicker.rotation.y = Math.PI - .4; },
  resize(w, h) { S?.resize(w, h, g, S.kp ? 47 : 34); },
  menu() { if (!S) return; phase = "idle"; keeper.visible = kicker.visible = true; gloves.visible = false; line.visible = aimRing.visible = false; ballM.position.set(0, R, SPOT); keeper.position.set(0, 0, .15); keeper.rotation.set(0, 0, 0); kicker.position.set(-1, 0, SPOT + 1.4); },
  start(m) { lv = +m; res = [[], []]; hud(); this.hab = []; next(); },
  down(p) { if (phase === "aim") { path = [{ x: p.x, y: p.y, t: performance.now() }]; } else if (turn) this.glove(p); },
  move(p) {
    if (turn) return this.glove(p); if (phase !== "aim" || !path.length) return; path.push({ x: p.x, y: p.y, t: performance.now() });
    line.visible = true; const a = line.geometry.attributes.position; for (let i = 0; i < 30; i++) { const q = path[Math.floor(i / 29 * (path.length - 1))], v = ray(S.cam, q.x, q.y).ray, d = 9; a.setXYZ(i, v.origin.x + v.direction.x * d, v.origin.y + v.direction.y * d, v.origin.z + v.direction.z * d); } a.needsUpdate = true;
  },
  glove(p) { const r = ray(S.cam, p.x, p.y - 34).ray, k = (.7 - r.origin.z) / r.direction.z; saveP = { x: clamp(r.origin.x + r.direction.x * k, -3.5, 3.5), y: clamp(r.origin.y + r.direction.y * k, .25, 2.4) }; },
  up() {
    if (phase !== "aim" || path.length < 3) { path = []; return; } const a = path[0], b = path[path.length - 1]; line.visible = false; if (a.y - b.y < 40) { path = []; return g.toast("往球門方向滑"); }
    const r = ray(S.cam, b.x, b.y).ray, k = -r.origin.z / r.direction.z; let tx = r.origin.x + r.direction.x * k, ty = r.origin.y + r.direction.y * k; if (r.direction.z >= 0) { tx = 0; ty = 3.4; } tx = clamp(tx, -6, 6); ty = clamp(ty, R, 4.2);
    let m = 0; const L = Math.hypot(b.x - a.x, b.y - a.y); for (const q of path) { const d = ((q.x - a.x) * (b.y - a.y) - (q.y - a.y) * (b.x - a.x)) / L; if (Math.abs(d) > Math.abs(m)) m = d; } const pow = clamp((L / Math.max(30, b.t - a.t) - .4) / 2.6), er = pow > .93 ? .35 : .1; const curve = clamp(-m / L * 9, -2.6, 2.6);
    tx += rnd(-er, er); ty += rnd(-er, er * 1.3); ty = Math.max(R, ty); shoot(tx, ty, curve, pow); path = []; this.hab.push(Math.sign(tx));
    const read = rnd() < [.35, .55, .72][lv], lean = this.hab.length > 2 ? Math.sign(this.hab.slice(-4).reduce((x, y) => x + y, 0)) : 0; let gx = read ? tx + rnd(-1, 1) * [1.5, .9, .5][lv] - curve * [.5, .3, .1][lv] : (lv === 2 && lean ? lean : pick([-1, 1, 0])) * rnd(1, 2.8); dive = { x: clamp(gx, -3, 3), y: read ? clamp(ty + rnd(-.4, .4), .4, 2.1) : rnd(.4, 1.7), d: shot.T * [.42, .32, .22][lv], T: [.5, .43, .38][lv] };
  },
  update(dt) {
    t += dt;
    if (phase === "runup") { const k = clamp((t - .9) / .75); kicker.position.set(lerp(1.2, .35, k), Math.abs(Math.sin(k * 14)) * .1, lerp(SPOT + 3.2, SPOT + .45, k)); if (k >= 1) { const p = [.25, .55, .85][lv] * rnd(.75, 1.15), miss = rnd() < .08; shoot(miss ? pick([-1, 1]) * 4 : rnd(-3.2, 3.2), miss ? 1.5 : rnd(.25, 2.15), rnd(-1, 1) * [.4, 1.3, 2.2][lv], clamp(p)); shot.T *= [1.45, 1.2, 1.05][lv]; shot.z1 = .7; } }
    if (phase === "fly") {
      const k = Math.min(1, t / shot.T), p = at(shot, k), o = ballM.position.clone(); ballM.position.copy(p); ballM.rotation.x -= dt * 22; ballM.rotation.y += shot.c * dt * 12; if (rnd() < .8) sp.add(p.x, p.y, p.z, 0, .1, 0, "#ffffff", .22, 0);
      if (turn && lv < 2) { aimRing.visible = k > (lv ? .35 : .08); aimRing.position.set(shot.x, shot.y, .72); aimRing.material.opacity = .35 + k * .5; }
      if (k >= 1) {
        aimRing.visible = false; const { x, y } = shot, inG = Math.abs(x) < GW / 2 - R * .6 && y < GH - R * .6, post = !inG && Math.abs(x) < GW / 2 + R + .07 && y < GH + R + .07; let save;
        if (turn) save = Math.hypot((gloves.position.x - x) / 1.25, gloves.position.y - y) < [.62, .54, .47][lv]; else { const kx = keeper.position.x + Math.sin(-keeper.rotation.z) * 1.1, ky = .35 + keeper.position.y + Math.cos(keeper.rotation.z) * 1.1; save = Math.hypot(kx - x, ky - y) < .82 || Math.hypot(keeper.position.x - x, .7 + keeper.position.y - y) < .55; }
        if (inG && save) { shot.v = V(-x * .5 + rnd(-2, 2), 2.6, 6); sfx.hit(1); sp.burst(x, y, .3, "#ffffff", 20, 4); result(false, turn ? "撲到了！" : "被撲出來了"); } else if (inG) { shot.v = V((x - shot.x0) * .4, .5, -7); shot.net = true; shot.hx = x; shot.hy = y; result(true, turn ? "失球" : Math.abs(x) > 2.7 && y > 1.6 ? "死角，世界波！" : Math.abs(shot.c) > 1.1 ? "漂亮的香蕉球！" : "進球！"); } else if (post) { tone(700, .5, { type: "triangle", vol: .4 }); shot.v = V(-x * .6, 1.5, 6); result(false, "打到門框！"); } else { shot.v = V(x * 1.2, y > 2 ? 3 : 1, -14); result(false, y >= GH ? "踢高了" : "踢歪了"); }
      }
    }
    if (phase === "after") {
      const v = shot.v, p = ballM.position; v.y -= 9.8 * dt; p.addScaledVector(v, dt); if (p.y < R) { p.y = R; v.y *= -.5; v.x *= .8; v.z *= .8; } if (shot.net && p.z < -1.7) { p.z = -1.7; v.z = .3; v.x *= .3; } ballM.rotation.x -= v.z * dt * 3;
      const a = net.geometry.attributes.position; if (shot.net) { for (let i = 0; i < a.count; i++) { const dx = netP[i * 3] - shot.hx, dy = netP[i * 3 + 1] + GH / 2 - shot.hy; a.array[i * 3 + 2] = -Math.exp(-(dx * dx + dy * dy) * .8) * .8 * Math.exp(-t * 2.2) * Math.cos(t * 9 - 1.2) * clamp(t * 6); } a.needsUpdate = true; }
      if (t > 1.7) next();
    }
    if (!turn && dive && (phase === "fly" || phase === "after")) { const tt = phase === "fly" ? t : t + shot.T, k = clamp((tt - dive.d) / dive.T), e = ease.out(k), sd = Math.sign(dive.x) || 1, reach = Math.abs(dive.x); keeper.position.x = sd * Math.max(0, reach - Math.min(1, reach * .5)) * e; keeper.rotation.z = -sd * Math.min(1.45, reach * .62) * e; keeper.position.y = Math.max(0, dive.y - .6) * Math.sin(Math.min(1, k * 1.05) * Math.PI * .62) * .9; }
    else if (phase === "aim") { keeper.position.x = Math.sin(t * 2.2) * .5; keeper.position.y = Math.abs(Math.sin(t * 5)) * .06; }
    gloves.position.x = damp(gloves.position.x, saveP.x, 24, dt); gloves.position.y = damp(gloves.position.y, saveP.y, 24, dt); gloves.position.z = .8; gloves.rotation.z = -gloves.position.x * .16;
  },
  draw() {
    const dt = 1 / 60, asp = g.w / g.h, tall = asp < .8; let P, L;
    if (g.state === "menu") { P = V(Math.sin(g.t * .25) * 1.2 - 2.4, 1.5, SPOT + 5.4); L = V(0, tall ? .1 : 1.1, 3); kicker.rotation.y = Math.PI - .7; } else if (turn) { P = V(gloves.position.x * .12, 1.7, -8); L = V(gloves.position.x * .1, 1.2, 8); kicker.rotation.y = Math.PI; } else { P = V(0, 2.0, SPOT + 5); L = V(0, 1.15, 0); if (phase === "fly" || phase === "after") { P = V(0, 1.9, lerp(SPOT + 5, SPOT + 1, clamp(t * .8))); } }
    cam.p.lerp(P, 1 - Math.exp(-7 * dt)); cam.l.lerp(L, 1 - Math.exp(-7 * dt)); if (phase === "runup" && t < .1 || phase === "aim" && t < .05) { cam.p.copy(P); cam.l.copy(L); } S.cam.position.copy(cam.p); S.cam.lookAt(cam.l);
    const kp = turn && g.state !== 'menu'; adb.visible = !kp; if (S.kp !== kp) { S.kp = kp; S.resize(g.w, g.h, g, kp ? 47 : 34); } net.material.opacity = turn && g.state !== "menu" ? .12 : .75; const jump = phase === "after" ? 1 : .15, o = new THREE.Object3D(); for (let i = 0; i < 1500; i++) { const d = crowd.d[i]; o.position.set(d[0], d[1] + Math.abs(Math.sin(g.t * 6 + d[3])) * jump * .5, d[2]); o.updateMatrix(); crowd.m.setMatrixAt(i, o.matrix); } crowd.m.instanceMatrix.needsUpdate = true;
    sp.update(dt); S.render();
  },
});
