// 一年級上學期：10 種題型
import { numChoices, mixChoices, lab, nm, KITS, PUPS, CAST, scene, pairOf } from '../core.js';
import { icon, badge, scatter, scatterSpots, itemRow, shape, SHAPE_NAME, solid, SOLIDS, tensOnes } from '../art.js';
import { animChain, animAddUnknown, animSubUnknown, animStartUnknown, animCompare, sceneText } from '../story.js';
import { animTensOnes, numStrip } from '../shared.js';

const U = (k) => KITS[k].unit;
const N = (k) => KITS[k].noun;
const qty = (n, k) => `${n} ${U(k)}${N(k)}`;

// ① 數一數
const count = {
  id: '1a-count',
  name: '數一數',
  gen(rng) {
    const kinds = ['bone', 'cone', 'shell', 'egg', 'apple', 'bottle', 'balloon', 'rock'];
    const [k1, k2] = rng.sample(kinds, 2);
    const n = rng.int(5, 10);
    const m = rng.chance(0.8) ? rng.int(3, Math.min(8, 22 - n)) : 0;
    const spots = scatterSpots(rng, n + m, 6, 4);
    const flags = rng.shuffle([...Array(n).fill(1), ...Array(m).fill(0)]);
    const list = spots.map((p, i) => ({ ...p, t: flags[i], html: icon(flags[i] ? k1 : k2, { ci: i % 5 }) }));
    const place = rng.pick(['古威市長的市集裡擺了好多東西。', '萊德把找到的東西都放在瞭望塔的桌上。', '灰灰的回收車裡裝了好多東西。']);
    const traps = m ? [n + m, m, n - 1] : [n - 1, n + 1];
    return {
      text: `${place}數一數，有幾${U(k1)}${N(k1)}？`,
      visual: scatter(list),
      choices: numChoices(rng, n, traps, { min: 1, max: 20 }),
      answer: String(n),
      hint: m ? `只數${N(k1)}，其他的不要數喔！數過的用手指點一下，才不會重複。` : '數過的用手指點一下，才不會重複或漏掉。',
      explain: `一共有 ${n} ${U(k1)}${N(k1)}。`,
      async anim(S) {
        const el = S.html(scatter(list), 'stage-scatter');
        const spans = [...el.querySelectorAll('.sc')];
        if (m) {
          await S.say(`我們只要數${N(k1)}，其他的先變淡。`);
          spans.forEach((s, i) => !list[i].t && s.classList.add('dim'));
          await S.wait(400);
        }
        await S.say('從上面一排開始，由左到右，一個一個數：', 100);
        const order = spans.map((s, i) => [s, list[i]]).filter(([, l]) => l.t).sort((a, b) => Math.round(a[1].y / 12) - Math.round(b[1].y / 12) || a[1].x - b[1].x);
        await S.count(order.map((o) => o[0]));
        await S.eq(`一共 ${n} ${U(k1)}`);
        await S.say(`所以有 ${n} ${U(k1)}${N(k1)}。`);
      },
    };
  },
};

// ② 數的順序
const order = {
  id: '1a-order',
  name: '數的順序',
  gen(rng) {
    const k = rng.int(5, 7);
    const line = rng.sample([...PUPS, 'chickaletta'], k);
    const intro = '大家排隊等古威市長發獎牌，隊伍的前面在左邊。';
    const visual = `<div class="lineup"><div class="front">⬅ 隊伍前面</div><div class="row">${line.map((p) => badge(p)).join('')}</div></div>`;
    const form = rng.pick(['nth', 'fromBack', 'before', 'between']);
    let text, choices, answer, hint, explain, run;
    if (form === 'nth') {
      const p = rng.int(2, k - 1);
      const who = line[p - 1];
      text = `${intro}從前面數來，第 ${p} 個是誰？`;
      const wrongs = [line[k - p], line[p - 2], line[p], ...line].filter((x) => x !== who).map((x) => lab(nm(x)));
      choices = mixChoices(rng, lab(nm(who)), wrongs);
      answer = nm(who);
      hint = '前面在左邊，從最左邊開始數：第 1、第 2……';
      explain = `從左邊數到第 ${p} 個，是${nm(who)}。`;
      run = async (S, bs) => {
        await S.say('隊伍前面在左邊，從左邊開始數：', 100);
        await S.count(bs.slice(0, p), { stagger: 500 });
        S.mark([bs[p - 1]]);
        await S.say(`第 ${p} 個是${nm(who)}。`);
      };
    } else if (form === 'fromBack') {
      const i = rng.int(1, k - 2);
      const who = line[i];
      const ans = k - i;
      text = `${intro}從後面數來，${nm(who)}排第幾個？`;
      choices = numChoices(rng, ans, [i + 1, ans + 1, ans - 1], { min: 1, max: k });
      answer = String(ans);
      hint = '後面在右邊喔！要從最右邊開始數。';
      explain = `從右邊數過來，${nm(who)}排第 ${ans} 個。`;
      run = async (S, bs) => {
        await S.say('隊伍的後面在右邊，所以從右邊開始數：', 100);
        await S.count(bs.slice(i).reverse(), { stagger: 500 });
        S.mark([bs[i]]);
        await S.say(`${nm(who)}從後面數來是第 ${ans} 個。`);
      };
    } else if (form === 'before') {
      const i = rng.int(2, k - 2);
      const who = line[i];
      text = `${intro}${nm(who)}的前面有幾位？`;
      choices = numChoices(rng, i, [i + 1, k - i - 1, i - 1], { min: 0, max: k });
      answer = String(i);
      hint = `是問「前面有幾位」，${nm(who)}自己不要算進去喔！`;
      explain = `${nm(who)}排第 ${i + 1} 個，前面有 ${i} 位。`;
      run = async (S, bs) => {
        S.mark([bs[i]], 'hl2');
        await S.say(`先找到${nm(who)}，${CAST[who].he}自己不要數。`);
        await S.say('數一數左邊的：', 100);
        await S.count(bs.slice(0, i), { stagger: 500 });
        await S.say(`${nm(who)}的前面有 ${i} 位。`);
      };
    } else {
      let i = rng.int(0, k - 3);
      let j = rng.int(i + 2, k - 1);
      const d = j - i - 1;
      text = `${intro}${nm(line[i])}和${nm(line[j])}的中間有幾位？`;
      choices = numChoices(rng, d, [d + 1, d + 2, j - i], { min: 0, max: k });
      answer = String(d);
      hint = '只數夾在他們兩個中間的，兩頭的不要算。';
      explain = `${nm(line[i])}和${nm(line[j])}中間有 ${d} 位。`;
      run = async (S, bs) => {
        S.mark([bs[i], bs[j]], 'hl2');
        await S.say(`先找到${nm(line[i])}和${nm(line[j])}，他們自己不算。`);
        await S.count(bs.slice(i + 1, j), { stagger: 500 });
        await S.say(`中間有 ${d} 位。`);
      };
    }
    return {
      text, visual, choices, answer, hint, explain,
      async anim(S) {
        const el = S.html(visual);
        await run(S, [...el.querySelectorAll('.badge')]);
      },
    };
  },
};

