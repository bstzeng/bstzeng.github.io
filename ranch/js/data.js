// 小小牧場主 — 遊戲數值與文字
export const N = 40;
export const DAY_START = 6 * 60;          // 06:00
export const DAY_END = 26 * 60;           // 隔天 02:00 昏倒
export const WORK_START = 6 * 60;
export const WORK_END = 18 * 60;
export const REAL_SEC_PER_DAY = 360;      // 6 分鐘 = 1 遊戲天
export const MIN_PER_SEC = (DAY_END - DAY_START) / REAL_SEC_PER_DAY;
export const SEASON_DAYS = 7;
export const SEASONS = ['春', '夏', '秋', '冬'];
export const SEASON_EMOJI = ['🌸', '☀️', '🍁', '❄️'];

export const TOOLS = [
  { id: 'hoe', name: '鋤頭', key: '1', cost: 2, desc: '把草地翻成可以種的土；十字鎬可以翻回草地' },
  { id: 'can', name: '澆水壺', key: '2', cost: 1, desc: '澆水；點池塘裝水' },
  { id: 'seeds', name: '種子袋', key: '3', cost: 0.5, desc: '播種；打開袋子直接買種子' },
  { id: 'sickle', name: '鐮刀', key: '4', cost: 1, desc: '割草（得到乾草）、收成、清掉枯死的作物' },
  { id: 'brush', name: '刷子', key: '5', cost: 1, desc: '刷動物讓牠開心；羊毛長好時順便收羊毛' },
  { id: 'axe', name: '斧頭', key: '6', cost: 3, desc: '砍樹、樹樁、斷枝，得到木材' },
  { id: 'pick', name: '十字鎬', key: '7', cost: 3, desc: '敲石頭得到石材；也能把土地、石板路敲回草地' },
  { id: 'rod', name: '釣竿', key: '8', cost: 2, desc: '點池塘釣魚；升級後綠色區塊變寬、比較容易釣到稀有的魚' },
];
export const TIER_NAMES = ['銅', '銀', '金'];
export const TIER_COST_MUL = [1, 0.75, 0.5];         // 升級後體力消耗變少
export const TIER_POWER = [1, 1.7, 2.6];             // 斧頭、十字鎬每下的力道
export const TIER_AREA = ['1 格', '1×3', '3×3'];
export const AREA_TOOLS = ['hoe', 'can', 'seeds', 'sickle'];
export const CAN_CAP = [20, 40, 80];
export const UPGRADE_PRICE = [0, 1500, 5000];
export const BRUSH_MOOD = [8, 12, 18];

export const CROPS = {
  turnip: { name: '蕪菁', seasons: [0], grow: 4, seed: 20, sell: 60 },
  potato: { name: '馬鈴薯', seasons: [0], grow: 6, seed: 40, sell: 120 },
  strawberry: { name: '草莓', seasons: [0], grow: 8, seed: 80, sell: 100, regrow: 3 },
  tomato: { name: '番茄', seasons: [1], grow: 7, seed: 50, sell: 70, regrow: 3 },
  blueberry: { name: '藍莓', seasons: [1], grow: 8, seed: 70, sell: 60, regrow: 2, yield: 2 },
  corn: { name: '玉米', seasons: [1, 2], grow: 9, seed: 60, sell: 90, regrow: 4, feed: 3 },
  pumpkin: { name: '南瓜', seasons: [2], grow: 10, seed: 100, sell: 320 },
  eggplant: { name: '茄子', seasons: [2], grow: 5, seed: 30, sell: 60, regrow: 3 },
};
export const CROP_IDS = Object.keys(CROPS);

export const ANIMALS = {
  chicken: { name: '雞', baby: '小雞', buy: 300, sell: 200, sellBaby: 80, area: 1, feed: 1, preg: 3, pregWord: '孵蛋', grow: 4, product: 'egg', femaleOnly: true },
  cow: { name: '牛', baby: '小牛', buy: 1500, sell: 900, sellBaby: 300, area: 4, feed: 3, preg: 6, pregWord: '懷孕', grow: 7, product: 'milk', femaleOnly: true },
  sheep: { name: '羊', baby: '小羊', buy: 1000, sell: 600, sellBaby: 200, area: 3, feed: 2, preg: 5, pregWord: '懷孕', grow: 6, product: 'wool', every: 3 },
  pig: { name: '豬', baby: '小豬', buy: 1200, sell: 700, sellBaby: 250, area: 3, feed: 2, preg: 5, pregWord: '懷孕', grow: 6, product: 'truffle' },
};
export const SPECIES = Object.keys(ANIMALS);

