// 棋盤三國：資料（武將、兵種、道具、關卡）
// 本檔不依賴 three.js，可在 node 中直接載入做檢查。

export const CLASSES = {
  lord:       { name: '君主', rmin: 1, rmax: 1 },
  blade:      { name: '刀將', rmin: 1, rmax: 1 },
  spear:      { name: '槍將', rmin: 1, rmax: 1 },
  cavalry:    { name: '騎兵', rmin: 1, rmax: 1, cav: true },
  archer:     { name: '弓兵', rmin: 2, rmax: 3 },
  strategist: { name: '軍師', rmin: 1, rmax: 2 },
  infantry:   { name: '步兵', rmin: 1, rmax: 1 },
  brute:      { name: '猛將', rmin: 1, rmax: 1 },
  escort:     { name: '護送', rmin: 0, rmax: 0, noAttack: true },
};

// 外觀：sprites.js 依此繪製立牌與頭像
export const GENERALS = {
  liubei: {
    name: '劉備', title: '仁德之主', cls: 'lord', lv: 1,
    hp: 58, atk: 21, def: 14, int: 18, mov: 4, sp: 12,
    grow: { hp: 4, atk: 2, def: 1, int: 2 },
    skill: 'rende', strats: ['inspire', 'heal'],
    look: { skin: '#f2c9a0', robe: '#2f8a4e', trim: '#e8c35a', hat: 'crown', beard: 'short', weapon: 'twin', hair: '#1b1b1b' },
  },
  guanyu: {
    name: '關羽', title: '美髯公', cls: 'blade', lv: 2,
    hp: 60, atk: 28, def: 15, int: 14, mov: 4, sp: 6,
    grow: { hp: 5, atk: 3, def: 1, int: 1 },
    skill: 'qinglong', strats: ['rockfall'],
    look: { skin: '#c8503a', robe: '#1f7a43', trim: '#c9a53a', hat: 'scarf', hatColor: '#1f6b3a', beard: 'long', weapon: 'glaive', hair: '#141414' },
  },
  zhangfei: {
    name: '張飛', title: '燕人', cls: 'spear', lv: 2,
    hp: 64, atk: 27, def: 13, int: 8, mov: 4, sp: 0,
    grow: { hp: 6, atk: 3, def: 1, int: 0 },
    skill: 'roar', strats: [],
    look: { skin: '#d9a477', robe: '#2b2b33', armor: '#4a4a55', trim: '#8a8a95', hat: 'band', hatColor: '#222', beard: 'bushy', weapon: 'snake', hair: '#101010' },
  },
  zhaoyun: {
    name: '趙雲', title: '常山龍', cls: 'cavalry', lv: 5,
    hp: 62, atk: 28, def: 16, int: 14, mov: 6, sp: 6,
    grow: { hp: 5, atk: 3, def: 2, int: 1 },
    skill: 'longdan', strats: ['inspire'],
    look: { skin: '#f3cfa8', robe: '#dfe6ee', armor: '#c3ccd6', trim: '#3a6fb5', hat: 'helmet', plume: '#d23b3b', beard: 'none', weapon: 'spear', horse: '#f1f1ee', hair: '#1a1a1a' },
  },
  zhugeliang: {
    name: '諸葛亮', title: '臥龍', cls: 'strategist', lv: 5,
    hp: 44, atk: 14, def: 10, int: 34, mov: 4, sp: 32,
    grow: { hp: 3, atk: 1, def: 1, int: 3 },
    skill: 'bazhen', strats: ['fire', 'rockfall', 'inspire', 'heal'],
    look: { skin: '#f3d2ae', robe: '#eef0ea', trim: '#2c4a7a', hat: 'lunjin', hatColor: '#2b2b2b', beard: 'thin', weapon: 'fan', hair: '#1a1a1a' },
  },
  huangzhong: {
    name: '黃忠', title: '老當益壯', cls: 'archer', lv: 9,
    hp: 64, atk: 33, def: 16, int: 16, mov: 4, sp: 8,
    grow: { hp: 4, atk: 3, def: 1, int: 1 },
    skill: 'baibu', strats: ['rockfall'],
    look: { skin: '#e6b890', robe: '#8a5a2b', armor: '#a5743c', trim: '#e0c070', hat: 'helmet', plume: '#c9a53a', beard: 'whitelong', weapon: 'bow', hair: '#e8e8e8' },
  },
  escort: {
    name: '阿斗母子', title: '糜夫人與幼主', cls: 'escort', lv: 1,
    hp: 64, atk: 0, def: 13, int: 10, mov: 4, sp: 0,
    grow: { hp: 0, atk: 0, def: 0, int: 0 },
    skill: null, strats: [],
    look: { skin: '#f6d6b8', robe: '#d78bb0', trim: '#f4e3a1', hat: 'bun', beard: 'none', weapon: 'baby', hair: '#1a1a1a' },
  },
};

