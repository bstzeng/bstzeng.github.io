# 第三步：切牆、平台、精簡輸出 js/plan.js
import json,sys
exec(open(sys.path[0]+'/plan1.py').read().split('B=[];W=[]')[0].replace('import opencc; cc=opencc.OpenCC(\'s2t\')',''))
S=json.load(open(D+'/stage2.json')); I=S['items']
G={'太和門':3.4,'昭德門':1.3,'貞度門':1.3,'協和門':1.3,'熙和門':1.3,'左翼門':1.5,'右翼門':1.5,'中左門':1.5,'中右門':1.5,'後左門':1.5,'後右門':1.5,'體仁閣':2.6,'弘義閣':2.6,'乾清門':2.4,'日精門':1.4,'月華門':1.4,'景和門':1.4,'隆福門':1.4,'景運門':1.2,'隆宗門':1.2,'欽安殿':1.3,'奉先殿':1.5,'奉先殿後殿':1.5,'皇極殿':1.6,'寧壽宮':1.6,'寧壽門':1.6,'慈寧宮':1.5,'慈寧門':1.5,'文華殿':1.4,'武英殿':1.4,'主敬殿':1.4,'敬思殿':1.4,'文華殿穿堂':1.4,'武英殿穿堂':1.4,'文華門':1.2,'武英門':1.2,'景仁宮':.9,'齋宮':1,'英華殿':1,'暢音閣':1.2,'文淵閣':.8,'太和殿':.45,'中和殿':.45,'保和殿':.45,'乾清宮':.5,'交泰殿':.5,'坤寧宮':.5}
walls=[]
def cut(w,rs):
    hz=w[2]>w[3]; a,b=(w[0]-w[2]/2,w[0]+w[2]/2) if hz else (w[1]-w[3]/2,w[1]+w[3]/2); c=w[1] if hz else w[0]; seg=[(a,b)]
    for x,z,W,Dd in rs:
        lo,hi=(x-W/2,x+W/2) if hz else (z-Dd/2,z+Dd/2); q,h=(z,Dd/2) if hz else (x,W/2)
        if abs(c-q)>h: continue
        seg=[p for s in seg for p in((s[0],min(s[1],lo)),(max(s[0],hi),s[1])) if p[1]-p[0]>.35]
    t=w[3] if hz else w[2]
    return [[round((p+q)/2,2),round(c,2),round(q-p,2),round(t,2)] if hz else [round(c,2),round((p+q)/2,2),round(t,2),round(q-p,2)] for p,q in seg]
rs=[i['r'] if not i.get('small') else [i['x'],i['z'],i['w'],i['d']] for i in I]
rs=[[i['x'],i['z'],i['w'],i['d']] for i in I]
# 去重疊的平行牆
W0=sorted(S['walls'],key=lambda w:-max(w[2],w[3])); keep=[]
for w in W0:
    hz=w[2]>w[3]; cov=False
    for k in keep:
        if (k[2]>k[3])==hz and abs((k[1]-w[1]) if hz else (k[0]-w[0]))<1.3:
            a=(abs(k[0]-w[0])+w[2]/2<k[2]/2+.6) if hz else (abs(k[1]-w[1])+w[3]/2<k[3]/2+.6)
            if a: cov=True;break
    if not cov: keep.append(w)
for w in keep: walls+=cut(w,rs)
ND=(279,311,-123)   # 九龍壁位置由專屬模型取代
walls=[w for w in walls if not(270<w[0]<315 and -126<w[1]<-118 and w[2]<40 and w[2]>w[3])]
out=[]
for i in I:
    o={k:(round(v,2) if isinstance(v,float) else v) for k,v in i.items() if k in('n','x','z','w','d','f','roof','e','bays','rank','beast','kind','back','four','open','floors','ch','rh','glaze','sides','link','cp','auto','gate')}
    if 'pf' in i: o['pf']=[round(v,2) for v in i['pf']]
    if i['n'] in G: o['hb']=G[i['n']]
    if i.get('link'): o.setdefault('rank',3); o.setdefault('roof','jp'); o.setdefault('bays',1); o['kind']='link'; o['ch']=3.6; o['glaze']='yellow'; o['e']=1
    for k,v in (('e',1),('auto',0),('back',0),('open',0),('floors',1),('rh',0)):
        if o.get(k)==v: o.pop(k)
    out.append(o)
pl=[]
from shapely.geometry import Polygon
for p in S['plats']:
    q=rects(Polygon(p),3,20)
    if q and not(-80<q[0][0]<75 and -430<q[0][1]<100): pl.append([round(v,1) for v in q[0]])
    elif q and abs(q[0][1]+484)<8: pl.append([round(v,1) for v in q[0]])
inn=lambda p:-366<p[0]<370 and -565<p[1]<383
wat=[[w[0],w[1]] for w in S['water'] if w[0] in('river','pond','water') and any(inn(p) for p in w[1])]
br=[b[1] for b in S['bridges'] if len(b[1])>=4 and b[1][0]==b[1][-1] and inn(b[1][0])]
tr=[t for t in S['trees'] if inn(t) and not any(abs(t[0]-i['x'])<i['w']/2+.3 and abs(t[1]-i['z'])<i['d']/2+.3 for i in I)]
# NAMEFIX：簡轉繁誤字
NF=[('鳳採','鳳彩'),('啓祥','啟祥'),('昌褀','昌祺'),('幹嬰','千嬰'),('擒藻','摛藻')]
for o in out:
    for k in('n','cp'):
        for a,c in NF: o[k]=o[k].replace(a,c)
import re as _re
_src=open(__file__.replace('plan3','plan2')).read(); _i=_src.index('CP=['); CP=eval(_src[_i+3:_src.index(')]',_i)+2])
cp=[[n,round(a+15.4,1),round(-d-6,1),round(b_+15.4,1),round(-c-6,1)] for n,a,b_,c,d in CP]
P=dict(cp=cp,b=out,w=walls,pl=pl,wat=wat,br=br,tr=tr,wd=[w for w in S['woods'] if any(inn(p) for p in w)])
open(OUT:=sys.argv[2],'w').write('// 由 tools/plan1-3.py 產生。建築輪廓 © OpenStreetMap contributors（ODbL），經 Overture Maps 2026-12-16 取得\nexport default '+json.dumps(P,ensure_ascii=False,separators=(',',':'))+';\n')
import os; print(len(out),len(walls),len(pl),pl,len(wat),len(br),len(tr),len(P['wd']),os.path.getsize(OUT))
for w in wat: xs=[p[0] for p in w[1]];zs=[p[1] for p in w[1]]; print(w[0],len(xs),min(xs),max(xs),min(zs),max(zs))