// ③ 比多少
const compare = {
  id: '1a-compare',
  name: '比多少',
  gen(rng) {
    const form = rng.pick(['pics', 'pics', 'between', 'most']);
    if (form === 'pics') {
      const { p, q, kit } = pairOf(rng);
      const a = rng.int(5, 10);
      const b = rng.int(Math.max(2, a - 5), a - 1);
      const d = a - b;
      const askLess = rng.chance(0.5);
      const text = askLess ? `${nm(p)}有 ${qty(a, kit)}，${nm(q)}有 ${b} ${U(kit)}。${nm(q)}比${nm(p)}少幾${U(kit)}？` : `${nm(p)}有 ${qty(a, kit)}，${nm(q)}有 ${b} ${U(kit)}。${nm(p)}比${nm(q)}多幾${U(kit)}？`;
      const visual = `<div class="cmp"><div><span class="who">${nm(p)}</span>${itemRow(kit, a)}</div><div><span class="who">${nm(q)}</span><div class="spread">${itemRow(kit, b)}</div></div></div>`;
      return {
        text, visual,
        choices: numChoices(rng, d, [a, b, a + b], { min: 0, max: 20 }),
        answer: String(d),
        hint: '排得比較長不一定比較多！一個對一個配對，看看多出幾個。',
        explain: `一個對一個配對，${nm(p)}多出 ${d} ${U(kit)}，也就是 ${a} − ${b} = ${d}。`,
        anim: (S) => animCompare(S, kit, p, a, q, b, askLess ? `${nm(q)}比${nm(p)}少 {n} ${U(kit)}。` : `${nm(p)}比${nm(q)}多 {n} ${U(kit)}。`),
      };
    }
    if (form === 'between') {
      const lo = rng.int(0, 8);
      const hi = lo + 2;
      const ans = lo + 1;
      return {
        text: `哪一個數比 ${lo} 大，又比 ${hi} 小？`,
        visual: numStrip(0, 10),
        choices: numChoices(rng, ans, [lo, hi, hi + 1, lo - 1], { min: 0, max: 10 }),
        answer: String(ans),
        hint: `要同時「比 ${lo} 大」而且「比 ${hi} 小」，兩個都要對喔。`,
        explain: `${ans} 在 ${lo} 和 ${hi} 的中間，比 ${lo} 大也比 ${hi} 小。`,
        async anim(S) {
          const el = S.html(numStrip(0, 10));
          const cells = [...el.querySelectorAll('.cell')];
          await S.say(`數字越後面越大。先找到 ${lo}。`);
          cells[lo].classList.add('hl2');
          await S.say(`比 ${lo} 大的，在它的右邊。`);
          cells.slice(lo + 1).forEach((c) => c.classList.add('soft'));
          await S.wait(500);
          await S.say(`再找到 ${hi}，比 ${hi} 小的在它的左邊。`);
          cells[hi].classList.add('hl2');
          cells.slice(hi).forEach((c) => c.classList.remove('soft'));
          await S.wait(400);
          cells[ans].classList.add('hl');
          await S.say(`兩邊都符合的，只有 ${ans}。`);
        },
      };
    }
    // most / least
    const who = rng.sample(PUPS, 4);
    const vals = rng.sample([3, 4, 5, 6, 7, 8, 9, 10], 4);
    const kit = rng.pick(['shell', 'bottle', 'rock', 'apple']);
    const most = rng.chance(0.6);
    const idx = vals.indexOf(most ? Math.max(...vals) : Math.min(...vals));
    const verb = { shell: '撿了', bottle: '撿了', rock: '挖到', apple: '採了' }[kit];
    const text = who.map((w, i) => (i === 0 ? `${nm(w)}${verb} ${qty(vals[i], kit)}` : `${nm(w)}${verb} ${vals[i]} ${U(kit)}`)).join('，') + `。誰${verb.replace('了', '').replace('到', '')}得最${most ? '多' : '少'}？`;
    return {
      text,
      visual: `<div class="big-icon">${icon(kit)}</div>`,
      choices: mixChoices(rng, lab(nm(who[idx])), who.map((w) => lab(nm(w)))),
      answer: nm(who[idx]),
      hint: `把 4 個數字拿出來比一比，找最${most ? '大' : '小'}的那一個。`,
      explain: `${vals.join('、')} 裡面最${most ? '大' : '小'}的是 ${vals[idx]}，所以是${nm(who[idx])}。`,
      async anim(S) {
        const rows = [];
        for (let i = 0; i < 4; i++) {
          const b = S.box('', S.el, `${nm(who[i])} ${vals[i]}`);
          S.put(b, kit, vals[i]);
          rows.push(b.parentElement);
        }
        await S.say('把每個人的排成一排，看誰的最長。');
        rows[idx].classList.add('hl-row');
        await S.say(`${nm(who[idx])}有 ${vals[idx]} ${U(kit)}，是最${most ? '多' : '少'}的。`);
      },
    };
  },
};

