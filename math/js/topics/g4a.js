// 四年級上學期：10 種題型（題目都是比較長的應用題）
import { numChoices, mixChoices, lab, nm, PUPS } from '../core.js';
import { frac, fracShape } from '../art2.js';
import { tableHTML } from '../art3.js';
import { PLACES8, placeTableN, protractor, triSVG, barChart } from '../art4.js';
import { animSteps } from '../shared2.js';
import { animCompareRows } from '../shared3.js';
import { animLongDivN, animMul2, animPlaceN } from '../shared4.js';
import { sfx } from '../audio.js';

// ---------- 大數的國字讀法 ----------
const DG = '零一二三四五六七八九';
function cn4(n, zeroFirst) {
  const U = ['千', '百', '十', ''];
  const ds = String(n).padStart(4, '0').split('').map(Number);
  let out = '', zero = false, started = false;
  ds.forEach((d, i) => {
    if (d === 0) { if (started || zeroFirst) zero = true; return; }
    if (zero) out += '零';
    zero = false;
    out += d === 1 && i === 2 && !started && !zeroFirst ? '十' : DG[d] + U[i];
    started = true;
  });
  return out;
}
export function cnNum(n) {
  const hi = Math.floor(n / 1e4), lo = n % 1e4;
  return (hi ? cn4(hi, false) + '萬' : '') + (lo ? cn4(lo, hi > 0) : '');
}
const digits8 = (n) => String(n).padStart(8, ' ').split('').map((c) => (c === ' ' ? '' : c));
const strs = (arr) => arr.map((x) => lab(String(x)));

// ① 一億以內的數
const bigNum = {
  id: '4a-bignum',
  name: '一億以內的數',
  gen(rng) {
    const form = rng.pick(['read', 'place', 'compose', 'compare']);
    if (form === 'read') {
      const hi = rng.int(1, 9) * 1000 + (rng.chance(0.5) ? 0 : rng.int(1, 9) * 100) + rng.int(0, 9) * 10 + rng.int(1, 9);
      const lo = rng.pick([rng.int(1, 9) * 100 + rng.int(0, 9), rng.int(1, 9) * 10, rng.int(1, 9) * 1000 + rng.int(1, 9) * 10]);
      const n = hi * 1e4 + lo;
      const right = String(n);
      const wrongs = [String(hi) + String(lo), String(hi) + String(lo).padStart(5, '0'), String(n * 10), String(Math.floor(n / 10)), String(n + 1e4 * 9)];
      return {
        text: `古威市長在記者會上宣布：「今年來冒險灣玩的遊客，一共有${cnNum(n)}人！」祕書要把這個數字寫在公告上。用數字寫，應該是多少？`,
        visual: placeTableN(Array(8).fill(''), PLACES8),
        choices: mixChoices(rng, lab(right), strs(wrongs.filter((x) => x !== right))),
        answer: right,
        hint: '以「萬」為界，分成兩段。萬的前面寫在萬位以上；萬的後面一定要剛好寫滿 4 位，沒有的位要補 0。',
        explain: `${cnNum(hi)}萬 → 萬位以上寫 ${hi}；${cnNum(lo)} → 後面 4 位寫 ${String(lo).padStart(4, '0')}。合起來是 ${n}。`,
        async anim(S) {
          const el = await animPlaceN(S, Array(8).fill(''), PLACES8, { intro: `以「萬」為界，把${cnNum(n)}分成兩段。` });
          const cells = [...el.querySelectorAll('.pv-d')];
          const ds = String(n).split('');
          await S.say(`萬的前面是${cnNum(hi)}，寫成 ${hi}，放在萬位以上：`, 100);
          for (let i = 0; i < 4; i++) { cells[i].textContent = ds[i]; cells[i].classList.add('pop'); sfx('tick', i); await S.wait(220); }
          await S.say(`萬的後面是${cnNum(lo)}，要寫滿 4 位：${String(lo).padStart(4, '0')}。沒有的位補 0：`, 100);
          for (let i = 4; i < 8; i++) { cells[i].textContent = ds[i]; cells[i].classList.add('pop'); if (ds[i] === '0') cells[i].classList.add('hl'); sfx('tick', i); await S.wait(260); }
          await S.eq(`${cnNum(n)} = ${n}`);
        },
      };
    }
    if (form === 'place') {
      let ds;
      do { ds = [rng.int(1, 9), ...Array.from({ length: 7 }, () => rng.int(0, 9))]; } while (new Set(ds).size < 6);
      const uniq = ds.map((d, i) => [d, i]).filter(([d, i]) => d && ds.indexOf(d) === i && ds.lastIndexOf(d) === i && i < 7);
      if (!uniq.length) return bigNum.gen(rng);
      const [x, pos] = rng.pick(uniq);
      const n = Number(ds.join(''));
      const val = (i) => x * 10 ** (7 - i);
      const L = (i) => `${PLACES8[i]}，代表 ${val(i)}`;
      const near = [pos - 1, pos + 1, pos + 2, pos - 2, pos + 3].filter((i) => i >= 0 && i < 8);
      return {
        text: `韓丁納市長想蓋一座全世界最高的城堡，他偷偷算了一下，一共要花 ${n} 元。萊德看了直搖頭。這個數字裡的 ${x} 在哪一位？代表多少？`,
        visual: placeTableN(digits8(n), PLACES8),
        choices: mixChoices(rng, lab(L(pos)), near.map((i) => lab(L(i)))),
        answer: L(pos),
        hint: '從個位開始往左數：個、十、百、千、萬、十萬、百萬、千萬。',
        explain: `${x} 在${PLACES8[pos]}，代表 ${x} 個${PLACES8[pos].replace('位', '')}，就是 ${val(pos)}。`,
        anim: (S) => animPlaceN(S, digits8(n), PLACES8, { intro: `把 ${n} 放進位值表：`, hl: pos, hlSay: `${x} 在${PLACES8[pos]}，代表 ${x} 個${PLACES8[pos].replace('位', '')}，就是 ${val(pos)}。` }).then(() => S.eq(`${val(pos)}`)),
      };
    }
    if (form === 'compose') {
      const ps = rng.sample([0, 1, 2, 3, 4, 5, 6], 4).sort((a, b) => a - b);
      if (ps[0] !== 0) ps[0] = 0;
      const ks = ps.map(() => rng.int(1, 9));
      const ds = Array(8).fill(0);
      ps.forEach((p, i) => (ds[p] = ks[i]));
      const n = Number(ds.join(''));
      const parts = ps.map((p, i) => `${ks[i]} 個${PLACES8[p].replace('位', '')}`);
      const squeeze = Number(ks.join(''));
      const right = String(n);
      return {
        text: `萊德在整理救援隊今年的經費，一共有 ${parts.slice(0, -1).join('、')}和 ${parts[parts.length - 1]}元。救援隊今年的經費一共是多少元？`,
        visual: placeTableN(Array(8).fill(''), PLACES8),
        choices: mixChoices(rng, lab(right), strs([squeeze, n * 10, Math.floor(n / 10), n + 10 ** (7 - ps[3]) * 9, n + 1e6].filter((v) => String(v) !== right))),
        answer: right,
        hint: '把每個數放進位值表對應的位，沒有提到的位要寫 0。',
        explain: `${parts.join('、')}，放進位值表，沒提到的位補 0，就是 ${n}。`,
        async anim(S) {
          const el = await animPlaceN(S, Array(8).fill(''), PLACES8, { intro: '一個一個放進位值表：' });
          const cells = [...el.querySelectorAll('.pv-d')];
          for (let i = 0; i < ps.length; i++) {
            cells[ps[i]].textContent = ks[i];
            cells[ps[i]].classList.add('pop', 'hl');
            await S.say(`${parts[i]}，${ks[i]} 寫在${PLACES8[ps[i]]}。`, 80);
          }
          await S.say('沒有提到的位，都寫 0：', 100);
          for (let i = 0; i < 8; i++) if (!ps.includes(i)) { cells[i].textContent = '0'; cells[i].classList.add('pop'); sfx('tick', i); await S.wait(200); }
          await S.eq(`${n}`);
        },
      };
    }
    // compare：四個八位數，前面幾位一樣
    const who = rng.sample(PUPS, 4);
    const head = String(rng.int(1, 9)) + String(rng.int(0, 9));
    let nums;
    do {
      nums = who.map(() => Number(head + String(rng.int(0, 9)) + String(rng.int(0, 9)) + String(rng.int(0, 9999)).padStart(4, '0').slice(0, 2) + String(rng.int(10, 99))));
    } while (new Set(nums).size < 4 || new Set(nums.map((v) => String(v).slice(0, 3))).size > 2);
    const mode = rng.pick(['max', 'min']);
    const best = mode === 'max' ? Math.max(...nums) : Math.min(...nums);
    const bi = nums.indexOf(best);
    return {
      text: `狗狗們在玩數字卡遊戲，每個人排出一個八位數：${who.map((w, i) => `${nm(w)}排出 ${nums[i]}`).join('，')}。萊德說：「排出的數${mode === 'max' ? '最大' : '最小'}的人贏！」誰贏了？`,
      visual: '',
      choices: mixChoices(rng, lab(nm(who[bi])), who.filter((_, i) => i !== bi).map((w) => lab(nm(w)))),
      answer: nm(who[bi]),
      hint: '位數一樣多，就從最左邊的千萬位開始一位一位比。',
      explain: `從千萬位一位一位比，${mode === 'max' ? '最大' : '最小'}的是 ${best}，是${nm(who[bi])}排的。`,
      async anim(S) {
        await S.say('都是八位數，從最左邊的千萬位開始，一位一位比：');
        await animCompareRows(S, nums.map(String), { mode, names: who.map(nm), places: PLACES8 });
        await S.eq(`${nm(who[bi])}：${best}`);
      },
    };
  },
};

