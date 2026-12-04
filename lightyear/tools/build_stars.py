#!/usr/bin/env python3
"""建置「光年之旅」的星表資料。

輸入：
  HYG Database v4.1（hygdata_v41.csv，CC BY-SA 4.0，https://github.com/astronexus/HYG-Database）
  d3-celestial 的 constellations.lines.json、constellations.json（BSD-3，https://github.com/ofrohn/d3-celestial）
  ../data/nearby.json（20 光年內手動整理的恆星系統，這些星會從點狀星表中排除，改由遊戲用 3D 天體繪製）

輸出：
  ../data/stars.bin   Float32 × 5 / 顆：x, y, z（光年，J2000 赤道座標）、絕對星等、B−V 色指數；依地球上看到的視星等由亮到暗排序
  ../data/stars.json  星數分段、星名、星座連線（索引對）

用法：python3 build_stars.py hygdata_v41.csv constellations.lines.json constellations.json
"""
import csv, json, math, struct, sys, os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'data')
PC_LY = 3.26156
MAG_LIMIT = 7.5

ZH = {
    'Sirius': '天狼星', 'Canopus': '老人星', 'Arcturus': '大角星', 'Vega': '織女星', 'Capella': '五車二',
    'Rigel': '參宿七', 'Procyon': '南河三', 'Achernar': '水委一', 'Betelgeuse': '參宿四', 'Hadar': '馬腹一',
    'Altair': '牛郎星', 'Acrux': '十字架二', 'Aldebaran': '畢宿五', 'Antares': '心宿二', 'Spica': '角宿一',
    'Pollux': '北河三', 'Fomalhaut': '北落師門', 'Deneb': '天津四', 'Mimosa': '十字架三', 'Regulus': '軒轅十四',
    'Adhara': '弧矢七', 'Castor': '北河二', 'Gacrux': '十字架一', 'Shaula': '尾宿八', 'Bellatrix': '參宿五',
    'Elnath': '五車五', 'Miaplacidus': '南船五', 'Alnilam': '參宿二', 'Alnitak': '參宿一', 'Mintaka': '參宿三',
    'Alioth': '玉衡', 'Dubhe': '天樞', 'Merak': '天璇', 'Phecda': '天璣', 'Megrez': '天權', 'Mizar': '開陽',
    'Alkaid': '搖光', 'Polaris': '北極星', 'Mirfak': '天船三', 'Algol': '大陵五', 'Alphard': '星宿一',
    'Hamal': '婁宿三', 'Denebola': '五帝座一', 'Rasalhague': '候', 'Alphecca': '貫索四', 'Kochab': '帝',
    'Saiph': '參宿六', 'Albireo': '輦道增七', 'Sadr': '天津一', 'Mira': '蒭藁增二', 'Alpheratz': '壁宿二',
    'Markab': '室宿一', 'Scheat': '室宿二', 'Algenib': '壁宿一', 'Enif': '危宿三', 'Schedar': '王良四',
    'Caph': '王良一', 'Thuban': '右樞', 'Menkar': '天囷一', 'Diphda': '土司空', 'Alcyone': '昴宿六',
    'Peacock': '孔雀十一', 'Alnair': '鶴一', 'Avior': '海石一', 'Wezen': '弧矢一', 'Sargas': '尾宿五',
    'Kaus Australis': '箕宿三', 'Atria': '三角形三', 'Naos': '弧矢增二十二', 'Suhail': '天記',
    'Nunki': '斗宿四', 'Menkent': '庫樓三', 'Ankaa': '火鳥六', 'Eltanin': '天棓四', 'Zubenelgenubi': '氐宿一',
    'Unukalhai': '天市右垣七', 'Vindemiatrix': '太微左垣四', 'Porrima': '太微左垣二', 'Izar': '梗河一',
    'Muphrid': '右攝提一', 'Algieba': '軒轅十二', 'Zosma': '西上相', 'Alderamin': '天鉤五', 'Errai': '少衛增八',
    'Rigil Kentaurus': '南門二', 'Toliman': '南門二 B',
}