// ④ 分與合
const split = {
  id: '1a-split',
  name: '分與合',
  gen(rng) {
    const n = rng.int(5, 10);
    const x = rng.int(1, n - 1);
    const y = n - x;
    const form = rng.pick(['plain', 'story', 'story', 'pairs']);
    const kit = 'bone';
    const animSplit = (endText) => async (S) => {
      const all = S.box('wrap');
      await S.say(`先拿出 ${n} 塊狗狗餅乾。`);
      const items = await S.add(all, kit, n, { stagger: 120 });
      const row = S.html('', 'split-row');
      const left = S.box('', row, `${x}`);
      const right = S.box('', row, '?');
      await S.say(`分 ${x} 塊到左邊。`);
      await S.move(items.slice(0, x), left);
      await S.say('剩下的放到右邊，數一數：', 100);
      await S.move(items.slice(x), right);
      all.parentElement.remove();
      await S.count(items.slice(x), { cls: 'g' });
      right.parentElement.querySelector('.slabel').textContent = String(y);
      await S.eq(`${n} 可以分成 ${x} 和 ${y}`);
      await S.say(endText);
    };
    if (form === 'pairs') {
      const right = `${x} 和 ${y}`;
      const wrongs = [
        [x, y + 1], [x + 1, y + 1], [Math.max(1, x - 1), y], [x + 1, y], [x, Math.max(1, y - 1)],
      ].filter(([u, v]) => u + v !== n).map(([u, v]) => lab(`${u} 和 ${v}`));
      return {
        text: `哪兩個數合起來剛好是 ${n}？`,
        visual: `<div class="big-num">${n}</div>`,
        choices: mixChoices(rng, lab(right), rng.shuffle(wrongs)),
        answer: right,
        hint: '每一組都合起來算算看，看哪一組剛好是這個數。',
        explain: `${x} 和 ${y} 合起來是 ${n}。`,
        anim: animSplit(`所以 ${x} 和 ${y} 合起來是 ${n}。`),
      };
    }
    let text;
    if (form === 'plain') text = `${n} 可以分成 ${x} 和幾？`;
    else {
      const [p, q] = rng.sample(PUPS, 2);
      text = `萊德有 ${n} 塊狗狗餅乾，要全部分給${nm(p)}和${nm(q)}。${nm(p)}拿了 ${x} 塊，${nm(q)}可以拿幾塊？`;
    }
    return {
      text,
      visual: form === 'plain' ? `<div class="big-num">${n}</div>` : itemRow(kit, n),
      choices: numChoices(rng, y, [x, n, n + x], { min: 0, max: 20 }),
      answer: String(y),
      hint: `${x} 再加多少才會變成 ${n}？可以用手指頭比比看。`,
      explain: `${n} 可以分成 ${x} 和 ${y}。`,
      anim: animSplit(form === 'plain' ? `${n} 可以分成 ${x} 和 ${y}。` : `所以可以拿 ${y} 塊。`),
    };
  },
};

// ⑤ 10 以內的加法
const add10 = {
  id: '1a-add',
  name: '10 以內的加法',
  gen(rng) {
    const form = rng.pick(['add', 'add', 'addUnknown', 'three']);
    if (form === 'three') {
      const who = rng.sample(PUPS, 3);
      const kit = rng.pick(['shell', 'bottle', 'apple', 'rock']);
      const a = rng.int(1, 4), b = rng.int(1, 4), c = rng.int(1, Math.max(1, 10 - a - b));
      const s = a + b + c;
      const verb = { shell: '撿了', bottle: '撿了', rock: '挖到', apple: '採了' }[kit];
      return {
        text: `${nm(who[0])}${verb} ${qty(a, kit)}，${nm(who[1])}${verb} ${b} ${U(kit)}，${nm(who[2])}${verb} ${c} ${U(kit)}。他們一共${verb.replace('了', '').replace('到', '')}了幾${U(kit)}？`,
        visual: `<div class="big-icon">${icon(kit)}</div>`,
        choices: numChoices(rng, s, [a + b, b + c, a + c], { min: 1, max: 20 }),
        answer: String(s),
        hint: '有三個人喔！三個數都要加進去。',
        explain: `${a} + ${b} + ${c} = ${s}，一共 ${s} ${U(kit)}。`,
        anim: (S) => animChain(S, kit, a, [{ op: '+', n: b, text: `${nm(who[1])}${verb} ${b} ${U(kit)}。` }, { op: '+', n: c, text: `${nm(who[2])}${verb} ${c} ${U(kit)}。` }], { startText: `${nm(who[0])}${verb} ${a} ${U(kit)}。`, endText: `一共 {n} ${U(kit)}。` }),
      };
    }
    const sc = scene(rng);
    const u = U(sc.kit);
    if (form === 'add') {
      const a = rng.int(2, 8), b = rng.int(1, 10 - a), c = a + b;
      return {
        text: sceneText(sc, 'add', { a, b }),
        visual: `<div class="groups">${itemRow(sc.kit, a)}<span class="op">+</span>${itemRow(sc.kit, b)}</div>`,
        choices: numChoices(rng, c, [Math.abs(a - b), a, c + 1], { min: 0, max: 20 }),
        answer: String(c),
        hint: '東西是變多還是變少？變多就要用加的。',
        explain: `${a} + ${b} = ${c}。`,
        anim: (S) => animChain(S, sc.kit, a, [{ op: '+', n: b, text: sc.add.replace('{b}', b) + '。' }], { startText: sc.start.replace('{a}', a) + '。', endText: `一共 {n} ${u}。` }),
      };
    }
    const c = rng.int(6, 10), a = rng.int(2, c - 2), b = c - a;
    return {
      text: sceneText(sc, 'addUnknown', { a, c }),
      visual: `<div class="groups">${itemRow(sc.kit, a)}<span class="op">+</span><span class="qbox">?</span><span class="op">=</span><span class="big-num sm">${c}</span></div>`,
      choices: numChoices(rng, b, [c, a + c, a], { min: 0, max: 20 }),
      answer: String(b),
      hint: `從 ${a} 開始往上數，數到 ${c}，數了幾下就是答案。`,
      explain: `${a} + ${b} = ${c}，所以是 ${b} ${u}。`,
      anim: (S) => animAddUnknown(S, sc.kit, a, c, { startText: sc.start.replace('{a}', a) + '。', midText: `要變成 ${c} ${u}，一個一個加上去：`, endText: `加了 {n} ${u}。` }),
    };
  },
};