// ② 多位數乘法（三位數 × 二位數）
const mul3x2 = {
  id: '4a-mul',
  name: '三位數乘以二位數',
  gen(rng) {
    const form = rng.pick(['story', 'story', 'zero']);
    if (form === 'zero') {
      const a1 = rng.int(11, 49), b1 = rng.int(2, 9);
      const a = a1 * 10, b = b1 * 10, p = a * b;
      return {
        text: `灰灰把回收的瓶子每 ${a} 個裝成一大袋。這個月他一共裝了 ${b} 大袋，送到回收站。回收站的阿姨想知道一共有幾個瓶子，好把回收的錢算給他。灰灰一共回收了幾個瓶子？`,
        visual: `<div class="big-num sm">${a} × ${b}</div>`,
        choices: numChoices(rng, p, [a1 * b1, p / 10, p * 10, a1 * b1 * 10 + 1], { min: 1, max: 999999 }),
        answer: String(p),
        hint: `先不看後面的 0，算 ${a1} × ${b1}，再把兩個 0 補回去。`,
        explain: `${a1} × ${b1} = ${a1 * b1}，${a} 和 ${b} 後面一共有 2 個 0，所以 ${a} × ${b} = ${p}。`,
        anim: (S) => animSteps(S, [
          { say: `${a} 是 ${a1} 個十，${b} 是 ${b1} 個十。先不看後面的 0：`, eq: `${a1} × ${b1} = ${a1 * b1}` },
          { say: '兩個數後面一共有 2 個 0，補回去：', eq: `${a} × ${b} = ${p}` },
        ], `一共有 ${p} 個瓶子。`),
      };
    }
    const a = rng.int(102, 489);
    let b;
    do { b = rng.int(12, 48); } while (b % 10 === 0);
    const p = a * b, b0 = b % 10, b1 = Math.floor(b / 10);
    const T = rng.pick([
      `小礫的工地要鋪一條新的人行道。每一排要用 ${a} 塊磚，一共要鋪 ${b} 排。萊德請小礫先算好要準備幾塊磚，才不會不夠用。一共需要幾塊磚？`,
      `古威市長要為冒險灣運動會訂便當，每個便當 ${a} 元。參加的人一共有 ${b} 位，每人一個。古威市長一共要付多少元？`,
      `天天的直升機每分鐘可以飛 ${a} 公尺。她從瞭望塔出發，飛了 ${b} 分鐘才到達山上的救援地點。天天一共飛了幾公尺？`,
      `路馬的氣墊船每次可以載 ${a} 公斤的貨物。這個月他一共載了 ${b} 次，每次都裝滿。路馬這個月一共載了幾公斤的貨物？`,
    ]);
    return {
      text: T,
      visual: `<div class="big-num sm">${a} × ${b}</div>`,
      choices: numChoices(rng, p, [a * b0 + a * b1, a * b0 + a * b1 * 100, p + a, p - 10 * a], { min: 1, max: 999999 }),
      answer: String(p),
      hint: `先算 ${a} × ${b0}，再算 ${a} × ${b1 * 10}（從十位寫起），最後把兩個結果加起來。`,
      explain: `${a} × ${b0} = ${a * b0}，${a} × ${b1 * 10} = ${a * b1 * 10}，${a * b0} + ${a * b1 * 10} = ${p}。`,
      anim: (S) => animMul2(S, a, b),
    };
  },
};

// ③ 除數是二位數的除法
const div2 = {
  id: '4a-div',
  name: '除數是二位數的除法',
  gen(rng) {
    const form = rng.pick(['pack', 'share', 'ceil', 'check']);
    let d;
    do { d = rng.int(12, 48); } while (d % 10 === 0 && rng.chance(0.7));
    const q = rng.int(4, Math.min(38, Math.floor(999 / d) - 1));
    if (form === 'share') {
      const n = q * d;
      return {
        text: `萊德要把 ${n} 個救援徽章，平分給冒險灣小學的 ${d} 個班級，每班分到的一樣多，而且全部分完。每個班可以分到幾個徽章？`,
        visual: `<div class="big-num sm">${n} ÷ ${d}</div>`,
        choices: numChoices(rng, q, [q + 1, q - 1, q * 10, n - d], { min: 1, max: 9999 }),
        answer: String(q),
        hint: `${n} 裡面有幾個 ${d}？可以先把 ${d} 想成 ${Math.round(d / 10) * 10} 來估商，再調整。`,
        explain: `${n} ÷ ${d} = ${q}。驗算：${d} × ${q} = ${n}。`,
        anim: (S) => animLongDivN(S, n, d, { end: `每班分到 ${q} 個。` }),
      };
    }
    const r = rng.int(1, d - 1);
    const n = q * d + r;
    if (form === 'check') {
      return {
        text: `阿奇寫除法作業時，不小心把被除數擦掉了，只剩下：□ ÷ ${d} = ${q} … ${r}。萊德說可以用驗算的方法把它找回來。□ 是多少？`,
        visual: `<div class="big-num sm">□ ÷ ${d} = ${q} … ${r}</div>`,
        choices: numChoices(rng, n, [q * d, q * d - r, n + d, q + d + r], { min: 1, max: 9999 }),
        answer: String(n),
        hint: '被除數 = 除數 × 商 + 餘數。',
        explain: `${d} × ${q} + ${r} = ${q * d} + ${r} = ${n}。`,
        anim: (S) => animSteps(S, [
          { say: '除法可以用乘法驗算：', eq: '被除數 = 除數 × 商 + 餘數' },
          { say: `先算 ${d} × ${q}：`, eq: `${d} × ${q} = ${q * d}` },
          { say: `再加上餘數 ${r}：`, eq: `${q * d} + ${r} = ${n}` },
        ], `□ 是 ${n}。`),
      };
    }
    if (form === 'ceil') {
      return {
        text: `古威市長要帶 ${n} 位小朋友去海邊郊遊，每台遊覽車最多可以坐 ${d} 位小朋友。為了讓每個人都有位子坐，古威市長至少要租幾台遊覽車？`,
        visual: `<div class="big-num sm">${n} ÷ ${d}</div>`,
        choices: numChoices(rng, q + 1, [q, q + 2, r, q - 1], { min: 1, max: 9999, unit: ' 台' }),
        answer: String(q + 1),
        hint: `先算 ${n} ÷ ${d}。坐滿以後還剩下的小朋友，也需要一台車。`,
        explain: `${n} ÷ ${d} = ${q} … ${r}，${q} 台坐滿後還有 ${r} 人，要再多 1 台，一共 ${q + 1} 台。`,
        anim: (S) => animLongDivN(S, n, d, { end: `${q} 台坐滿，還剩 ${r} 位小朋友沒位子，所以要再多租 1 台，一共 ${q + 1} 台。` }),
      };
    }
    const L = (a, b) => `${a} 盒，剩 ${b} 顆`;
    const right = L(q, r);
    const wrongs = [L(q + 1, r), L(q - 1, r + d), L(q, (r + 1) % d || d - 1), L(q + 1, d - r), L(r, q)];
    return {
      text: `古威市長收集了 ${n} 顆咕咕雞和朋友們下的蛋，要裝進蛋盒裡送給大家。每盒剛好裝 ${d} 顆，沒有裝滿的不能送。可以裝滿幾盒？還剩下幾顆？`,
      visual: `<div class="big-num sm">${n} ÷ ${d}</div>`,
      choices: mixChoices(rng, lab(right), wrongs.filter((x) => x !== right).map((x) => lab(x))),
      answer: right,
      hint: `用直式算 ${n} ÷ ${d}。餘數一定要比除數 ${d} 小。`,
      explain: `${n} ÷ ${d} = ${q} … ${r}，可以裝滿 ${q} 盒，剩 ${r} 顆。`,
      anim: (S) => animLongDivN(S, n, d, { end: `可以裝滿 ${q} 盒，還剩 ${r} 顆。` }),
    };
  },
};

