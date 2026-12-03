"""等角場景產生器（STEP 5）：地塊、樹、石頭、作物、柵欄、建築，四季各畫一套。

一格地塊 = 32×16 的菱形；場景像素和角色像素一樣大（1:1）。
投影：地塊座標 (tx, ty, 高度 z) → 畫面 (x, y) = ((tx-ty)*16, (tx+ty)*8 - z)
  tx 軸往右下、ty 軸往左下。看得到的牆面：+ty 那面（左前、亮面）和 +tx 那面（右前、暗面）。

錨點：
  單格物件 → 錨點 = 地塊中心
  建築     → 錨點 = 佔地範圍北角（tx0, ty0）在地面上的投影
"""
import math
import random

from pixlib import Canvas, GRASS, LEAF

TW, TH = 32, 16
SEASONS = ['春', '夏', '秋', '冬']
SNOW = (14, 15, 16)


def rng(*key):
    return random.Random(hash(key) & 0xffffffff if not all(isinstance(k, (int, str)) for k in key) else '|'.join(map(str, key)))


def diamond_rows():
    for y in range(TH):
        half = (y + 1) * 2 if y < 8 else (16 - y) * 2
        yield y, 16 - half, 16 + half - 1


def in_diamond(x, y):
    for yy, x0, x1 in diamond_rows():
        if yy == y:
            return x0 <= x <= x1
    return False


def diamond(c):
    cv = Canvas(TW, TH)
    for y, x0, x1 in diamond_rows():
        cv.hline(x0, x1, y, c)
    return cv


def speckle(cv, r, n, colors, shape='dot'):
    for _ in range(n):
        x, y = r.randrange(2, 30), r.randrange(1, 15)
        if not in_diamond(x, y) or not in_diamond(x + 1, y) or not in_diamond(x, y - 1):
            continue
        c = r.choice(colors)
        if shape == 'tuft':
            cv.set(x, y, c)
            cv.set(x + 1, y - 1, c)
        elif shape == 'dash':
            cv.set(x, y, c)
            cv.set(x + 1, y, c)
        else:
            cv.set(x, y, c)


# ------------------------------------------------------------------ 地塊
def grass_tile(s, v):
    lt, base, dk = GRASS[s]
    cv = diamond(base)
    r = rng('grass', s, v)
    if s == 3:
        speckle(cv, r, 10, [15], 'dash')
        speckle(cv, r, 5, [16])
        speckle(cv, r, 3, [3])
        return cv
    speckle(cv, r, 14, [dk], 'tuft')
    speckle(cv, r, 12, [lt], 'tuft')
    if s == 0 and v % 2 == 1:
        speckle(cv, r, 3, [3, 86, 84])
    if s == 1 and v == 3:
        speckle(cv, r, 2, [86])
    if s == 2:
        speckle(cv, r, 5 if v % 2 else 2, [50, 51, 53])
    return cv


