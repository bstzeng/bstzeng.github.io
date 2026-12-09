// 四年級下學期：10 種題型（題目都是比較長的應用題）
import { numChoices, mixChoices, lab, nm, PUPS } from '../core.js';
import { frac, fracShape, isoStack, isoTop } from '../art2.js';
import { PLACES_DEC, placeTableN, hundredGrid, linesFig, quadSVG, QUAD_NAME, lShape, lineChart } from '../art4.js';
import { animSteps } from '../shared2.js';
import { animCompareRows } from '../shared3.js';
import { animDecCol, animPlaceN, decStr } from '../shared4.js';
import { sfx } from '../audio.js';

const D2 = (i) => decStr(i / 100, 2); // 以百分之一為單位的整數 → 小數字串
const strs = (arr) => arr.map((x) => lab(String(x)));
const uniqWrongs = (right, arr) => [...new Set(arr.map(String))].filter((x) => x !== right && !/-/.test(x));

// ① 二位小數
const decimal2 = {
  id: '4b-decimal',
  name: '二位小數',
  gen(rng) {
    const form = rng.pick(['grid', 'place', 'cmp', 'unit']);
    if (form === 'grid') {
      const whole = rng.int(0, 1);
      let k;
      do { k = rng.int(11, 89); } while (k % 10 === 0);
      const v = whole * 100 + k, right = D2(v);
      return {
        text: `萊德把${whole ? '兩' : '一'}張一樣大的正方形紙，每張都平分成 100 小格，一張紙當作 1。天天在上面塗了顏色${whole ? '，第一張全部塗滿' : ''}。塗色的部分用小數表示是多少？`,
        visual: `<div class="gl row">${whole ? hundredGrid(100, { size: 110 }) : ''}${hundredGrid(k, { size: 110 })}</div>`,
        choices: mixChoices(rng, lab(right), strs(uniqWrongs(right, [D2(whole * 100 + (k % 10) * 10 + Math.floor(k / 10)), decStr(whole + k / 10, 1), String(whole * 100 + k), D2(v + 10), D2(v - 10)]))),
        answer: right,
        hint: '一整張是 1，一小格是 0.01，一整行（10 小格）是 0.1。',
        explain: `${whole ? '1 張塗滿是 1，' : ''}塗了 ${Math.floor(k / 10)} 行和 ${k % 10} 小格，是 ${decStr(Math.floor(k / 10) / 10, 1)} + ${D2(k % 10)} = ${D2(k)}，一共 ${right}。`,
        async anim(S) {
          const row = S.html('', 'gl row');
          if (whole) { S.node('div', 'pop', hundredGrid(100, { size: 120 }), row); await S.say('第一張全部塗滿，是 1。'); }
          const g = S.node('div', '', hundredGrid(0, { size: 120 }), row);
          const cells = [...g.querySelectorAll('.hg')];
          const t = Math.floor(k / 10);
          await S.say('一行有 10 小格，是 0.1：', 80);
          for (let i = 0; i < t * 10; i++) { cells[i].setAttribute('fill', '#ff8a3d'); if (i % 10 === 9) { sfx('tick', i / 10); await S.wait(260); } }
          await S.say(`${t} 行是 ${decStr(t / 10, 1)}。一小格是 0.01：`, 80);
          for (let i = t * 10; i < k; i++) { cells[i].setAttribute('fill', '#ffb74d'); sfx('tick', i % 10); await S.wait(200); }
          await S.eq(`${whole ? '1 + ' : ''}${decStr(t / 10, 1)} + ${D2(k % 10)} = ${right}`);
        },
      };
    }
    if (form === 'place') {
      let a, b, c;
      do { a = rng.int(1, 9); b = rng.int(1, 9); c = rng.int(1, 9); } while (new Set([a, b, c]).size < 3);
      const x = `${a}.${b}${c}`;
      const pos = rng.pick([2, 3]);
      const dg = pos === 2 ? b : c;
      const val = pos === 2 ? decStr(b / 10, 1) : D2(c);
      const L = (p, v) => `${PLACES_DEC[p]}，代表 ${v}`;
      const right = L(pos, val);
      return {
        text: `路馬今天在海灣游泳，一共游了 ${x} 公里。萊德問大家：「${x} 這個數裡面的 ${dg}，在哪一位？代表多少？」`,
        visual: placeTableN(['', String(a), String(b), String(c)], PLACES_DEC, { dotAfter: 1 }),
        choices: mixChoices(rng, lab(right), [L(pos === 2 ? 3 : 2, pos === 2 ? D2(b) : decStr(c / 10, 1)), L(pos, String(dg)), L(1, String(dg)), L(pos, pos === 2 ? D2(b) : decStr(c / 10, 1))].map((x) => lab(x))),
        answer: right,
        hint: '小數點後第一位是十分位（0.1），第二位是百分位（0.01）。',
        explain: `${dg} 在${PLACES_DEC[pos]}，代表 ${dg} 個 ${pos === 2 ? '0.1' : '0.01'}，就是 ${val}。`,
        anim: (S) => animPlaceN(S, ['', String(a), String(b), String(c)], PLACES_DEC, { dotAfter: 1, intro: `把 ${x} 放進位值表，小數點在個位後面：`, hl: pos, hlSay: `${dg} 在${PLACES_DEC[pos]}，代表 ${dg} 個 ${pos === 2 ? '0.1' : '0.01'}，就是 ${val}。` }).then(() => S.eq(val)),
      };
    }
    if (form === 'cmp') {
      const who = rng.sample(PUPS, 4);
      const w = rng.int(1, 3);
      let v;
      do {
        const p = rng.int(1, 8), q = rng.int(1, 9);
        v = rng.shuffle([w * 100 + p * 10 + q, w * 100 + q * 10 + p, w * 100 + p * 10, w * 100 + p * 10 + (q + 1) % 10, w * 100 + q]).slice(0, 4);
      } while (new Set(v).size < 4);
      const mode = rng.pick(['max', 'min']);
      const best = mode === 'max' ? Math.max(...v) : Math.min(...v);
      const bi = v.indexOf(best);
      return {
        text: `狗狗們在比賽丟飛盤，萊德拿著捲尺量距離：${who.map((p, i) => `${nm(p)}丟了 ${D2(v[i])} 公尺`).join('，')}。誰丟得${mode === 'max' ? '最遠' : '最近'}？`,
        visual: '',
        choices: mixChoices(rng, lab(nm(who[bi])), who.filter((_, i) => i !== bi).map((p) => lab(nm(p)))),
        answer: nm(who[bi]),
        hint: '小數點對齊，位數不夠的補 0，再從最左邊一位一位比。',
        explain: `補 0 對齊後一位一位比，${mode === 'max' ? '最遠' : '最近'}的是 ${D2(best)} 公尺，是${nm(who[bi])}。`,
        async anim(S) {
          await S.say('先把位數補齊，變成都有兩位小數，再從最左邊比：');
          await animCompareRows(S, v.map((x) => (x / 100).toFixed(2)), { mode, names: who.map(nm), places: ['個位', '十分位', '百分位'] });
          await S.eq(`${nm(who[bi])}：${D2(best)} 公尺`);
        },
      };
    }
    if (rng.chance(0.5)) {
      let cm;
      do { cm = rng.int(101, 495); } while (cm % 10 === 0 && rng.chance(0.6));
      const right = D2(cm);
      return {
        text: `阿奇的警車要開進新的車庫。萊德量了一下，阿奇的警車長 ${cm} 公分。車庫的牌子上是用「公尺」寫的，阿奇的警車長幾公尺？`,
        visual: '',
        choices: mixChoices(rng, lab(right + ' 公尺'), strs(uniqWrongs(right, [decStr(cm / 10, 1), decStr(cm / 1000, 3), `${Math.floor(cm / 100)}.0${cm % 100}`, D2(cm + 100)])).map((x) => lab(x.label + ' 公尺'))),
        answer: right + ' 公尺',
        hint: '1 公尺 = 100 公分，1 公分 = 0.01 公尺。',
        explain: `${cm} 公分 = ${Math.floor(cm / 100)} 公尺 ${cm % 100} 公分 = ${right} 公尺。`,
        anim: (S) => animSteps(S, [
          { say: '100 公分是 1 公尺，1 公分是 0.01 公尺。', eq: '1 公分 = 0.01 公尺' },
          { say: `${cm} 公分裡有 ${Math.floor(cm / 100)} 個 100 公分，還有 ${cm % 100} 公分：`, eq: `${cm} 公分 = ${Math.floor(cm / 100)} 公尺 ${cm % 100} 公分` },
          { say: `${cm % 100} 公分是 ${D2(cm % 100)} 公尺：`, eq: `${right} 公尺` },
        ]),
      };
    }
    let k;
    do { k = rng.int(101, 395); } while (k % 10 === 0);
    return {
      text: `天天的直升機螺旋槳，一片長 ${D2(k)} 公尺。小礫要幫她做一個剛好一樣長的保護套，可是他的尺只有公分的刻度。一片螺旋槳是幾公分？`,
      visual: '',
      choices: numChoices(rng, k, [k / 10 === Math.floor(k / 10) ? k / 10 : Math.round(k / 10), k * 10, Math.floor(k / 100) * 100 + (k % 10) * 10 + Math.floor((k % 100) / 10), k + 100], { min: 1, max: 99999, unit: ' 公分' }),
      answer: String(k),
      hint: '1 公尺 = 100 公分，0.01 公尺 = 1 公分。',
      explain: `${D2(k)} 公尺 = ${Math.floor(k / 100)} 公尺 ${k % 100} 公分 = ${k} 公分。`,
      anim: (S) => animSteps(S, [
        { say: '1 公尺是 100 公分，0.01 公尺是 1 公分。', eq: '0.01 公尺 = 1 公分' },
        { say: `${D2(k)} 公尺 = ${Math.floor(k / 100)} 公尺又 ${D2(k % 100)} 公尺：`, eq: `${Math.floor(k / 100) * 100} + ${k % 100} = ${k}` },
      ], `是 ${k} 公分。`),
    };
  },
};

