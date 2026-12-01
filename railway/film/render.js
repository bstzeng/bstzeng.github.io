// node render.js <startFrame> <endFrameExclusive> <out.mp4> [W H]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
(async () => {
  const [s, e, out, W = 1920, Hh = 1080] = process.argv.slice(2).map((v, i) => (i === 2 ? v : +v));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: W, height: Hh } });
  const errs = []; p.on('pageerror', (x) => errs.push(x.message));
  await p.goto('http://localhost:8765/railway/film/index.html?film&capture');
  await p.waitForFunction(() => window.__papercraft && window.__papercraft.ready, null, { timeout: 600000 });
  if (s === 0) fs.writeFileSync(out.replace(/\.mp4$/, '.json'), JSON.stringify(await p.evaluate(() => ({ entries: __film.entries, riseTimes: __film.riseTimes, planeStart: __film.planeStart, V: __film.V }))));
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '24', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', '-r', '24', out]);
  ff.stderr.on('data', (d) => process.stderr.write(d));
  await p.evaluate((t) => { window.__papercraft.restart(); window.__papercraft.step(t, 24); }, s / 24);
  const t0 = Date.now();
  for (let f = s; f < e; f++) {
    if (f > s) await p.evaluate(() => window.__papercraft.step(1 / 24, 24));
    const buf = await p.screenshot({ type: 'jpeg', quality: 94, timeout: 600000 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if ((f - s) % 48 === 0) console.log(`[${s}-${e}] frame ${f}  ${((Date.now() - t0) / (f - s + 1) / 1000).toFixed(2)} s/frame`);
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r));
  console.log(`[${s}-${e}] done`, errs.slice(0, 3).join(' | '));
  await b.close();
})();
