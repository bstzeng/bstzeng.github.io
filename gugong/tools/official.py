# 依故宮博物院官網各建築說明校正屋頂、瓦色、間數（在 doors.mjs 之後執行；可重複執行）
import json,sys
F=sys.argv[1]; s=open(F,encoding='utf8').read(); i=s.index('export default')+15; p=json.loads(s[i:].rstrip().rstrip(';'))
O={}
def t(names,**k):
    for n in names.split(): O.setdefault(n,{}).update(k)
t('抑齋',roof='jp',bays=2,glaze='yg'); t('同道堂',roof='xs'); t('景福宮',roof='xs',glaze='gy',bays=5); t('養性齋',roof='wd'); t('倦勤齋',roof='jp',glaze='gy'); t('符望閣 玉粹軒',glaze='yb')
t('鑾駕庫',glaze='yellow',roof='ys'); t('箭亭',glaze='yellow',roof='xs',bays=5); t('禊賞亭 臨溪亭 佛日樓 建福宮 古華軒 矩亭 慶壽堂 景福門',glaze='yg'); t('慶壽堂',roof='jp'); t('皇極門 錫慶門',roof='wd')
t('絳雪軒',roof='ys'); t('寶相樓 尋沿書屋 浮碧亭 澄瑞亭 遂初堂 御景亭 竹香館 雨花閣 暢音閣',glaze='gy'); t('遂初堂',roof='xs'); t('尋沿書屋',roof='jp'); t('碧螺亭',e=2,glaze='green')
t('延暉閣',roof='xs',bays=3); t('漱芳齋',roof='xs',bays=5); t('城隍廟',roof='ys',glaze='yellow',bays=5); t('內閣大堂 傳心殿',roof='ys',glaze='yellow'); t('南薰殿',roof='xs',bays=5); t('梵華樓 梵宗樓',roof='xs')
t('翊坤宮 儲秀宮 長春宮 太極殿 漱芳齋 倦勤齋 符望閣 景福宮 禊賞亭 古華軒 絳雪軒 文淵閣 樂壽堂 頤和軒 養性齋 體和殿 體元殿 麗景軒',su=1)
t('太和殿',rh=11.1); t('保和殿',rh=7.8); t('崇敬殿',roof='xs',bays=5)
n=0; miss=set(O)
for b in p['b']: # 太和門以北屬太和殿廣場
    if b['cp']=='太和門廣場' and b['z']<202: b['cp']='太和殿'; n+=1
for c in p['cp']:
    if c[0]=='太和殿': c[4]=202
    if c[0]=='太和門廣場': c[2]=202
p['w']=[w for w in p['w'] if w!=[-49.7,11.55,33,1.5]] # 改由 site.js 的 FW 畫
for b in p['b']:
    if b['n'] in O:
        miss.discard(b['n'])
        for k,v in O[b['n']].items():
            if b.get(k)!=v: b[k]=v; n+=1
open(F,'w',encoding='utf8').write(s[:i]+json.dumps(p,ensure_ascii=False,separators=(',',':'))+';\n'); print('改',n,'處；找不到：',miss)