export const ROSTER_ORDER = ['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'zhugeliang', 'huangzhong'];

// 敵軍兵種範本（等級 1 基準）
export const ENEMY_CLASSES = {
  infantry:   { cls: 'infantry',   hp: 32, atk: 15, def: 9,  int: 5,  mov: 4, sp: 0,  weapon: 'sword' },
  spear:      { cls: 'spear',      hp: 34, atk: 16, def: 9,  int: 5,  mov: 4, sp: 0,  weapon: 'spear' },
  archer:     { cls: 'archer',     hp: 26, atk: 15, def: 6,  int: 6,  mov: 4, sp: 0,  weapon: 'bow' },
  cavalry:    { cls: 'cavalry',    hp: 36, atk: 18, def: 10, int: 5,  mov: 6, sp: 0,  weapon: 'spear', horse: true },
  strategist: { cls: 'strategist', hp: 26, atk: 9,  def: 6,  int: 18, mov: 4, sp: 24, weapon: 'fan', strats: ['fire', 'heal'] },
  brute:      { cls: 'brute',      hp: 46, atk: 20, def: 12, int: 8,  mov: 4, sp: 0,  weapon: 'axe' },
};
export const ENEMY_GROW = { hp: 3, atk: 1.6, def: 1.1, int: 1.2 };

export const FACTIONS = {
  yellow: { name: '黃巾', robe: '#b8893a', armor: '#8a6a3a', trim: '#f0d040', hat: 'yellowscarf', hatColor: '#f2cf2a', skin: '#e2b48c' },
  dong:   { name: '董卓軍', robe: '#4a2a3c', armor: '#5a3a4a', trim: '#b04050', hat: 'helmet', plume: '#b03040', skin: '#e0b088' },
  wei:    { name: '曹軍', robe: '#2d4f86', armor: '#3b5c94', trim: '#a8c0e8', hat: 'helmet', plume: '#2a3e66', skin: '#e8be94' },
};

export const ENEMY_NAMES = {
  yellow: { infantry: '黃巾兵', spear: '黃巾槍兵', archer: '黃巾弓兵', cavalry: '黃巾騎兵', strategist: '黃巾術士', brute: '黃巾力士' },
  dong:   { infantry: '西涼兵', spear: '西涼槍兵', archer: '西涼弓兵', cavalry: '西涼鐵騎', strategist: '董卓謀士', brute: '西涼猛士' },
  wei:    { infantry: '曹軍步兵', spear: '曹軍槍兵', archer: '曹軍弓兵', cavalry: '虎豹騎', strategist: '曹軍謀士', brute: '曹軍猛士' },
};

// 武將專屬技能（各一）
export const SKILLS = {
  rende:    { name: '仁德', cd: 3, target: 'self', radius: 2, desc: '2 格內友軍回復兵力，並提升攻擊 15%（2 回合）。' },
  qinglong: { name: '青龍偃月斬', cd: 3, target: 'enemy', rmin: 1, rmax: 1, desc: '1.5 倍斬擊，並貫穿劈中目標身後的敵人。' },
  roar:     { name: '燕人怒吼', cd: 3, target: 'self', radius: 2, desc: '2 格內敵軍攻擊 -30%、防禦 -20%（2 回合），並受到震傷。' },
  longdan:  { name: '龍膽', cd: 3, target: 'enemy', rmin: 1, rmax: 1, desc: '1.3 倍突刺、敵人無法反擊，攻擊後可再移動 3 格。' },
  bazhen:   { name: '八陣圖', cd: 4, target: 'self', radius: 2, desc: '2 格內友軍防禦 +40%（2 回合），自身回復 8 計略點。' },
  baibu:    { name: '百步穿楊', cd: 3, target: 'enemy', rmin: 2, rmax: 5, desc: '射程 2–5，1.6 倍傷害，不受高低差減傷。' },
};

// 計略
export const STRATS = {
  fire:     { name: '火計',  cost: 8, rmin: 1, rmax: 3, target: 'enemy', desc: '火焰傷害。草地、樹林與船上加倍延燒，雪地減弱；可燒毀木製障礙。' },
  rockfall: { name: '落石',  cost: 6, rmin: 1, rmax: 2, target: 'enemy', needHigh: true, desc: '只能對比自己低的目標施放，高低差越大傷害越高。' },
  inspire:  { name: '鼓舞',  cost: 6, rmin: 0, rmax: 2, target: 'ally', desc: '友軍攻擊 +25%（2 回合）。' },
  heal:     { name: '療傷',  cost: 6, rmin: 0, rmax: 2, target: 'ally', desc: '回復友軍兵力。' },
};

// 裝備
export const ITEMS = {
  tiejian:   { name: '鐵劍',       slot: 'weapon', atk: 3, desc: '攻擊 +3' },
  gangqiang: { name: '鋼槍',       slot: 'weapon', atk: 5, desc: '攻擊 +5' },
  tietaigong:{ name: '鐵胎弓',     slot: 'weapon', atk: 5, desc: '攻擊 +5' },
  cixiong:   { name: '雌雄雙股劍', slot: 'weapon', atk: 6, int: 2, desc: '攻擊 +6、智力 +2' },
  qinggang:  { name: '青釭劍',     slot: 'weapon', atk: 9, desc: '攻擊 +9（曹操的寶劍）' },
  pijia:     { name: '皮甲',       slot: 'armor', def: 3, desc: '防禦 +3' },
  suozijia:  { name: '鎖子甲',     slot: 'armor', def: 6, desc: '防禦 +6' },
  huxinjing: { name: '護心鏡',     slot: 'armor', def: 3, hp: 10, desc: '防禦 +3、兵力 +10' },
  bingfa:    { name: '兵法書',     slot: 'acc', int: 6, sp: 6, desc: '智力 +6、計略點 +6' },
  dilu:      { name: '的盧馬',     slot: 'acc', mov: 1, desc: '移動 +1' },
  yupei:     { name: '玉佩',       slot: 'acc', hp: 15, desc: '兵力 +15' },
};
export const POTION = { name: '傷藥', heal: 30, desc: '回復 30 兵力（自己或相鄰友軍）' };

export const THEMES = {
  grass:  { name: '草原', deep: '泥沼', weather: 'leaves', bg: ['#e9f2df', '#c9dcc0'] },
  castle: { name: '城池', deep: '泥沼', weather: 'embers', bg: ['#efe6dc', '#cdbfb2'] },
  desert: { name: '黃土荒原', deep: '沙丘', weather: 'dust', bg: ['#f6ead2', '#e0c9a0'] },
  river:  { name: '大江', deep: '泥灘', weather: 'mist', bg: ['#e3eef4', '#b9d0dc'] },
  snow:   { name: '雪山', deep: '深雪', weather: 'snow', bg: ['#f1f3f7', '#d6dde8'] },
};

// 地形代碼：
//  .  平地      r 石板路   s 深雪/沙丘/泥沼（移動 2）  t 樹林（移動 2、防禦 +15%）
//  w  水（不可通行）  b 橋 / 船板   ^ 階梯（可上下一層）
//  x  城垛（不可通行）  h 營帳（不可通行）  E 撤離點   F 據點
// 高度：每格 0–3 層，相鄰格高低差 1 層時必須經由階梯。

export const LEVELS = [
  {
    id: 'zhuojun', name: '涿郡之戰', year: '西元 184 年', theme: 'grass', faction: 'yellow', elv: 1,
    goal: { type: 'rout', text: '殲滅所有黃巾軍' },
    heights: [
      '000000001111',
      '000000001111',
      '001100001111',
      '001100000011',
      '000000000000',
      '000000000000',
      '000000110000',
      '000000110000',
      '000000000000',
      '000000000000',
    ],
    terrain: [
      'tt......h..t',
      't...........',
      '............',
      '........^...',
      '..^.......^.',
      '....tt......',
      '.....^......',
      '............',
      '.rr......tt.',
      'rr.......tt.',
    ],
    decor: [{ type: 'flag', x: 9, y: 0 }, { type: 'flag', x: 11, y: 2 }, { type: 'rock', x: 0, y: 5 }],
    objects: [{ type: 'fence', x: 8, y: 4 }, { type: 'fence', x: 7, y: 2 }, { type: 'crate', x: 6, y: 1 }, { type: 'jar', x: 11, y: 5 }],
    chests: [{ x: 3, y: 2, potion: 1 }],
    players: [{ id: 'liubei', x: 2, y: 8, f: 'N' }, { id: 'guanyu', x: 3, y: 7, f: 'N' }, { id: 'zhangfei', x: 1, y: 7, f: 'N' }],
    enemies: [
      { k: 'infantry', x: 5, y: 3, f: 'S' },
      { k: 'spear', x: 6, y: 4, f: 'S' },
      { k: 'infantry', x: 7, y: 7, f: 'W' },
      { k: 'infantry', x: 9, y: 6, f: 'W' },
      { k: 'archer', x: 9, y: 1, f: 'S', ai: 'hold', r: 3 },
      { k: 'archer', x: 11, y: 3, f: 'S', ai: 'hold', r: 3 },
      { k: 'brute', x: 10, y: 0, f: 'S', name: '程遠志', boss: true, ai: 'hold', r: 3, lv: 2 },
    ],
    rewards: ['tiejian', 'cixiong'], rewardPotions: 2,
    intro: [
      ['旁白', '東漢末年，黃巾賊起，天下大亂。涿郡太守劉焉張榜招募義兵。'],
      ['liubei', '我等桃園結義，誓同心協力、救困扶危，今日便是報國之時！'],
      ['guanyu', '兄長放心，關某手中青龍刀，正要斬這些亂賊。'],
      ['zhangfei', '哈哈！俺老張早就等不及了！賊首程遠志在那小山上，俺去取他首級！'],
      ['旁白', '提示：站在高處攻擊低處有傷害加成，弓兵居高臨下射程 +1。從背後攻擊會造成背擊加傷。'],
    ],
    outro: [
      ['liubei', '黃巾賊眾已潰。我軍雖少，三人同心，其利斷金。'],
      ['guanyu', '天下未定，此不過是開始而已。'],
    ],
  },
  {
    id: 'sishui', name: '汜水關', year: '西元 190 年', theme: 'castle', faction: 'dong', elv: 3,
    goal: { type: 'boss', text: '擊敗守將 華雄' },
    heights: [
      '111111111111',
      '111111111111',
      '111111111111',
      '222222122222',
      '100000000001',
      '000000000000',
      '000000000000',
      '000000000000',
      '000000000000',
      '000000000000',
      '000000000000',
      '000000000000',
    ],
    terrain: [
      'rhrrrrrrrrhr',
      'rrrrrrrrrrrr',
      'r^rrrrrrrr^r',
      'rrrrrrrrrrrr',
      '^.....^....^',
      '^.....r....^',
      '..t...r...t.',
      '......r.....',
      't.....r....t',
      '......r.....',
      '..t...r..t..',
      '......r.....',
    ],
    decor: [{ type: 'flag', x: 0, y: 0 }, { type: 'flag', x: 11, y: 0 }, { type: 'flag', x: 5, y: 3 }, { type: 'flag', x: 7, y: 3 }, { type: 'rock', x: 3, y: 9 }],
    objects: [{ type: 'gate', x: 6, y: 3 }, { type: 'fence', x: 4, y: 6 }, { type: 'fence', x: 8, y: 6 }, { type: 'crate', x: 2, y: 8 }, { type: 'jar', x: 9, y: 1 }],
    chests: [{ x: 0, y: 1, item: 'huxinjing' }],
    players: [{ id: 'liubei', x: 6, y: 11, f: 'N' }, { id: 'guanyu', x: 5, y: 10, f: 'N' }, { id: 'zhangfei', x: 7, y: 10, f: 'N' }],
    enemies: [
      { k: 'brute', x: 6, y: 1, f: 'S', name: '華雄', boss: true, ai: 'hold', r: 3, lv: 5 },
      { k: 'infantry', x: 6, y: 2, f: 'S', ai: 'hold', r: 3 },
      { k: 'spear', x: 3, y: 1, f: 'S', ai: 'hold', r: 4 },
      { k: 'spear', x: 8, y: 2, f: 'S', ai: 'hold', r: 4 },
      { k: 'archer', x: 3, y: 3, f: 'S', ai: 'hold', r: 0 },
      { k: 'archer', x: 9, y: 3, f: 'S', ai: 'hold', r: 0 },
      { k: 'infantry', x: 3, y: 6, f: 'S' },
      { k: 'spear', x: 9, y: 7, f: 'S' },
      { k: 'cavalry', x: 10, y: 9, f: 'W' },
    ],
    rewards: ['gangqiang', 'suozijia'], rewardPotions: 2,
    intro: [
      ['旁白', '十八路諸侯討伐董卓，大軍被阻於汜水關前。董卓麾下驍將華雄連斬數將。'],
      ['guanyu', '小將願往，斬華雄頭，獻於帳下！'],
      ['liubei', '關門堅固，可擊破城門正面強攻，或從兩側坡道登上城牆。'],
      ['zhangfei', '城頭上的弓兵居高臨下，射得遠，小心點！'],
    ],
    outro: [
      ['旁白', '關羽溫酒斬華雄，酒尚溫時，華雄首級已至帳前。'],
      ['zhangfei', '二哥好本事！這壺酒俺老張替你喝了！'],
    ],
  },
  {
    id: 'changban', name: '長坂坡', year: '西元 208 年', theme: 'desert', faction: 'wei', elv: 5,
    goal: { type: 'escort', text: '護送阿斗母子抵達東岸撤離點（E）', unit: 'escort' },
    heights: [
      '00000110000000',
      '00000110000000',
      '00000000000000',
      '00110000000000',
      '00110000000000',
      '00000000000000',
      '00000001100000',
      '00000001100000',
      '00000000000000',
      '00000000000000',
    ],
    terrain: [
      '..s...t...w...',
      '..s.......w..t',
      '.....^....w...',
      '..........w...',
      '....s.....b..E',
      '..^...ss..b..E',
      '......^...w...',
      '..s.......w...',
      '....ss....w.t.',
      '..........w...',
    ],
    decor: [{ type: 'rock', x: 0, y: 2 }, { type: 'rock', x: 8, y: 9 }, { type: 'flag', x: 12, y: 3 }],
    objects: [{ type: 'fence', x: 9, y: 4 }, { type: 'crate', x: 8, y: 2 }, { type: 'jar', x: 4, y: 7 }],
    chests: [{ x: 3, y: 3, potion: 2 }],
    players: [
      { id: 'liubei', x: 1, y: 4, f: 'E' }, { id: 'zhangfei', x: 2, y: 6, f: 'E' }, { id: 'zhaoyun', x: 1, y: 6, f: 'E' },
      { id: 'zhugeliang', x: 0, y: 5, f: 'E' }, { id: 'escort', x: 1, y: 5, f: 'E' },
    ],
    enemies: [
      { k: 'infantry', x: 6, y: 4, f: 'W' },
      { k: 'spear', x: 8, y: 5, f: 'W' },
      { k: 'archer', x: 5, y: 0, f: 'S', ai: 'hold', r: 4 },
      { k: 'archer', x: 7, y: 7, f: 'W', ai: 'hold', r: 4 },
      { k: 'strategist', x: 8, y: 1, f: 'W' },
      { k: 'spear', x: 11, y: 3, f: 'W', ai: 'hold', r: 3 },
      { k: 'infantry', x: 12, y: 6, f: 'W', ai: 'hold', r: 3 },
      { k: 'brute', x: 12, y: 5, f: 'W', name: '夏侯恩', boss: true, ai: 'hold', r: 2, lv: 6 },
    ],
    events: [
      { turn: 3, type: 'spawn', text: '曹純的虎豹騎從後方追來了！', units: [{ k: 'cavalry', x: 0, y: 0, f: 'E' }, { k: 'cavalry', x: 0, y: 9, f: 'E' }] },
    ],
    rewards: ['qinggang', 'dilu'], rewardPotions: 2,
    intro: [
      ['旁白', '曹操親率大軍南下，劉備攜十萬百姓撤退，於長坂坡被曹軍追上。'],
      ['zhaoyun', '主公，糜夫人與小主人在此！雲必護他們殺出重圍！'],
      ['zhangfei', '前面就是長坂橋，過了河就安全了。俺老張在橋頭替你們擋著！'],
      ['zhugeliang', '敵軍數倍於我，不必戀戰。只要護送阿斗母子抵達東岸撤離點，便是勝利。'],
    ],
    outro: [
      ['zhaoyun', '幸不辱命！主公，小主人安然無恙。'],
      ['liubei', '為此孺子，幾損我一員大將！'],
      ['旁白', '趙雲在亂軍中奪得夏侯恩所佩的青釭劍。'],
    ],
  },
  {
    id: 'chibi', name: '赤壁之戰', year: '西元 208 年', theme: 'river', faction: 'wei', elv: 7,
    goal: { type: 'survive', turns: 8, text: '堅守南岸 8 回合（或殲滅敵軍）' },
    heights: [
      '00000000000000',
      '00000000000000',
      '00000000000000',
      '00000000000000',
      '00000000000000',
      '00000000000000',
      '00000000000000',
      '00000000000000',
      '00000000000000',
      '00111111111100',
      '00111111111100',
    ],
    terrain: [
      '.h...h...h...h',
      '..............',
      'wwwbwwwwwwbwww',
      'wwwbbwwwwbbwww',
      'wwwbbwwwwbbwww',
      'wwwbbwwwwbbwww',
      'wwwbwwwwwwbwww',
      '..............',
      't..^......^..t',
      '..rrrrrrrrrr..',
      '..hrr.rr.rrh..',
    ],
    decor: [{ type: 'flag', x: 2, y: 9 }, { type: 'flag', x: 11, y: 9 }, { type: 'flag', x: 3, y: 0 }, { type: 'flag', x: 11, y: 0 }],
    objects: [{ type: 'fence', x: 1, y: 7 }, { type: 'fence', x: 12, y: 7 }, { type: 'fence', x: 6, y: 7 }, { type: 'crate', x: 5, y: 9 }],
    chests: [{ x: 0, y: 10, item: 'tietaigong' }],
    players: [
      { id: 'liubei', x: 6, y: 10, f: 'N' }, { id: 'guanyu', x: 4, y: 7, f: 'N' }, { id: 'zhangfei', x: 9, y: 7, f: 'N' },
      { id: 'zhaoyun', x: 7, y: 8, f: 'N' }, { id: 'zhugeliang', x: 7, y: 9, f: 'N' },
    ],
    enemies: [
      { k: 'infantry', x: 3, y: 3, f: 'S' },
      { k: 'spear', x: 4, y: 4, f: 'S' },
      { k: 'infantry', x: 9, y: 3, f: 'S' },
      { k: 'spear', x: 10, y: 4, f: 'S' },
      { k: 'archer', x: 3, y: 5, f: 'S' },
      { k: 'archer', x: 10, y: 6, f: 'S' },
      { k: 'strategist', x: 6, y: 1, f: 'S' },
    ],
    events: [
      { turn: 3, type: 'spawn', text: '曹軍援兵登上連環船！', units: [{ k: 'infantry', x: 3, y: 2, f: 'S' }, { k: 'spear', x: 10, y: 2, f: 'S' }, { k: 'archer', x: 4, y: 3, f: 'S' }] },
      { turn: 5, type: 'spawn', text: '又一批曹軍渡江而來！', units: [{ k: 'brute', x: 3, y: 2, f: 'S' }, { k: 'infantry', x: 10, y: 2, f: 'S' }, { k: 'archer', x: 9, y: 3, f: 'S' }] },
      { turn: 6, type: 'burn', text: '東南風起！黃蓋火船衝入連環船陣，曹軍船上烈焰沖天！', dmg: 45 },
    ],
    rewards: ['bingfa', 'yupei'], rewardPotions: 3,
    intro: [
      ['旁白', '曹操八十萬大軍屯於長江北岸，以鐵索將戰船連成一片，如履平地。'],
      ['zhugeliang', '我已借得東風。第 6 回合東南風起，火攻之計便成。'],
      ['zhugeliang', '在那之前，曹軍會沿著連環船殺上南岸。站在船上的敵人怕火，火計傷害更大。'],
      ['liubei', '眾將聽令：堅守南岸 8 回合！'],
    ],
    outro: [
      ['旁白', '赤壁一把火，燒盡曹軍戰船，曹操敗走華容道。三分天下之勢自此而成。'],
      ['zhugeliang', '主公，荊州可圖矣。'],
    ],
  },
  {
    id: 'dingjun', name: '定軍山', year: '西元 219 年', theme: 'snow', faction: 'wei', elv: 9,
    goal: { type: 'seize', text: '佔領山頂據點（F）', x: 12, y: 0 },
    heights: [
      '11110000222333',
      '11110001222333',
      '11110000022233',
      '00000000022223',
      '00000000002222',
      '00000110000222',
      '00000110000011',
      '00000000000011',
      '00000000000000',
      '00000000000000',
      '01100000000000',
      '01100000000000',
    ],
    terrain: [
      'tt......t...Fh',
      '......^^..^...',
      '..s...........',
      '..^......s....',
      '....s.........',
      '....^....s....',
      '.ss.........^.',
      '........ss....',
      '..t.........^.',
      '......s......t',
      '...^.....t....',
      't.....s.......',
    ],
    decor: [{ type: 'flag', x: 11, y: 0 }, { type: 'flag', x: 13, y: 3 }, { type: 'rock', x: 7, y: 10 }, { type: 'rock', x: 0, y: 6 }],
    objects: [{ type: 'fence', x: 12, y: 9 }, { type: 'fence', x: 5, y: 1 }, { type: 'crate', x: 3, y: 0 }, { type: 'jar', x: 9, y: 4 }],
    chests: [{ x: 1, y: 1, item: 'bingfa' }],
    players: [
      { id: 'liubei', x: 1, y: 9, f: 'N' }, { id: 'guanyu', x: 3, y: 8, f: 'N' }, { id: 'zhangfei', x: 3, y: 9, f: 'N' },
      { id: 'zhaoyun', x: 0, y: 8, f: 'N' }, { id: 'zhugeliang', x: 1, y: 11, f: 'N' }, { id: 'huangzhong', x: 2, y: 11, f: 'N' },
    ],
    enemies: [
      { k: 'archer', x: 12, y: 1, f: 'S', name: '夏侯淵', boss: true, ai: 'hold', r: 2, lv: 11 },
      { k: 'infantry', x: 9, y: 2, f: 'W', ai: 'hold', r: 4 },
      { k: 'spear', x: 11, y: 4, f: 'S', ai: 'hold', r: 4 },
      { k: 'infantry', x: 5, y: 5, f: 'S' },
      { k: 'spear', x: 8, y: 7, f: 'W' },
      { k: 'infantry', x: 10, y: 9, f: 'W' },
      { k: 'archer', x: 9, y: 0, f: 'S', ai: 'hold', r: 3 },
      { k: 'archer', x: 13, y: 5, f: 'S', ai: 'hold', r: 3 },
      { k: 'cavalry', x: 7, y: 4, f: 'S' },
      { k: 'strategist', x: 11, y: 3, f: 'S', ai: 'hold', r: 4 },
    ],
    rewards: [], rewardPotions: 0,
    intro: [
      ['旁白', '劉備進軍漢中。正月，大雪封山，魏將夏侯淵據守定軍山。'],
      ['huangzhong', '老夫雖年近七旬，手中寶弓未老！願為主公奪下此山。'],
      ['zhugeliang', '山路只有兩條：西側階梯與東側坡道。深雪難行，騎兵尤其吃力。'],
      ['liubei', '佔領山頂據點，定軍山便是我們的了！'],
    ],
    outro: [
      ['旁白', '黃忠居高臨下，一戰斬殺夏侯淵，威震漢中。'],
      ['liubei', '漢中已定。眾將辛苦了！'],
      ['旁白', '— 第一章 完 —'],
    ],
  },
];

export const STORAGE_KEY = 'sanguo-chess-save-v1';
