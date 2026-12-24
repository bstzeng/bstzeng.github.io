// 用法：NODE_PATH=$(npm root -g) node gugong/tools/doors.mjs （需先在儲存庫根目錄開 8765 埠的靜態伺服器）
import { createRequire } from 'module'; import fs from 'fs'; import { fileURLToPath } from 'url'; const { chromium } = createRequire(import.meta.url)('playwright');
const F = fileURLToPath(new URL('../js/plan.js', import.meta.url)), b = await chromium.launch();
for (let i = 0; i < 7; i++) { const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('http://localhost:8765/gugong/tools/doors.html?' + i); await p.waitForFunction('window.res', null, { timeout: 40000 }); const r = await p.evaluate('res'); await p.close(); console.log(`第 ${i + 1} 輪：${r.log.length}`, r.log.join('；')); const head = fs.readFileSync(F, 'utf8').split('\n')[0]; fs.writeFileSync(F, head + '\nexport default ' + JSON.stringify(r.plan) + ';\n'); if (!r.log.length) break; }
await b.close();