def main():
    hyg, lines_path, names_path = sys.argv[1:4]
    nearby = json.load(open(os.path.join(OUT, 'nearby.json')))['systems']

    def hms(s, hours):
        parts = [float(x) for x in s.replace('+', '').split()]
        sign = -1 if s.strip().startswith('-') else 1
        v = abs(parts[0]) + parts[1] / 60 + parts[2] / 3600
        return math.radians(v * (15 if hours else 1) * sign)

    near_dirs = []
    for s in nearby:
        ra, dec = hms(s['ra'], True), hms(s['dec'], False)
        near_dirs.append((math.cos(dec) * math.cos(ra), math.cos(dec) * math.sin(ra), math.sin(dec), s['dist']))

    stars = []
    with open(hyg, newline='') as f:
        for r in csv.DictReader(f):
            if r['id'] == '0':
                continue  # 太陽由遊戲本身繪製
            mag = float(r['mag'])
            dist = float(r['dist'])
            if dist <= 0 or dist >= 100000:
                continue
            ly = dist * PC_LY
            x, y, z = (float(r[k]) * PC_LY for k in 'xyz')
            # 排除已經用 3D 天體表示的近鄰恆星
            if ly < 21:
                n = math.sqrt(x * x + y * y + z * z)
                skip = False
                for (ux, uy, uz, d) in near_dirs:
                    cosang = (x * ux + y * uy + z * uz) / n
                    if cosang > math.cos(math.radians(1.0)) and abs(ly - d) < 1.5:
                        skip = True
                        break
                if skip:
                    continue
                keep_faint = True
            else:
                keep_faint = False
            if mag > MAG_LIMIT and not keep_faint:
                continue
            ci = r['ci']
            ci = float(ci) if ci not in ('', None) else 0.6
            stars.append({
                'x': x, 'y': y, 'z': z, 'absmag': float(r['absmag']), 'ci': ci, 'mag': mag,
                'proper': r['proper'], 'ra': float(r['ra']) * 15, 'dec': float(r['dec']), 'con': r['con'],
            })

    stars.sort(key=lambda s: s['mag'])
    steps = {}
    for lim in (5.5, 6.0, 6.5, 7.0, 7.5):
        steps[str(lim)] = sum(1 for s in stars if s['mag'] <= lim)
    steps['all'] = len(stars)

    with open(os.path.join(OUT, 'stars.bin'), 'wb') as f:
        for s in stars:
            f.write(struct.pack('<5f', s['x'], s['y'], s['z'], s['absmag'], s['ci']))

    names = []
    for i, s in enumerate(stars):
        if s['proper'] and s['mag'] < 4.5:
            names.append([i, ZH.get(s['proper'], ''), s['proper']])

    # 星座連線：把 d3-celestial 的座標對應到最近的亮星
    bright = [(i, s) for i, s in enumerate(stars) if s['mag'] <= 6.5]
    def unit(ra, dec):
        ra, dec = math.radians(ra), math.radians(dec)
        return (math.cos(dec) * math.cos(ra), math.cos(dec) * math.sin(ra), math.sin(dec))
    bvec = [(i, unit(s['ra'], s['dec'])) for i, s in bright]
    # 粗略的網格加速
    grid = {}
    for i, v in bvec:
        s = stars[i]
        key = (int((s['dec'] + 90) // 2), int((s['ra'] % 360) // 2))
        grid.setdefault(key, []).append((i, v))

    def nearest(ra, dec):
        ra %= 360
        v = unit(ra, dec)
        kd, kr = int((dec + 90) // 2), int(ra // 2)
        best, bi = -2, None
        for dd in (-1, 0, 1):
            for dr in range(-3, 4):
                for i, w in grid.get((kd + dd, (kr + dr) % 180), []):
                    c = v[0] * w[0] + v[1] * w[1] + v[2] * w[2]
                    if c > best:
                        best, bi = c, i
        if bi is None or best < math.cos(math.radians(0.6)):
            return None
        return bi

    cnames = {f['id']: f['properties']['zh'].replace('飛鱼座', '飛魚座') for f in json.load(open(names_path))['features']}
    cons = []
    miss = 0
    for f in json.load(open(lines_path))['features']:
        segs = []
        for line in f['geometry']['coordinates']:
            idx = [nearest(p[0], p[1]) for p in line]
            for a, b in zip(idx, idx[1:]):
                if a is None or b is None:
                    miss += 1
                    continue
                if a != b:
                    segs += [a, b]
        cons.append({'id': f['id'], 'zh': cnames.get(f['id'], f['id']), 'segs': segs})

    json.dump({'steps': steps, 'names': names, 'cons': cons}, open(os.path.join(OUT, 'stars.json'), 'w'),
              ensure_ascii=False, separators=(',', ':'))
    print('stars', len(stars), 'steps', steps, 'names', len(names), 'constellations', len(cons), 'missed segs', miss)


if __name__ == '__main__':
    main()