export const ITEMS = {
  hay: { name: '乾草', sell: 5, buy: 20, icon: 'item_hay', feed: 1 },
  egg: { name: '雞蛋', sell: 40, icon: 'item_egg' },
  milk: { name: '牛奶', sell: 120, icon: 'item_milk' },
  wool: { name: '羊毛', sell: 300, icon: 'item_wool' },
  truffle: { name: '松露', sell: 250, icon: 'item_truffle' },
  wood: { name: '木材', sell: 5, buy: 15, icon: 'item_wood' },
  stone: { name: '石材', sell: 5, buy: 15, icon: 'item_stone' },
  medicine: { name: '動物藥', sell: 0, buy: 150, icon: 'item_medicine' },
  breed: { name: '配種劑', sell: 0, buy: 500, icon: 'item_breed' },
};
for (const [id, c] of Object.entries(CROPS)) ITEMS[id] = { name: c.name, sell: c.sell, icon: 'crop_' + id, crop: true };

// 好感度高的動物會產出優質產品
export const GOOD = { egg: 'egg_good', milk: 'milk_good', wool: 'wool_good', truffle: 'truffle_good' };
Object.assign(ITEMS, {
  egg_good: { name: '優質雞蛋', sell: 90, icon: 'item_egg_good', base: 'egg' },
  milk_good: { name: '濃郁牛奶', sell: 260, icon: 'item_milk_good', base: 'milk' },
  wool_good: { name: '極品羊毛', sell: 650, icon: 'item_wool_good', base: 'wool' },
  truffle_good: { name: '黑松露', sell: 550, icon: 'item_truffle_good', base: 'truffle' },
});
export const LOVE_MAX = 10;
// 好感 → 優質的機率：3 顆心以上開始有機會，10 顆心一定是優質
export const goodChance = (love) => Math.max(0, Math.min(1, ((love || 0) - 2) / 8));

// ---------------------------------------------------------------- 釣魚
// seasons：哪些季節有；hours：[開始, 結束)（遊戲時間的小時，可跨午夜）；rain：只有雨天；night：晚上或雨天
// diff：難度 1～5（指針越快、綠區越窄）；w：出現的權重
export const FISH = {
  crucian: { name: '鯽魚', sell: 40, seasons: [0, 1, 2, 3], diff: 1, w: 30 },
  tilapia: { name: '吳郭魚', sell: 50, seasons: [0, 1, 2], hours: [6, 18], diff: 1, w: 25 },
  carp: { name: '鯉魚', sell: 90, seasons: [0, 1, 2, 3], diff: 2, w: 18 },
  loach: { name: '泥鰍', sell: 70, seasons: [0, 1, 2], rain: true, diff: 2, w: 30 },
  sweetfish: { name: '香魚', sell: 150, seasons: [1], hours: [6, 12], diff: 3, w: 16 },
  trout: { name: '鱒魚', sell: 140, seasons: [0, 2], diff: 3, w: 15 },
  catfish: { name: '鯰魚', sell: 200, seasons: [1, 2], night: true, diff: 3, w: 18 },
  smelt: { name: '公魚', sell: 80, seasons: [3], diff: 2, w: 32 },
  koi: { name: '錦鯉', sell: 400, seasons: [0, 1, 2, 3], diff: 4, w: 4 },
  goldfish: { name: '傳說中的金魚', sell: 1200, seasons: [0, 1, 2, 3], diff: 5, w: .7 },
};
export const FISH_IDS = Object.keys(FISH);
for (const [id, f] of Object.entries(FISH)) ITEMS['fish_' + id] = { name: f.name, sell: f.sell, icon: 'fish_' + id, fish: true };
ITEMS.boot = { name: '舊靴子', sell: 1, icon: 'item_boot', junk: true };
export const ROD_ZONE = [0.22, 0.29, 0.37];      // 綠區寬度（銅 / 銀 / 金）
export const ROD_RARE = [1, 1.6, 2.4];           // 稀有魚權重加成