// ⑥ 10 以內的減法
const sub10 = {
  id: '1a-sub',
  name: '10 以內的減法',
  gen(rng) {
    const form = rng.pick(['sub', 'sub', 'subUnknown', 'twice']);
    if (form === 'twice') {
      const a = rng.int(6, 10), b = rng.int(1, 3), c = rng.int(1, a - b - 1), r = a - b - c;
      const t = rng.pick([
        { kit: 'egg', text: `咕咕雞的窩裡有 ${a} 顆蛋，韓丁納市長拿走了 ${b} 顆，他的小貓又偷走了 ${c} 顆。窩裡還剩幾顆蛋？`, s1: `韓丁納市長拿走了 ${b} 顆。`, s2: `小貓又偷走了 ${c} 顆。`, st: `窩裡有 ${a} 顆蛋。` },
        { kit: 'bone', text: `小礫有 ${a} 塊狗狗餅乾，早上吃了 ${b} 塊，晚上又吃了 ${c} 塊。小礫還剩幾塊狗狗餅乾？`, s1: `早上吃了 ${b} 塊。`, s2: `晚上又吃了 ${c} 塊。`, st: `小礫有 ${a} 塊狗狗餅乾。` },
        { kit: 'balloon', text: `古威市長有 ${a} 顆氣球，送給小朋友 ${b} 顆，又被風吹走了 ${c} 顆。古威市長還剩幾顆氣球？`, s1: `送給小朋友 ${b} 顆。`, s2: `又被風吹走了 ${c} 顆。`, st: `古威市長有 ${a} 顆氣球。` },
      ]);
      return {
        text: t.text,
        visual: itemRow(t.kit, a),
        choices: numChoices(rng, r, [a - b, a - c, b + c], { min: 0, max: 10 }),
        answer: String(r),
        hint: '少了兩次喔！兩次都要減掉。',
        explain: `${a} − ${b} − ${c} = ${r}。`,
        anim: (S) => animChain(S, t.kit, a, [{ op: '-', n: b, text: t.s1 }, { op: '-', n: c, text: t.s2 }], { startText: t.st, endText: `還剩 {n} ${U(t.kit)}。` }),
      };
    }
    const sc = scene(rng);
    const u = U(sc.kit);
    if (form === 'sub') {
      const a = rng.int(5, 10), b = rng.int(1, a - 1), r = a - b;
      return {
        text: sceneText(sc, 'sub', { a, b }),
        visual: itemRow(sc.kit, a),
        choices: numChoices(rng, r, [a + b, b, a], { min: 0, max: 20 }),
        answer: String(r),
        hint: '東西是變多還是變少？變少就要用減的。',
        explain: `${a} − ${b} = ${r}。`,
        anim: (S) => animChain(S, sc.kit, a, [{ op: '-', n: b, text: sc.lose.replace('{b}', b) + '。' }], { startText: sc.start.replace('{a}', a) + '。', endText: `還剩 {n} ${u}。` }),
      };
    }
    const a = rng.int(5, 10), r = rng.int(1, a - 2), b = a - r;
    return {
      text: sceneText(sc, 'subUnknown', { a, c: r }),
      visual: `<div class="groups">${itemRow(sc.kit, a)}<span class="op">−</span><span class="qbox">?</span><span class="op">=</span><span class="big-num sm">${r}</span></div>`,
      choices: numChoices(rng, b, [r, a + r, a], { min: 0, max: 20 }),
      answer: String(b),
      hint: `原本 ${a} ${u}，剩下 ${r} ${u}，不見的是幾${u}？`,
      explain: `${a} − ${b} = ${r}，所以是 ${b} ${u}。`,
      anim: (S) => animSubUnknown(S, sc.kit, a, r, { startText: sc.start.replace('{a}', a) + '。', midText: `最後剩下 ${r} ${u}，先留下這 ${r} ${u}：`, endText: `不見的是 {n} ${u}。` }),
    };
  },
};