// ② 小數加減
const decAddSub = {
  id: '4b-decas',
  name: '小數的加減',
  gen(rng) {
    const form = rng.pick(['add', 'sub', 'diff']);
    let A, B, text, op;
    if (form === 'add') {
      A = rng.int(105, 495); B = rng.int(2, 39) * 10 + (rng.chance(0.5) ? 0 : rng.int(1, 9));
      op = '+';
      text = `路馬開著氣墊船去送物資。上午他划了 ${D2(A)} 公里，下午又划了 ${D2(B)} 公里，才把物資全部送到。路馬今天一共划了幾公里？`;
    } else if (form === 'sub') {
      A = rng.int(31, 99) * 10; B = rng.int(105, A - 30);
      if (B % 10 === 0) B += 3;
      op = '−';
      text = `毛毛的消防車水箱裡原本有 ${D2(A)} 公升的水。他去救了一場小火，用掉了 ${D2(B)} 公升的水。水箱裡還剩下幾公升的水？`;
    } else {
      A = rng.int(250, 420); B = rng.int(150, A - 20);
      if (A % 10 === 0) A += 1;
      if (B % 10 === 0 && rng.chance(0.5)) B += 7;
      op = '−';
      const [p, q] = rng.sample(PUPS, 2);
      text = `冒險灣運動會的跳遠比賽中，${nm(p)}跳了 ${D2(A)} 公尺，${nm(q)}跳了 ${D2(B)} 公尺。${nm(p)}比${nm(q)}多跳了幾公尺？`;
    }
    const R = op === '+' ? A + B : A - B;
    const right = D2(R);
    // 常見錯誤：沒有對齊小數點（把 1.8 當成 0.18）
    const short = (v) => (v % 10 === 0 ? v / 10 : null);
    const mis = [];
    if (short(B) !== null) mis.push(op === '+' ? A + short(B) : A - short(B));
    if (short(A) !== null) mis.push(op === '+' ? short(A) + B : short(A) - B);
    const wrongs = uniqWrongs(right, [...mis.filter((v) => v > 0).map(D2), D2(R + 10), D2(R - 10 > 0 ? R - 10 : R + 20), D2(R + 100), D2(R + 1), op === '−' ? D2(A + B) : D2(Math.abs(A - B) || R + 2)]);
    const unit = form === 'sub' ? ' 公升' : form === 'add' ? ' 公里' : ' 公尺';
    return {
      text,
      visual: `<div class="big-num sm">${D2(A)} ${op} ${D2(B)}</div>`,
      choices: mixChoices(rng, lab(right + unit), wrongs.map((x) => lab(x + unit))),
      answer: right + unit,
      hint: '用直式算，小數點一定要對齊。位數不夠的，後面可以補 0。',
      explain: `小數點對齊：${D2(A)} ${op} ${D2(B)} = ${right}${unit}。`,
      anim: (S) => animDecCol(S, A / 100, B / 100, op === '+' ? '+' : '−', { dp: 2, end: `答案是 ${right}${unit}。` }),
    };
  },
};

