import json,re,sys,os
from PIL import Image
j=json.load(open(sys.argv[1])); R,t,W,N=j['R'],j['t'],j['W'],j['N']; cache={}
def names(t):
    s=open(f'{R}/{t}/js/layers.js').read(); m=re.search(r'const (?:T|TAB) = ((?:CN|JP|MU) \+ )?`(.*?)`',s,re.S)
    if m: m=['',(re.search(m[1][:2]+r' = `(.*?)`',open(f"{R}/lib/tour/{ {'CN':'cn','JP':'jp','MU':'mus'}[m[1][:2]] }/tab.js").read(),re.S)[1] if m[1] else '')+m[2]]; return [a.split()[0] for a in re.split(r'[|\n]',m[1]) if a.strip()]
    m=re.search(r'const N = `(.*?)`',s,re.S)
    if m: return m[1].split()
    m=re.search(r'const A = \[(\[.*?\])\];',s,re.S); return [a.split(',')[0].strip().strip("'") for a in re.findall(r'\[([^\[\]]+)\]',m[1])]
def img(f):
    if f not in cache: cache[f]=Image.open(f).convert('RGB')
    return cache[f]
def tile(src,n,k):
    if src.startswith('new'): i=N.index(src.split(':')[1] if ':' in src else n); f=f'{W}/{k}{i//16}.webp'
    else: a,b=src.split(':'); i=names(a).index(b); f=f'{R}/{a}/tex/{k}{i//16}.webp'
    i%=16; return img(f).crop((i%4*512,i//4*512,i%4*512+512,i//4*512+512))
L=j['L']; os.makedirs(f'{R}/{t}/tex',exist_ok=True)
for s in range((len(L)+15)//16):
    for k in 'cn':
        A=Image.new('RGB',(2048,2048))
        for i,(n,src) in enumerate(L[s*16:s*16+16]): A.paste(tile(src,n,k),(i%4*512,i//4*512))
        A.save(f'{R}/{t}/tex/{k}{s}.webp',quality=82 if k=='c' else 80,method=4); print(k+str(s),os.path.getsize(f'{R}/{t}/tex/{k}{s}.webp')>>10,end=' ')
P=Image.new('RGB',(12*160,(len(L)+11)//12*160))
from PIL import ImageDraw
d=ImageDraw.Draw(P)
for i,(n,src) in enumerate(L): P.paste(tile(src,n,'c').resize((158,158)),(i%12*160,i//12*160)); d.text((i%12*160+4,i//12*160+4),n,fill='yellow',stroke_width=2,stroke_fill='black')
P.save(W+'/sheet.png')