// ⑦ 加減應用題（選算式、兩步驟、比較型）
const word = {
  id: '1a-word',
  name: '加減應用題',
  gen(rng) {
    const form = rng.pick(['expr', 'two', 'startUnknown', 'compare']);
    const sc = scene(rng);
    const u = U(sc.kit);
    const st = sc.start;
    if (form === 'expr' || form === 'two') {
      const subFirst = rng.chance(0.5);
      let a, b, c, r, text, steps, exprs;
      if (subFirst) {
        a = rng.int(4, 9); b = rng.int(1, a - 1); c = rng.int(1, Math.max(1, 10 - (a - b))); r = a - b + c;
        text = sceneText(sc, 'subAdd', { a, b, c });
        steps = [{ op: '-', n: b, text: sc.lose.replace('{b}', b) + '。' }, { op: '+', n: c, text: '後來' + sc.add.replace('{b}', c) + '。' }];
        exprs = [`${a} − ${b} + ${c}`, `${a} + ${b} − ${c}`, `${a} − ${b} − ${c}`, `${a} + ${b} + ${c}`];
      } else {
        a = rng.int(2, 7); b = rng.int(1, 10 - a); c = rng.int(1, a + b - 1); r = a + b - c;
        text = sceneText(sc, 'addSub', { a, b, c });
        steps = [{ op: '+', n: b, text: sc.add.replace('{b}', b) + '。' }, { op: '-', n: c, text: '後來' + sc.lose.replace('{b}', c) + '。' }];
        exprs = [`${a} + ${b} − ${c}`, `${a} − ${b} + ${c}`, `${a} + ${b} + ${c}`, `${a} − ${b} − ${c}`];
      }
      const anim = (S) => animChain(S, sc.kit, a, steps, { startText: st.replace('{a}', a) + '。', endText: `答案是 {n} ${u}。` });
      if (form === 'expr') {
        return {
          text: `${text}要用哪一個算式來算？`,
          visual: `<div class="big-icon">${icon(sc.kit)}</div>`,
          choices: mixChoices(rng, lab(exprs[0]), exprs.slice(1).map((e) => lab(e))),
          answer: exprs[0],
          hint: '一句一句看：變多的地方用「+」，變少的地方用「−」。',
          explain: `先${subFirst ? '少' : '多'}了 ${b} ${u}，又${subFirst ? '多' : '少'}了 ${c} ${u}，所以是 ${exprs[0]} = ${r}。`,
          anim,
        };
      }
      return {
        text,
        visual: `<div class="big-icon">${icon(sc.kit)}</div>`,
        choices: numChoices(rng, r, [subFirst ? a - b - c : a + b + c, subFirst ? a + b - c : a - b + c, a - b], { min: 0, max: 20 }),
        answer: String(r),
        hint: '有兩個步驟喔！先算第一次變化，再算第二次。',
        explain: `${exprs[0]} = ${r}。`,
        anim,
      };
    }
    if (form === 'startUnknown') {
      const r = rng.int(1, 6), b = rng.int(1, 10 - r), a = r + b;
      return {
        text: sceneText(sc, 'startUnknown', { b, c: r }),
        visual: `<div class="groups"><span class="qbox">?</span><span class="op">−</span><span class="big-num sm">${b}</span><span class="op">=</span><span class="big-num sm">${r}</span></div>`,
        choices: numChoices(rng, a, [Math.abs(r - b), r, b], { min: 0, max: 20 }),
        answer: String(a),
        hint: '原本的比較多！把剩下的和不見的合起來。',
        explain: `剩下的 ${r} ${u}和不見的 ${b} ${u}合起來：${r} + ${b} = ${a}。`,
        anim: (S) => animStartUnknown(S, sc.kit, b, r, { startText: `最後剩下 ${r} ${u}。`, midText: `把不見的 ${b} ${u}放回來。`, endText: `原本有 {n} ${u}。` }),
      };
    }
    // 比較型：誰比誰多/少
    const { p, q, kit } = pairOf(rng);
    const less = rng.chance(0.5);
    const a = rng.int(4, 9);
    const b = less ? rng.int(1, a - 1) : rng.int(1, 10 - a);
    const ans = less ? a - b : a + b;
    return {
      text: `${nm(p)}有 ${qty(a, kit)}，${nm(q)}比${nm(p)}${less ? '少' : '多'} ${b} ${U(kit)}。${nm(q)}有幾${U(kit)}？`,
      visual: `<div class="big-icon">${icon(kit)}</div>`,
      choices: numChoices(rng, ans, [less ? a + b : a - b, a, b], { min: 0, max: 20 }),
      answer: String(ans),
      hint: `${nm(q)}比${nm(p)}${less ? '少' : '多'}，所以${nm(q)}的會比 ${a} ${less ? '少' : '多'}。`,
      explain: `${a} ${less ? '−' : '+'} ${b} = ${ans}，${nm(q)}有 ${ans} ${U(kit)}。`,
      async anim(S) {
        const r1 = S.box('', S.el, nm(p));
        await S.say(`${nm(p)}有 ${a} ${U(kit)}。`);
        await S.add(r1, kit, a, { stagger: 120 });
        const r2 = S.box('', S.el, nm(q));
        await S.say(`${nm(q)}先拿一樣多的 ${a} ${U(kit)}……`);
        const B = await S.add(r2, kit, a, { stagger: 100 });
        if (less) {
          await S.say(`但是${nm(q)}比較少，少了 ${b} ${U(kit)}，劃掉 ${b} ${U(kit)}。`);
          await S.cross(B.slice(a - b));
          await S.count(B.slice(0, a - b));
        } else {
          await S.say(`但是${nm(q)}比較多，多了 ${b} ${U(kit)}，再加 ${b} ${U(kit)}。`);
          const more = await S.add(r2, kit, b, { cls: 'new' });
          await S.count([...B, ...more], { stagger: 260 });
        }
        await S.eq(`${a} ${less ? '−' : '+'} ${b} = ${ans}`);
        await S.say(`${nm(q)}有 ${ans} ${U(kit)}。`);
      },
    };
  },
};