// ③ 小數乘以整數
const decMul = {
  id: '4b-decmul',
  name: '小數乘以整數',
  gen(rng) {
    const dp = rng.pick([1, 2, 2]);
    const a = dp === 1 ? rng.int(2, 49) : rng.int(101, 399);
    const k = rng.int(3, 9);
    if (dp === 2 && a % 10 === 0) return decMul.gen(rng);
    if (dp === 1 && a % 10 === 0) return decMul.gen(rng);
    const sc = 10 ** dp;
    const av = decStr(a / sc, dp);
    const P = a * k;
    const right = decStr(P / sc, dp);
    const T = rng.pick([
      [`古威市長要辦野餐，一瓶果汁有 ${av} 公升。她一共買了 ${k} 瓶，全部倒進大桶子裡。大桶子裡一共有幾公升的果汁？`, ' 公升'],
      [`阿奇每天早上都沿著冒險灣巡邏，每天跑 ${av} 公里。這個星期他巡邏了 ${k} 天。阿奇這個星期一共跑了幾公里？`, ' 公里'],
      [`小礫要做 ${k} 個一樣的木頭狗屋，每個狗屋的屋頂要用 ${av} 公尺長的木板。小礫一共要準備幾公尺的木板？`, ' 公尺'],
    ]);
    const wrongs = uniqWrongs(right, [String(P), decStr(P / (sc * 10), dp + 1), decStr(P / (sc / 10), Math.max(dp - 1, 0)), decStr((a + k) / sc, dp), decStr((P + sc) / sc, dp)]);
    return {
      text: T[0],
      visual: `<div class="big-num sm">${av} × ${k}</div>`,
      choices: mixChoices(rng, lab(right + T[1]), wrongs.map((x) => lab(x + T[1]))),
      answer: right + T[1],
      hint: `先不看小數點，算 ${a} × ${k}。${av} 有 ${dp} 位小數，答案也要有 ${dp} 位小數。`,
      explain: `${a} × ${k} = ${P}，${av} 有 ${dp} 位小數，所以 ${av} × ${k} = ${right}。`,
      anim: (S) => animSteps(S, [
        { say: `${av} 是 ${a} 個 ${dp === 1 ? '0.1' : '0.01'}。先不看小數點：`, eq: `${a} × ${k} = ${P}` },
        { say: `${P} 個 ${dp === 1 ? '0.1' : '0.01'}，從右邊數 ${dp} 位點上小數點：`, eq: `${(P / sc).toFixed(dp)}` },
        ...(right !== (P / sc).toFixed(dp) ? [{ say: '小數最後面的 0 可以去掉：', eq: right }] : []),
      ], `${av} × ${k} = ${right}。`),
    };
  },
};

// ④ 分數的整數倍與等值分數
const fl = (k, n) => `${n}分之${k}`;
const mx = (w, k, n) => (k === 0 ? `${w}` : w === 0 ? fl(k, n) : `${w}又${fl(k, n)}`);
const mxHTML = (w, k, n) => (k === 0 ? `<b class="whole">${w}</b>` : w === 0 ? frac(k, n) : `<span class="mixed"><b class="whole">${w}</b>${frac(k, n)}</span>`);
const mxLab = (w, k, n) => lab(mx(w, k, n), mxHTML(w, k, n));
const fracMul = {
  id: '4b-frac',
  name: '分數的整數倍與等值分數',
  gen(rng) {
    const form = rng.pick(['mul', 'mul', 'equiv']);
    if (form === 'mul') {
      let n, a, k;
      do { n = rng.int(3, 9); a = rng.int(1, n - 1); k = rng.int(3, 9); } while ((a * k) % n === 0 || a * k < n);
      const t = a * k, w = Math.floor(t / n), r = t % n;
      return {
        text: `咕咕雞每天早上都要吃 ${fl(a, n)} 杯玉米。古威市長要出門 ${k} 天，請萊德幫忙照顧咕咕雞。萊德一共要準備幾杯玉米？`,
        visual: `<div class="big-num sm">${frac(a, n)} × ${k}</div>`,
        choices: mixChoices(rng, mxLab(w, r, n), [lab(fl(t, n * k), frac(t, n * k)), mxLab(w + 1, r, n), mxLab(w, (r + 1) % n || 1, n), lab(fl(a + k, n), frac(a + k, n)), mxLab(r, w, n)].filter((x) => x.label !== mx(w, r, n))),
        answer: mx(w, r, n),
        hint: `${k} 天就是 ${k} 個 ${fl(a, n)}。分母不變，分子乘 ${k}。`,
        explain: `${fl(a, n)} × ${k} = ${fl(t, n)} = ${mx(w, r, n)} 杯。`,
        async anim(S) {
          const box = S.html('', 'fbars');
          await S.say(`每天 ${fl(a, n)} 杯，${k} 天就是 ${k} 個 ${fl(a, n)}：`, 100);
          const bars = Array.from({ length: Math.ceil(t / n) }, () => S.node('div', 'fbar', fracShape(n, 0, { kind: 'bar', size: 110 }), box));
          const parts = bars.flatMap((b) => [...b.querySelectorAll('.fpart')]);
          const COL = ['#ff8a3d', '#42a5f5'];
          for (let d = 0; d < k; d++) {
            for (let j = 0; j < a; j++) parts[d * a + j].setAttribute('fill', COL[d % 2]);
            sfx('tick', d);
            await S.wait(360);
          }
          await S.say(`一共 ${t} 份，就是 ${fl(t, n)}。每 ${n} 份是 1 杯：`, 100);
          await S.eq(`${frac(a, n)} × ${k} = ${frac(t, n)} = ${mxHTML(w, r, n)}`);
        },
      };
    }
    const n = rng.int(2, 6), a = rng.int(1, n - 1), m = rng.int(2, 4);
    if (n * m > 16) return fracMul.gen(rng);
    const N = n * m, ans = a * m;
    return {
      text: `萊德和天天各有一個一樣大的蛋糕。萊德把蛋糕平分成 ${n} 塊，拿走了 ${a} 塊；天天把她的蛋糕平分成 ${N} 塊。天天要拿走幾塊，才會和萊德拿走的一樣多？`,
      visual: `<div class="gl">${fracShape(n, a, { kind: 'bar', size: 120 })}${fracShape(N, 0, { kind: 'bar', size: 120 })}</div>`,
      choices: numChoices(rng, ans, [a + m, a * n, N - a, ans + 1], { min: 1, max: N }),
      answer: String(ans),
      hint: `每 1 塊萊德的蛋糕，等於幾塊天天的？${N} 是 ${n} 的幾倍？`,
      explain: `${N} ÷ ${n} = ${m}，分子分母都乘 ${m}：${fl(a, n)} = ${fl(ans, N)}，所以天天要拿 ${ans} 塊。`,
      async anim(S) {
        const box = S.html('', 'gl');
        S.node('div', '', fracShape(n, a, { kind: 'bar', size: 150 }), box);
        const b2 = S.node('div', '', fracShape(N, 0, { kind: 'bar', size: 150 }), box);
        await S.say(`萊德的一塊，剛好是天天的 ${m} 塊。`);
        const parts = [...b2.querySelectorAll('.fpart')];
        for (let i = 0; i < ans; i++) { parts[i].setAttribute('fill', '#ff8a3d'); sfx('tick', i); await S.wait(260); }
        await S.say(`塗到和萊德一樣多，一共 ${ans} 塊。分子分母都乘 ${m}：`);
        await S.eq(`${frac(a, n)} = ${frac(ans, N)}`);
      },
    };
  },
};