// ④ 角度
const straightSVG = (a, label) => {
  const cx = 110, cy = 96, P = (deg, r) => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];
  const [x, y] = P(a, 86);
  const arc = (d0, d1, r, col) => { const [x0, y0] = P(d0, r), [x1, y1] = P(d1, r); return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 0 0 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${col}" stroke-width="3"/>`; };
  const [lx1, ly1] = P(a / 2, a < 40 ? 66 : 44), [lx2, ly2] = P((180 + a) / 2, a > 140 ? 66 : 44);
  return `<svg class="protr" viewBox="0 0 220 112" width="270" aria-hidden="true">${arc(0, a, 22, '#e53935')}${arc(a, 180, 30, '#1565c0')}<line x1="10" y1="${cy}" x2="210" y2="${cy}" stroke="#5d4037" stroke-width="6" stroke-linecap="round"/><line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#8d6e63" stroke-width="6" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="4" fill="#37474f"/><text x="${lx1.toFixed(1)}" y="${(ly1 + 5).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="900" fill="#e53935">${label[0]}</text><text x="${lx2.toFixed(1)}" y="${(ly2 + 5).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="900" fill="#1565c0">${label[1]}</text></svg>`;
};
const angleT = {
  id: '4a-angle',
  name: '角度',
  gen(rng) {
    const form = rng.pick(['protractor', 'protractor', 'straight', 'turn', 'sum']);
    if (form === 'protractor') {
      let deg;
      do { deg = rng.int(3, 33) * 5; } while (deg === 90);
      const side = rng.pick(['R', 'L']);
      return {
        text: `天天在畫飛行路線圖，兩條綠色的航線從同一個點出發。她用量角器去量兩條航線中間的角，量角器上有兩圈數字。這個角是幾度？`,
        visual: protractor(deg, { side }),
        choices: numChoices(rng, deg, [180 - deg, deg + 10, deg - 10, deg + 5], { min: 5, max: 180, unit: ' 度' }),
        answer: String(deg),
        hint: `角的一邊對準量角器${side === 'R' ? '右' : '左'}邊的 0 度。要看從這個 0 開始的那一圈數字。`,
        explain: `一邊對準${side === 'R' ? '右邊' : '左邊'}的 0 度，要看${side === 'R' ? '內圈（藍色）' : '外圈（紅色）'}的數字，另一邊指在 ${deg} 度。`,
        async anim(S) {
          const el = S.html(protractor(deg, { side, size: 320 }), 'clock-stage');
          const arc = el.querySelector('.angarc');
          await S.say('量角器的中心點要對準角的頂點。', 100);
          await S.say(`角的一邊對準${side === 'R' ? '右邊' : '左邊'}的 0 度，所以要看從這邊 0 開始的${side === 'R' ? '藍色內圈' : '紅色外圈'}。`, 100);
          arc.setAttribute('stroke-width', '6');
          sfx('ding');
          await S.say(`沿著這一圈從 0 數過去：10、20、30……另一邊指在 ${deg} 度。`, 100);
          await S.eq(`${deg} 度`);
          await S.say(`如果看錯圈，會讀成 ${180 - deg} 度，要小心！`);
        },
      };
    }
    if (form === 'straight') {
      const a = rng.int(5, 33) * 5;
      if (a === 90) return angleT.gen(rng);
      return {
        text: `小礫在工地放了一根直直的長木條，又在木條中間釘上一根斜斜的木條，分出了兩個角。紅色的角是 ${a} 度，藍色的角是幾度？`,
        visual: straightSVG(a, [`${a}°`, '?']),
        choices: numChoices(rng, 180 - a, [360 - a, 90 - a > 0 ? 90 - a : a + 90, a, 180 + a], { min: 1, max: 360, unit: ' 度' }),
        answer: String(180 - a),
        hint: '一條直線上的角是平角，平角是 180 度。',
        explain: `兩個角合起來是一個平角 180 度，180 − ${a} = ${180 - a} 度。`,
        async anim(S) {
          S.html(straightSVG(a, [`${a}°`, '?']), 'clock-stage');
          await S.say('長木條是一條直線，直線上的角叫做平角，是 180 度。');
          await S.say('紅色的角加上藍色的角，剛好是一個平角：');
          await S.eq(`${a} + ？ = 180`);
          await S.eq(`180 − ${a} = ${180 - a}`);
        },
      };
    }
    if (form === 'turn') {
      if (rng.chance(0.5)) {
        const m = rng.int(2, 11) * 5;
        const k = m / 5;
        return {
          text: `毛毛 3 點整接到火警電話，馬上出發去救火。他看著消防車上的時鐘，分針從 12 走到了 ${k}，火就滅了。這段時間，分針轉了幾度？`,
          visual: '',
          choices: numChoices(rng, k * 30, [k * 5, m, k * 6, (k + 1) * 30], { min: 1, max: 360, unit: ' 度' }),
          answer: String(k * 30),
          hint: '分針轉一圈是 360 度，鐘面上有 12 大格，每一大格是幾度？',
          explain: `360 ÷ 12 = 30，一大格是 30 度。從 12 走到 ${k} 是 ${k} 大格，30 × ${k} = ${k * 30} 度。`,
          anim: (S) => animSteps(S, [
            { say: '分針轉一整圈是 360 度，鐘面分成 12 大格：', eq: '360 ÷ 12 = 30' },
            { say: `每一大格是 30 度。從 12 走到 ${k}，走了 ${k} 大格：`, eq: `30 × ${k} = ${k * 30}` },
          ], `分針轉了 ${k * 30} 度。`),
        };
      }
      const k = rng.int(1, 3);
      const half = rng.chance(0.3);
      const ans = half ? 180 : 90 * k;
      return {
        text: half
          ? `天天的直升機原本朝著北方飛，為了去救小貓，她轉了半圈，改朝南方飛。天天的直升機轉了幾度？`
          : `天天的直升機原本朝著北方飛，接著順時針轉了 ${k} 個直角。天天的直升機一共轉了幾度？`,
        visual: '',
        choices: numChoices(rng, ans, half ? [360, 90, 270] : [k * 45, 360 - 90 * k, 90 * (k + 1)], { min: 1, max: 360, unit: ' 度' }),
        answer: String(ans),
        hint: '一個直角是 90 度，轉一整圈是 360 度。',
        explain: half ? '轉一圈是 360 度，半圈是 360 ÷ 2 = 180 度。' : `一個直角是 90 度，90 × ${k} = ${ans} 度。`,
        anim: (S) => animSteps(S, half
          ? [{ say: '轉一整圈是 360 度：', eq: '一圈 = 360 度' }, { say: '半圈就是一圈的一半：', eq: '360 ÷ 2 = 180' }]
          : [{ say: '一個直角是 90 度：', eq: '直角 = 90 度' }, { say: `轉了 ${k} 個直角：`, eq: `90 × ${k} = ${ans}` }], `轉了 ${ans} 度。`),
      };
    }
    const [a, b] = rng.sample([30, 45, 60, 90], 2);
    return {
      text: `萊德拿出一組三角板，一塊上面有 30 度和 60 度的角，另一塊有 45 度的角，兩塊都有直角。他把一個 ${a} 度的角和一個 ${b} 度的角拼在一起，邊對齊、不重疊。拼出來的角是幾度？`,
      visual: '',
      choices: numChoices(rng, a + b, [Math.abs(a - b), 180 - a - b > 0 ? 180 - a - b : a + b + 30, a * 2, a + b + 15], { min: 1, max: 360, unit: ' 度' }),
      answer: String(a + b),
      hint: '兩個角拼在一起，新的角就是兩個角的度數加起來。',
      explain: `${a} + ${b} = ${a + b} 度。`,
      anim: (S) => animSteps(S, [
        { say: `一個角是 ${a} 度，另一個是 ${b} 度。`, eq: `${a} 度、${b} 度` },
        { say: '拼在一起，度數相加：', eq: `${a} + ${b} = ${a + b}` },
      ], `拼出的角是 ${a + b} 度。`),
    };
  },
};