// ⑧ 認識形狀
const COLORS = ['#ef5350', '#42a5f5', '#66bb6a', '#ffca28', '#ab47bc', '#ff7043'];
const CORNERS = { triangle: [[20, 2], [38, 36], [2, 36]], square: [[4, 4], [36, 4], [36, 36], [4, 36]], rect: [[2, 10], [38, 10], [38, 30], [2, 30]], circle: [] };
const shapes = {
  id: '1a-shape',
  name: '認識形狀',
  gen(rng) {
    const form = rng.pick(['count', 'count', 'corner', 'solid']);
    if (form === 'count') {
      const target = rng.pick(['triangle', 'circle', 'square']);
      const others = ['triangle', 'circle', 'square', 'rect'].filter((t) => t !== target);
      const n = rng.int(3, 6);
      const m = rng.int(4, 7);
      const spots = scatterSpots(rng, n + m, 5, 3);
      const types = rng.shuffle([...Array(n).fill(target), ...Array.from({ length: m }, () => rng.pick(others))]);
      const list = spots.map((p, i) => {
        const t = types[i];
        let rot = 0;
        if (t === 'square') rot = rng.pick([0, 0, 45, 20]);
        if (t === 'triangle') rot = rng.pick([0, 0, 180, 90, 30]);
        if (t === 'rect') rot = rng.pick([0, 90, 30]);
        return { ...p, t, rot, html: shape(t, { color: rng.pick(COLORS), size: rng.int(38, 54) }) };
      });
      const other = types.find((t) => t !== target);
      const otherN = types.filter((t) => t === other).length;
      return {
        text: `天天從直升機上往下看，看到好多形狀。數一數，有幾個${SHAPE_NAME[target]}？`,
        visual: scatter(list, 'shapes'),
        choices: numChoices(rng, n, [otherN, n + m, n + 1, n - 1], { min: 0, max: 15 }),
        answer: String(n),
        hint: target === 'square' ? '歪歪的、轉過去的也算！正方形四條邊都一樣長。' : target === 'triangle' ? '轉過去、倒過來的三角形也要算喔！' : '圓形沒有角，圓圓的才算。',
        explain: `一共有 ${n} 個${SHAPE_NAME[target]}。`,
        async anim(S) {
          const el = S.html(scatter(list, 'shapes'), 'stage-scatter');
          const spans = [...el.querySelectorAll('.sc')];
          await S.say(`只看${SHAPE_NAME[target]}，其他的先變淡。`);
          spans.forEach((s, i) => list[i].t !== target && s.classList.add('dim'));
          const tilted = spans.filter((s, i) => list[i].t === target && list[i].rot);
          if (tilted.length) {
            await S.say('有些是歪的，轉一轉看看，還是一樣的形狀喔！');
            tilted.forEach((s) => (s.style.transform = 'translate(-50%,-50%) rotate(0deg)'));
            await S.wait(900);
          }
          await S.count(spans.filter((s, i) => list[i].t === target), { stagger: 480 });
          await S.say(`一共有 ${n} 個${SHAPE_NAME[target]}。`);
        },
      };
    }
    if (form === 'corner') {
      const qs = [
        { q: '哪一個形狀有 3 個角？', a: 'triangle' },
        { q: '哪一個形狀沒有角？', a: 'circle' },
        { q: '哪一個形狀有 4 個角，而且 4 條邊都一樣長？', a: 'square' },
        { q: '哪一個形狀有 4 個角，但是有 2 條邊比較長？', a: 'rect' },
      ];
      const { q, a } = rng.pick(qs);
      const all = ['triangle', 'circle', 'square', 'rect'];
      const rots = { triangle: rng.pick([0, 180, 25]), circle: 0, square: rng.pick([0, 45]), rect: rng.pick([0, 90]) };
      const cols = rng.shuffle(COLORS);
      const mk = (t, i) => lab(SHAPE_NAME[t], shape(t, { color: cols[i], size: 64, rot: rots[t] }));
      return {
        text: q,
        visual: '',
        choices: mixChoices(rng, mk(a, 0), all.filter((t) => t !== a).map((t, i) => mk(t, i + 1))),
        answer: SHAPE_NAME[a],
        hint: '用手指摸摸每個形狀的角，數一數有幾個角、邊一不一樣長。',
        explain: `答案是${SHAPE_NAME[a]}。${{ triangle: '三角形有 3 個角、3 條邊。', circle: '圓形圓圓的，沒有角。', square: '正方形有 4 個角，4 條邊一樣長。', rect: '長方形有 4 個角，2 條長邊、2 條短邊。' }[a]}`,
        async anim(S) {
          const row = S.html('', 'shape-row');
          const cells = all.map((t, i) => {
            const c = S.node('div', 'shape-cell', `<svg viewBox="-2 -2 44 44" width="90" height="90"><g fill="${COLORS[i]}" stroke="rgba(0,0,0,.45)" stroke-width="1.6">${shape(t).match(/<g[^>]*>([\s\S]*)<\/g>/)[1]}</g></svg><p>${SHAPE_NAME[t]}</p>`, row);
            return [t, c];
          });
          await S.say('我們來數一數每個形狀有幾個角。');
          for (const [t, c] of cells) {
            const svg = c.querySelector('svg');
            if (!CORNERS[t].length) {
              c.querySelector('p').textContent = '圓形：0 個角';
              await S.say('圓形摸起來圓圓的，沒有角。', 100);
              continue;
            }
            let k = 0;
            for (const [x, y] of CORNERS[t]) {
              k++;
              svg.insertAdjacentHTML('beforeend', `<circle cx="${x}" cy="${y}" r="3.5" fill="#fff" stroke="#e53935" stroke-width="2"/><text x="${x}" y="${y - 5}" font-size="7" text-anchor="middle" fill="#e53935" font-weight="900">${k}</text>`);
              await S.wait(320);
            }
            c.querySelector('p').textContent = `${SHAPE_NAME[t]}：${k} 個角`;
            await S.wait(300);
          }
          cells.find(([t]) => t === a)[1].classList.add('hl-row');
          await S.say(`所以答案是${SHAPE_NAME[a]}。`);
        },
      };
    }
    // 立體
    const qs = [
      { q: '小礫要把東西放在斜坡上。哪一個東西怎麼放都會滾下去？', a: 'ball', opts: ['ball', 'can', 'box', 'prism'], why: '球每一面都是圓圓的，怎麼放都會滾。罐子站著放就不會滾。' },
      { q: '灰灰想疊高高。哪一個東西怎麼放都不會滾？', a: 'box', opts: ['ball', 'can', 'box', 'conesolid'], why: '箱子每一面都是平平的，怎麼放都不會滾。罐子和甜筒躺下來會滾。' },
      { q: '天天要描出一個圓形。用哪一個東西的底部描一圈，可以畫出圓形？', a: 'can', opts: ['ball', 'can', 'box', 'prism'], why: '罐子的底部是平平的圓形，描下來就是圓形。球沒有平平的面，描不出來。' },
      { q: '路馬要描出一個三角形。用哪一個東西描下來，可以畫出三角形？', a: 'prism', opts: ['ball', 'can', 'box', 'prism'], why: '三角積木的兩頭是三角形，描下來就是三角形。' },
    ];
    const t = rng.pick(qs);
    const mk = (k) => lab(SOLIDS[k].name, `${solid(k, 64)}<span class="cap">${SOLIDS[k].name}</span>`);
    return {
      text: t.q,
      visual: '',
      choices: mixChoices(rng, mk(t.a), t.opts.filter((k) => k !== t.a).map(mk)),
      answer: SOLIDS[t.a].name,
      hint: '想一想每個東西的面：是平平的，還是圓圓的？',
      explain: t.why,
      async anim(S) {
        const row = S.html('', 'shape-row');
        const cells = t.opts.map((k) => [k, S.node('div', 'shape-cell', `${solid(k, 80)}<p>${SOLIDS[k].name}</p>`, row)]);
        await S.say('一個一個看看。');
        for (const [k, c] of cells) {
          c.classList.add('hl-soft');
          const rolls = k === 'ball' || k === 'can' || k === 'conesolid';
          if (t.a === 'ball' || t.a === 'box') {
            c.querySelector('svg').classList.add(k === 'ball' ? 'rolling' : rolls ? 'wobble' : 'still');
            await S.say({ ball: '球怎麼放都會滾。', can: '罐子站著不會滾，躺下來會滾。', box: '箱子每一面都平平的，不會滾。', prism: '三角積木的面都是平的，不會滾。', conesolid: '甜筒躺下來會轉圈圈滾。' }[k], 150);
          } else {
            await S.say({ ball: '球沒有平平的面，描不出形狀。', can: '罐子的底部是圓形。', box: '箱子的面是正方形。', prism: '三角積木的兩頭是三角形。' }[k], 150);
          }
          c.classList.remove('hl-soft');
        }
        cells.find(([k]) => k === t.a)[1].classList.add('hl-row');
        await S.say(`答案是${SOLIDS[t.a].name}。`);
      },
    };
  },
};