// ⑤ 垂直與平行
const LBL = ['甲', '乙', '丙', '丁'];
const roadSVG = (order) => {
  // 一個點到一條直線的四條路，perpendicular 那條是 order 的第 0 個
  const P = [110, 26], Y = 132;
  const xs = [110, 42, 168, 200];
  let s = `<rect x="1" y="1" width="218" height="158" rx="8" fill="#f1f8e9" stroke="#cfd8dc" stroke-width="2"/><rect x="4" y="${Y}" width="212" height="18" fill="#90a4ae"/><text x="12" y="${Y + 14}" font-size="11" font-weight="900" fill="#fff">大馬路</text>`;
  xs.forEach((x, i) => {
    s += `<line class="rd" data-i="${order[i]}" x1="${P[0]}" y1="${P[1]}" x2="${x}" y2="${Y}" stroke="#ef6c00" stroke-width="3" stroke-dasharray="6 4"/>`;
    s += `<text x="${x + (x === 110 ? 10 : x < 110 ? -8 : 8)}" y="${Y - 6}" text-anchor="middle" font-size="14" font-weight="900" fill="#e65100">${LBL[order[i]]}</text>`;
  });
  s += `<circle cx="${P[0]}" cy="${P[1]}" r="9" fill="#1565c0"/><text x="${P[0] + 14}" y="${P[1] + 4}" font-size="11" font-weight="900" fill="#1565c0">警察局</text>`;
  return `<svg class="linesfig" viewBox="0 0 220 160" width="240" aria-hidden="true">${s}</svg>`;
};
const perpPar = {
  id: '4b-perp',
  name: '垂直與平行',
  gen(rng) {
    const form = rng.pick(['par', 'perp', 'road']);
    if (form === 'road') {
      const order = rng.shuffle([0, 1, 2, 3]);
      const right = `路線${LBL[order[0]]}`;
      return {
        text: '阿奇要從警察局出發，用最短的路走到下面那條筆直的大馬路上去指揮交通。地圖上畫了四條可以走的路線，哪一條路線最短？',
        visual: roadSVG(order),
        choices: mixChoices(rng, lab(right), order.slice(1).map((i) => lab(`路線${LBL[i]}`))),
        answer: right,
        hint: '從一個點到一條直線，哪一種線段最短？想想「垂直」。',
        explain: `${right}和大馬路互相垂直。從一點到一條直線，垂直的線段最短。`,
        async anim(S) {
          const el = S.html(roadSVG(order), 'clock-stage');
          const rds = [...el.querySelectorAll('.rd')];
          await S.say('從警察局到大馬路，每條路線都是一條線段。');
          rds.forEach((r) => r.setAttribute('opacity', +r.dataset.i === order[0] ? '1' : '.35'));
          rds[0].setAttribute('stroke-width', '5');
          rds[0].removeAttribute('stroke-dasharray');
          el.querySelector('svg').insertAdjacentHTML('beforeend', '<path d="M110 120h12v12" fill="none" stroke="#e53935" stroke-width="2.5"/>');
          sfx('ding');
          await S.say(`${right}和大馬路互相垂直，形成直角。從一點到一條直線，垂直的線段最短。`);
          await S.eq(right);
        },
      };
    }
    const th = rng.pick([0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165]);
    const odd = th + rng.pick([35, 55, 125, 145]);
    const lines = [
      { ang: th, off: -42 },
      { ang: th, off: 38 },
      { ang: th + 90, off: rng.int(-30, 30) },
      { ang: odd, off: rng.int(-20, 20) },
    ];
    const lab4 = rng.shuffle(LBL);
    lines.forEach((l, i) => (l.label = lab4[i]));
    const fig = (o) => linesFig(lines, o);
    if (form === 'par') {
      const pairs = [[0, 1], [0, 2], [1, 2], [0, 3], [2, 3], [1, 3]];
      const P = ([i, j]) => [lab4[i], lab4[j]].sort((a, b) => LBL.indexOf(a) - LBL.indexOf(b)).join('和');
      const right = P([0, 1]);
      return {
        text: '小礫在工地的設計圖上畫了四條直線，分別標上甲、乙、丙、丁。他要找出兩條互相平行的線，用來鋪成兩條一樣寬的鐵軌。哪兩條直線互相平行？',
        visual: fig(),
        choices: mixChoices(rng, lab(right), rng.shuffle(pairs.slice(1)).map((p) => lab(P(p)))),
        answer: right,
        hint: '互相平行的兩條線，怎麼延長都不會相交，而且兩條線之間的距離到處都一樣。',
        explain: `${right}的方向一樣，怎麼延長都不會相交，所以互相平行。`,
        async anim(S) {
          const el = S.html(fig({ size: 300 }), 'clock-stage');
          const ln = [...el.querySelectorAll('.ln')];
          await S.say('平行的兩條線方向一樣，怎麼延長都不會碰在一起。');
          ln.forEach((l, i) => l.setAttribute('opacity', i < 2 ? '1' : '.25'));
          ln[0].setAttribute('stroke', '#e53935'); ln[1].setAttribute('stroke', '#e53935');
          sfx('ding');
          await S.say(`${right}之間的距離到處都一樣，所以互相平行。`);
          await S.eq(`${right}互相平行`);
        },
      };
    }
    const base = rng.int(0, 1);
    const right = lab4[2];
    return {
      text: `天天在空中拍了一張冒險灣的街道照片，萊德把四條筆直的街道標上甲、乙、丙、丁。哪一條街道和${lab4[base]}街互相垂直？`,
      visual: fig(),
      choices: mixChoices(rng, lab(`${right}街`), [lab(`${lab4[1 - base]}街`), lab(`${lab4[3]}街`), lab('沒有')]),
      answer: `${right}街`,
      hint: '兩條線相交成直角（90 度），就是互相垂直。可以用三角板的直角去對對看。',
      explain: `${right}街和${lab4[base]}街相交成直角，所以互相垂直。${lab4[1 - base]}街和${lab4[base]}街是平行的。`,
      async anim(S) {
        const el = S.html(fig({ size: 300 }), 'clock-stage');
        const ln = [...el.querySelectorAll('.ln')];
        ln.forEach((l, i) => l.setAttribute('opacity', i === base || i === 2 ? '1' : '.25'));
        ln[base].setAttribute('stroke', '#1565c0'); ln[2].setAttribute('stroke', '#e53935');
        await S.say(`看${lab4[base]}街和${right}街：它們相交的地方是直角。`);
        sfx('ding');
        await S.say('相交成直角的兩條線，就是互相垂直。');
        await S.eq(`${lab4[base]} ⊥ ${right}`);
      },
    };
  },
};