// ---------------------------------------------------------------- 料理
// need 的 'fish' = 任何一條魚；egg / milk / truffle 也可以用優質版
// buff：speed 今天走路變快、thrift 今天用工具少花一半體力
export const RECIPES = {
  hot_milk: { name: '熱牛奶', need: { milk: 1 }, sta: 25, sell: 150 },
  fried_egg: { name: '荷包蛋', need: { egg: 1 }, sta: 20, sell: 60 },
  turnip_soup: { name: '蕪菁湯', need: { turnip: 1 }, sta: 25, sell: 90 },
  baked_potato: { name: '烤馬鈴薯', need: { potato: 1 }, sta: 35, sell: 160 },
  eggplant_dish: { name: '燒茄子', need: { eggplant: 1 }, sta: 25, sell: 90 },
  jam_toast: { name: '藍莓果醬吐司', need: { blueberry: 2 }, sta: 30, sell: 150 },
  tomato_egg: { name: '番茄炒蛋', need: { tomato: 1, egg: 1 }, sta: 40, sell: 140 },
  grilled_fish: { name: '鹽烤魚', need: { fish: 1 }, sta: 45, sell: 130 },
  omelet: { name: '歐姆蛋', need: { egg: 2, milk: 1 }, sta: 50, sell: 260 },
  corn_soup: { name: '玉米濃湯', need: { corn: 1, milk: 1 }, sta: 55, sell: 260 },
  fish_soup: { name: '鮮魚湯', need: { fish: 1, potato: 1 }, sta: 60, sell: 240, buff: 'thrift' },
  strawberry_cake: { name: '草莓蛋糕', need: { strawberry: 2, egg: 1, milk: 1 }, sta: 60, sell: 420, buff: 'speed' },
  pumpkin_pie: { name: '南瓜派', need: { pumpkin: 1, egg: 1, milk: 1 }, sta: 80, sell: 560, buff: 'speed' },
  truffle_risotto: { name: '松露燉飯', need: { truffle: 1, milk: 1 }, sta: 100, sell: 520, buff: 'both' },
};
export const BUFF_ZH = { speed: '今天走路變快', thrift: '今天用工具只花一半體力', both: '今天走路變快、用工具只花一半體力' };
for (const [id, r] of Object.entries(RECIPES)) ITEMS['dish_' + id] = { name: r.name, sell: r.sell, icon: 'dish_' + id, dish: true };
export const INGREDIENT_ZH = { fish: '任何一條魚' };

// ---------------------------------------------------------------- 寵物
export const PETS = { dog: { name: '小狗', word: '狗' }, cat: { name: '小貓', word: '貓' } };
export const PET_NAMES = { dog: ['小黑', '阿柴', '旺財', '豆豆', '來福', '麻吉'], cat: ['橘子', '咪咪', '小虎', '奶油', '肉鬆', '喵喵'] };
export const PET_GIFTS = [['wood', 3], ['hay', 3], ['stone', 2], ['fish_crucian', 1], ['truffle', .6]];

// 建築：建築公司蓋 7 天（加急多付一倍錢，3 天）
export const BUILD_DAYS = 7;
export const RUSH_DAYS = 3;
export const MAT_PRICE = 30;     // 材料不夠時，用錢補（一份 30 元）
export const BUILDINGS = {
  silo: { name: '飼料倉', w: 2, h: 2, money: 800, wood: 30, stone: 10, desc: '存放乾草和玉米，每座可放 60 份飼料' },
  barn: { name: '畜舍', w: 3, h: 3, money: 2500, wood: 60, stone: 30, desc: '蓋在牧場柵欄裡：下雨下雪動物不會不開心，每天心情 +3' },
  sprinkler: { name: '自動灑水器', w: 1, h: 1, money: 1200, wood: 0, stone: 15, desc: '每天早上自動澆周圍 5×5 的田', unlock: 'g5' },
  greenhouse: { name: '溫室', w: 4, h: 4, money: 8000, wood: 80, stone: 60, desc: '裡面的 4×4 田四季都能種，作物不會因為換季枯掉', unlock: 'g9' },
};
export const SILO_CAP = 60;
// 小東西：自己蓋，放下去立刻完成
export const SMALL_BUILD = {
  fence: { name: '柵欄', wood: 1, stone: 0 },
  gate: { name: '柵欄門', wood: 3, stone: 0 },
  path: { name: '石板路', wood: 0, stone: 1 },
};

export const WAGE_MIN = 100;
export const WAGE_MAX = 150;
export const MAX_WORKERS = 10;

