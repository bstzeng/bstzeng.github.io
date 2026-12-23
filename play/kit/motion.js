// 體感：傾斜、搖動、麥克風。每一種都可能被拒絕或沒有硬體，所以遊戲一定要有觸控玩法
import { clamp } from "./kit.js";
const S = { b: null, g: null, b0: null, g0: null, seen: 0 }; let on = 0;
const ask = async (E) => { try { if (E && typeof E.requestPermission === "function") return (await E.requestPermission()) === "granted"; return !!E; } catch { return false; } };
/** 開始讀傾斜。必須在使用者點擊時呼叫。900 毫秒內沒有資料就回傳 false */
export async function tiltStart() { if (!(await ask(window.DeviceOrientationEvent))) return false; if (!on) { on = 1; addEventListener("deviceorientation", (e) => { if (e.beta === null || e.gamma === null) return; S.b = e.beta; S.g = e.gamma; S.seen = performance.now(); }); } await new Promise((r) => setTimeout(r, S.b === null ? 900 : 0)); return S.b !== null; }
export const tiltZero = () => { S.b0 = S.b; S.g0 = S.g; };
/** 轉成螢幕座標的傾斜角（度），x 向右、y 向下 */
export function tilt() { if (S.b === null || S.b0 === null) return null; let b = S.b - S.b0, g = S.g - S.g0; if (g > 90) g -= 180; if (g < -90) g += 180; const a = ((screen.orientation?.angle ?? window.orientation ?? 0) + 360) % 360; return a === 90 ? [b, -g] : a === 270 ? [-b, g] : a === 180 ? [-g, -b] : [g, b]; }
export const tiltRaw = () => (S.b === null ? null : [S.b, S.g]);
let sh = 0; const L = new Set();
/** 搖動：每次方向反轉且夠用力就呼叫 cb(力道) */
export async function shakeStart(cb) { if (!(await ask(window.DeviceMotionEvent))) return false; L.clear(); L.add(cb); if (!sh) { sh = 1; let p = [0, 0, 0], last = 0, seen = 0; addEventListener("devicemotion", (e) => { const a = e.acceleration?.x != null ? e.acceleration : e.accelerationIncludingGravity; if (!a || a.x == null) return; S.motion = 1; const v = [a.x, a.y, a.z], d = Math.hypot(v[0] - p[0], v[1] - p[1], v[2] - p[2]); p = v.map((q, i) => p[i] * .4 + q * .6); const n = performance.now(); if (d > 13 && n - last > 170) { last = n; L.forEach((f) => f(clamp((d - 13) / 25))); } }); } await new Promise((r) => setTimeout(r, S.motion ? 0 : 700)); return !!S.motion; }
let M = null;
/** 麥克風吹氣強度 0–1；聲音只在手機裡計算音量，不錄音也不上傳 */
export async function micStart() { try { const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); const A = new (window.AudioContext || window.webkitAudioContext)(), an = A.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = .3; A.createMediaStreamSource(st).connect(an); await A.resume?.(); M = { st, A, an, f: new Uint8Array(an.frequencyBinCount), base: .12, lv: 0 }; return true; } catch { return false; } }
export function breath() { if (!M) return 0; M.an.getByteFrequencyData(M.f); let lo = 0; for (let i = 1; i < 26; i++) lo += M.f[i]; lo /= 25 * 255; if (lo < M.base + .08) M.base = M.base * .98 + lo * .02; const v = clamp((lo - M.base - .16) / .5); M.lv += (v - M.lv) * .35; return M.lv; }
export function micStop() { if (!M) return; M.st.getTracks().forEach((t) => t.stop()); M.A.close(); M = null; }