// ⑥ 四邊形
const QDESC = {
  rhombus: '四條邊都一樣長，兩組對邊都互相平行，可是沒有直角',
  para: '兩組對邊都互相平行，相對的邊一樣長，可是四條邊不是全部一樣長，也沒有直角',
  trap: '只有一組對邊互相平行，另一組對邊不平行',
  rect: '四個角都是直角，相對的邊一樣長，可是四條邊不是全部一樣長',
  square: '四條邊都一樣長，四個角也都是直角',
};
const QKEYS = Object.keys(QDESC);
const quadT = {
  id: '4b-quad',
  name: '四邊形',
  gen(rng) {
    const form = rng.pick(['desc', 'desc', 'pic', 'perim']);
    if (form === 'desc' || form === 'pic') {
      const k = rng.pick(QKEYS);
      const ans = QUAD_NAME[k];
      const others = rng.shuffle(QKEYS.filter((x) => x !== k)).map((x) => lab(QUAD_NAME[x]));
      return {
        text: form === 'desc'
          ? `灰灰用回收的木條做了一個四邊形的相框。他神祕地說：「我的相框${QDESC[k]}。」灰灰做的是什麼形狀的相框？`
          : '小礫要在狗狗屋門口鋪新的磁磚，他挑了下面這種形狀的磁磚。這塊磁磚是什麼四邊形？',
        visual: form === 'pic' ? quadSVG(k, { size: 150 }) : '',
        choices: mixChoices(rng, lab(ans), others),
        answer: ans,
        hint: '想一想：有幾組對邊平行？四條邊是不是一樣長？有沒有直角？',
        explain: `${ans}：${QDESC[k]}。`,
        async anim(S) {
          S.html(quadSVG(k, { size: 200 }), 'clock-stage');
          const facts = QDESC[k].split('，');
          for (const f of facts) await S.say(f + '。', 120);
          await S.eq(ans);
        },
      };
    }
    if (rng.chance(0.5)) {
      const a = rng.int(5, 25);
      return {
        text: `古威市長要在市政廳前一個菱形的花圃四周種一圈小花。菱形花圃的一條邊長 ${a} 公尺。花圃一圈的長度是幾公尺？`,
        visual: quadSVG('rhombus', { size: 130 }),
        choices: numChoices(rng, 4 * a, [2 * a, a * a, 3 * a, 4 * a + 4], { min: 1, max: 9999, unit: ' 公尺' }),
        answer: String(4 * a),
        hint: '菱形的四條邊都一樣長。',
        explain: `四條邊都是 ${a} 公尺，${a} × 4 = ${4 * a} 公尺。`,
        anim: (S) => animSteps(S, [
          { say: '菱形的四條邊都一樣長。', eq: `四條邊都是 ${a} 公尺` },
          { say: '一圈就是四條邊加起來：', eq: `${a} × 4 = ${4 * a}` },
        ], `一圈是 ${4 * a} 公尺。`),
      };
    }
    let a, b;
    do { a = rng.int(8, 30); b = rng.int(4, 20); } while (a === b);
    const p = 2 * (a + b);
    return {
      text: `小礫做了一個平行四邊形的木框，要在四周貼上一圈彩色膠帶。木框長的那條邊是 ${a} 公分，短的那條邊是 ${b} 公分。小礫一共需要幾公分的膠帶？`,
      visual: quadSVG('para', { size: 140 }),
      choices: numChoices(rng, p, [a + b, a * b, 2 * a + b, 4 * a], { min: 1, max: 9999, unit: ' 公分' }),
      answer: String(p),
      hint: '平行四邊形相對的兩條邊一樣長，所以有兩條長邊、兩條短邊。',
      explain: `${a} + ${b} + ${a} + ${b} = ${p} 公分。`,
      anim: (S) => animSteps(S, [
        { say: '平行四邊形相對的邊一樣長：', eq: `${a}、${b}、${a}、${b}` },
        { say: '四條邊加起來：', eq: `(${a} + ${b}) × 2 = ${p}` },
      ], `需要 ${p} 公分的膠帶。`),
    };
  },
};

