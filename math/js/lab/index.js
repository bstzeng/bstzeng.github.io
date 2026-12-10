// 概念動畫教室：一到六年級適合用動畫看懂的觀念，每課一段動畫
import l1 from './l1.js';
import l2 from './l2.js';
import l3 from './l3.js';
import l4 from './l4.js';
import l5 from './l5.js';
import l6 from './l6.js';

export const LAB = [l1, l2, l3, l4, l5, l6].map((lessons, i) => ({
  id: i + 1,
  name: `${'一二三四五六'[i]}年級`,
  short: `${i + 1} 年級`,
  lessons,
}));