// ⑤ 概數
const roundLine = (lo, hi, n) => {
  const x = 45 + ((n - lo) / (hi - lo)) * 210;
  return `<svg class="nline" viewBox="0 0 300 80" width="300" aria-hidden="true"><line x1="45" y1="40" x2="255" y2="40" stroke="#37474f" stroke-width="3"/><line x1="45" y1="28" x2="45" y2="52" stroke="#37474f" stroke-width="3"/><line x1="255" y1="28" x2="255" y2="52" stroke="#37474f" stroke-width="3"/><line x1="150" y1="32" x2="150" y2="48" stroke="#90a4ae" stroke-width="2" stroke-dasharray="3 2"/><text x="45" y="70" text-anchor="middle" font-size="13" font-weight="900" fill="#37474f">${lo}</text><text x="255" y="70" text-anchor="middle" font-size="13" font-weight="900" fill="#37474f">${hi}</text><text x="150" y="70" text-anchor="middle" font-size="11" font-weight="800" fill="#90a4ae">一半</text><path class="npt" d="M${x.toFixed(1)} 38l-7 -14h14z" fill="#e53935"/><text x="${x.toFixed(1)}" y="16" text-anchor="middle" font-size="12" font-weight="900" fill="#e53935">${n}</text></svg>`;
};
const PN = { 100: '百', 1000: '千', 10000: '萬' };
const roundT = {
  id: '4a-round',
  name: '概數',
  gen(rng) {
    const form = rng.pick(['four', 'four', 'ceil', 'floor', 'est']);
    if (form === 'four') {
      const u = rng.pick([100, 1000, 10000]);
      const n = rng.int(12, 98) * u + rng.int(1, u - 1);
      const lo = Math.floor(n / u) * u, hi = lo + u;
      const ans = Math.round(n / u) * u;
      if (n - lo === u / 2) return roundT.gen(rng);
      const other = ans === lo ? hi : lo;
      const place = PN[u];
      const look = Math.floor((n % u) / (u / 10));
      return {
        text: `冒險灣動物園上個月一共有 ${n} 位遊客。報社的記者要用四捨五入法，取到${place}位，寫成「大約多少人」登在報紙上。報紙上的人數大約是多少？`,
        visual: '',
        choices: numChoices(rng, ans, [other, Math.round(n / (u * 10)) * u * 10, Math.round(n / (u / 10)) * (u / 10), n], { min: 0, max: 99999999 }),
        answer: String(ans),
        hint: `取到${place}位，要看${place}位的下一位：是 0～4 就捨去，5～9 就進位。`,
        explain: `${n} 的${place}位下一位是 ${look}，${look >= 5 ? '大於或等於 5，要進位' : '小於 5，要捨去'}，所以大約是 ${ans}。`,
        async anim(S) {
          const el = S.html(roundLine(lo, hi, n), 'clock-stage');
          await S.say(`${n} 在 ${lo} 和 ${hi} 中間。`);
          el.querySelector('.npt').classList.add('pop');
          await S.say(`看${place}位的下一位是 ${look}，${look >= 5 ? '5 以上，比較靠近 ' + hi + '，要進位' : '4 以下，比較靠近 ' + lo + '，要捨去'}。`);
          await S.eq(`${n} ≈ ${ans}`);
        },
      };
    }
    if (form === 'ceil') {
      const n = rng.int(11, 89) * 100 + rng.int(1, 99);
      const k = Math.ceil(n / 1000);
      return {
        text: `萊德要幫救援隊買一台 ${n} 元的新無線電。商店只收千元鈔票，而且會找零錢給他。萊德至少要拿出幾張千元鈔票，才夠付錢？`,
        visual: '',
        choices: numChoices(rng, k, [k - 1, k + 1, Math.round(n / 1000) === k ? k + 2 : Math.round(n / 1000), Math.floor(n / 100)], { min: 1, max: 999, unit: ' 張' }),
        answer: String(k),
        hint: '錢不夠就不能買，所以不管千位後面是多少，都要再多拿一張（無條件進入）。',
        explain: `${n} 元比 ${(k - 1) * 1000} 元多，${k - 1} 張不夠，要用無條件進入法，取到千位是 ${k * 1000}，所以要 ${k} 張。`,
        anim: (S) => animSteps(S, [
          { say: `${k - 1} 張千元鈔是 ${(k - 1) * 1000} 元，不夠付 ${n} 元。`, eq: `${(k - 1) * 1000} < ${n}` },
          { say: '只要有剩一點點，就要再多拿一張，這叫無條件進入法：', eq: `${n} → ${k * 1000}` },
        ], `至少要拿 ${k} 張千元鈔票。`),
      };
    }
    if (form === 'floor') {
      const n = rng.int(3, 49) * 100 + rng.int(51, 99);
      const k = Math.floor(n / 100);
      return {
        text: `路馬在海邊撿了 ${n} 個貝殼，要送去冒險灣的展覽館。展覽館規定每 100 個裝成一大袋才收，不滿 100 個的不收。路馬最多可以送出幾大袋？`,
        visual: '',
        choices: numChoices(rng, k, [k + 1, Math.round(n / 1000), k * 10 > 999 ? k - 1 : k * 10], { min: 1, max: 999, unit: ' 袋' }),
        answer: String(k),
        hint: '不滿 100 個的不能裝成一袋，後面的零頭直接不算（無條件捨去）。',
        explain: `${n} 用無條件捨去法取到百位是 ${k * 100}，所以可以送出 ${k} 大袋，剩下 ${n - k * 100} 個不能送。`,
        anim: (S) => animSteps(S, [
          { say: `每 100 個一袋，${n} 裡面有幾個完整的 100？`, eq: `${n} = ${k * 100} + ${n - k * 100}` },
          { say: `剩下的 ${n - k * 100} 個不滿 100，直接捨去，這叫無條件捨去法：`, eq: `${n} → ${k * 100}` },
        ], `最多送出 ${k} 大袋。`),
      };
    }
    const r = (v) => Math.round(v / 1000) * 1000;
    let a, b;
    do { a = rng.int(1100, 8900); b = rng.int(1100, 8900); } while (a % 1000 === 500 || b % 1000 === 500 || r(a + b) === r(a) + r(b));
    const ans = r(a) + r(b);
    return {
      text: `古威市長要辦夏日祭典，買氣球花了 ${a} 元，買煙火花了 ${b} 元。她想先很快估一估一共花了多少錢，所以把兩個數都用四捨五入法取到千位再相加。她估算的結果是多少元？`,
      visual: '',
      choices: numChoices(rng, ans, [r(a + b), a + b, Math.floor(a / 1000) * 1000 + Math.floor(b / 1000) * 1000], { min: 0, max: 99999 }),
      answer: String(ans),
      hint: '題目說要「先取概數，再相加」，先把兩個數各自取到千位。',
      explain: `${a} ≈ ${r(a)}，${b} ≈ ${r(b)}，${r(a)} + ${r(b)} = ${ans} 元。`,
      anim: (S) => animSteps(S, [
        { say: `${a} 取到千位：`, eq: `${a} ≈ ${r(a)}` },
        { say: `${b} 取到千位：`, eq: `${b} ≈ ${r(b)}` },
        { say: '再把兩個概數加起來：', eq: `${r(a)} + ${r(b)} = ${ans}` },
      ], `估算的結果大約是 ${ans} 元。`),
    };
  },
};

