# 第二步：判定用途、朝向、屋頂等級、命名；用洪水填充確認每一間都走得到
import json,sys,math
import numpy as np
from scipy import ndimage as nd
D=sys.argv[1]; OUT=sys.argv[2]
S=json.load(open(D+'/stage1.json'))
P=lambda X,Y:(X+15.4,-Y-6)          # 圖面座標 → 遊戲座標
FIX={'承干宮':'承乾宮','鍾表館':'奉先殿後殿','鐘表館':'奉先殿後殿','鐘粹宮':'鍾粹宮','承干門':'承乾門','鐘粹門':'鍾粹門','干嬰門':'千嬰門','昌禕門':'昌祺門','衍褔門':'衍福門','徳阻門':'德陽門','鴰音左門':'徽音左門','鴰音右門':'徽音右門','建稫門':'建福門','璔瑞門':'增瑞門','綏杫門':'綏祉門','舂華門':'春華門','齋宮':'齋宮','膳房':'御膳房','吉雲樓1':'吉雲樓','後殿1':'壽康宮後殿','天穹寶殿':'天穹寶殿','梚章殿':'煥章殿','御花園西井亭':'御花園西井亭','御花園西井亭1':'御花園東井亭','金銀器館':'寧壽宮東廡','珍寶館':'寧壽宮東南廡','四合院牆1':'','清代年鑑':'東華門內庫房','公共廁所':'乾清門西值房','廣播室':'景運門內值房','珍寶館售票處':'錫慶門外值房','Gate of Truth and Compliance':'真順門旁值房','Room of Bamboo Fragrance':'竹香館門','Hall of Glorious Dawn':'旭輝庭','Pavilion of Practicing Inner Restraint':'抑齋','Cup Floating Stream':'','Floral Pendant Gate':'垂花門','城樓1':'西城牆內庫房','故宮':'神武門內西值房','翠雲館':'翠雲館','掠苑左門':'瓊苑左門','掠苑右門':'瓊苑右門','廣玍左門':'廣生左門','戲臺':'漱芳齋戲臺','臺':'','乾嬰門':'千嬰門','西煖殿':'西暖殿','端凝殿':'端凝殿','長春宮戲臺':'長春宮戲臺','翊坤門':'翊坤門','中宮殿':'慈寧宮後中宮殿','徵音左門':'徽音左門','徵音右門':'徽音右門','徵音左門':'徽音左門','遂初堂':'遂初堂','寶藴樓':'寶蘊樓','城牆':'','後殿':'永壽宮後殿','體和殿':'體和殿','井':'井亭','寶華殿':'寶華殿','翠賞樓':'萃賞樓'}
SKIP=('城牆','午門','神武門','東華門','西華門','city_gate')
AXN={'院牆5':'太和門內西廡','院牆8':'太和門內東廡','院牆7':'太和殿西廡','院牆6':'太和殿東廡','院牆3':'太和門外西廡（北段）','院牆1':'太和門外西廡（南段）','院牆4':'太和門外東廡（北段）','院牆2':'太和門外東廡（南段）','院牆11':'乾清宮西廡','院牆13':'交泰殿西廡','院牆15':'坤寧宮西廡','院牆12':'乾清宮東廡','院牆14':'交泰殿東廡','院牆16':'坤寧宮東廡','左側牆':'坤寧門西廡','右側牆':'坤寧門東廡','崇樓1':'西南崇樓','崇樓2':'東南崇樓','崇樓3':'西北崇樓','崇樓4':'東北崇樓'}
for i in range(1,9): AXN['側牆%d'%i]='太和門側廊' if i<5 else '三大殿側廊'
# 院落（圖面座標 x0,x1,y0,y1）
CP=[('永壽宮',-134,-86,298,353),('翊坤宮',-134,-86,353,405),('儲秀宮',-134,-86,405,450),('太極殿',-190,-141,298,349),('長春宮',-190,-141,349,403),('咸福宮',-190,-141,403,450),
('重華宮',-155,-114,454,512),('漱芳齋',-114,-83,450,512),('重華宮廚房',-187,-155,454,512),('建福宮花園',-256,-208,449,512),('建福宮',-208,-187,400,512),('延慶殿',-208,-189,298,349),('中正殿',-247,-208,358,449),('雨花閣',-247,-208,298,358),
('英華殿',-332,-262,406,513),('壽安宮',-332,-252,294,406),('壽康宮',-332,-278,140,289),('慈寧宮後三所',-277,-174,245,289),('慈寧宮',-277,-199,130,245),('慈寧宮頭所',-199,-173,128,245),('慈寧宮花園',-301,-248,-6,128),('慈寧宮造辦處',-248,-160,-20,128),('慈寧宮花園西院',-332,-301,-20,145),
('城隍廟',-383,-350,455,527),('神武門內西側連房',-390,-60,513,562),('西城牆內庫房',-385,-340,-385,461),('養心殿',-163,-85,243,293),('御膳房',-163,-85,199,243),('軍機處',-136,-85,184,199),('內務府',-262,-158,-98,-24),('方略館',-345,-185,-160,-98),('武英殿',-272,-200,-262,-157),('咸安宮舊址',-342,-272,-262,-150),('南薰殿',-328,-282,-346,-314),('西南庫房',-340,-146,-398,-324),
('景仁宮',54,103,298,350),('承乾宮',54,103,350,402),('鍾粹宮',54,103,402,456),('延禧宮',107,159,298,354),('永和宮',107,159,354,405),('景陽宮',107,159,405,456),('天穹寶殿',159,213,416,453),('內務府庫房',159,213,298,416),('乾東五所',54,213,456,512),
('齋宮',54,101,197,293),('毓慶宮',101,137,197,293),('奉先殿',137,213,150,293),('寧壽宮花園',219,259,343,514),('樂壽堂',255,300,343,514),('暢音閣',300,340,343,390),('慶壽堂',300,340,390,470),('景福宮',296,340,470,514),('寧壽宮',236,322,213,322),('寧壽宮西側院',219,236,213,343),('寧壽宮東側院',321,340,213,345),('皇極門',219,340,135,213),('東城牆內連房',340,357,-95,512),('神武門內東側連房',54,356,515,562),
('南三所西所',218,253,10,89),('南三所中所',253,286,10,89),('南三所東所',286,321,10,89),('南三所',218,321,-14,110),('御茶膳房',160,214,-25,128),('南三所東側太醫院',321,350,-14,102),('文華殿',138,202,-258,-115),('傳心殿',202,231,-257,-152),('國史館舊址',160,242,-152,-62),('東華門內',242,358,-300,-60),('內閣',109,260,-385,-329),('鑾駕庫',260,358,-385,-300),('箭亭',103,160,-60,130),
('太和殿',-137,107,-202,130),('太和門廣場',-137,107,-385,-202),('乾清宮',-85,54,195,425),('御花園',-84,54,425,513),('午門外',-120,100,-600,-385)]
# 屋頂：wd 廡殿 xs 歇山 ys 硬山 zs 攢尖 jp 捲棚 ld 盝頂 rd 圓攢尖；數字＝檐數
T={}
def t(names,**k):
    for n in names.split(): T.setdefault(n,{}).update(k)