// ⑦ 面積
const rectGrid = (L, W, u = 16) => {
  let s = '';
  for (let r = 0; r < W; r++) for (let c = 0; c < L; c++) s += `<rect class="ac" data-r="${r}" x="${c * u + 1}" y="${r * u + 1}" width="${u}" height="${u}" fill="#e8f5e9" stroke="#81c784"/>`;
  return `<svg class="lshape" viewBox="0 0 ${L * u + 2} ${W * u + 2}" width="${Math.min(300, L * u * 1.4)}" aria-hidden="true">${s}</svg>`;
};
const areaT = {
  id: '4b-area',
  name: '面積',
  gen(rng) {
    const form = rng.pick(['rect', 'missing', 'L', 'L']);
    if (form === 'rect') {
      const L = rng.int(6, 15), W = rng.int(3, L - 1);
      const A = L * W;
      return {
        text: `古威市長要在市政廳前面鋪新的草皮。草地是一塊長方形，長 ${L} 公尺、寬 ${W} 公尺。草皮是一平方公尺一塊賣的，古威市長要買幾平方公尺的草皮，才能剛好鋪滿？`,
        visual: '',
        choices: numChoices(rng, A, [2 * (L + W), L + W, A + L, A - W], { min: 1, max: 9999, unit: ' 平方公尺' }),
        answer: String(A),
        hint: '長方形面積 = 長 × 寬。要鋪滿是問面積，不是問一圈多長。',
        explain: `${L} × ${W} = ${A} 平方公尺。`,
        async anim(S) {
          const el = S.html(rectGrid(L, W), 'clock-stage');
          const cells = [...el.querySelectorAll('.ac')];
          await S.say(`一格是 1 平方公尺。一排有 ${L} 格，一共有 ${W} 排：`, 100);
          for (let r = 0; r < W; r++) {
            cells.filter((c) => +c.dataset.r === r).forEach((c) => c.setAttribute('fill', '#66bb6a'));
            sfx('tick', r);
            S.cap.textContent = `${L} × ${r + 1} = ${L * (r + 1)}`;
            await S.wait(380);
          }
          await S.eq(`${L} × ${W} = ${A}`);
        },
      };
    }
    if (form === 'missing') {
      const L = rng.int(6, 15), W = rng.int(3, 12);
      if (W === L) return areaT.gen(rng);
      const A = L * W;
      return {
        text: `小礫買了 ${A} 平方公尺的地板材料，剛好鋪滿救援隊總部的一間長方形房間，一點都沒剩。已經知道房間長 ${L} 公尺，這個房間寬幾公尺？`,
        visual: '',
        choices: numChoices(rng, W, [A - L, A / 2 - L > 0 ? A / 2 - L : W + 2, L, W + 1], { min: 1, max: 999, unit: ' 公尺' }),
        answer: String(W),
        hint: '長 × 寬 = 面積，所以 寬 = 面積 ÷ 長。',
        explain: `${L} × □ = ${A}，□ = ${A} ÷ ${L} = ${W} 公尺。`,
        anim: (S) => animSteps(S, [
          { say: '長方形的面積是長乘以寬：', eq: `${L} × □ = ${A}` },
          { say: '用除法找出寬：', eq: `${A} ÷ ${L} = ${W}` },
        ], `房間寬 ${W} 公尺。`),
      };
    }
    let W, H, w, h;
    do { W = rng.int(8, 14); H = rng.int(6, 10); w = rng.int(2, W - 3); h = rng.int(2, H - 3); } while (W === H);
    const A = W * H - w * h;
    return {
      text: '天天在救援隊總部旁邊，要畫一個新的直升機停機坪，形狀是下面這樣（每個角都是直角）。萊德請她算算看要漆多大的面積。停機坪的面積是幾平方公尺？',
      visual: lShape(W, H, w, h),
      choices: numChoices(rng, A, [W * H, W * H + w * h, 2 * (W + H), (W - w) * H], { min: 1, max: 9999, unit: ' 平方公尺' }),
      answer: String(A),
      hint: '可以把它補成一個大長方形，再減掉缺的那一角；也可以切成兩個長方形再相加。',
      explain: `補成大長方形：${W} × ${H} = ${W * H}，缺的角 ${w} × ${h} = ${w * h}，${W * H} − ${w * h} = ${A} 平方公尺。`,
      async anim(S) {
        const el = S.html(lShape(W, H, w, h, { size: 300 }), 'clock-stage');
        const svg = el.querySelector('svg');
        const poly = svg.querySelector('.lsh');
        const u = Math.min(150 / W, 100 / H);
        await S.say('先把缺的那一角補起來，變成一個大長方形：', 100);
        svg.insertAdjacentHTML('beforeend', `<rect class="pop" x="${56 + (W - w) * u}" y="16" width="${w * u}" height="${h * u}" fill="#ffcc80" stroke="#e65100" stroke-width="2" stroke-dasharray="4 3"/>`);
        sfx('pop');
        await S.say(`缺的角寬是 ${W} − ${W - w} = ${w} 公尺，高是 ${H} − ${H - h} = ${h} 公尺。`, 100);
        poly.setAttribute('fill', '#aed581');
        await S.eq(`大長方形：${W} × ${H} = ${W * H}`);
        await S.eq(`缺的角：${w} × ${h} = ${w * h}`);
        await S.eq(`${W * H} − ${w * h} = ${A}`);
      },
    };
  },
};