// 排班：工作種類（預設順序與分類）
export const TASKS = {
  nurse: { name: '照顧病畜', icon: 'item_medicine', cat: 'must', color: '#d8504a' },
  feed: { name: '補飼料倉', icon: 'item_hay', cat: 'must', color: '#c49a4c' },
  collect: { name: '收產品', icon: 'item_egg', cat: 'must', color: '#f2b84a', desc: '撿雞蛋、擠牛奶、收羊毛、撿松露' },
  harvest: { name: '收成', icon: 'crop_tomato', cat: 'must', color: '#e07a62' },
  water: { name: '澆水', icon: 'tool_can_0', cat: 'must', color: '#5fb0dc' },
  replant: { name: '補種', icon: 'seed_turnip', cat: 'free', color: '#82bf55', desc: '收成後用背包裡的種子種回同一種作物' },
  brush: { name: '刷動物', icon: 'tool_brush_0', cat: 'free', color: '#f5b8b0' },
  weed: { name: '割雜草', icon: 'tool_sickle_0', cat: 'free', color: '#5f9a48' },
  clear: { name: '清石頭和斷枝', icon: 'item_stone', cat: 'never', color: '#a39d93' },
  chop: { name: '砍樹', icon: 'item_wood', cat: 'never', color: '#8f5c36' },
};
export const TASK_IDS = Object.keys(TASKS);
export const TASK_DUR = { water: .45, harvest: .5, replant: .4, collect: .9, brush: 1.0, nurse: 1.2, feed: 2.0, weed: .45, clear: 1.6, chop: 3.0, refill: 1.0, ship: 1.0 };
export const WORKER_SPEED = 2.4;   // 格 / 秒（真實時間）
export const WALK_SPEED = 2.7;
export const RUN_SPEED = 4.6;

export const GOALS = [
  { id: 'g1', name: '第一次收成', reward: { money: 200 } },
  { id: 'g2', name: '割 20 次雜草', need: 20, stat: 'weeds', reward: { hay: 10 } },
  { id: 'g3', name: '買第一隻動物', reward: { money: 200 } },
  { id: 'g4', name: '雇第一位員工', reward: { money: 300 } },
  { id: 'g5', name: '出貨總額 5,000 元', need: 5000, stat: 'earned', reward: { breed: 1 }, unlock: '自動灑水器' },
  { id: 'g6', name: '第一隻寶寶出生', reward: { money: 500 } },
  { id: 'g7', name: '蓋好第一棟建築', reward: { money: 500 } },
  { id: 'g8', name: '把一件工具升級到銀', reward: { money: 300 } },
  { id: 'g9', name: '養到 10 隻動物', need: 10, stat: 'animals', reward: { money: 1000 }, unlock: '溫室' },
  { id: 'g10', name: '每種作物都收成過', need: 8, stat: 'cropKinds', reward: { money: 2000 } },
  { id: 'g11', name: '雇到 3 位員工', need: 3, stat: 'workers', reward: { money: 1000 } },
  { id: 'g12', name: '每種工作都交給員工做過一次', need: 10, stat: 'taskKinds', reward: { money: 3000 } },
  { id: 'g13', name: '撐過第一次颱風', reward: { money: 1000 } },
  { id: 'g14', name: '把所有工具升到金', need: 8, stat: 'goldTools', reward: { money: 5000 } },
  { id: 'g16', name: '釣到 5 種不同的魚', need: 5, stat: 'fishKinds', reward: { money: 800 } },
  { id: 'g17', name: '做出 5 道不同的料理', need: 5, stat: 'dishKinds', reward: { money: 800 } },
  { id: 'g18', name: '一隻動物的好感到滿（10 顆心）', need: 10, stat: 'maxLove', reward: { money: 1000 } },
  { id: 'g19', name: '和寵物變成好朋友（10 顆心）', need: 10, stat: 'petLove', reward: { money: 500 } },
  { id: 'g15', name: '存到 100,000 元', need: 100000, stat: 'money', reward: {} },
];

export const NAMES = ['阿明', '小美', '阿土', '春花', '大雄', '阿珠', '志明', '秋月', '阿福', '小芳', '阿財', '玉蘭',
  '小虎', '阿琴', '建國', '麗華', '阿勇', '淑芬', '阿德', '雅婷', '冠宇', '怡君', '阿輝', '宜蓁'];
export const ANIMAL_NAMES = ['咕咕', '小白', '花花', '咩咩', '嘟嘟', '奶茶', '布丁', '麻糬', '豆花', '湯圓', '芝麻', '饅頭',
  '可可', '雪球', '黑糖', '花生', '米香', '棉花', '小花', '胖胖', '圓圓', '桃桃', '阿嬌', '大福', '蛋黃', '紅豆'];