// ⑥ 整數四則運算
const mixedOps = {
  id: '4a-mixed',
  name: '四則運算與併式',
  gen(rng) {
    const form = rng.pick(['calc', 'story', 'story', 'expr']);
    if (form === 'calc') {
      let expr, ans, naive, steps;
      const kind = rng.pick(['a+bc', 'a-b/c', 'ab-cd', '(a+b)c']);
      if (kind === 'a+bc') {
        const a = rng.int(12, 60), b = rng.int(3, 9), c = rng.int(4, 9);
        expr = `${a} + ${b} × ${c}`; ans = a + b * c; naive = (a + b) * c;
        steps = [{ say: '先乘除，後加減。先算乘法：', eq: `${b} × ${c} = ${b * c}` }, { say: '再算加法：', eq: `${a} + ${b * c} = ${ans}` }];
      } else if (kind === 'a-b/c') {
        let a, b, c;
        do { a = rng.int(30, 90); c = rng.int(3, 9); b = c * rng.int(3, 9); } while ((a - b) % c !== 0 || a - b <= 0 || b / c >= a);
        expr = `${a} − ${b} ÷ ${c}`; ans = a - b / c; naive = (a - b) / c;
        steps = [{ say: '先乘除，後加減。先算除法：', eq: `${b} ÷ ${c} = ${b / c}` }, { say: '再算減法：', eq: `${a} − ${b / c} = ${ans}` }];
      } else if (kind === 'ab-cd') {
        let a, b, c, d;
        do { a = rng.int(6, 15); b = rng.int(4, 9); c = rng.int(2, 9); d = rng.int(2, 6); } while (a * b - c <= 0 || a * b <= c * d);
        expr = `${a} × ${b} − ${c} × ${d}`; ans = a * b - c * d; naive = (a * b - c) * d;
        steps = [{ say: '先算兩個乘法：', eq: `${a} × ${b} = ${a * b}，${c} × ${d} = ${c * d}` }, { say: '再算減法：', eq: `${a * b} − ${c * d} = ${ans}` }];
      } else {
        const a = rng.int(12, 40), b = rng.int(5, 30), c = rng.int(3, 8);
        expr = `(${a} + ${b}) × ${c}`; ans = (a + b) * c; naive = a + b * c;
        steps = [{ say: '有括號，要先算括號裡面：', eq: `${a} + ${b} = ${a + b}` }, { say: '再算乘法：', eq: `${a + b} × ${c} = ${ans}` }];
      }
      return {
        text: `萊德在黑板上出了一道挑戰題：${expr} = ？毛毛馬上說：「從左邊一個一個算過去就好啦！」萊德笑著搖搖頭。正確的答案是多少？`,
        visual: `<div class="big-num sm">${expr} = ？</div>`,
        choices: numChoices(rng, ans, [naive, ans + 10, ans - 1], { min: 0, max: 9999 }),
        answer: String(ans),
        hint: '有括號先算括號；沒有括號時，要先乘除、後加減。',
        explain: steps.map((s) => s.eq).join('，') + '。',
        anim: (S) => animSteps(S, steps, `答案是 ${ans}。毛毛從左算到右會得到 ${naive}，是錯的。`),
      };
    }
    let text, expr, ans, steps, wrongs, traps;
    const kind = rng.pick(['change', 'bundle', 'share']);
    if (kind === 'change') {
      const k = rng.int(2, 5), p = rng.int(15, 45), j = rng.int(15, 35);
      const pay = Math.ceil((k * p + j + 1) / 100) * 100;
      ans = pay - (k * p + j);
      text = `萊德幫大家買點心，買了 ${k} 盒甜甜圈，每盒 ${p} 元，又買了一瓶 ${j} 元的果汁。他拿出 ${pay} 元付錢，店員應該找回多少元？`;
      expr = `${pay} − (${p} × ${k} + ${j})`;
      wrongs = [`${pay} − ${p} × ${k} + ${j}`, `${pay} − (${p} + ${j}) × ${k}`, `(${pay} − ${p}) × ${k} + ${j}`, `${pay} − ${p} + ${k} × ${j}`];
      traps = [pay - k * p + j, pay - (p + j) * k > 0 ? pay - (p + j) * k : ans + 10, k * p + j];
      steps = [{ say: '先算一共花了多少錢：', eq: `${p} × ${k} + ${j} = ${k * p + j}` }, { say: '再算找回多少：', eq: `${pay} − ${k * p + j} = ${ans}` }];
    } else if (kind === 'bundle') {
      let a, b, c;
      do { a = rng.int(20, 60); b = rng.int(10, 50); c = rng.int(3, 9); } while ((a + b) % c || a % c === 0);
      ans = (a + b) / c;
      text = `毛毛和天天一起整理消防水管。毛毛整理了 ${a} 條，天天整理了 ${b} 條。他們把所有的水管每 ${c} 條綁成一捆，剛好綁完。一共綁成幾捆？`;
      expr = `(${a} + ${b}) ÷ ${c}`;
      wrongs = [`${a} + ${b} ÷ ${c}`, `${a} ÷ ${c} + ${b}`, `(${a} + ${b}) × ${c}`, `${a} × ${b} ÷ ${c}`];
      traps = [a + Math.floor(b / c), a + b, ans + 1];
      steps = [{ say: '先算一共有幾條：', eq: `${a} + ${b} = ${a + b}` }, { say: `每 ${c} 條一捆：`, eq: `${a + b} ÷ ${c} = ${ans}` }];
    } else {
      let t, k, p, m;
      do { k = rng.int(3, 6); p = rng.int(8, 20); m = rng.int(3, 8); t = k * p + m * rng.int(3, 12); } while (t > 300);
      ans = (t - k * p) / m;
      text = `古威市長準備了 ${t} 顆蘋果。她先送給 ${k} 個班級，每班 ${p} 顆；剩下的蘋果，平分給 ${m} 隻汪汪隊的狗狗。每隻狗狗分到幾顆蘋果？`;
      expr = `(${t} − ${p} × ${k}) ÷ ${m}`;
      wrongs = [`${t} − ${p} × ${k} ÷ ${m}`, `(${t} − ${p}) × ${k} ÷ ${m}`, `${t} ÷ ${m} − ${p} × ${k}`, `(${t} + ${p} × ${k}) ÷ ${m}`];
      traps = [t - k * p, Math.floor((t - p) / m), ans + k];
      steps = [{ say: `先算送出 ${k} 個班級的蘋果：`, eq: `${p} × ${k} = ${p * k}` }, { say: '再算剩下幾顆：', eq: `${t} − ${p * k} = ${t - p * k}` }, { say: `平分給 ${m} 隻：`, eq: `${t - p * k} ÷ ${m} = ${ans}` }];
    }
    if (form === 'expr') {
      return {
        text: text.replace(/？$/, '') + '？要用哪一個併式（一個算式）來算才對？',
        visual: '',
        choices: mixChoices(rng, lab(expr), wrongs.map((x) => lab(x))),
        answer: expr,
        hint: '先乘除後加減。如果要先算加減，就要加上括號。',
        explain: `${expr} = ${ans}。`,
        anim: (S) => animSteps(S, [...steps, { say: '寫成一個算式，要先算的加減放進括號：', eq: `${expr} = ${ans}` }]),
      };
    }
    return {
      text,
      visual: '',
      choices: numChoices(rng, ans, traps, { min: 0, max: 9999 }),
      answer: String(ans),
      hint: '這題要分幾步算。先想清楚第一步要算什麼。',
      explain: `${expr} = ${ans}。`,
      anim: (S) => animSteps(S, steps, `答案是 ${ans}。`),
    };
  },
};