// ⑧ 體積（立方公分）
const volumeT = {
  id: '4b-volume',
  name: '體積',
  gen(rng) {
    const form = rng.pick(['stack', 'layers']);
    if (form === 'layers') {
      const a = rng.int(2, 3), b = rng.int(2, 4), c = rng.int(2, 3);
      const hs = Array.from({ length: a }, () => Array(b).fill(c));
      const V = a * b * c;
      return {
        text: `路馬用 1 立方公分的小正方體積木，排成一個長方體的小船底座：每一層排 ${a} 行，每行 ${b} 個，一共疊了 ${c} 層。這個底座的體積是幾立方公分？`,
        visual: isoStack(hs, 24),
        choices: numChoices(rng, V, [a * b, a + b + c, a * b + c, V + a * b], { min: 1, max: 999, unit: ' 立方公分' }),
        answer: String(V),
        hint: '先算一層有幾個積木，再乘上層數。',
        explain: `一層 ${a} × ${b} = ${a * b} 個，${c} 層：${a * b} × ${c} = ${V} 個，就是 ${V} 立方公分。`,
        async anim(S) {
          const el = S.html(isoStack(hs, 30), 'clock-stage');
          const cubes = [...el.querySelectorAll('.cube')];
          await S.say(`一個小積木是 1 立方公分。一層有 ${a} 行，每行 ${b} 個：`, 100);
          for (let z = 0; z < c; z++) {
            cubes.filter((q) => +q.dataset.z === z).forEach((q) => q.querySelectorAll('polygon').forEach((p) => p.setAttribute('fill', ['#81d4fa', '#a5d6a7', '#f48fb1'][z])));
            sfx('tick', z);
            S.cap.textContent = `第 ${z + 1} 層：${a} × ${b} = ${a * b} 個，到目前 ${a * b * (z + 1)} 個`;
            await S.wait(600);
          }
          await S.eq(`${a} × ${b} × ${c} = ${V}`);
        },
      };
    }
    const R = rng.int(2, 3), C = rng.int(2, 3);
    let hs, V;
    do {
      // 越前面的疊越矮，每一疊的頂端都看得到
      hs = [];
      for (let r = 0; r < R; r++) {
        hs.push([]);
        for (let c = 0; c < C; c++) hs[r].push(rng.int(1, Math.min(r ? hs[r - 1][c] : 3, c ? hs[r][c - 1] : 3)));
      }
      V = hs.flat().reduce((x, y) => x + y, 0);
    } while (V < 6);
    return {
      text: '小礫用 1 立方公分的小正方體積木，在工地堆了一個造型（後面看不到的地方，下面都有積木撐著，沒有空洞）。這個造型的體積是幾立方公分？',
      visual: isoStack(hs, 26),
      choices: numChoices(rng, V, [R * C, V - 1, V + 2, Math.max(...hs.flat()) * R * C], { min: 1, max: 999, unit: ' 立方公分' }),
      answer: String(V),
      hint: '一疊一疊數：每一疊有幾個積木？全部加起來。一個積木是 1 立方公分。',
      explain: `每一疊的個數加起來：${hs.flat().join(' + ')} = ${V}，就是 ${V} 立方公分。`,
      async anim(S) {
        const el = S.html(isoStack(hs, 36), 'clock-stage');
        const svg = el.querySelector('svg');
        await S.say('一疊一疊看，在每一疊的上面標出有幾個積木：', 100);
        let run = 0;
        for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
          const [x, y] = isoTop(hs, r, c, 36);
          run += hs[r][c];
          svg.insertAdjacentHTML('beforeend', `<text class="pop" x="${x}" y="${y + 6}" text-anchor="middle" font-size="18" font-weight="900" fill="#b71c1c">${hs[r][c]}</text>`);
          sfx('tick', run);
          await S.wait(420);
        }
        await S.eq(`${hs.flat().join(' + ')} = ${V}`);
        await S.say(`一個積木 1 立方公分，體積是 ${V} 立方公分。`);
      },
    };
  },
};

// ⑨ 折線圖
const DAYS = ['一', '二', '三', '四', '五'];
const lineT = {
  id: '4b-line',
  name: '折線圖',
  gen(rng) {
    const form = rng.pick(['read', 'diff', 'rise']);
    let vals, rises;
    do {
      vals = [rng.int(18, 26)];
      for (let i = 1; i < 5; i++) vals.push(Math.max(16, Math.min(34, vals[i - 1] + rng.int(-4, 6))));
      rises = vals.slice(1).map((v, i) => v - vals[i]);
    } while (new Set(vals).size < 4 || rises.filter((r) => r === Math.max(...rises)).length > 1 || Math.max(...rises) <= 0);
    const labels = DAYS.map((d) => `星期${d}`);
    const chart = (o = {}) => lineChart(DAYS.map((d) => `週${d}`), vals, { step: 2, min: 14, unit: '度', ...o });
    const intro = '天天每天中午都會飛到冒險灣上空，記錄當天的氣溫，再畫成下面的折線圖。';
    const show = async (S, idxs) => {
      const el = S.html(chart({ width: 330 }), 'clock-stage');
      const pts = [...el.querySelectorAll('.lp')];
      for (const i of idxs) {
        pts[i].setAttribute('fill', '#e53935');
        pts[i].setAttribute('r', '7');
        sfx('tick', i);
        await S.say(`${labels[i]}的點在 ${vals[i]}${vals[i] % 2 ? '，在兩條格線中間' : ''}，是 ${vals[i]} 度。`, 100);
      }
    };
    if (form === 'read') {
      const i = rng.int(0, 4);
      return {
        text: `${intro}縱軸每一格代表 2 度。${labels[i]}中午的氣溫是幾度？`,
        visual: chart(),
        choices: numChoices(rng, vals[i], [vals[i] + 1, vals[i] - 1, vals[i] + 2, vals[i] - 2], { min: 1, max: 60, unit: ' 度' }),
        answer: String(vals[i]),
        hint: '找到那一天的點，往左對到縱軸。一格是 2 度，在格線中間就是多 1 度。',
        explain: `${labels[i]}的點對到 ${vals[i]} 度。`,
        async anim(S) { await show(S, [i]); await S.eq(`${vals[i]} 度`); },
      };
    }
    if (form === 'diff') {
      let i, j;
      do { [i, j] = rng.sample([0, 1, 2, 3, 4], 2); } while (vals[i] === vals[j]);
      const hi = vals[i] > vals[j] ? i : j, lo = hi === i ? j : i;
      const ans = vals[hi] - vals[lo];
      return {
        text: `${intro}${labels[hi]}比${labels[lo]}的氣溫高了幾度？`,
        visual: chart(),
        choices: numChoices(rng, ans, [ans + 1, ans + 2, vals[hi] + vals[lo] > 60 ? ans + 3 : ans * 2, ans - 1], { min: 1, max: 60, unit: ' 度' }),
        answer: String(ans),
        hint: '先讀出兩天的氣溫，再相減。',
        explain: `${labels[hi]} ${vals[hi]} 度，${labels[lo]} ${vals[lo]} 度，${vals[hi]} − ${vals[lo]} = ${ans} 度。`,
        async anim(S) { await show(S, [hi, lo]); await S.eq(`${vals[hi]} − ${vals[lo]} = ${ans}`); },
      };
    }
    const mr = Math.max(...rises), k = rises.indexOf(mr);
    const P = (i) => `${labels[i]}到${labels[i + 1]}`;
    return {
      text: `${intro}萊德問：「哪兩天之間，氣溫上升得最多？」`,
      visual: chart(),
      choices: mixChoices(rng, lab(P(k)), rng.shuffle([0, 1, 2, 3].filter((i) => i !== k)).map((i) => lab(P(i)))),
      answer: P(k),
      hint: '折線往上、而且最陡的那一段，就是上升最多的。',
      explain: `${P(k)}從 ${vals[k]} 度升到 ${vals[k + 1]} 度，上升了 ${mr} 度，是最多的。`,
      async anim(S) {
        const el = S.html(chart({ width: 330 }), 'clock-stage');
        await S.say('看折線的每一段：往上就是上升，越陡上升越多。');
        const svg = el.querySelector('svg');
        const pts = [...el.querySelectorAll('.lp')];
        const [x1, y1, x2, y2] = [pts[k].getAttribute('cx'), pts[k].getAttribute('cy'), pts[k + 1].getAttribute('cx'), pts[k + 1].getAttribute('cy')];
        svg.insertAdjacentHTML('beforeend', `<line class="pop" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1565c0" stroke-width="6" stroke-linecap="round"/>`);
        sfx('ding');
        await S.say(`${P(k)}這一段最陡：從 ${vals[k]} 度到 ${vals[k + 1]} 度。`);
        await S.eq(`${vals[k + 1]} − ${vals[k]} = ${mr}`);
      },
    };
  },
};

