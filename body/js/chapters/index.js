// 章節目錄：新增章節只要在這裡加一筆，並新增對應的模組檔
export const GROUPS = [
  { id: 'hall', name: '展廳' },
  { id: 'organ', name: '器官與系統' },
  { id: 'cell', name: '細胞與分子' },
  { id: 'repro', name: '生殖' },
];

export const CHAPTERS = [
  { id: 'home', group: 'hall', icon: '🧍', title: '人體總覽', blurb: '半透明的全身模型，點器官進入章節', cam: { pos: [0, 0.6, 17], target: [0, 0.3, 0] }, autoRotate: true, load: () => import('./home.js') },
  { id: 'cells', group: 'hall', icon: '🔬', title: '細胞館', blurb: '一顆典型的人體細胞與各種特化細胞', cam: { pos: [0, 2, 13], target: [0, 0, 0] }, autoRotate: true, load: () => import('./cells.js') },
  { id: 'heart', group: 'organ', icon: '❤️', title: '心臟與循環', blurb: '四個腔室、瓣膜、電傳導與兩套循環', cam: { pos: [0.8, 0.8, 10.5], target: [0, 0.2, 0] }, load: () => import('./heart.js') },
  { id: 'lung', group: 'organ', icon: '🫁', title: '肺與呼吸', blurb: '橫膈膜、支氣管樹與肺泡氣體交換', cam: { pos: [1.5, 0.5, 11], target: [1.2, 0, 0] }, load: () => import('./lung.js') },
  { id: 'digest', group: 'organ', icon: '🍽️', title: '消化系統', blurb: '蠕動、胃、肝膽胰、小腸絨毛與大腸', cam: { pos: [1.2, 0.2, 12.5], target: [1.0, 0, 0] }, load: () => import('./digest.js') },
  { id: 'brain', group: 'organ', icon: '🧠', title: '腦與神經', blurb: '大腦分區、小腦、腦幹與訊號路徑', cam: { pos: [6.5, 1.0, 3.2], target: [0, -0.3, 0] }, load: () => import('./brain.js') },
  { id: 'kidney', group: 'organ', icon: '🫘', title: '腎臟', blurb: '剖面構造與腎元的過濾、再吸收', cam: { pos: [0, 0.2, 12], target: [0, 0, 0] }, load: () => import('./kidney.js') },
  { id: 'eye', group: 'organ', icon: '👁️', title: '眼睛', blurb: '屈光成像、調節、瞳孔反射與視網膜', cam: { pos: [-1.5, 0.6, 8.5], target: [-1.2, 0, 0] }, load: () => import('./eye.js') },
  { id: 'dna', group: 'cell', icon: '🧬', title: 'DNA 的運作', blurb: '雙股螺旋、複製、轉錄與轉譯', cam: { pos: [0, 0, 16], target: [0, 0, 0] }, load: () => import('./dna.js') },
  { id: 'rbc', group: 'cell', icon: '🩸', title: '紅血球攜氧', blurb: '在肺裝載氧氣、在組織釋放，血紅素協同結合', cam: { pos: [0, 1.5, 12], target: [0, 0, 0] }, load: () => import('./rbc.js') },
  { id: 'neuron', group: 'cell', icon: '⚡', title: '神經元動作電位', blurb: '離子通道、跳躍式傳導與突觸', cam: { pos: [0, 1, 15], target: [0, 0, 0] }, load: () => import('./neuron.js') },
  { id: 'muscle', group: 'cell', icon: '💪', title: '肌肉收縮', blurb: '肌節、鈣離子開關與橫橋循環', cam: { pos: [2, 3, 9], target: [0, 0, 0] }, load: () => import('./muscle.js') },
  { id: 'membrane', group: 'cell', icon: '🔋', title: '細胞膜運輸與粒線體', blurb: '擴散、通道、幫浦與 ATP 合成酶', cam: { pos: [-3.5, 2.5, 9], target: [-3.5, 0, 0] }, load: () => import('./membrane.js') },
  { id: 'wbc', group: 'cell', icon: '🛡️', title: '白血球與免疫', blurb: '滾動、穿出血管、追蹤與吞噬細菌，以及抗體', cam: { pos: [12.8, 2.2, 9], target: [12.8, 1.1, 0] }, load: () => import('./wbc.js') },
  { id: 'platelet', group: 'cell', icon: '🩹', title: '血小板與凝血', blurb: '血管收縮、血小板栓、纖維蛋白網與修復', cam: { pos: [-13.4, 0.6, 11], target: [-13.4, 0, 0] }, load: () => import('./platelet.js') },
  { id: 'beta', group: 'cell', icon: '🍬', title: '胰島 β 細胞與胰島素', blurb: '血糖如何觸發胰島素分泌，以及胰島素的作用', cam: { pos: [-12, 1.6, 12.5], target: [-12, 0, 0] }, load: () => import('./beta.js') },
  { id: 'repro', group: 'repro', icon: '🚻', title: '生殖器官', blurb: '男性與女性生殖系統的構造、排卵與月經週期', cam: { pos: [0, 0.2, 15], target: [0, 0, 0] }, load: () => import('./repro.js') },
  { id: 'gamete', group: 'repro', icon: '🥚', title: '細胞分裂與精卵生成', blurb: '有絲分裂、減數分裂、精子與卵子的生成和受精', cam: { pos: [-7, 0.4, 7], target: [-7, 0, 0] }, load: () => import('./gamete.js') },
  { id: 'ejac', group: 'repro', icon: '🔁', title: '射精的生理過程', blurb: '勃起、泌精、射出與消退：神經、肌肉與腺體如何配合', cam: { pos: [1.0, 0.6, 15.5], target: [1.0, 0.1, 0] }, load: () => import('./ejac.js') },
];

export const SOON = ['懷孕與胎盤', '荷爾蒙與內分泌', '肝細胞代謝', '骨骼與造骨細胞', '皮膚與傷口癒合', 'T 細胞與病毒感染', '味覺與嗅覺細胞', '內耳毛細胞'];