// ⑦ 三角形
const triangleT = {
  id: '4a-triangle',
  name: '三角形',
  gen(rng) {
    const form = rng.pick(['angle', 'angle', 'side', 'perim']);
    const NAMES = ['銳角三角形', '直角三角形', '鈍角三角形'];
    if (form === 'angle') {
      const kind = rng.pick(['acute', 'right', 'obtuse']);
      let A, B, C;
      do {
        if (kind === 'right') { A = 90; B = rng.int(4, 17) * 5; }
        else if (kind === 'obtuse') { A = rng.int(19, 28) * 5; B = rng.int(3, Math.floor((175 - A) / 5)) * 5; }
        else { A = rng.int(13, 17) * 5; B = rng.int(9, 17) * 5; }
        C = 180 - A - B;
      } while (C <= 0 || C >= 90 || B >= 90 || (kind === 'acute' && (A === 60 && B === 60)) || A === B);
      const angs = rng.shuffle([A, B, C]);
      const ans = NAMES[['acute', 'right', 'obtuse'].indexOf(kind)];
      return {
        text: `灰灰用回收的木條釘了一個三角形的招牌。萊德幫他量了三個角，分別是 ${angs[0]} 度、${angs[1]} 度和 ${angs[2]} 度。灰灰的招牌是什麼三角形？`,
        visual: '',
        choices: mixChoices(rng, lab(ans), [...NAMES, '正三角形'].filter((x) => x !== ans).map((x) => lab(x))),
        answer: ans,
        hint: '看最大的那個角：比 90 度小是銳角三角形，等於 90 度是直角三角形，比 90 度大是鈍角三角形。',
        explain: `最大的角是 ${A} 度，${kind === 'acute' ? '比 90 度小，三個角都是銳角' : kind === 'right' ? '是直角' : '比 90 度大，是鈍角'}，所以是${ans}。`,
        async anim(S) {
          S.html(triSVG(kind, { size: 200 }), 'clock-stage');
          await S.say(`三個角是 ${angs.join('、')} 度，找出最大的角：${A} 度。`);
          await S.say(kind === 'acute' ? `${A} 比 90 小，三個角都是銳角。` : kind === 'right' ? '90 度是直角。' : `${A} 比 90 大，是鈍角。`);
          await S.eq(ans);
        },
      };
    }
    if (form === 'side') {
      const kind = rng.pick(['equi', 'iso', 'scal']);
      let s;
      if (kind === 'equi') { const a = rng.int(5, 20); s = [a, a, a]; }
      else if (kind === 'iso') { let a, b; do { a = rng.int(6, 20); b = rng.int(4, 2 * a - 2); } while (b === a); s = [b, a, a]; }
      else { do { s = rng.sample([5, 6, 7, 8, 9, 10, 11, 12], 3).sort((x, y) => x - y); } while (s[0] + s[1] <= s[2] || s[0] * s[0] + s[1] * s[1] === s[2] * s[2]); }
      const ans = { equi: '正三角形', iso: '等腰三角形', scal: '三邊都不一樣長' }[kind];
      const sh = rng.shuffle(s);
      return {
        text: `小礫要用三根木條圍出一個三角形的沙坑。三根木條的長度分別是 ${sh[0]} 公分、${sh[1]} 公分和 ${sh[2]} 公分。圍出來的三角形是哪一種？`,
        visual: '',
        choices: mixChoices(rng, lab(ans), ['正三角形', '等腰三角形', '三邊都不一樣長', '直角三角形'].filter((x) => x !== ans).map((x) => lab(x))),
        answer: ans,
        hint: '三條邊都一樣長是正三角形；只有兩條邊一樣長是等腰三角形。',
        explain: kind === 'equi' ? '三條邊都一樣長，是正三角形，三個角也都是 60 度。' : kind === 'iso' ? `有兩條邊都是 ${s[1]} 公分，是等腰三角形。` : '三條邊都不一樣長，不是正三角形，也不是等腰三角形。',
        async anim(S) {
          S.html(triSVG(kind === 'scal' ? 'acute' : kind, { size: 200, labels: kind === 'iso' ? [`${s[0]}`, `${s[1]}`, `${s[2]}`] : [`${sh[0]}`, `${sh[1]}`, `${sh[2]}`] }), 'clock-stage');
          await S.say(`三條邊是 ${sh.join('、')} 公分。`);
          await S.say(kind === 'equi' ? '三條邊一樣長。' : kind === 'iso' ? `有兩條邊一樣長，都是 ${s[1]} 公分。` : '三條邊都不一樣長。');
          await S.eq(ans);
        },
      };
    }
    if (rng.chance(0.5)) {
      let a, b;
      do { a = rng.int(6, 25); b = rng.int(4, 30); } while (b >= 2 * a || b === a);
      const p = a * 2 + b;
      return {
        text: `古威市長要在一個等腰三角形的花圃四周圍上圍籬。花圃兩條一樣長的邊各是 ${a} 公尺，另一條邊是 ${b} 公尺。小礫一共要準備幾公尺的圍籬？`,
        visual: triSVG('iso', { size: 200, labels: [`${b} 公尺`, `${a} 公尺`, `${a} 公尺`] }),
        choices: numChoices(rng, p, [a + b, a + b * 2, a * 3, a * b], { min: 1, max: 999, unit: ' 公尺' }),
        answer: String(p),
        hint: '等腰三角形有兩條邊一樣長。圍一圈要把三條邊都加起來。',
        explain: `${a} + ${a} + ${b} = ${p} 公尺。`,
        anim: (S) => animSteps(S, [
          { say: `等腰三角形有兩條邊一樣長，都是 ${a} 公尺，另一條是 ${b} 公尺。`, eq: `${a}、${a}、${b}` },
          { say: '圍一圈，三條邊加起來：', eq: `${a} + ${a} + ${b} = ${p}` },
        ], `要準備 ${p} 公尺的圍籬。`),
      };
    }
    const a = rng.int(6, 30), p = a * 3;
    return {
      text: `天天用一條 ${p} 公分長的緞帶，剛好圍成一個正三角形，掛在直升機上當裝飾，緞帶沒有剩下。這個正三角形的每一條邊是幾公分？`,
      visual: '',
      choices: numChoices(rng, a, [p / 2 === Math.floor(p / 2) ? p / 2 : a + 3, Math.floor(p / 4), p - 3, a * 2], { min: 1, max: 999, unit: ' 公分' }),
      answer: String(a),
      hint: '正三角形的三條邊都一樣長。',
      explain: `三條邊一樣長，${p} ÷ 3 = ${a} 公分。`,
      anim: (S) => animSteps(S, [
        { say: '正三角形三條邊一樣長，緞帶剛好是三條邊加起來：', eq: '邊長 × 3 = ' + p },
        { say: '所以一條邊是：', eq: `${p} ÷ 3 = ${a}` },
      ], `每條邊 ${a} 公分。`),
    };
  },
};