t('太和殿',roof='wd',e=2,bays=11,dep=5,rank=5,beast=10,kind='taihe',back=1,ch=8.2,rh=10.5)
t('中和殿',roof='zs',e=1,bays=5,dep=5,rank=5,beast=7,kind='zhonghe',back=1,four=1,ch=6.6,rh=9)
t('保和殿',roof='xs',e=2,bays=9,dep=5,rank=5,beast=9,kind='baohe',back=1,ch=6.8,rh=8)
t('太和門',roof='xs',e=2,bays=9,dep=4,rank=5,beast=7,kind='taihemen',gate=1,ch=6.4,rh=7)
t('昭德門 貞度門 協和門 熙和門 左翼門 右翼門',roof='xs',e=1,bays=5,rank=4,beast=5,kind='gatehall',gate=1,ch=5.4)
t('中左門 中右門 後左門 後右門',roof='xs',e=1,bays=5,rank=4,beast=5,kind='gatehall',gate=1,ch=5)
t('西南崇樓 東南崇樓 西北崇樓 東北崇樓',roof='xs',e=2,bays=5,dep=5,rank=4,floors=2,kind='store',ch=5)
t('體仁閣 弘義閣',roof='wd',e=2,floors=2,bays=9,rank=4,beast=7,kind='tirenge',ch=6.4,rh=6.5)
t('乾清門',roof='xs',e=1,bays=5,rank=5,beast=7,kind='qianqingmen',gate=1,ch=6)
t('乾清宮',roof='wd',e=2,bays=9,dep=5,rank=5,beast=9,kind='qianqing',back=1,ch=6.6,rh=8)
t('交泰殿',roof='zs',e=1,bays=3,dep=3,rank=5,beast=7,kind='jiaotai',back=1,four=1,ch=5.4,rh=7)
t('坤寧宮',roof='wd',e=2,bays=9,dep=3,rank=5,beast=7,kind='kunning',back=1,ch=6,rh=7)
t('坤寧門',roof='xs',e=1,bays=3,rank=4,kind='gatehall',gate=1,ch=4.2)
t('日精門 月華門 景和門 隆福門 景運門 隆宗門',roof='xs',e=1,bays=5,rank=4,beast=5,kind='gatehall',gate=1,ch=4.8)
t('龍光門 鳳彩門 鳳采門 永祥門 增瑞門',roof='ys',bays=3,kind='gatehall',gate=1,ch=3.6)
t('東暖殿 西暖殿 昭仁殿 弘德殿',roof='xs',bays=3,rank=4,kind='study')
t('景仁宮 承乾宮 鍾粹宮 永和宮 永壽宮 翊坤宮 儲秀宮 太極殿 長春宮',roof='xs',bays=5,rank=4,beast=5,kind='palace',ch=4.6)
t('景陽宮 咸福宮',roof='wd',bays=3,rank=4,beast=5,kind='palace',ch=4.6)
t('景陽宮',kind='library'); t('咸福宮',kind='xianfu')
t('儲秀宮',kind='chuxiu',rank=3); t('翊坤宮',kind='yikun',rank=3,back=1); t('長春宮',kind='changchun',rank=3); t('太極殿',kind='palace',rank=3)
t('體和殿 體元殿 麗景軒 同道堂 御書房 同順齋 永壽宮後殿 怡情書史',roof='ys',bays=5,rank=3,kind='bedroom',ch=4)
t('體和殿 體元殿',kind='dining',back=1); t('御書房',kind='library')
t('養心殿',roof='xs',bays=7,rank=4,beast=5,kind='yangxin',back=1,ch=4.8,porch=1)
t('體順堂 燕禧堂',roof='ys',bays=3,rank=3,kind='bedroom')
t('皇極殿',roof='wd',e=2,bays=9,dep=5,rank=5,beast=9,kind='huangji',back=1,ch=6.4,rh=7.6)
t('寧壽宮',roof='xs',bays=7,rank=5,beast=7,kind='kunning',back=1,ch=5.4)
t('寧壽門 養性門',roof='xs',bays=5,rank=5,beast=7,kind='gatehall',gate=1,ch=5)
t('養性殿',roof='xs',bays=5,rank=4,beast=7,kind='yangxin',back=1,ch=4.8,porch=1)
t('樂壽堂',roof='xs',bays=7,rank=4,beast=7,kind='leshou',back=1,ch=5.6)
t('頤和軒',roof='xs',bays=7,rank=4,kind='bedroom',back=1,ch=4.8)
t('景祺閣',roof='xs',bays=7,floors=2,rank=3,kind='study',ch=4)
t('暢音閣',roof='xs',e=3,floors=3,bays=3,dep=3,rank=3,kind='theatre',open=1,ch=5.2,rh=4.5)
t('閱是樓',roof='jp',floors=2,bays=5,rank=3,kind='bedroom',ch=4,face=0)
t('扮戲樓',roof='jp',floors=1,bays=7,rank=2,kind='backstage',ch=4)
t('符望閣',roof='zs',e=2,floors=2,bays=5,dep=5,rank=3,kind='fuwang',ch=4.6,rh=6)
t('倦勤齋',roof='ys',bays=9,rank=3,kind='juanqin',ch=4)
t('古華軒',roof='jp',bays=5,rank=3,kind='pavilion',open=1,ch=4)
t('禊賞亭',roof='zs',bays=3,rank=3,kind='xishang',open=1,ch=3.6); t('遂初堂',roof='ys',bays=5,rank=3,kind='bedroom',back=1)
t('萃賞樓 延趣樓 雲光樓',roof='xs',floors=2,bays=5,rank=3,kind='study',ch=3.8); t('三友軒 玉粹軒 旭輝庭 抑齋',roof='xs',bays=3,rank=3,kind='study')
t('竹香館',roof='xs',floors=2,bays=3,rank=3,kind='study',ch=3.4); t('碧螺亭',roof='rd',sides=5,rank=3,kind='pavilion',open=1,glaze='blue',ch=3.4)
t('撷芳亭 擷芳亭 聳秀亭',roof='zs',bays=1,rank=3,kind='pavilion',open=1,ch=3.2)
t('景福宮',roof='jp',bays=5,rank=3,kind='bedroom'); t('梵華樓',roof='jp',floors=2,bays=7,rank=3,kind='fohua',ch=4); t('佛日樓',roof='xs',floors=2,bays=3,rank=3,kind='buddha',ch=4)
t('慶壽堂 尋沿書屋',roof='ys',bays=5,rank=3,kind='bedroom')
t('奉先殿',roof='wd',e=2,bays=9,dep=4,rank=5,beast=9,kind='clocks',back=1,ch=6.2,rh=7); t('奉先殿後殿',roof='wd',bays=9,rank=5,beast=7,kind='ancestor',ch=5.6)
t('齋宮',roof='xs',bays=5,rank=4,kind='palace',back=1,ch=4.8,porch=1); t('誠肅殿',roof='xs',bays=7,rank=4,kind='bedroom'); t('毓慶宮 惇本殿 繼德堂',roof='ys',bays=5,rank=3,kind='study',back=1); t('繼德堂',back=0)
t('文華殿',roof='xs',bays=5,rank=4,beast=7,kind='wenhua',back=1,ch=5.6); t('主敬殿',roof='xs',bays=5,rank=4,kind='gallery',ch=5)
t('武英殿',roof='xs',bays=5,rank=4,beast=7,kind='wuying',back=1,ch=5.6); t('敬思殿',roof='xs',bays=5,rank=4,kind='printing',ch=5)
t('文華門 武英門',roof='xs',bays=5,rank=4,beast=5,kind='gatehall',gate=1,ch=4.8)
t('本仁殿 集義殿 凝道殿 煥章殿',roof='xs',bays=5,rank=3,kind='gallery'); t('浴德堂',roof='jp',bays=3,rank=2,kind='bath')
t('文淵閣',roof='xs',e=1,floors=2,bays=6,rank=3,kind='wenyuan',glaze='black',ch=5,back=1); t('南薰殿',roof='xs',bays=5,rank=4,kind='portraits',ch=4.8)
t('碑亭',roof='ld',bays=1,rank=3,kind='stele',ch=4.4); t('英華殿碑亭',roof='zs',e=2,bays=1,rank=3,kind='stele',ch=3.6)
t('欽安殿',roof='ld',e=2,bays=5,dep=3,rank=4,beast=7,kind='qinan',ch=5.4,rh=4.5); t('千秋亭 萬春亭',roof='qc',e=2,bays=3,dep=3,rank=4,kind='buddha1',four=1,ch=4.4)
t('浮碧亭 澄瑞亭',roof='zs',bays=3,rank=3,kind='pavilion',open=1,ch=3.6); t('御景亭',roof='zs',bays=1,rank=3,kind='pavilion',open=1,ch=3.4,skipb=1)
t('玉翠亭 凝香亭',roof='zs',bays=1,rank=3,kind='pavilion',open=1,ch=3,glaze='green'); t('四神祠',roof='rd',sides=8,rank=3,kind='buddha1',ch=3.2)
t('絳雪軒 養性齋',roof='jp',bays=5,rank=2,kind='study',ch=4); t('養性齋',floors=2); t('延暉閣',roof='jp',floors=2,bays=3,rank=3,kind='study',ch=4.4); t('擒藻堂 摛藻堂',roof='ys',bays=5,rank=3,kind='library'); t('位育齋',roof='ys',bays=5,rank=3,kind='buddha')
t('御花園西井亭 御花園東井亭 井亭',roof='ld',bays=1,rank=3,kind='well',open=1,ch=2.8)
t('漱芳齋',roof='ys',bays=5,rank=3,kind='shufang',back=1,ch=4.2); t('漱芳齋戲臺',roof='xs',e=2,bays=3,rank=3,kind='stage',open=1,ch=5.2,face=2)
t('長春宮戲臺',roof='jp',bays=3,rank=3,kind='stage',open=1,ch=3.8,face=2); t('重華宮 崇敬殿 翠雲館',roof='ys',bays=5,rank=3,kind='bedroom',back=1); t('崇敬殿',roof='xs',kind='palace')
t('慈寧宮',roof='xs',e=2,bays=7,dep=4,rank=5,beast=9,kind='cining',back=1,ch=6,rh=7); t('大佛堂',roof='xs',bays=7,rank=4,kind='buddhabig',ch=5.4); t('慈寧門',roof='xs',bays=5,rank=5,beast=7,kind='gatehall',gate=1,ch=4.8)
t('徽音左門 徽音右門',roof='xs',bays=3,rank=3,kind='gatehall',gate=1,ch=4)
t('壽康宮',roof='xs',bays=5,rank=4,beast=5,kind='shoukang',back=1,ch=4.8); t('壽康宮後殿',roof='xs',bays=5,rank=4,kind='bedroom'); t('壽安宮 春禧殿',roof='xs',bays=5,rank=4,kind='palace',back=1,ch=4.6)
t('英華殿',roof='wd',bays=5,rank=4,beast=5,kind='buddhabig',ch=5); t('英華殿山門',roof='xs',bays=3,rank=3,kind='gatehall',gate=1,ch=3.6)
t('咸若館',roof='xs',bays=5,rank=4,kind='buddhabig',ch=4.8,porch=1); t('寶相樓 吉雲樓',roof='jp',floors=2,bays=7,rank=3,kind='fohua',ch=3.8); t('慈蔭樓',roof='jp',floors=2,bays=5,rank=3,kind='buddha',ch=3.8); t('臨溪亭',roof='zs',bays=3,rank=3,kind='pavilion1',four=1,ch=3.4); t('含清齋 延壽堂',roof='jp',bays=3,glaze='grey',rank=1,kind='bedroom')
t('雨花閣',roof='yh',e=3,floors=3,bays=3,dep=3,rank=4,kind='yuhua',ch=5,rh=4.5); t('梵宗樓 東配樓 西配樓',roof='jp',floors=2,bays=3,rank=3,kind='buddha',ch=3.4); t('寶華殿 中正殿',roof='xs',bays=3,rank=4,kind='buddhabig',ch=4.6)
t('延春閣',roof='zs',e=2,floors=2,bays=5,dep=5,rank=3,kind='fuwang',ch=4.6,rh=5.5); t('靜怡軒',roof='xs',bays=5,rank=3,kind='bedroom'); t('慧曜樓',roof='jp',floors=2,bays=5,rank=3,kind='fohua',ch=3.4); t('敬勝齋',roof='ys',bays=9,rank=3,kind='study')
t('惠風亭',roof='zs',e=2,bays=3,rank=3,kind='pavilion',open=1); t('建福宮 撫辰殿',roof='jp',bays=3,rank=3,kind='palace',glaze='blue'); t('撫辰殿',glaze='yellow',back=1); t('延慶殿',roof='ys',bays=3,rank=3,kind='bedroom')
t('箭亭',roof='xs',bays=5,rank=3,beast=5,kind='jianting',ch=4.6); t('寶蘊樓',roof='west',bays=9,floors=2,kind='store2',ch=4.4,glaze='grey'); t('延禧宮',roof='iron',bays=3,floors=2,kind='lingzhao',ch=4)
t('軍機處',roof='ys',glaze='yellow',rank=1,bays=9,kind='junji',ch=3.2); t('九卿房',roof='ys',rank=1,bays=9,kind='office',ch=3.2)
t('上書房 南書房',roof='jp',rank=3,kind='school',ch=4); t('端凝殿 懋勤殿',roof='jp',rank=3,kind='library',ch=4)
t('敬事房 如意館 四執庫 古董房 壽藥房',roof='ys',rank=1,bays=5,kind='office'); t('壽藥房',kind='pharmacy'); t('如意館',kind='painting'); t('四執庫',kind='wardrobe'); t('古董房',kind='curio')
t('緞庫 茶庫 南果房',roof='ys',rank=1,bays=5,kind='store'); t('緞庫',kind='silk'); t('茶庫',kind='tea')
t('天穹寶殿',roof='xs',bays=5,rank=4,kind='daoist'); t('城隍廟',roof='xs',bays=3,rank=2,kind='daoist')
t('內閣大堂',roof='ys',rank=1,bays=3,glaze='grey',kind='office'); t('紅本庫 實錄庫',roof='ys',rank=1,bays=11,glaze='yellow',kind='archive',ch=5); t('鑾駕庫',roof='ys',rank=1,glaze='grey',kind='carriage'); t('御茶膳房',roof='ys',glaze='yellow',kind='kitchen',rank=1); t('御膳房',roof='ys',glaze='yellow',kind='kitchen',rank=1)
t('御藥房 太醫院',roof='ys',glaze='yellow',kind='pharmacy',rank=1); t('擷芳殿 西所 中所 東所',roof='ys',glaze='green',bays=5,rank=3,kind='bedroom'); t('東所 中所 西所',roof='xs',kind='palace',back=1)
t('方略館',roof='xs',glaze='grey',kind='printing',rank=1); t('上駟院',glaze='grey',kind='stable',rank=1); t('祭神庫',kind='archive',rank=1); t('戲衣庫',kind='wardrobe',rank=1); t('內務府',roof='ys',glaze='grey',kind='office',rank=1)
t('天一門',roof='brick',gate=1,kind='smallgate'); t('垂花門 重華門',gate=1,kind='smallgate')
PLAT=[(-15.5,478),(78,315),(168,228),(149,265),(168,265),(186,265),(-15,130),(-15,70),(-15,20),(-15,300),(-15,345),(-15,398),(-15,245)]  # 月台／丹陛
LINK=[(78,270),(277,481),(-124,280),(-303,265)]
CORR=[]
cand=[];items=[];walls=[];plats=[];log=[]
def cp_of(x,z):
    X,Y=x-15.4,-(z+6)
    for c in CP:
        if c[1]<=X<=c[2] and c[3]<=Y<=c[4]: return c