def soil_tile(wet, s):
    lt, base, dk = (20, 21, 22) if wet else (17, 18, 19)
    cv = diamond(base)
    # 犁溝：平行 tx 軸（往右下斜 1:2）
    for k in range(-6, 8, 3):
        for x in range(0, 32):
            y = 4 + k + x // 2 - 4
            if in_diamond(x, y):
                cv.set(x, y, dk)
            if in_diamond(x, y - 1) and (x // 2) % 3 != 1:
                cv.set(x, y - 1, lt)
    if s == 3:
        r = rng('soilsnow', wet)
        speckle(cv, r, 12, [14, 15], 'dash')
    return cv


def path_tile(s, v):
    cv = diamond(34)
    r = rng('path', v)
    for _ in range(7):
        cx, cy = r.randrange(5, 27), r.randrange(3, 13)
        for y in range(cy - 1, cy + 2):
            for x in range(cx - 3, cx + 3):
                if in_diamond(x, y) and abs(x - cx + .5) / 3.2 + abs(y - cy) / 1.6 <= 1.1:
                    cv.set(x, y, 33)
        cv.hline(cx - 2, cx + 1, cy - 1, 32)
    if s == 3:
        speckle(cv, r, 9, [14], 'dash')
    elif s == 2:
        speckle(cv, r, 3, [50, 51])
    return cv


def water_tile(s, frame):
    if s == 3:
        cv = diamond(26)
        r = rng('ice', frame)
        for _ in range(3):
            x, y = r.randrange(6, 26), r.randrange(4, 12)
            cv.line(x, y, x + 4, y + 2, 27)
        speckle(cv, r, 3, [3])
        return cv
    cv = diamond(24)
    r = rng('water', frame)
    for _ in range(4):
        x, y = r.randrange(4, 26), r.randrange(3, 13)
        if in_diamond(x, y) and in_diamond(x + 3, y):
            cv.hline(x, x + 2 + frame, y, 23)
    speckle(cv, r, 2, [3])
    if s == 0 and frame == 0:
        speckle(cv, r, 1, [45])     # 春天飄落的花瓣
    if s == 2:
        speckle(cv, r, 2, [50, 51])  # 秋天的落葉
    return cv


def shore(edge, s):
    """水邊（鄰格是陸地）：沿菱形邊緣畫 2 格寬的岸。edge: ne nw se sw"""
    cv = Canvas(TW, TH)
    bank = 18 if s != 3 else 15
    lip = 23 if s != 3 else 3
    for y, x0, x1 in diamond_rows():
        top = y < 8
        if edge == 'ne' and top:
            cv.hline(x1 - 2, x1, y, bank)
            cv.set(x1 - 3, y, lip)
        if edge == 'nw' and top:
            cv.hline(x0, x0 + 2, y, bank)
            cv.set(x0 + 3, y, lip)
        if edge == 'se' and not top:
            cv.hline(x1 - 2, x1, y, bank)
            cv.set(x1 - 3, y, lip)
        if edge == 'sw' and not top:
            cv.hline(x0, x0 + 2, y, bank)
            cv.set(x0 + 3, y, lip)
    return cv


def cursor_tile(c):
    cv = Canvas(TW, TH)
    for y, x0, x1 in diamond_rows():
        cv.set(x0, y, c)
        cv.set(x1, y, c)
    cv.hline(15, 16, 0, c)
    cv.hline(15, 16, 15, c)
    return cv


# ------------------------------------------------------------------ 樹
def shade_circle(cv, cx, cy, r, tones, rr=None, light_bias=0.0):
    lt, base, dk = tones
    for y in range(int(cy - r - 1), int(cy + r + 2)):
        for x in range(int(cx - r - 1), int(cx + r + 2)):
            dx, dy = x + .5 - cx, y + .5 - cy
            if dx * dx + dy * dy <= r * r:
                k = (dx + dy * 1.2) / r
                c = lt if k < -0.45 + light_bias else (dk if k > 0.5 else base)
                cv.set(x, y, c)


def tree(kind, s):
    cv = Canvas(40, 58)
    ax, ay = 20, 52
    r = rng('tree', kind, s)
    # 樹幹
    th = 18 if kind != 'pine' else 12
    for y in range(ay - th, ay + 1):
        cv.hline(18, 21, y, 30)
        cv.set(18, y, 29)
        cv.set(21, y, 31)
    cv.hline(17, 22, ay, 31)
    cv.set(16, ay, 30)
    cv.set(23, ay, 31)
    if kind == 'pine':
        tones = (47, 48, 49) if s != 2 else (43, 48, 49)
        tiers = [(ay - 12, 11, 14), (ay - 21, 9, 12), (ay - 29, 7, 10), (ay - 36, 4, 8)]
        for base_y, half, hgt in tiers:
            for k in range(hgt):
                y = base_y - k
                w = half * (k + 1) / hgt if False else half * (1 - k / hgt) + 1
                for x in range(int(20 - w), int(20 + w)):
                    side = (x - 20 + .5) / max(w, 1)
                    c = tones[0] if side < -0.35 else (tones[2] if side > 0.4 else tones[1])
                    if k == 0 and (x % 3 == 0):
                        c = tones[2]
                    cv.set(x, y, c)
            if s == 3:
                for k in range(hgt - 1, hgt // 2 - 1, -1):
                    y = base_y - k
                    w = half * (1 - k / hgt) + 1
                    for x in range(int(20 - w), int(20 + w)):
                        cv.set(x, y, 14 if x < 21 else 15)
                for x in range(int(20 - half), int(20 + half), 2):
                    if r.random() < .6:
                        cv.set(x, base_y - 1, 14)
        cv.outline(1)
        return cv, (ax, ay)
    if s == 3 or (kind == 'cherry' and s == 3):
        # 冬天：光禿的樹枝，上面積雪
        branches = [((20, ay - th), (9, 22)), ((20, ay - th), (31, 20)), ((20, ay - th), (20, 10)),
                    ((14, 27), (8, 18)), ((26, 25), (33, 15)), ((20, 18), (14, 12)), ((20, 16), (26, 9))]
        for (x0, y0), (x1, y1) in branches:
            cv.line(x0, y0, x1, y1, 30)
            cv.line(x0 + 1, y0, x1 + 1, y1, 31)
        for (x0, y0), (x1, y1) in branches:
            n = max(abs(x1 - x0), abs(y1 - y0))
            for i in range(0, n, 2):
                x = x0 + (x1 - x0) * i // n
                y = y0 + (y1 - y0) * i // n
                if r.random() < .55:
                    cv.set(x, y - 1, 14)
        cv.outline(1)
        return cv, (ax, ay)
    if kind == 'cherry' and s == 0:
        tones = (3, 45, 46)
    elif kind == 'cherry' and s == 2:
        tones = (53, 50, 52)
    elif s == 2:
        tones = (53, 50, 51) if kind == 'oak' else (50, 51, 52)
    else:
        tones = LEAF[s]
    blobs = [(20, 14, 9), (12, 22, 8), (28, 21, 8), (20, 25, 9), (13, 14, 6), (27, 13, 6), (20, 31, 6)]
    if kind == 'fruit':
        blobs = [(20, 18, 10), (12, 25, 7), (28, 25, 7), (20, 28, 8)]
    for cx, cy, rad in blobs:
        shade_circle(cv, cx, cy, rad, tones)
    # 葉叢的小陰影
    for _ in range(18):
        x, y = r.randrange(8, 32), r.randrange(6, 34)
        if cv.get(x, y) == tones[1] and cv.get(x, y - 1) == tones[1]:
            cv.set(x, y, tones[2])
            cv.set(x + 1, y, tones[2]) if cv.get(x + 1, y) else None
    if kind == 'cherry' and s == 0:
        for _ in range(14):
            x, y = r.randrange(8, 32), r.randrange(5, 34)
            if cv.get(x, y):
                cv.set(x, y, 3)
    if kind == 'fruit' and s in (1, 2):
        for _ in range(8):
            x, y = r.randrange(9, 31), r.randrange(10, 33)
            if cv.get(x, y) and cv.get(x + 1, y):
                cv.set(x, y, 60 if s == 1 else 66)
                cv.set(x, y + 1, 61 if s == 1 else 67)
    if kind == 'oak' and s == 0:
        for _ in range(6):
            x, y = r.randrange(9, 31), r.randrange(6, 30)
            if cv.get(x, y):
                cv.set(x, y, 3)
    cv.outline(1)
    if s == 2:
        # 秋天：樹下的落葉
        for _ in range(7):
            x = r.randrange(11, 30)
            y = ay - r.randrange(-3, 3)
            if not cv.get(x, y):
                cv.set(x, y, r.choice([50, 51, 53]))
    return cv, (ax, ay)


def stump(s):
    cv = Canvas(20, 14)
    cv.ellipse(10, 9, 6, 3.5, 30)
    cv.rect(4, 6, 12, 4, 30)
    cv.vline(4, 6, 9, 29)
    cv.vline(15, 6, 9, 31)
    cv.ellipse(10, 6, 6, 3, 28)
    cv.ellipse(10, 6, 3.5, 1.6, 29)
    cv.set(10, 6, 30)
    if s == 3:
        cv.ellipse(10, 5.5, 5.5, 2.5, 14)
        cv.hline(7, 12, 7, 15)
    cv.outline(1)
    return cv, (10, 10)


def weed(s, v):
    cv = Canvas(18, 14)
    r = rng('weed', s, v)
    tones = {0: (42, 87, 88), 1: (47, 87, 88), 2: (11, 12, 13), 3: (12, 13, 13)}[s]
    blades = [(-4, 4), (-2, 6), (0, 7), (2, 5), (4, 4), (-1, 5), (1, 6)]
    for i, (dx, hgt) in enumerate(blades[: 5 + v]):
        x = 9 + dx
        lean = r.choice([-1, 0, 1])
        for k in range(hgt):
            cv.set(x + (lean if k > hgt // 2 else 0), 11 - k, tones[1] if k < hgt - 2 else tones[0])
        cv.set(x, 11, tones[2])
    if s == 0 and v == 1:
        cv.set(9, 4, 86)
        cv.set(5, 6, 3)
    if s == 3:
        for x in range(4, 15):
            for y in range(0, 12):
                if cv.get(x, y) and not cv.get(x, y - 1):
                    cv.set(x, y, 14)
                    break
    cv.outline(1)
    return cv, (9, 11)


def stone(big, s, v=0):
    w, h = (26, 20) if big else (16, 12)
    cv = Canvas(w, h)
    cx, cy = w / 2, h - (7 if big else 5)
    rx, ry = (10, 7) if big else (5.5, 3.6)
    cv.ellipse(cx, cy, rx, ry, 33)
    cv.ellipse(cx - rx * .25, cy - ry * .3, rx * .6, ry * .55, 32)
    for y in range(int(cy), int(cy + ry + 1)):
        for x in range(w):
            if cv.get(x, y) == 33 and x > cx - rx * .3:
                cv.set(x, y, 34)
    if big:
        cv.line(cx - 2, cy - 4, cx + 1, cy + 1, 35)
        cv.line(cx + 4, cy - 2, cx + 6, cy + 2, 34)
    else:
        cv.set(int(cx) + 1, int(cy), 35)
    if s == 3:
        for x in range(w):
            for y in range(h):
                if cv.get(x, y):
                    cv.set(x, y, 14)
                    if cv.get(x, y + 1) and x % 2 == 0:
                        cv.set(x, y + 1, 15)
                    break
    if s == 0 and v == 1:
        cv.set(int(cx - rx), int(cy + 1), 42)   # 春天石縫長出小草
    cv.outline(1)
    return cv, (w // 2, h - 4 if big else h - 3)


def branch(s):
    cv = Canvas(20, 10)
    cv.line(3, 6, 16, 3, 30)
    cv.line(3, 7, 16, 4, 31)
    cv.line(9, 5, 12, 1, 30)
    cv.set(13, 1, 42 if s != 2 else 50)
    cv.set(12, 0, 43 if s != 2 else 51)
    cv.outline(1)
    return cv, (10, 6)


# ------------------------------------------------------------------ 作物
CROPS = ['turnip', 'potato', 'strawberry', 'tomato', 'blueberry', 'corn', 'pumpkin', 'eggplant']


def leaf(cv, x, y, dx, dy, n, tones, wide=True):
    for i in range(n):
        xx = x + dx * i
        yy = y + dy * i
        cv.set(xx, yy, tones[1])
        if wide and 0 < i < n - 1:
            cv.set(xx + (1 if dx <= 0 else -1), yy, tones[0] if dx < 0 else tones[2])


def crop(kind, stage, dead=False):
    cv = Canvas(22, 34)
    ax, ay = 11, 28
    G = (42, 43, 44)
    r = rng('crop', kind, stage)
    if dead:
        D = (12, 13, 19)
        cv.line(11, ay, 9, ay - 6, 13)
        cv.line(11, ay, 14, ay - 5, 12)
        cv.line(10, ay - 3, 6, ay - 4, 13)
        cv.set(13, ay - 1, 19)
        cv.outline(1)
        return cv, (ax, ay)
    if stage == 0:
        for x, y in ((8, ay - 1), (11, ay + 1), (14, ay - 1)):
            cv.set(x, y, 19)
            cv.set(x + 1, y, 3 if kind != 'corn' else 69)
        return cv, (ax, ay)
    if stage == 1:
        cv.vline(11, ay - 2, ay, 43)
        cv.set(10, ay - 3, 42)
        cv.set(9, ay - 3, 42)
        cv.set(12, ay - 3, 43)
        cv.set(13, ay - 4, 43)
        cv.outline(1)
        return cv, (ax, ay)
    if kind == 'corn':
        hgt = {2: 10, 3: 18, 4: 22}[stage]
        cv.vline(11, ay - hgt, ay, 44)
        cv.vline(10, ay - hgt + 2, ay, 43)
        for k in range(3, hgt, 4):
            side = 1 if (k // 4) % 2 else -1
            leaf(cv, 11 + side, ay - k, side, 1 if k % 8 == 3 else 0, 5, G)
        if stage >= 3:
            cv.set(11, ay - hgt - 1, 69)
            cv.set(10, ay - hgt - 2, 68)
            cv.set(12, ay - hgt - 2, 68)
        if stage == 4:
            for x, y in ((13, ay - 12), (13, ay - 11), (14, ay - 11), (13, ay - 10), (14, ay - 10), (13, ay - 9), (14, ay - 9)):
                cv.set(x, y, 68 if (x + y) % 2 else 69)
            cv.set(14, ay - 13, 42)
            cv.set(12, ay - 8, 43)
        cv.outline(1)
        return cv, (ax, ay)
    if kind == 'tomato' or kind == 'eggplant':
        hgt = {2: 7, 3: 12, 4: 13}[stage]
        if kind == 'tomato' and stage >= 3:
            cv.vline(15, ay - hgt - 2, ay, 29)
            cv.set(15, ay - hgt - 3, 30)
        cv.vline(11, ay - hgt, ay, 44)
        for k in range(2, hgt, 3):
            side = -1 if (k // 3) % 2 else 1
            leaf(cv, 11 + side, ay - k, side * 1, -1 if k > 4 else 0, 4, G)
            cv.set(11 + side * 2, ay - k + 1, 42)
        if stage == 4:
            fruits = [(8, ay - 6), (13, ay - 9), (9, ay - 11), (13, ay - 4)]
            for x, y in fruits:
                if kind == 'tomato':
                    cv.rect(x, y, 2, 2, 60)
                    cv.set(x + 1, y + 1, 61)
                    cv.set(x, y, 3)
                else:
                    cv.rect(x, y, 2, 3, 64)
                    cv.set(x + 1, y + 2, 65)
                    cv.set(x, y, 43)
        elif stage == 3:
            cv.set(9, ay - 8, 86 if kind == 'tomato' else 63)
            cv.set(13, ay - 6, 86 if kind == 'tomato' else 63)
        cv.outline(1)
        return cv, (ax, ay)
    if kind == 'pumpkin':
        if stage >= 2:
            cv.line(5, ay, 17, ay - 2, 44)
            for x, y in ((6, ay - 2), (10, ay - 3), (15, ay - 4), (17, ay - 1)):
                cv.ellipse(x, y, 2.2, 1.6, 43)
                cv.set(x - 1, y - 1, 42)
        if stage == 3:
            cv.ellipse(11, ay - 2, 3, 2, 43)
            cv.set(11, ay - 2, 86)
        if stage == 4:
            cv.ellipse(11, ay - 3, 6, 4, 66)
            for x in (8, 11, 14):
                cv.vline(x, ay - 6, ay, 67)
            cv.hline(7, 9, ay - 5, 86)
            cv.rect(11, ay - 9, 1, 2, 30)
        cv.outline(1)
        return cv, (ax, ay)
    # 矮的作物：蕪菁、馬鈴薯、草莓、藍莓
    size = {2: 4, 3: 6, 4: 6}[stage]
    if kind == 'blueberry':
        size += 2
        for cx, cy, rr in ((11, ay - size, size * .7), (8, ay - 3, size * .5), (14, ay - 3, size * .5)):
            shade_circle(cv, cx, cy, rr, G)
        if stage == 4:
            for _ in range(9):
                x, y = r.randrange(5, 17), r.randrange(ay - size * 2, ay)
                if cv.get(x, y):
                    cv.set(x, y, 70)
                    cv.set(x + 1, y, 71) if cv.get(x + 1, y) else None
        cv.outline(1)
        return cv, (ax, ay)
    for i, (dx, dy) in enumerate([(-1, -1), (1, -1), (0, -1), (-1, 0), (1, 0)]):
        n = size if dy else size - 2
        leaf(cv, 11, ay - 1, dx, dy if dx else -1, n, G)
    if kind == 'turnip' and stage == 4:
        cv.ellipse(11, ay - 1, 3, 2.4, 62)
        cv.hline(9, 13, ay, 63)
        cv.set(10, ay - 2, 3)
    if kind == 'potato':
        if stage >= 3:
            cv.set(9, ay - size, 3)
            cv.set(13, ay - size + 1, 63)
        if stage == 4:
            for x in (6, 15):
                cv.ellipse(x, ay, 2, 1.4, 72)
                cv.set(x, ay, 73)
    if kind == 'strawberry':
        if stage == 3:
            cv.set(8, ay - 3, 3)
            cv.set(14, ay - 4, 3)
        if stage == 4:
            for x, y in ((7, ay - 2), (14, ay - 3), (10, ay)):
                cv.rect(x, y, 2, 2, 60)
                cv.set(x, y + 1, 61)
                cv.set(x + 1, y, 3)
    if kind == 'turnip' and stage == 3:
        cv.ellipse(11, ay, 2, 1.4, 62)
    cv.outline(1)
    return cv, (ax, ay)


# ------------------------------------------------------------------ 柵欄
def fence_parts(s):
    """回傳 post、四個方向的半段橫木（到相鄰格中心的一半）。錨點 = 地塊中心。"""
    W, Hh, ax, ay = 40, 34, 20, 26
    out = {}
    post = Canvas(W, Hh)
    post.rect(19, ay - 14, 3, 15, 29)
    post.vline(19, ay - 14, ay, 28)
    post.vline(21, ay - 14, ay, 30)
    post.hline(19, 21, ay - 15, 28)
    if s == 3:
        post.hline(19, 21, ay - 15, 14)
        post.hline(19, 21, ay - 16, 14)
    if s == 0:
        post.set(17, ay, 86)
        post.set(23, ay + 1, 84)
    if s == 1:
        post.set(17, ay, 42)
        post.set(17, ay - 1, 43)
    if s == 2:
        post.set(23, ay, 50)
    out['post'] = post
    dirs = {'px': (8, 4), 'mx': (-8, -4), 'py': (-8, 4), 'my': (8, -4)}
    for k, (dx, dy) in dirs.items():
        cv = Canvas(W, Hh)
        for z, c in ((5, 30), (10, 29)):
            x0, y0 = ax + (1 if dx > 0 else -1) * 0, ay - z
            for i in range(0, 9):
                x = x0 + dx * i // 8
                y = y0 + dy * i // 8
                cv.set(x, y, c)
                cv.set(x, y + 1, 31 if c == 30 else 30)
                if s == 3 and z == 10:
                    cv.set(x, y - 1, 14)
        out['rail_' + k] = cv
    for k, v in out.items():
        v.outline(1)
    return out, (ax, ay)


def gate(axis, s):
    W, Hh, ax, ay = 40, 34, 20, 26
    cv = Canvas(W, Hh)
    dx, dy = (8, 4) if axis == 'x' else (-8, 4)
    # 兩根門柱
    for sgn in (-1, 1):
        px, py = ax + sgn * dx, ay + sgn * dy
        cv.rect(px - 1, py - 16, 3, 17, 30)
        cv.vline(px - 1, py - 16, py, 29)
        if s == 3:
            cv.hline(px - 1, px + 1, py - 17, 14)
    # 門板：三條橫木＋斜撐
    for z in (4, 8, 12):
        cv.line(ax - dx + (2 if dx > 0 else -2) * 0, ay - dy - z, ax + dx, ay + dy - z, 28)
        cv.line(ax - dx, ay - dy - z + 1, ax + dx, ay + dy - z + 1, 29)
    cv.line(ax - dx, ay - dy - 4, ax + dx, ay + dy - 12, 30)
    if s == 3:
        cv.line(ax - dx, ay - dy - 13, ax + dx, ay + dy - 13, 14)
    cv.outline(1)
    return cv, (ax, ay)


# ------------------------------------------------------------------ 建築
class Iso:
    def __init__(self, w, h, maxz, pad=3):
        self.w, self.h = w, h
        self.cv = Canvas((w + h) * 16 + 2 * pad, (w + h) * 8 + maxz + 2 * pad)
        self.ox = h * 16 + pad
        self.oy = maxz + pad

    def P(self, tx, ty, z=0):
        return (self.ox + (tx - ty) * 16, self.oy + (tx + ty) * 8 - z)

    def quad(self, pts, c):
        self.cv.poly([self.P(*p) for p in pts], c)

    def seg(self, a, b, c):
        (x0, y0), (x1, y1) = self.P(*a), self.P(*b)
        self.cv.line(x0, y0, x1 - (1 if x1 > x0 else 0) * 0, y1, c)

    def box(self, x0, y0, x1, y1, z0, z1, top, left, right, lines=None):
        self.quad([(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)], left)
        self.quad([(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)], right)
        if top is not None:
            self.quad([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], top)
        if lines:
            lc, rc, step = lines
            z = z0 + step
            while z < z1 - 1:
                self.seg((x0, y1, z), (x1, y1, z), lc)
                self.seg((x1, y0, z), (x1, y1, z), rc)
                z += step

    def left_rect(self, y, xa, xb, za, zb, c):
        """左前牆（ty = y 那面）上的一塊長方形。"""
        self.quad([(xa, y, za), (xb, y, za), (xb, y, zb), (xa, y, zb)], c)

    def right_rect(self, x, ya, yb, za, zb, c):
        self.quad([(x, ya, za), (x, yb, za), (x, yb, zb), (x, ya, zb)], c)

    def anchor(self):
        return (self.ox, self.oy)


def window_left(b, y, xa, xb, za, zb, s):
    b.left_rect(y, xa - .08, xb + .08, za - 2, zb + 2, 28)
    b.left_rect(y, xa, xb, za, zb, 89)
    b.left_rect(y, xa, (xa + xb) / 2, (za + zb) / 2, zb, 3)
    b.seg((xa, y, (za + zb) / 2), (xb, y, (za + zb) / 2), 28)
    b.seg(((xa + xb) / 2, y, za), ((xa + xb) / 2, y, zb), 28)
    if s in (0, 1):   # 花箱
        b.left_rect(y, xa - .05, xb + .05, za - 4, za - 1, 30)
        for i in range(4):
            x, yy = b.P(xa + (xb - xa) * (i + .5) / 4, y, za)
            b.cv.set(x, yy - 1, [84, 86, 3, 45][i] if s == 0 else 43)
            b.cv.set(x + 1, yy - 2, 42 if s == 0 else 47)


def window_right(b, x, ya, yb, za, zb):
    b.right_rect(x, ya - .08, yb + .08, za - 2, zb + 2, 29)
    b.right_rect(x, ya, yb, za, zb, 27)
    b.seg((x, ya, (za + zb) / 2), (x, yb, (za + zb) / 2), 29)


def gable_roof(b, x0, y0, x1, y1, z1, zr, s, tones=(36, 37, 38), ov=0.35):
    ym = (y0 + y1) / 2
    rl, rb, rd = tones if s != 3 else (14, 15, 16)
    # 後坡（只露出屋脊上緣）
    b.quad([(x0 - ov, y0 - ov, z1 - 2), (x1 + ov, y0 - ov, z1 - 2), (x1 + ov, ym, zr), (x0 - ov, ym, zr)], rd)
    # 山牆（右側三角）
    b.quad([(x1, y0, z1), (x1, y1, z1), (x1, ym, zr)], 40 if tones[0] == 36 else 31)
    # 前坡
    b.quad([(x0 - ov, y1 + ov, z1 - 2), (x1 + ov, y1 + ov, z1 - 2), (x1 + ov, ym, zr), (x0 - ov, ym, zr)], rb)
    # 瓦片線
    for k in range(1, 6):
        t = k / 6
        yy = ym + (y1 + ov - ym) * t
        zz = zr + (z1 - 2 - zr) * t
        b.seg((x0 - ov, yy, zz), (x1 + ov, yy, zz), rd if s != 3 else 16)
    b.seg((x0 - ov, ym, zr), (x1 + ov, ym, zr), rl)
    # 屋簷
    b.seg((x0 - ov, y1 + ov, z1 - 2), (x1 + ov, y1 + ov, z1 - 2), rd if s != 3 else 16)
    if s == 3:
        # 冰柱
        for i in range(8):
            x, yy = b.P(x0 - ov + (x1 - x0 + 2 * ov) * (i + .3) / 8, y1 + ov, z1 - 2)
            b.cv.set(x, yy + 1, 27)
            if i % 2 == 0:
                b.cv.set(x, yy + 2, 27)
        # 山牆屋簷上也積雪
        b.seg((x1 + ov, y0 - ov, z1 - 1), (x1 + ov, ym, zr + 1), 14)
    if s == 2:
        r = rng('roofleaf', x0, y1)
        for _ in range(10):
            t = r.random()
            x, yy = b.P(x0 + (x1 - x0) * r.random(), ym + (y1 - ym) * t, zr + (z1 - zr) * t)
            b.cv.set(x, yy, r.choice([50, 51, 53]))


def farmhouse(s):
    b = Iso(4, 4, 62)
    # 石頭地基
    b.box(0, 0, 4, 4, 0, 5, None, 33, 34)
    b.box(0, 0, 4, 4, 5, 30, None, 39, 40, lines=(40, 41, 5))
    if s == 1:   # 夏天：牆上的爬藤
        r = rng('ivy')
        for _ in range(26):
            x, y = b.P(3.6 + r.random() * .4 if r.random() < .5 else 0, 4, 6 + r.random() * 22)
            x, y = b.P(r.random() * .9, 4, 6 + r.random() * 20)
            b.cv.set(x, y, r.choice([47, 48]))
            b.cv.set(x, y + 1, 49)
    # 門
    b.left_rect(4, 1.55, 2.45, 5, 22, 28)
    b.left_rect(4, 1.65, 2.35, 5, 20, 30)
    b.left_rect(4, 1.65, 2.0, 5, 20, 31)
    x, y = b.P(2.2, 4, 12)
    b.cv.set(x, y, 58)
    # 窗
    window_left(b, 4, .45, 1.15, 12, 21, s)
    window_left(b, 4, 2.85, 3.55, 12, 21, s)
    window_right(b, 4, 1.4, 2.6, 12, 21)
    gable_roof(b, 0, 0, 4, 4, 30, 50, s)
    # 煙囪
    b.box(2.9, 1.0, 3.4, 1.5, 38, 58, 35 if s != 3 else 14, 33, 34)
    # 門前的台階
    b.box(1.45, 4, 2.55, 4.35, 0, 3, 32, 33, 34)
    if s == 2:
        x, y = b.P(2.9, 4.1, 0)
        b.cv.ellipse(x, y - 2, 3, 2.2, 66)
        b.cv.vline(x, y - 4, y, 67)
        b.cv.set(x, y - 5, 30)
    b.cv.outline(1)
    return b.cv, b.anchor()


def bin_box(s):
    b = Iso(1, 1, 22)
    b.box(.18, .18, .82, .82, 0, 11, 31, 29, 30, lines=(30, 31, 4))
    b.box(.12, .12, .88, .88, 11, 14, 31 if s != 3 else 14, 30, 31)
    x, y = b.P(.5, .82, 6)
    b.cv.rect(x - 1, y - 1, 3, 3, 58)
    b.cv.set(x, y, 59)
    b.cv.outline(1)
    return b.cv, b.anchor()


def silo(s):
    b = Iso(2, 2, 62)
    cx, cy = b.P(1, 1, 0)
    rx, ry = 13, 6.5
    hgt = 38
    # 圓柱身體：依 x 位置分亮 / 中 / 暗，加直的木板線
    for x in range(int(cx - rx), int(cx + rx) + 1):
        dx = (x + .5 - cx) / rx
        if abs(dx) > 1:
            continue
        yb = cy + ry * math.sqrt(1 - dx * dx)
        c = 28 if dx < -0.45 else (30 if dx > 0.4 else 29)
        if (x - int(cx - rx)) % 4 == 0:
            c = 30 if c != 30 else 31
        for y in range(int(cy - hgt - ry * math.sqrt(1 - dx * dx)), int(yb)):
            b.cv.set(x, y, c)
    # 鐵箍
    for z in (8, 22, 34):
        for x in range(int(cx - rx), int(cx + rx) + 1):
            dx = (x + .5 - cx) / rx
            if abs(dx) <= 1:
                b.cv.set(x, int(cy + ry * math.sqrt(1 - dx * dx) - z), 35)
    # 錐形屋頂
    top = cy - hgt
    tones = (36, 37, 38) if s != 3 else (14, 15, 16)
    for y in range(int(top - 18), int(top + ry) + 1):
        t = (y - (top - 18)) / (18 + ry)
        w = rx * 1.15 * min(1, t * 1.2)
        for x in range(int(cx - w), int(cx + w) + 1):
            dx = (x + .5 - cx) / max(w, 1)
            if y > top and (y - top) > ry * math.sqrt(max(0, 1 - dx * dx)) + 1:
                continue
            c = tones[0] if dx < -0.35 else (tones[2] if dx > 0.4 else tones[1])
            b.cv.set(x, y, c)
    b.cv.set(int(cx), int(top - 19), 58)
    # 飼料槽（左前）
    b.box(.1, 1.55, 1.2, 1.95, 0, 6, 69 if s != 3 else 14, 29, 30)
    if s == 2:
        for k in range(5):
            b.cv.set(int(cx - 6 + k * 3), int(top + ry - 1), [50, 51, 53][k % 3])
    if s == 0:
        b.cv.set(int(cx + rx + 1), int(cy + 3), 86)
        b.cv.set(int(cx + rx + 3), int(cy + 4), 84)
    b.cv.outline(1)
    return b.cv, b.anchor()


def barn(s):
    b = Iso(3, 3, 60)
    b.box(.1, .1, 2.9, 2.9, 0, 24, None, 37, 38, lines=(38, 61, 6))
    # 白色邊框
    for p, q in (((.1, 2.9, 0), (.1, 2.9, 24)), ((2.9, 2.9, 0), (2.9, 2.9, 24)), ((2.9, .1, 0), (2.9, .1, 24))):
        b.seg(p, q, 3)
    # 大門（X 交叉）
    b.left_rect(2.9, .9, 2.1, 0, 16, 30)
    b.seg((.9, 2.9, 0), (2.1, 2.9, 16), 3)
    b.seg((.9, 2.9, 16), (2.1, 2.9, 0), 3)
    b.seg((.9, 2.9, 16), (2.1, 2.9, 16), 3)
    b.seg((1.5, 2.9, 0), (1.5, 2.9, 16), 31)
    window_right(b, 2.9, 1.1, 1.9, 13, 20)
    gable_roof(b, .1, .1, 2.9, 2.9, 24, 42, s, tones=(33, 34, 35), ov=.3)
    if s == 0:
        for i in range(4):
            x, y = b.P(.2 + i * .2, 3.0, 0)
            b.cv.set(x, y, [86, 84, 3, 86][i])
    b.cv.outline(1)
    return b.cv, b.anchor()


def sprinkler(s, frame=0):
    b = Iso(1, 1, 26)
    b.box(.3, .3, .7, .7, 0, 3, 32, 33, 34)
    b.box(.45, .45, .55, .55, 3, 12, 56, 56, 57)
    cx, cy = b.P(.5, .5, 13)
    b.cv.rect(cx - 2, cy - 1, 5, 2, 57)
    b.cv.hline(cx - 1, cx + 1, cy - 2, 56)
    if s == 3:
        b.cv.hline(cx - 2, cx + 2, cy - 2, 14)
    b.cv.outline(1)
    return b.cv, b.anchor()


def greenhouse(s):
    b = Iso(4, 4, 46)
    fr, frd = 56, 57
    z1, zr = 18, 32
    # 後面的框
    for x in (0, 2, 4):
        b.seg((x, 0, 0), (x, 0, z1), frd)
    for y in (0, 2, 4):
        b.seg((0, y, 0), (0, y, z1), frd)
    b.seg((0, 0, z1), (4, 0, z1), frd)
    b.seg((0, 0, z1), (0, 4, z1), frd)
    b.seg((0, 2, zr), (4, 2, zr), fr)
    for x in (0, 1, 2, 3, 4):
        b.seg((x, 0, z1), (x, 2, zr), frd)
    # 前面的框
    for x in (0, 1, 2, 3, 4):
        b.seg((x, 4, 0), (x, 4, z1), fr)
        b.seg((x, 4, z1), (x, 2, zr), fr)
    for y in (0, 1, 2, 3, 4):
        b.seg((4, y, 0), (4, y, z1), fr)
    b.seg((0, 4, z1), (4, 4, z1), fr)
    b.seg((4, 0, z1), (4, 4, z1), fr)
    b.seg((0, 4, 1), (4, 4, 1), frd)
    b.seg((4, 0, 1), (4, 4, 1), frd)
    b.quad([(4, 0, z1), (4, 4, z1), (4, 2, zr)], 89)
    # 玻璃反光
    for x in (.5, 1.5, 2.5, 3.5):
        for k in (6, 12):
            px, py = b.P(x, 4, k)
            b.cv.set(px, py, 3)
            b.cv.set(px + 1, py - 1, 89)
    if s == 3:
        b.seg((0, 4, z1 + 1), (4, 4, z1 + 1), 14)
        b.seg((0, 2, zr + 1), (4, 2, zr + 1), 14)
    return b.cv, b.anchor()


def foundation(n):
    b = Iso(n, n, 4)
    b.box(.05, .05, n - .05, n - .05, 0, 2, 19, 34, 35)
    for i in range(n * 2):
        x, y = b.P(.05 + (n - .1) * i / (n * 2), .05, 2)
        b.cv.set(x, y, 32)
    b.cv.outline(1)
    return b.cv, b.anchor()


def scaffold(n):
    hgt = 14 + n * 8
    b = Iso(n, n, hgt + 6)
    posts = [(0, 0), (n, 0), (0, n), (n, n)]
    if n >= 3:
        posts += [(n / 2, n), (n, n / 2)]
    for x, y in posts:
        b.seg((x, y, 0), (x, y, hgt), 30)
    for z in range(8, hgt + 1, 10):
        b.seg((0, n, z), (n, n, z), 28)
        b.seg((n, 0, z), (n, n, z), 29)
        b.seg((0, n, z + 1), (n, n, z + 1), 30)
    b.seg((0, n, 2), (n, n, hgt), 29)
    b.seg((n, 0, 2), (n, n, hgt), 30)
    return b.cv, b.anchor()


def frame_stage(n):
    """施工中段：木頭骨架。"""
    hgt = 12 + n * 6
    b = Iso(n, n, hgt + 4)
    for x in [i * n / max(1, n) for i in range(0, 2)] + [n]:
        pass
    for x, y in [(0, 0), (n, 0), (0, n), (n, n), (n / 2, n), (n, n / 2), (n / 2, 0), (0, n / 2)]:
        b.seg((x, y, 0), (x, y, hgt), 29)
    for p, q in [((0, 0), (n, 0)), ((0, 0), (0, n)), ((0, n), (n, n)), ((n, 0), (n, n))]:
        b.seg((p[0], p[1], hgt), (q[0], q[1], hgt), 28)
        b.seg((p[0], p[1], 2), (q[0], q[1], 2), 30)
    b.cv.outline(1)
    return b.cv, b.anchor()


def egg_obj():
    cv = Canvas(8, 8)
    cv.ellipse(4, 4.5, 2.2, 2.8, 74)
    cv.set(5, 5, 75)
    cv.set(5, 6, 76)
    cv.set(3, 3, 3)
    cv.outline(1)
    return cv, (4, 6)


def truffle_obj():
    cv = Canvas(10, 8)
    cv.ellipse(5, 4.5, 3, 2.4, 2)
    cv.set(4, 3, 91)
    cv.set(6, 5, 1)
    cv.hline(2, 8, 7, 19)
    cv.outline(1)
    return cv, (5, 6)


def wool_obj():
    cv = Canvas(12, 9)
    for cx in (3.5, 6, 8.5):
        cv.ellipse(cx, 5, 2.4, 2.4, 74)
    cv.set(6, 6, 75)
    cv.set(8, 6, 76)
    cv.outline(1)
    return cv, (6, 7)


# ------------------------------------------------------------------ 全部
def build_all():
    """回傳 {名稱: dict(ax, ay, w, h, frames=[每季一張 Canvas] 或單張)}"""
    out = {}

    def add(name, fn, seasonal=True):
        if seasonal:
            res = [fn(s) for s in range(4)]
            out[name] = dict(anchor=res[0][1], seasons=[r[0] for r in res])
        else:
            cv, an = fn()
            out[name] = dict(anchor=an, seasons=[cv])

    for v in range(4):
        out['grass%d' % v] = dict(anchor=(16, 0), seasons=[grass_tile(s, v) for s in range(4)])
    out['soil'] = dict(anchor=(16, 0), seasons=[soil_tile(False, s) for s in range(4)])
    out['soilwet'] = dict(anchor=(16, 0), seasons=[soil_tile(True, s) for s in range(4)])
    for v in range(2):
        out['path%d' % v] = dict(anchor=(16, 0), seasons=[path_tile(s, v) for s in range(4)])
    for fr in range(2):
        out['water%d' % fr] = dict(anchor=(16, 0), seasons=[water_tile(s, fr) for s in range(4)])
    for e in ('ne', 'nw', 'se', 'sw'):
        out['shore_' + e] = dict(anchor=(16, 0), seasons=[shore(e, s) for s in range(4)])
    out['cursor'] = dict(anchor=(16, 0), seasons=[cursor_tile(3)])
    out['cursor_bad'] = dict(anchor=(16, 0), seasons=[cursor_tile(60)])
    out['cursor_ok'] = dict(anchor=(16, 0), seasons=[cursor_tile(85)])
    for k in ('oak', 'cherry', 'pine', 'fruit'):
        add('tree_' + k, lambda s, k=k: tree(k, s))
    add('stump', stump)
    for v in range(2):
        add('weed%d' % v, lambda s, v=v: weed(s, v))
    for v in range(2):
        add('stone%d' % v, lambda s, v=v: stone(False, s, v))
    add('boulder', lambda s: stone(True, s))
    add('branch', branch)
    for c in CROPS:
        for st in range(5):
            add('crop_%s_%d' % (c, st), lambda c=c, st=st: crop(c, st), seasonal=False)
    add('crop_dead', lambda: crop('turnip', 3, dead=True), seasonal=False)
    fp = [fence_parts(s) for s in range(4)]
    for k in fp[0][0]:
        out['fence_' + k] = dict(anchor=fp[0][1], seasons=[f[0][k] for f in fp])
    add('gate_x', lambda s: gate('x', s))
    add('gate_y', lambda s: gate('y', s))
    add('farmhouse', farmhouse)
    add('bin', bin_box)
    add('silo', silo)
    add('barn', barn)
    add('sprinkler', sprinkler)
    add('greenhouse', greenhouse)
    for n in (1, 2, 3, 4):
        add('found%d' % n, lambda n=n: foundation(n), seasonal=False)
        add('frame%d' % n, lambda n=n: frame_stage(n), seasonal=False)
        add('scaffold%d' % n, lambda n=n: scaffold(n), seasonal=False)
    add('egg', egg_obj, seasonal=False)
    add('truffle', truffle_obj, seasonal=False)
    add('woolball', wool_obj, seasonal=False)
    return out