// ⑨ 比長短
const ROPE = [
  { name: '紅色', c: '#ef5350' },
  { name: '藍色', c: '#42a5f5' },
  { name: '綠色', c: '#66bb6a' },
  { name: '黃色', c: '#ffca28' },
];
const ropeHTML = (ropes, total, aligned = false) =>
  `<div class="ropes" style="--total:${total}">${ropes
    .map((r, i) => `<div class="rope-line"><div class="rope" data-i="${i}" style="left:${((aligned ? 0 : r.off) / total) * 100}%;width:${(r.len / total) * 100}%;background:${ROPE[i].c}"></div></div>`)
    .join('')}</div>`;
const length = {
  id: '1a-length',
  name: '比長短',
  gen(rng) {
    const form = rng.pick(['longest', 'longest', 'grid', 'logic']);
    if (form === 'longest') {
      const lens = rng.sample([4, 5, 6, 7, 8, 9, 10], 4);
      const longest = rng.chance(0.65);
      const idx = lens.indexOf(longest ? Math.max(...lens) : Math.min(...lens));
      let offs;
      // 故意讓「尾巴最靠右／最靠左」的不是答案
      for (let tries = 0; tries < 50; tries++) {
        offs = lens.map(() => rng.int(0, 5));
        const ends = lens.map((l, i) => l + offs[i]);
        const ext = longest ? ends.indexOf(Math.max(...ends)) : offs.indexOf(Math.max(...offs));
        if (ext !== idx) break;
      }
      const ropes = lens.map((len, i) => ({ len, off: offs[i] }));
      const total = Math.max(...ropes.map((r) => r.len + r.off));
      const mk = (i) => lab(ROPE[i].name, `<span class="swatch" style="background:${ROPE[i].c}"></span>${ROPE[i].name}`);
      return {
        text: `阿奇用繩子圍住危險的地方。哪一條繩子最${longest ? '長' : '短'}？`,
        visual: ropeHTML(ropes, total),
        choices: mixChoices(rng, mk(idx), [0, 1, 2, 3].filter((i) => i !== idx).map(mk)),
        answer: ROPE[idx].name,
        hint: '小心！繩子的頭沒有對齊。要比長短，要先把一頭對齊喔。',
        explain: `把左邊對齊以後，${ROPE[idx].name}的繩子最${longest ? '長' : '短'}。`,
        async anim(S) {
          const el = S.html(ropeHTML(ropes, total));
          const rs = [...el.querySelectorAll('.rope')];
          await S.say('繩子的頭沒有對齊，這樣不能直接比。');
          await S.say('先把每一條的左邊對齊！', 0);
          rs.forEach((r) => (r.style.left = '0%'));
          await S.wait(1000);
          rs.forEach((r, i) => i !== idx && r.classList.add('dim'));
          rs[idx].classList.add('hl-rope');
          await S.say(`對齊以後就看得出來：${ROPE[idx].name}的最${longest ? '長' : '短'}。`);
        },
      };
    }
    if (form === 'grid') {
      const a = rng.int(5, 10), b = rng.int(2, a - 1), d = a - b;
      const [p, q] = rng.sample(PUPS, 2);
      const g = (n, c) => `<div class="grid-rope">${Array.from({ length: n }, () => `<i style="background:${c}"></i>`).join('')}</div>`;
      const vis = `<div class="cmp"><div><span class="who">${nm(p)}</span>${g(a, ROPE[0].c)}</div><div><span class="who">${nm(q)}</span>${g(b, ROPE[1].c)}</div></div>`;
      return {
        text: `${nm(p)}和${nm(q)}各有一條緞帶，一格一格量。${nm(p)}的緞帶比${nm(q)}的長幾格？`,
        visual: vis,
        choices: numChoices(rng, d, [a, b, a + b], { min: 0, max: 20 }),
        answer: String(d),
        hint: '先數一數兩條各有幾格，再看長的多出幾格。',
        explain: `${nm(p)}的 ${a} 格，${nm(q)}的 ${b} 格，${a} − ${b} = ${d}，長 ${d} 格。`,
        async anim(S) {
          const el = S.html(vis);
          const [ga, gb] = [...el.querySelectorAll('.grid-rope')].map((x) => [...x.children]);
          await S.say(`${nm(p)}的緞帶，數一數有幾格：`, 100);
          await S.count(ga, { stagger: 250 });
          await S.say(`${nm(q)}的緞帶有幾格：`, 100);
          await S.count(gb, { stagger: 250 });
          S.clearNums(ga);
          S.mark(ga.slice(b));
          await S.say('上下對齊，多出來的這幾格：', 100);
          await S.count(ga.slice(b), { cls: 'g' });
          await S.eq(`${a} − ${b} = ${d}`);
          await S.say(`${nm(p)}的緞帶比${nm(q)}的長 ${d} 格。`);
        },
      };
    }
    // 間接比較
    const who = rng.sample(PUPS, 3); // 由長到短
    const askLong = rng.chance(0.5);
    const ans = askLong ? who[0] : who[2];
    const pairs = rng.chance(0.5)
      ? `${nm(who[0])}的風箏線比${nm(who[1])}的長，${nm(who[1])}的風箏線比${nm(who[2])}的長。`
      : `${nm(who[1])}的風箏線比${nm(who[0])}的短，${nm(who[2])}的風箏線比${nm(who[1])}的短。`;
    return {
      text: `${pairs}誰的風箏線最${askLong ? '長' : '短'}？`,
      visual: `<div class="big-icon">${icon('kite')}</div>`,
      choices: mixChoices(rng, lab(nm(ans)), [...who.filter((w) => w !== ans).map((w) => lab(nm(w))), lab('一樣長')]),
      answer: nm(ans),
      hint: '把三條線照長短排一排：哪一條比較長、哪一條比較短？',
      explain: `由長到短是：${who.map(nm).join('、')}，所以最${askLong ? '長' : '短'}的是${nm(ans)}。`,
      async anim(S) {
        const wrap = S.html('', 'bars');
        const lens = [92, 64, 38];
        const mk = (i) => S.node('div', 'bar-line', `<span class="who">${nm(who[i])}</span><div class="bar pop" style="width:${lens[i]}%;background:${ROPE[i].c}"></div>`, wrap);
        await S.say(`${nm(who[0])}的比${nm(who[1])}的長。`);
        const b0 = mk(0), b1 = mk(1);
        await S.wait(400);
        await S.say(`${nm(who[1])}的又比${nm(who[2])}的長。`);
        const b2 = mk(2);
        await S.wait(400);
        const tgt = askLong ? b0 : b2;
        tgt.classList.add('hl-row');
        await S.say(`排好以後就知道，最${askLong ? '長' : '短'}的是${nm(ans)}。`);
      },
    };
  },
};