for b in S['B']:
    n=b['n'].replace('鹹','咸').replace('承幹','承乾').replace('鐘錶館','鐘表館'); n=FIX.get(n,n); n=AXN.get(n,n)
    if n.endswith('音左門') or n.endswith('音右門'): n='徽'+n[1:]
    if any(n.startswith(s) for s in SKIP) or n.endswith('城牆'): continue
    if n.startswith('房子') or n.startswith('平房') or n.startswith('小房') or n.startswith('城樓') or n.startswith('西華門屏風'): n=''
    X,Y=b['c'][0]-15.4,-(b['c'][1]+6)
    if Y>563 or Y<-392 or X<-383 or X>357: continue
    un=not n
    if un and b['a']>300 and any(o['n'] and o is not b and b['b'][0]<o['c'][0]<b['b'][2] and b['b'][1]<o['c'][1]<b['b'][3] and o['a']>150 and not o['n'].startswith('院') for o in S['B']) and b['fill']>.35 and not(X>219 and 200<Y<330) and not(X>300 and 340<Y<392) and b['a']/max(1,(b['b'][2]-b['b'][0])*(b['b'][3]-b['b'][1]))>.42:
        plats.append([b['poly'],round(X),round(Y),round(b['a'])]); continue
    if un and -85<X<55 and -90<Y<175 and b['a']>60: plats.append([b['poly'],round(X),round(Y),round(b['a'])]); continue
    if un and -62<X<33 and 215<Y<408 and b['a']>25: plats.append([b['poly'],round(X),round(Y),round(b['a'])]); continue
    if un and any(abs(X-a)<6 and abs(Y-c)<5 for a,c in PLAT): plats.append([b['poly'],round(X),round(Y),round(b['a'])]); continue
    rs=b['rects']
    if not rs: # 太細：牆或小門
        x0,z0,x1,z1=b['b']; rs=[[(x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0]]
        w,d=rs[0][2],rs[0][3]
        if min(w,d)>4 and max(w,d)>12:  # 折線牆
            q=b['poly']
            continue
    if n.endswith('門') or n in T and T[n].get('gate'): rs=rs[:1]
    elif n in T and n not in('文華殿','武英殿','寶蘊樓','內務府','上書房','南書房'): 
        rs=rs[:1]
    for k,(x,z,w,d) in enumerate(rs):
        if n in('文華殿','武英殿') and k==1: nn={'文華殿':'主敬殿','武英殿':'敬思殿'}[n]
        else: nn=n
        if n in('文華殿','武英殿') and k>=2: 
            items.append(dict(n=n+'穿堂',x=x,z=z,w=w,d=d,link=1)); continue
        if min(w,d)<3.6 and max(w,d)>9 and (un or n.startswith('太和') is False and not n.endswith('門') and n not in T): walls.append([x,z,w,d]); continue
        if un and min(w,d)<=4.4 and max(w,d)<=9.5: cand.append([x,z,w,d]); continue
        if un and w*d<14: continue
        items.append(dict(n=nn,x=x,z=z,w=w,d=d,part=k))
# 牆線：吸附到水平／垂直
for a,b,c,d in S['W']:
    dx,dz=abs(c-a),abs(d-b)
    if max(dx,dz)<1.2: continue
    X=(a+c)/2-15.4; Y=-((b+d)/2+6)
    if X<-384 or X>357 or Y>562 or Y<-393: continue
    if dx>3*dz: walls.append([(a+c)/2,(b+d)/2,dx+.8,.9])
    elif dz>3*dx: walls.append([(a+c)/2,(b+d)/2,.9,dz+.8])
for w in walls: # 牆厚統一
    if w[2]>w[3]: w[3]=min(max(w[3],.9),1.5)
    else: w[2]=min(max(w[2],.9),1.5)
# 乾清宮台基上的矮牆不當宮牆
walls=[w for w in walls if not(abs(w[0])<54 and -424<w[1]<-215)]
for x,z,w,d in cand:
    hz=w>d*1.1 if abs(w-d)>.6 else None; hit=0
    for q in walls:
        if abs(q[0]-x)<(q[2]+w)/2+1 and abs(q[1]-z)<(q[3]+d)/2+1:
            qh=q[2]>q[3]
            if hz is None or qh==hz or min(w,d)<2.8: hit+=1
    if hit and min(w,d)<=3.7: items.append(dict(n='',x=x,z=z,w=w,d=d,gate=1,small=1))
    elif min(w,d)>=3 and w*d>=15: items.append(dict(n='',x=x,z=z,w=w,d=d))
LK=[(94,-272,'齋宮穿堂'),(293,-487,'頤和軒穿廊'),(-108,-286,'養心殿穿堂'),(-288,-268,'壽康宮穿堂'),(134.8,-265,'毓慶宮穿堂')]
for it in list(items):
    for a,c,nm in LK:
        if not it['n'] and abs(it['x']-a)<5 and abs(it['z']-c)<5: it.update(n=nm,link=1); it.pop('gate',0); it.pop('small',0)
    if not it['n'] and ((abs(it['x']+113)<9 and abs(it['z']+267)<4) or (abs(it['x']-194)<6 and abs(it['z']+271)<5) or (240<it['x']<350 and -262<it['z']<-244 and 265<it['x']<322)): items.remove(it)
    if it['n'] in('上書房','南書房') and it['w']*it['d']<90: items.remove(it)
# 大門：OSM 輪廓含踏跺，改用台基本體（圖面座標 x0,x1,y0,y1；屋簷內縮量）
OV={'左翼門':(83.5,104,-75,-43.5,2.2),'右翼門':(-136.5,-116.5,-75,-42,2.2),'協和門':(82,103,-325,-288.5,2.6),'熙和門':(-134.5,-114,-325.5,-289,2.6),'中左門':(48.5,73.8,-23,-7,.8),'後左門':(48.5,73.8,107,123,.8),'中右門':(-108,-82.5,-23,-7,.8),'後右門':(-108,-82.5,107,123,.8),
'昭德門':(33.8,60,-231,-210,1.6),'貞度門':(-93,-67,-231,-210,1.6),'太和門':(-44.5,11.5,-235,-206,2.4),'體仁閣':(78,106,-147,-84,3.6),'弘義閣':(-137.5,-111,-147,-85,3.6),'景運門':(82,101,152,184.5,2),'隆宗門':(-133.5,-115,152,184.5,2),'乾清門':(-35.5,2,201,221,1.6),
'日精門':(30,47.5,234,254.5,1.6),'月華門':(-77,-59.5,234,254.5,1.6),'景和門':(30,47,338.5,359,1.6),'隆福門':(-77.5,-60.5,338.5,359,1.6)}
seen=set()
for it in list(items):
    n=it['n']
    if ('廡' in n or '側廊' in n) and it.get('part',0)>0 and it['w']*it['d']<75: items.remove(it); continue
    if n in OV:
        if n in seen: items.remove(it); continue
        seen.add(n); a,b,c,d,i=OV[n]; x0,z1=P(a,c); x1,z0=P(b,d)
        it['pf']=[(x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0]; it.update(x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0-2*i,d=z1-z0-2*i)
    if not n and abs(it['x']-284.6)<3 and abs(it['z']-146)<4: it['gate']=1; it['small']=1
print('OV missing',set(OV)-seen)
# 門：依名稱或小型
for it in items:
    n=it['n']
    if n in T: it.update({k:v for k,v in T[n].items() if k!='gate'}); 
    if n in T and T[n].get('gate'): it['gate']=1
    if n.endswith('門') and n not in T: it['gate']=1; it['small']=1
# 朝向
def blocked(it,dx,dz,off):
    x=it['x']+dx*(it['w']/2)+(0 if dx else off); z=it['z']+dz*(it['d']/2)+(0 if dz else off)
    for s in range(1,41):
        px,pz=x+dx*s,z+dz*s
        for o in obst:
            if o is not it and abs(px-o[0])<o[2]/2 and abs(pz-o[1])<o[3]/2: return s
    return 41
for it in items: it['r']=[it['x'],it['z'],it['w'],it['d']]
obst=[it['r'] for it in items]+walls
class _:pass
def free(it,dx,dz):
    L=it['w'] if dz else it['d']; k=0
    me=it['r']
    for o in(-.3,0,.3):
        x=it['x']+dx*(it['w']/2)+(0 if dx else o*L); z=it['z']+dz*(it['d']/2)+(0 if dz else o*L); s=1
        while s<40 and not any(o2 is not me and abs(x+dx*s-o2[0])<o2[2]/2 and abs(z+dz*s-o2[1])<o2[3]/2 for o2 in obst): s+=1
        k+=s
    return k/3
DIRS={0:(0,1),1:(1,0),2:(0,-1),3:(-1,0)}   # 正面：0 南 1 東 2 北 3 西
names={}
for it in items:
    c=cp_of(it['x'],it['z']); it['cp']=c[0] if c else ''
    if it.get('link'): it['f']=0; continue
    ew=it['w']>=it['d']*.98
    if it['n'] in T and not it.get('gate') and it.get('roof') in('zs','qc','rd','ld','yh'): ew=True
    if it.get('gate'):
        if it.get('small'): # 依旁邊牆的走向
            h=v=0
            for w in walls:
                if abs(w[0]-it['x'])<w[2]/2+4 and abs(w[1]-it['z'])<w[3]/2+4:
                    if w[2]>w[3]: h+=1
                    else: v+=1
            ew=it['w']>it['d']*1.15 or (it['w']>it['d']*.87 and h>=v)
        f=0 if ew else (1 if it['x']>0 else 3)
        if it['n'] in('景運門','左翼門','協和門','日精門','景和門'): f=3
        if it['n'] in('昭德門','貞度門','中左門','中右門','後左門','後右門','太和門','乾清門'): f=0
        if it['n'] in('龍光門','永祥門'): f=3
        if it['n'] in('鳳彩門','鳳采門','增瑞門'): f=1
        if it['n'] in('隆宗門','右翼門','熙和門','月華門','隆福門'): f=1
    elif '側廊' in it['n']: f=0
    elif 'face' in it: f=it['face']
    elif it['n'] in T and it.get('rank',0)>=3 and ew: f=0
    else:
        if ew: a,b2=free(it,0,1),free(it,0,-1); f=0 if a+6>=b2 else 2
        else:
            a,b2=free(it,1,0),free(it,-1,0)
            if c: # 偏向院落中軸
                cx=(c[1]+c[2])/2+15.4; 
                if abs(cx-it['x'])>5: 
                    if cx>it['x']: a+=9
                    else: b2+=9
            f=1 if a>=b2 else 3
    it['f']=f
# 命名
cnt={}
D8={}
for it in items:
    if it['n'] or it.get('link'): continue
    if it.get('gate'): it['n']=(it['cp'] or '宮牆')+'隨牆門'; it['auto']=1; continue
    c=it['cp'] or '宮牆內'; cc=next((q for q in CP if q[0]==c),None)
    main=next((m for m in items if m['n']==c and not m.get('auto')),None)
    if main:
        dx,dz=it['x']-main['x'],it['z']-main['z']
        if it['f'] in(1,3): p=('東' if dx>0 else '西')+('配殿' if it['d']>9 else '廂房')
        elif abs(dx)<6: p='後殿' if dz<0 else '前殿'
        else: p=('東' if dx>0 else '西')+('耳房' if abs(dz)<9 else '側房')
    elif cc:
        cx,cz=(cc[1]+cc[2])/2+15.4,-(cc[3]+cc[4])/2-6; dx,dz=it['x']-cx,it['z']-cz
        p=('連房' if max(it['w'],it['d'])>24 else '房舍')
        if '連房' in c or '庫房' in c: p=''
    else: p='房舍'
    base=c+p if p else c; cnt[base]=cnt.get(base,0)+1; it['n']=base; it['auto']=1; it['k']=cnt[base]
for it in items:
    if it.get('auto') and it.get('k') and cnt[it['n']]>1: it['n']+='·'+'一二三四五六七八九十百'[min(it['k'],10)-1] if it['k']<=10 else '·第%d間'%it['k']
# 預設屬性
GREEN=('南三所',); GREY=('西城牆','東城牆','神武門內','城隍廟','內務府','方略館','咸安宮','西南庫房','東華門內','傳心殿','國史館','內閣','鑾駕庫','慈寧宮造辦處','慈寧宮花園西院','箭亭','宮牆')
for it in items:
    long=max(it['w'],it['d']) if it['f']%2==0 or it['w']<it['d'] else max(it['w'],it['d'])
    W0=it['w'] if it['f']%2==0 else it['d']; D0=it['d'] if it['f']%2==0 else it['w']
    if 'bays' not in it:
        nb=max(1,round((W0-2)/3.6)); it['bays']=nb if nb%2 or nb>9 else nb-1 if W0/nb<3.7 else nb+1
    it.setdefault('roof','ys'); it.setdefault('e',1); it.setdefault('rank',2 if it['cp'] and not it['cp'].startswith(GREY) else 1); it.setdefault('ch',round(min(4.0,2.9+D0*.06),2))
    it.setdefault('glaze','green' if it['cp'].startswith(GREEN) else 'grey' if it['cp'].startswith(GREY) else 'yellow')
    if not it.get('kind'):
        n=it['n']
        it['kind']='smallgate' if it.get('gate') else 'corridor' if ('廡' in n or '側廊' in n) else 'store' if any(k in it['cp'] for k in('庫','連房','造辦處')) else 'side' if '配殿' in n else 'bedroom' if '後殿' in n else 'servant' if any(k in n for k in('耳房','側房','廂房')) else 'office' if any(k in it['cp'] for k in('內閣','國史館','方略館','內務府','傳心殿','咸安宮')) else 'servant'
# ---------- 可達性 ----------
Rz=.5; X0,Z0,X1,Z1=-374,-572,376,392
NX,NZ=int((X1-X0)/Rz),int((Z1-Z0)/Rz)
def cell(x0,z0,x1,z1): return slice(max(0,int((z0-Z0)/Rz)),max(0,int(math.ceil((z1-Z0)/Rz)))),slice(max(0,int((x0-X0)/Rz)),max(0,int(math.ceil((x1-X0)/Rz))))
def bw(it): # 門洞寬
    W0=it['w'] if it['f']%2==0 else it['d']; return max(1.6,min(6,W0/it['bays']*.8))
def build():
    M=np.zeros((NZ,NX),bool)
    for w in walls: M[cell(w[0]-w[2]/2,w[1]-w[3]/2,w[0]+w[2]/2,w[1]+w[3]/2)]=1
    for it in items: # 先清空建築內部，再畫外牆
        M[cell(it['x']-it['w']/2,it['z']-it['d']/2,it['x']+it['w']/2,it['z']+it['d']/2)]=0
    for it in items:
        if it.get('open') or it.get('link'): continue
        i=0 if it.get('small') else .8; x0,z0,x1,z1=it['x']-it['w']/2+i,it['z']-it['d']/2+i,it['x']+it['w']/2-i,it['z']+it['d']/2-i; h=.5
        if it.get('small'):
            if it['f']%2==0: M[cell(x0,z0,it['x']-1,z1)]=1; M[cell(it['x']+1,z0,x1,z1)]=1
            else: M[cell(x0,z0,x1,it['z']-1)]=1; M[cell(x0,it['z']+1,x1,z1)]=1
            continue
        for s in((x0,z0,x1,z0+h),(x0,z1-h,x1,z1),(x0,z0,x0+h,z1),(x1-h,z0,x1,z1)): M[cell(*s)]=1
        g=max(1.6,bw(it)*.5)/2+.3
        sides={it['f']}
        if it.get('gate') or it.get('back'): sides.add((it['f']+2)%4)
        if it.get('four'): sides={0,1,2,3}
        for f in sides:
            dx,dz=DIRS[f]; cx,cz=it['x']+dx*(it['w']/2-i),it['z']+dz*(it['d']/2-i)
            M[cell(cx-(1.3 if dx else g),cz-(1.3 if dz else g),cx+(1.3 if dx else g),cz+(1.3 if dz else g))]=0
    return M
added=[]
def flood():
    M=build(); F=~nd.binary_dilation(M,iterations=0) if False else ~M
    lab,n=nd.label(F); s=lab[int((360-Z0)/Rz),int((0-X0)/Rz)]
    return M,lab,n,s
def seed(it): return int((it['z']-Z0)/Rz),int((it['x']-X0)/Rz)
for rnd in range(14):
    M,lab,n,s=flood(); bad=[it for it in items if lab[seed(it)]!=s]
    regs={lab[seed(it)] for it in bad}; print('round',rnd,'regions',n,'unreached',len(bad))
    if not bad: break
    reach=nd.binary_dilation(lab==s,iterations=4); prog=0
    for g in regs:
        if g==0: continue
        reg=lab==g
        near=nd.binary_dilation(reg,iterations=4)&reach&M
        ok=False
        zz,xx=np.nonzero(near)
        if len(zz):
            pts=np.stack([X0+(xx+.5)*Rz,Z0+(zz+.5)*Rz],1); cen=pts.mean(0)
            for w in walls:
                m=(abs(pts[:,0]-w[0])<w[2]/2+.3)&(abs(pts[:,1]-w[1])<w[3]/2+.3)
                if m.sum()<30: continue
                q=pts[m]; hz=w[2]>w[3]; ax=0 if hz else 1
                v=np.sort(q[:,ax]); mid=np.median(v); 
                if mid-(w[ax]-w[ax+2]/2)<2 or (w[ax]+w[ax+2]/2)-mid<2: continue
                it=dict(n='',x=float(mid) if hz else w[0],z=w[1] if hz else float(mid),w=4.6 if hz else 2.6,d=2.6 if hz else 4.6,gate=1,small=1,f=0 if hz else 1)
                if any(abs(it['x']-o['x'])<(it['w']+o['w'])/2 and abs(it['z']-o['z'])<(it['d']+o['d'])/2 for o in items): continue
                c=cp_of(it['x'],it['z']); it.update(cp=c[0] if c else '',bays=1,roof='ys',e=1,rank=2,ch=2.9,glaze='yellow',kind='smallgate',auto=2); it['n']=(it['cp'] or '宮牆')+'隨牆門'
                items.append(it); added.append(it); ok=True; prog=1; break
        if not ok: # 被房屋包圍：讓其中一間前後相通
            for it in sorted(items,key=lambda i:i['w']*i['d']):
                if it.get('gate') or it.get('four') or it.get('open'): continue
                f=it['f'] if lab[seed(it)]==s else None
                sd={}
                for ff,(dx,dz) in DIRS.items():
                    p=lab[min(NZ-1,max(0,int((it['z']+dz*(it['d']/2+1)-Z0)/Rz))),min(NX-1,max(0,int((it['x']+dx*(it['w']/2+1)-X0)/Rz)))]
                    sd[ff]=p
                o=(it['f']+2)%4
                if not it.get('back') and {sd[it['f']],sd[o]}=={g,s}: it['back']=1; ok=prog=1; break
                if lab[seed(it)]==g and sd[it['f']] not in(s,) and not it.get('_t'):
                    for ff in(o,(it['f']+1)%4,(it['f']+3)%4):
                        if sd[ff]==s and (ff%2==it['f']%2 or True):
                            it['f']=ff; it['_t']=1; ok=prog=1; break
                    if ok: break
    if not prog: break
for it in bad: print('  X',it['n'],round(it['x']-15.4),round(-it['z']-6),it['f'],it['w'],it['d'])
items=[i for i in items if not(i in bad and i.get('small'))]
print(len(items),'items',len(added),'auto gates',len(walls),'walls',len(plats),'plats')
from collections import Counter; print(Counter(it['kind'] for it in items).most_common())
for p in plats: print('plat',p[1:],end=' ')
json.dump(dict(items=items,walls=walls,plats=[p[0] for p in plats],water=S['water'],trees=S['trees'],woods=S['woods'],bridges=S['P']),open(OUT,'w'),ensure_ascii=False)