// ⑧ 假分數與帶分數
const fl = (k, n) => `${n}分之${k}`;
const mx = (w, k, n) => (k === 0 ? `${w}` : w === 0 ? fl(k, n) : `${w}又${fl(k, n)}`);
const mxHTML = (w, k, n) => (k === 0 ? `<b class="whole">${w}</b>` : w === 0 ? frac(k, n) : `<span class="mixed"><b class="whole">${w}</b>${frac(k, n)}</span>`);
const mxLab = (w, k, n) => lab(mx(w, k, n), mxHTML(w, k, n));
const flLab = (k, n) => lab(fl(k, n), frac(k, n));
const toMx = (k, n) => [Math.floor(k / n), k % n];
async function animFracBars(S, n, k, { intro, end, unitName = '個' } = {}) {
  const wholes = Math.ceil(k / n);
  const box = S.html('', 'fbars');
  if (intro) await S.say(intro);
  const bars = [];
  for (let i = 0; i < wholes; i++) {
    const b = S.node('div', 'fbar pop', fracShape(n, 0, { kind: 'bar', size: 110 }), box);
    bars.push(b);
  }
  let c = 0;
  for (let i = 0; i < wholes; i++) {
    const parts = [...bars[i].querySelectorAll('.fpart')];
    for (const p of parts) {
      if (c >= k) break;
      p.setAttribute('fill', '#ff8a3d');
      c++;
      sfx('tick', c % 8);
      await S.wait(k > 20 ? 90 : 160);
    }
    if (c % n === 0 && c <= k) { bars[i].classList.add('full'); await S.say(`滿 ${n} 份，就是 1 ${unitName}。`, 60); }
  }
  if (end) await S.say(end);
}
const fracT = {
  id: '4a-frac',
  name: '假分數與帶分數',
  gen(rng) {
    const form = rng.pick(['toMixed', 'toImp', 'add', 'sub']);
    const n = rng.int(3, 9);
    if (form === 'toMixed') {
      let k;
      do { k = rng.int(n + 1, n * 4); } while (k % n === 0);
      const [w, r] = toMx(k, n);
      return {
        text: `毛毛幫大家買披薩，每個披薩都切成 ${n} 片一樣大的。派對結束後，大家一共吃了 ${k} 片。吃掉的披薩是幾個？用帶分數表示。`,
        visual: '',
        choices: mixChoices(rng, mxLab(w, r, n), [mxLab(r, w, n), mxLab(w + 1, r, n), mxLab(w, n - r, n), mxLab(w - 1 || w + 2, r, n), mxLab(w + 1, n - r, n), mxLab(w, r === 1 ? 2 : r - 1, n)].filter((x) => x.label !== mx(w, r, n))),
        answer: mx(w, r, n),
        hint: `每 ${n} 片是 1 個披薩。${k} 片裡有幾個 ${n}？還剩幾片？`,
        explain: `${k} ÷ ${n} = ${w} … ${r}，是 ${w} 個披薩又 ${r} 片，就是 ${mx(w, r, n)} 個。`,
        anim: (S) => animFracBars(S, n, k, { intro: `一個披薩有 ${n} 片，把 ${k} 片一片一片塗上去：`, end: `${w} 個完整的，再加 ${r} 片，就是 ${mx(w, r, n)}。`, unitName: '個' }).then(() => S.eq(`${frac(k, n)} = ${mxHTML(w, r, n)}`)),
      };
    }
    if (form === 'toImp') {
      const w = rng.int(1, 4), r = rng.int(1, n - 1), k = w * n + r;
      return {
        text: `天天要把一條緞帶綁在直升機上，緞帶長 ${mx(w, r, n)} 公尺。萊德說：「用假分數來表示看看！」這條緞帶是幾公尺？`,
        visual: `<div class="big-num sm">${mxHTML(w, r, n)} 公尺</div>`,
        choices: mixChoices(rng, flLab(k, n), [flLab(w + r, n), flLab(w * r + n, n), flLab(k, w * n), flLab(k + n, n), flLab(w * n, n), flLab(w * 10 + r, n), flLab(k + 1, n)].filter((x) => x.label !== fl(k, n))),
        answer: fl(k, n),
        hint: `1 公尺是 ${n} 個 ${fl(1, n)}。${w} 公尺是幾個 ${fl(1, n)}？`,
        explain: `${w} 個 1 = ${w * n} 個 ${fl(1, n)}，再加 ${r} 個，一共 ${k} 個，就是 ${fl(k, n)}。`,
        anim: (S) => animFracBars(S, n, k, { intro: `每 1 公尺切成 ${n} 份：`, end: `一共塗了 ${w} × ${n} + ${r} = ${k} 份。` }).then(() => S.eq(`${mxHTML(w, r, n)} = ${frac(k, n)}`)),
      };
    }
    if (form === 'add') {
      let a, b;
      do { a = rng.int(1, n - 1); b = rng.int(1, n - 1); } while (a + b <= n);
      const [w, r] = toMx(a + b, n);
      return {
        text: `天天在練習飛行特技。第一天練習了 ${fl(a, n)} 小時，第二天練習了 ${fl(b, n)} 小時。兩天一共練習了幾小時？`,
        visual: `<div class="big-num sm">${frac(a, n)} + ${frac(b, n)}</div>`,
        choices: mixChoices(rng, mxLab(w, r, n), [flLab(a + b, n * 2), mxLab(w, r + 1 < n ? r + 1 : r - 1, n), mxLab(w + 1, r, n), mxLab(0, a + b - n, n), mxLab(r, w, n)].filter((x) => x.label !== mx(w, r, n))),
        answer: mx(w, r, n),
        hint: '分母一樣，分子直接相加，分母不變。超過 1 的部分再寫成帶分數。',
        explain: `${fl(a, n)} + ${fl(b, n)} = ${fl(a + b, n)} = ${mx(w, r, n)} 小時。`,
        anim: (S) => animFracBars(S, n, a + b, { intro: `先塗 ${a} 份，再塗 ${b} 份：`, end: `一共 ${a + b} 份，就是 ${fl(a + b, n)}，也就是 ${mx(w, r, n)}。` }).then(() => S.eq(`${frac(a, n)} + ${frac(b, n)} = ${mxHTML(w, r, n)}`)),
      };
    }
    const W = rng.int(2, 4), a = rng.int(1, n - 1);
    const left = W * n - a;
    const [w, r] = toMx(left, n);
    return {
      text: `小礫要粉刷新的狗狗屋，他準備了 ${W} 桶油漆。刷完以後，一共用掉了 ${fl(a, n)} 桶。小礫還剩下幾桶油漆？`,
      visual: `<div class="big-num sm">${W} − ${frac(a, n)}</div>`,
      choices: mixChoices(rng, mxLab(w, r, n), [mxLab(W, n - a, n), mxLab(W - 1, a, n), mxLab(W - 1, 0, n), mxLab(W, a, n), mxLab(W - 1, r === 1 ? 2 : r - 1, n), mxLab(W - 2, r, n)].filter((x) => x.label !== mx(w, r, n))),
      answer: mx(w, r, n),
      hint: `從 ${W} 桶裡拿 1 桶出來，換成 ${fl(n, n)}，再減。`,
      explain: `${W} = ${W - 1}又${fl(n, n)}，${W - 1}又${fl(n, n)} − ${fl(a, n)} = ${mx(w, r, n)} 桶。`,
      async anim(S) {
        await animFracBars(S, n, W * n, { intro: `${W} 桶油漆，每桶分成 ${n} 份：` });
        const parts = [...S.el.querySelectorAll('.fpart')];
        await S.say(`用掉 ${a} 份，從最後一桶拿走：`, 100);
        for (let i = 0; i < a; i++) { parts[parts.length - 1 - i].setAttribute('fill', '#fff'); sfx('pop'); await S.wait(220); }
        await S.say(`還剩 ${W - 1} 桶滿的，和 ${r} 份。`);
        await S.eq(`${W} − ${frac(a, n)} = ${mxHTML(w, r, n)}`);
      },
    };
  },
};

// ⑨ 長條圖
const barT = {
  id: '4a-bar',
  name: '長條圖',
  gen(rng) {
    const form = rng.pick(['read', 'diff', 'sum', 'most']);
    const who = rng.sample(PUPS, rng.int(4, 5));
    let vals;
    do { vals = who.map(() => rng.int(3, 18) * 5); } while (new Set(vals).size < who.length);
    const cats = who.map(nm);
    const chart = (o = {}) => barChart(cats, vals, { step: 10, unit: '個', ...o });
    const intro = '冒險灣舉辦回收比賽，下面的長條圖是每隻狗狗這個星期收集的瓶子數量。';
    const show = async (S, idxs) => {
      const el = S.html(chart({ width: 330 }), 'clock-stage');
      const bars = [...el.querySelectorAll('.bc')];
      bars.forEach((b, i) => { if (!idxs.includes(i)) b.setAttribute('opacity', '.3'); });
      for (const i of idxs) {
        bars[i].setAttribute('stroke', '#263238');
        bars[i].setAttribute('stroke-width', '3');
        await S.say(`${cats[i]}的長條到 ${vals[i]}${vals[i] % 10 ? '，在兩條格線的正中間' : ''}，是 ${vals[i]} 個。`, 100);
      }
    };
    if (form === 'read') {
      const i = rng.int(0, who.length - 1);
      return {
        text: `${intro}縱軸每一格代表 10 個。${cats[i]}收集了幾個瓶子？`,
        visual: chart(),
        choices: numChoices(rng, vals[i], [vals[i] + 5, vals[i] - 5, vals[i] / 5, vals[i] + 10], { min: 1, max: 999, unit: ' 個' }),
        answer: String(vals[i]),
        hint: '從長條的頂端往左看，對到縱軸的刻度。在兩條線中間，就是一半，也就是 5。',
        explain: `${cats[i]}的長條到 ${vals[i]}，所以是 ${vals[i]} 個。`,
        async anim(S) { await show(S, [i]); await S.eq(`${vals[i]} 個`); },
      };
    }
    if (form === 'diff') {
      const [i, j] = rng.sample(who.map((_, k) => k), 2).sort((x, y) => vals[y] - vals[x]);
      const ans = vals[i] - vals[j];
      return {
        text: `${intro}${cats[i]}比${cats[j]}多收集了幾個瓶子？`,
        visual: chart(),
        choices: numChoices(rng, ans, [vals[i] + vals[j], ans / 5, ans + 5, ans + 10], { min: 1, max: 999, unit: ' 個' }),
        answer: String(ans),
        hint: '先把兩個長條各代表幾個讀出來，再相減。',
        explain: `${cats[i]} ${vals[i]} 個，${cats[j]} ${vals[j]} 個，${vals[i]} − ${vals[j]} = ${ans} 個。`,
        async anim(S) { await show(S, [i, j]); await S.eq(`${vals[i]} − ${vals[j]} = ${ans}`); },
      };
    }
    if (form === 'sum') {
      const tot = vals.reduce((a, b) => a + b, 0);
      return {
        text: `${intro}萊德想知道大家一共收集了幾個瓶子，好告訴古威市長。全部的狗狗一共收集了幾個瓶子？`,
        visual: chart(),
        choices: numChoices(rng, tot, [tot + 10, tot - 5, tot + 5, tot / 5], { min: 1, max: 9999, unit: ' 個' }),
        answer: String(tot),
        hint: '把每個長條的數量讀出來，再全部加起來。',
        explain: `${vals.join(' + ')} = ${tot} 個。`,
        async anim(S) { await show(S, vals.map((_, k) => k)); await S.eq(`${vals.join(' + ')} = ${tot}`); },
      };
    }
    const mode = rng.pick(['max', 'min']);
    const best = mode === 'max' ? Math.max(...vals) : Math.min(...vals);
    const bi = vals.indexOf(best);
    const other = [...vals].sort((a, b) => (mode === 'max' ? b - a : a - b))[1];
    const oi = vals.indexOf(other);
    return {
      text: `${intro}收集得${mode === 'max' ? '最多' : '最少'}的是誰？他比第二${mode === 'max' ? '多' : '少'}的狗狗${mode === 'max' ? '多' : '少'}幾個？`,
      visual: chart(),
      choices: mixChoices(rng, lab(`${cats[bi]}，${mode === 'max' ? '多' : '少'} ${Math.abs(best - other)} 個`), [
        lab(`${cats[oi]}，${mode === 'max' ? '多' : '少'} ${Math.abs(best - other)} 個`),
        lab(`${cats[bi]}，${mode === 'max' ? '多' : '少'} ${Math.abs(best - other) + 10} 個`),
        lab(`${cats[bi]}，${mode === 'max' ? '多' : '少'} ${best} 個`),
        lab(`${cats[oi]}，${mode === 'max' ? '多' : '少'} ${Math.abs(best - other) + 5} 個`),
      ]),
      answer: `${cats[bi]}，${mode === 'max' ? '多' : '少'} ${Math.abs(best - other)} 個`,
      hint: `找出${mode === 'max' ? '最高' : '最矮'}和第二${mode === 'max' ? '高' : '矮'}的長條，讀出數量再相減。`,
      explain: `${cats[bi]} ${best} 個${mode === 'max' ? '最多' : '最少'}，第二是${cats[oi]} ${other} 個，相差 ${Math.abs(best - other)} 個。`,
      async anim(S) { await show(S, [bi, oi]); await S.eq(`${Math.max(best, other)} − ${Math.min(best, other)} = ${Math.abs(best - other)}`); },
    };
  },
};