// ⑩ 30 以內的數
const num30 = {
  id: '1a-num30',
  name: '30 以內的數',
  gen(rng) {
    const form = rng.pick(['blocks', 'pack', 'parts', 'next']);
    let t = rng.int(1, 2), o = rng.int(1, 9);
    if (o === t) o = (o % 9) + 1;
    const n = t * 10 + o;
    const rev = o * 10 + t;
    if (form === 'blocks') {
      return {
        text: '萊德用積木排了好多，一條是 10 個。一共有幾個積木？',
        visual: tensOnes(t, o),
        choices: numChoices(rng, n, [rev, t + o, n + 10, n - 1], { min: 1, max: 99 }),
        answer: String(n),
        hint: '一條是 10 個！先數長條：10、20……再接著數一個一個的。',
        explain: `${t} 條是 ${t * 10}，再加 ${o} 個，是 ${n}。`,
        anim: (S) => animTensOnes(S, t, o, { outro: `一共有 ${n} 個積木。` }),
      };
    }
    if (form === 'pack') {
      const swap = rng.chance(0.5);
      return {
        text: swap ? `小礫把狗狗餅乾 10 塊裝成一包。他有 ${o} 塊沒裝的，還有 ${t} 包。小礫一共有幾塊狗狗餅乾？` : `小礫把狗狗餅乾 10 塊裝成一包。他有 ${t} 包，還有 ${o} 塊沒裝的。小礫一共有幾塊狗狗餅乾？`,
        visual: `<div class="big-icon">${icon('bone')}</div>`,
        choices: numChoices(rng, n, [rev, t + o, n - 10], { min: 1, max: 99 }),
        answer: String(n),
        hint: '一包是 10 塊喔！包數是「十位」，沒裝的是「個位」。',
        explain: `${t} 包是 ${t} 個十，${o} 塊是 ${o} 個一，合起來是 ${n}。`,
        anim: (S) => animTensOnes(S, t, o, { intro: `一包 10 塊就像一條長條，${t} 包是 ${t} 條。`, outro: `一共有 ${n} 塊狗狗餅乾。` }),
      };
    }
    if (form === 'parts') {
      const right = `${t} 個十和 ${o} 個一`;
      const wrongs = [`${o} 個十和 ${t} 個一`, `${t} 個十和 ${o + 1} 個一`, `${t + 1} 個十和 ${o} 個一`, `${n} 個十`, `${t} 個十和 ${Math.max(0, o - 1)} 個一`].map((s) => lab(s));
      return {
        text: `${n} 是幾個十和幾個一？`,
        visual: `<div class="big-num">${n}</div>`,
        choices: mixChoices(rng, lab(right), wrongs),
        answer: right,
        hint: `左邊的數字是「十位」，右邊的數字是「個位」。`,
        explain: `${n} 的十位是 ${t}、個位是 ${o}，所以是 ${right}。`,
        anim: (S) => animTensOnes(S, t, o, { intro: `${n}：左邊的 ${t} 是十位，右邊的 ${o} 是個位。` }),
      };
    }
    // 前後的數，特別挑跨十的
    const base = rng.pick([9, 10, 19, 20, 29, 11, 21, rng.int(12, 28)]);
    const dir = rng.pick(['more', 'less', 'after', 'before']);
    const ans = dir === 'more' || dir === 'after' ? base + 1 : base - 1;
    const q = { more: `比 ${base} 多 1 是多少？`, less: `比 ${base} 少 1 是多少？`, after: `從 1 開始數，${base} 的下一個數是多少？`, before: `從 1 開始數，${base} 的前一個數是多少？` }[dir];
    return {
      text: `古威市長在發號碼牌。${q}`,
      visual: numStrip(Math.max(0, base - 3), base + 3, { blanks: [ans] }),
      choices: numChoices(rng, ans, [dir === 'more' || dir === 'after' ? base - 1 : base + 1, base, ans + 10, ans - 10], { min: 0, max: 40 }),
      answer: String(ans),
      hint: dir === 'more' || dir === 'after' ? '往後數一個，數字會變大。' : '往前數一個，數字會變小。',
      explain: `${dir === 'more' || dir === 'after' ? `${base} 的下一個` : `${base} 的前一個`}是 ${ans}。`,
      async anim(S) {
        const el = S.html(numStrip(Math.max(0, base - 3), base + 3, { blanks: [ans] }));
        const cells = [...el.querySelectorAll('.cell')];
        const at = (v) => cells.find((c) => +c.dataset.v === v);
        at(base).classList.add('hl2');
        await S.say(`先找到 ${base}。`);
        await S.say(dir === 'more' || dir === 'after' ? '往右邊走一格：' : '往左邊走一格：', 100);
        const c = at(ans);
        c.textContent = ans;
        c.classList.add('hl');
        await S.wait(400);
        await S.say(`答案是 ${ans}。`);
      },
    };
  },
};

export default [count, order, compare, split, add10, sub10, word, shapes, length, num30];
