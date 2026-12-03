"""開局地圖 40×40：小農舍、雜草菜園、圍好柵欄的空牧場（附小飼料倉）、池塘，外圍一圈樹林。

地面代碼：0 草地 1 翻過的土 3 石板路 4 水
物件：[種類, x, y]，種類見 OBJ_KINDS
"""
import random

N = 40
EDGE = 2          # 最外圈：砍不掉的邊界樹林


def build(seed=7):
    r = random.Random(seed)
    ground = [[0] * N for _ in range(N)]
    objs = {}

    def put(kind, x, y):
        objs[(x, y)] = [kind, x, y]

    # 池塘
    for y in range(N):
        for x in range(N):
            if ((x - 25.5) / 3.6) ** 2 + ((y - 8.5) / 2.6) ** 2 <= 1:
                ground[y][x] = 4
    # 農舍前的小路
    for y in range(15, 19):
        for x in (15, 16):
            ground[y][x] = 3
    for x in range(17, 21):
        ground[18][x] = 3
    # 牧場柵欄 x 21..30, y 15..24，門在左邊 (21, 20)
    fx0, fx1, fy0, fy1 = 21, 30, 15, 24
    for x in range(fx0, fx1 + 1):
        put('fence', x, fy0)
        put('fence', x, fy1)
    for y in range(fy0, fy1 + 1):
        put('fence', fx0, y)
        put('fence', fx1, y)
    put('gate', fx0, 18)
    reserved = set()
    for y in range(11, 15):          # 農舍
        for x in range(14, 18):
            reserved.add((x, y))
    for y in range(16, 18):          # 飼料倉
        for x in range(27, 29):
            reserved.add((x, y))
    reserved.add((18, 15))           # 出貨箱
    for y in range(fy0, fy1 + 1):
        for x in range(fx0, fx1 + 1):
            reserved.add((x, y))
    for y in range(11, 19):
        for x in range(13, 21):
            reserved.add((x, y))
    # 外圍樹林與荒地
    kinds = ['tree_oak', 'tree_pine', 'tree_cherry', 'tree_fruit']
    for y in range(N):
        for x in range(N):
            if (x, y) in objs or (x, y) in reserved or ground[y][x] in (3, 4):
                continue
            d = min(x, y, N - 1 - x, N - 1 - y)
            if d < EDGE:
                put('edge_' + r.choice(['oak', 'pine', 'pine', 'oak', 'cherry']), x, y)
                continue
            if d < 5:
                p = 0.62 - (d - EDGE) * 0.14
                if r.random() < p:
                    put(r.choice(kinds[:3] + ['tree_pine']), x, y)
                    continue
            near_pond = ((x - 25.5) / 5) ** 2 + ((y - 8.5) / 4) ** 2 <= 1
            v = r.random()
            if d < 9:
                if v < 0.10:
                    put('boulder', x, y)
                elif v < 0.24:
                    put('stone', x, y)
                elif v < 0.46:
                    put('weed', x, y)
                elif v < 0.50:
                    put('stump', x, y)
                elif v < 0.53 and not near_pond:
                    put('tree_oak', x, y)
            else:
                if v < 0.05:
                    put('stone', x, y)
                elif v < 0.28:
                    put('weed', x, y)
                elif v < 0.30 and not near_pond:
                    put(r.choice(['tree_cherry', 'tree_fruit']), x, y)
    # 小菜園：一片長滿雜草的地（x 11..18, y 19..24）
    for y in range(19, 25):
        for x in range(11, 19):
            if r.random() < 0.75:
                put('weed', x, y)
            elif r.random() < 0.25:
                put('stone', x, y)
            else:
                objs.pop((x, y), None)
    for y in range(19, 25):
        for x in range(11, 19):
            pass
    # 建築
    buildings = [
        dict(kind='farmhouse', x=14, y=11, w=4, h=4),
        dict(kind='bin', x=18, y=15, w=1, h=1),
        dict(kind='silo', x=27, y=16, w=2, h=2),
    ]
    for b in buildings:
        for y in range(b['y'], b['y'] + b['h']):
            for x in range(b['x'], b['x'] + b['w']):
                objs.pop((x, y), None)
    # 柵欄內清空
    for y in range(fy0 + 1, fy1):
        for x in range(fx0 + 1, fx1):
            if (x, y) in objs:
                objs.pop((x, y))
            if r.random() < 0.06 and not (27 <= x <= 28 and 16 <= y <= 17):
                put('weed', x, y)
    return dict(n=N, edge=EDGE, ground=[''.join(str(v) for v in row) for row in ground],
                objs=sorted(objs.values(), key=lambda o: (o[2], o[1])), buildings=buildings,
                spawn=[16, 16], fence=[fx0, fy0, fx1, fy1])
