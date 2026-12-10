// 益智挑戰：依年級段登記題目
import p1 from './p1.js';
import p2 from './p2.js';
import p3 from './p3.js';

export const PZ_THEMES = ['剪剪切切', '想清楚再答', '推理偵探', '數字魔術', '火柴棒', '過河與搬運', '倒水與秤重', '巧妙計時', '必勝策略'];
const byTheme = (list) => PZ_THEMES.flatMap((t) => list.filter((p) => p.theme === t));
export const PUZZLE = [
  { id: 'p1', name: '低年級', short: '低', sub: '一、二年級', problems: byTheme(p1) },
  { id: 'p2', name: '中年級', short: '中', sub: '三、四年級', problems: byTheme(p2) },
  { id: 'p3', name: '高年級', short: '高', sub: '五、六年級', problems: byTheme(p3) },
];
