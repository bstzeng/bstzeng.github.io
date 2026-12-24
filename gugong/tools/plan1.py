# 第一步：Overture/OSM 輪廓 → 對齊中軸線的矩形零件（建築、牆、門）
import json,math,sys,re
import numpy as np
from shapely.geometry import shape,box,Point
from shapely.affinity import affine_transform,rotate
from shapely import contains_xy
D=sys.argv[1]
lon0,lat0=116.39099,39.91595
kx=111320*math.cos(math.radians(lat0));ky=111132
A=math.degrees(math.atan2(36.3,962.8))
# 遊戲座標：x 向東、z 向南，原點＝太和殿中心
def T(g):
    g=rotate(affine_transform(shape(g),[kx,0,0,ky,-lon0*kx,-lat0*ky]),-A,origin=(-15,-6))
    return affine_transform(g,[1,0,0,-1,15.4,-6])
import opencc; cc=opencc.OpenCC('s2t')
R=0.5
def rects(g,minside=2.4,minarea=11):
    x0,y0,x1,y1=g.bounds; nx=int((x1-x0)/R)+1; ny=int((y1-y0)/R)+1
    X,Y=np.meshgrid(x0+(np.arange(nx)+.5)*R,y0+(np.arange(ny)+.5)*R)
    M=contains_xy(g,X,Y); out=[]
    while True:
        h=np.zeros(nx,int); best=(0,)
        for j in range(ny):
            h=np.where(M[j],h+1,0); st=[]
            for i in range(nx+1):
                c=h[i] if i<nx else 0; s=i
                while st and st[-1][1]>=c:
                    s,hh=st.pop(); a=hh*(i-s)
                    if a>best[0]: best=(a,s,j-hh+1,i,j+1)
                st.append((s,c))
        if best[0]*R*R<minarea: break
        a,i0,j0,i1,j1=best; M[j0:j1,i0:i1]=False
        w,d=(i1-i0)*R,(j1-j0)*R
        if min(w,d)>=minside: out.append([x0+(i0+i1)*R/2,y0+(j0+j1)*R/2,w,d])
    return out
B=[];W=[];P=[]
for r in json.load(open(D+'/building.json')):
    g=T(r['geom']); c=g.centroid
    if not(-374<c.x<379 and -574<c.y<405): continue
    if g.geom_type!='Polygon': g=max(g.geoms,key=lambda p:p.area)
    if not g.is_valid: g=g.buffer(0)
    nm=cc.convert((r['names'] or {}).get('primary') or '') if r['names'] else ''
    mr=g.minimum_rotated_rectangle; q=list(mr.exterior.coords)
    s=sorted([math.dist(q[0],q[1]),math.dist(q[1],q[2])])
    ang=abs((math.degrees(math.atan2(q[1][1]-q[0][1],q[1][0]-q[0][0]))+45)%90-45)
    if ang>8 and s[0]<16 and not nm: # 歪放的現代小屋
        continue
    B.append(dict(n=nm,c=[c.x,c.y],a=g.area,fill=g.area/mr.area,rects=[[round(v,2) for v in q] for q in rects(g)] ,b=[round(v,1) for v in g.bounds],poly=[[round(a,1),round(b,1)] for a,b in g.exterior.coords]))
for r in json.load(open(D+'/infrastructure.json')):
    g=T(r['geom'])
    if r['subtype']=='barrier' and r['class'] in('wall','fence') :
        for p in getattr(g,'geoms',[g]):
            L=p if p.geom_type=='LineString' else getattr(p,'exterior',None)
            if L is None: continue
            q=list(L.coords)
            for a,b in zip(q,q[1:]):
                mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2
                if not(-372<mx<377 and -572<my<388): continue
                W.append([round(v,2) for v in(*a,*b)])
    if r['class']=='bridge' or r['subtype']=='bridge': P.append(['bridge',[list(map(lambda v:round(v,1),c)) for c in (g.exterior.coords if g.geom_type=='Polygon' else g.coords)]])
wat=[]
for r in json.load(open(D+'/water.json')):
    g=T(r['geom'])
    for p in getattr(g,'geoms',[g]):
        if p.geom_type=='Polygon': wat.append([r['class'],[[round(a,1),round(b,1)] for a,b in p.simplify(.4).exterior.coords],[[[round(a,1),round(b,1)] for a,b in h.simplify(.4).coords] for h in p.interiors]])
trees=[]
for r in json.load(open(D+'/land.json')):
    g=T(r['geom'])
    if r['class']=='tree': trees.append([round(g.x,1),round(g.y,1)])
    elif r['class']=='tree_row':
        L=g.length
        for k in range(int(L/5)+1): p=g.interpolate(k*5); trees.append([round(p.x,1),round(p.y,1)])
woods=[[[round(a,1),round(b,1)] for a,b in p.exterior.coords] for r in json.load(open(D+'/land.json')) if r['class'] in('wood','forest') for p in [T(r['geom'])] if p.geom_type=='Polygon' and -380<p.centroid.x<380 and -580<p.centroid.y<400]
lu=[[r['class'],(r['names'] or {}).get('primary') if r['names'] else None,[[round(a,1),round(b,1)] for a,b in p.exterior.coords]] for r in json.load(open(D+'/land_use.json')) for p in [T(r['geom'])] if p.geom_type=='Polygon' and -380<p.centroid.x<380 and -580<p.centroid.y<400]
json.dump(dict(B=B,W=W,P=P,water=wat,trees=trees,woods=woods,lu=lu),open(D+'/stage1.json','w'),ensure_ascii=False)
print(len(B),'buildings',sum(len(b['rects']) for b in B),'rects',len(W),'wall segs',len(P),'bridges',len(wat),len(trees),len(woods),len(lu))