// ⑩ 數量關係（找規律）
const squaresSVG = (k) => {
  const u = 22;
  let s = '';
  for (let i = 0; i <= k; i++) s += `<line x1="${4 + i * u}" y1="4" x2="${4 + i * u}" y2="${4 + u}" stroke="#8d6e63" stroke-width="3.5" stroke-linecap="round"/>`;
  for (let i = 0; i < k; i++) s += `<line x1="${4 + i * u}" y1="4" x2="${4 + (i + 1) * u}" y2="4" stroke="#8d6e63" stroke-width="3.5" stroke-linecap="round"/><line x1="${4 + i * u}" y1="${4 + u}" x2="${4 + (i + 1) * u}" y2="${4 + u}" stroke="#8d6e63" stroke-width="3.5" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 ${k * u + 8} ${u + 8}" width="${(k * u + 8) * 1.3}" aria-hidden="true">${s}</svg>`;
};
const patternT = {
  id: '4a-pattern',
  name: '數量關係與規律',
  gen(rng) {
    const form = rng.pick(['arith', 'sticks', 'age']);
    if (form === 'arith') {
      const a = rng.int(10, 30), d = rng.int(3, 9), k = rng.int(6, 12);
      const ans = a + (k - 1) * d;
      const rows = [['第幾天', 1, 2, 3, '…', k], ['練習分鐘', a, a + d, a + 2 * d, '…', '?']];
      return {
        text: `天天在練習新的飛行特技。第 1 天練習 ${a} 分鐘，之後每一天都比前一天多練習 ${d} 分鐘。照這樣練習下去，第 ${k} 天要練習幾分鐘？`,
        visual: tableHTML(rows[0], [rows[1]]),
        choices: numChoices(rng, ans, [a + k * d, k * d, a * k, ans - d], { min: 1, max: 9999, unit: ' 分鐘' }),
        answer: String(ans),
        hint: `第 2 天多了 1 個 ${d}，第 3 天多了 2 個 ${d}……第 ${k} 天比第 1 天多了幾個 ${d}？`,
        explain: `第 ${k} 天比第 1 天多了 ${k - 1} 個 ${d}：${a} + ${d} × ${k - 1} = ${ans} 分鐘。`,
        anim: (S) => animSteps(S, [
          { say: `第 2 天：多 1 個 ${d}。`, eq: `${a} + ${d} × 1 = ${a + d}` },
          { say: `第 3 天：多 2 個 ${d}。`, eq: `${a} + ${d} × 2 = ${a + 2 * d}` },
          { say: `發現規律：第幾天，就多「天數減 1」個 ${d}。第 ${k} 天：`, eq: `${a} + ${d} × ${k - 1} = ${ans}` },
        ], `第 ${k} 天要練習 ${ans} 分鐘。`),
      };
    }
    if (form === 'sticks') {
      const k = rng.int(6, 15), ans = 3 * k + 1;
      return {
        text: `小礫用一樣長的木條排正方形，正方形一個接一個排成一排。排 1 個正方形用 4 根，排 2 個用 7 根，排 3 個用 10 根。照這樣排下去，排 ${k} 個正方形要用幾根木條？`,
        visual: `<div class="gl">${squaresSVG(1)}${squaresSVG(2)}${squaresSVG(3)}</div>`,
        choices: numChoices(rng, ans, [4 * k, 3 * k, 3 * k + 4, ans + 3], { min: 1, max: 999, unit: ' 根' }),
        answer: String(ans),
        hint: '每多排 1 個正方形，要多用幾根木條？第 1 個用了 4 根。',
        explain: `第 1 個 4 根，之後每多 1 個多 3 根：4 + 3 × ${k - 1} = ${ans} 根。`,
        async anim(S) {
          const box = S.html('', 'gl');
          for (let i = 1; i <= 3; i++) { S.node('div', 'pop', squaresSVG(i), box); sfx('pop'); await S.wait(300); }
          await S.say('第 1 個正方形用 4 根，之後每多一個，只要再加 3 根，因為可以共用一根。');
          await S.eq(`4 → 7 → 10，每次多 3`);
          await S.say(`排 ${k} 個，就是第 1 個的 4 根，再加上 ${k - 1} 個 3 根：`);
          await S.eq(`4 + 3 × ${k - 1} = ${ans}`);
        },
      };
    }
    const r = rng.int(8, 12), g = rng.int(28, 45), R = r + rng.int(5, 20);
    const ans = R + (g - r);
    return {
      text: `今年萊德 ${r} 歲，古威市長 ${g} 歲。古威市長說：「不管過了幾年，我們兩個相差的歲數都不會變喔！」當萊德 ${R} 歲的時候，古威市長是幾歲？`,
      visual: '',
      choices: numChoices(rng, ans, [g + R, g * 2, R + r, ans + 1], { min: 1, max: 200, unit: ' 歲' }),
      answer: String(ans),
      hint: '先算出兩個人相差幾歲，這個差不會變。',
      explain: `相差 ${g} − ${r} = ${g - r} 歲，萊德 ${R} 歲時，古威市長 ${R} + ${g - r} = ${ans} 歲。`,
      anim: (S) => animSteps(S, [
        { say: '先算兩個人相差幾歲：', eq: `${g} − ${r} = ${g - r}` },
        { say: `每過一年，兩個人都長 1 歲，相差的 ${g - r} 歲不會變。萊德 ${R} 歲時：`, eq: `${R} + ${g - r} = ${ans}` },
      ], `古威市長 ${ans} 歲。`),
    };
  },
};

export default [bigNum, mul3x2, div2, angleT, roundT, mixedOps, triangleT, fracT, barT, patternT];