// ⑩ 時間的計算
const hm = (h, m) => (m ? `${h} 小時 ${m} 分鐘` : `${h} 小時`);
const timeT = {
  id: '4b-time',
  name: '時間的計算',
  gen(rng) {
    const form = rng.pick(['mul', 'day', 'cross']);
    if (form === 'mul') {
      const m = rng.pick([25, 35, 40, 45, 50, 55]), k = rng.int(3, 7);
      const t = m * k, h = Math.floor(t / 60), mm = t % 60;
      if (!mm) return timeT.gen(rng);
      const right = hm(h, mm);
      return {
        text: `路馬每天下午都會在海灣練習游泳 ${m} 分鐘，這個星期他一共練習了 ${k} 天。路馬這個星期一共練習了幾小時幾分鐘？`,
        visual: '',
        choices: mixChoices(rng, lab(right), [hm(Math.floor(t / 100), t % 100), hm(h + 1, mm), hm(h, (mm + 10) % 60 || 5), `${t} 小時`, hm(h - 1 > 0 ? h - 1 : h + 2, mm)].filter((x) => x !== right).map((x) => lab(x))),
        answer: right,
        hint: `先算一共幾分鐘：${m} × ${k}。再想 60 分鐘是 1 小時。`,
        explain: `${m} × ${k} = ${t} 分鐘，${t} 分鐘 = ${right}。`,
        anim: (S) => animSteps(S, [
          { say: '先算一共幾分鐘：', eq: `${m} × ${k} = ${t}` },
          { say: `60 分鐘是 1 小時。${t} 裡有 ${h} 個 60：`, eq: `${t} = 60 × ${h} + ${mm}` },
          { say: '換成小時和分鐘：', eq: right },
        ]),
      };
    }
    if (form === 'day') {
      const d = rng.int(1, 4), h = rng.int(2, 20);
      const ans = d * 24 + h;
      return {
        text: `天天這次去雪山執行救援任務，從出發到回到總部，一共花了 ${d} 天 ${h} 小時。萊德要寫任務紀錄，只能用「小時」來寫。這次任務一共是幾小時？`,
        visual: '',
        choices: numChoices(rng, ans, [d * 12 + h, d * 60 + h, d + h, d * 10 + h], { min: 1, max: 999, unit: ' 小時' }),
        answer: String(ans),
        hint: '1 天 = 24 小時。',
        explain: `${d} 天 = 24 × ${d} = ${d * 24} 小時，${d * 24} + ${h} = ${ans} 小時。`,
        anim: (S) => animSteps(S, [
          { say: '1 天有 24 小時：', eq: `24 × ${d} = ${d * 24}` },
          { say: `再加上 ${h} 小時：`, eq: `${d * 24} + ${h} = ${ans}` },
        ], `一共是 ${ans} 小時。`),
      };
    }
    const H = rng.int(19, 23), M = rng.pick([10, 20, 30, 40, 45, 50]);
    let dh, dm, e;
    do { dh = rng.int(2, 8); dm = rng.pick([15, 20, 30, 35, 40, 50]); e = H * 60 + M + dh * 60 + dm; } while (e < 24 * 60 + 10 || e >= 30 * 60);
    const fh = Math.floor(e / 60) - 24, fm = e % 60;
    const T = (h, m) => `隔天 ${h} 時 ${m} 分`;
    const right = T(fh, fm);
    const noCarry = T(fh >= 1 ? fh - 1 : fh + 3, fm);
    return {
      text: `晚上 ${H} 時 ${M} 分（24 時制），毛毛接到鄰鎮的求救電話，馬上開著消防車出發。他一共花了 ${dh} 小時 ${dm} 分鐘救火，然後回到總部。毛毛回到總部時，是幾時幾分？`,
      visual: '',
      choices: mixChoices(rng, lab(right), [`${H + dh + (M + dm >= 60 ? 1 : 0)} 時 ${fm} 分`, noCarry, T(fh, (fm + 30) % 60), T(fh + 2, fm), T(fh, fm === 0 ? 10 : 0)].filter((x) => x !== right).map((x) => lab(x))),
      answer: right,
      hint: '先把時和時相加、分和分相加；分超過 60 要進 1 小時；時超過 24 就是隔天，要減 24。',
      explain: `${H} 時 ${M} 分 + ${dh} 小時 ${dm} 分 = ${H + dh + (M + dm >= 60 ? 1 : 0)} 時 ${fm} 分，超過 24 時，減 24，是${right}。`,
      anim: (S) => animSteps(S, [
        { say: '時加時，分加分：', eq: `${H} 時 ${M} 分 + ${dh} 小時 ${dm} 分 = ${H + dh} 時 ${M + dm} 分` },
        ...(M + dm >= 60 ? [{ say: '60 分鐘是 1 小時，進位：', eq: `${H + dh} 時 ${M + dm} 分 = ${H + dh + 1} 時 ${fm} 分` }] : []),
        { say: '一天只有 24 小時，超過 24 時就是隔天，要減掉 24：', eq: `${H + dh + (M + dm >= 60 ? 1 : 0)} − 24 = ${fh}` },
      ], `毛毛在${right}回到總部。`),
    };
  },
};

export default [decimal2, decAddSub, decMul, fracMul, perpPar, quadT, areaT, volumeT, lineT, timeT];
