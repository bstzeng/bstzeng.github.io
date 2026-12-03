"""介面圖示 16×16：七種工具 × 銅 / 銀 / 金，以及道具、作物、產品。"""
from pixlib import Canvas

TIERS = [(54, 55), (56, 57), (58, 59)]
TOOLS = ['hoe', 'can', 'seeds', 'sickle', 'brush', 'axe', 'pick']
CROP_COL = {'turnip': (62, 63), 'potato': (72, 73), 'strawberry': (60, 61), 'tomato': (60, 61),
            'blueberry': (70, 71), 'corn': (68, 69), 'pumpkin': (66, 67), 'eggplant': (64, 65)}


def handle(cv, x0, y0, x1, y1):
    cv.line(x0, y0, x1, y1, 29)
    cv.line(x0 + 1, y0, x1 + 1, y1, 30)


def tool(kind, tier):
    lt, dk = TIERS[tier]
    cv = Canvas(16, 16)
    if kind == 'hoe':
        handle(cv, 2, 14, 10, 4)
        cv.poly([(9, 1), (15, 3), (15, 8), (13, 8), (13, 5), (9, 4)], lt)
        cv.line(13, 5, 14, 8, dk)
        cv.line(10, 4, 13, 5, dk)
    elif kind == 'can':
        cv.rect(3, 7, 8, 7, lt)
        cv.rect(9, 7, 2, 7, dk)
        cv.hline(3, 10, 13, dk)
        cv.line(11, 10, 14, 5, lt)
        cv.line(11, 11, 14, 6, dk)
        cv.rect(13, 3, 2, 2, dk)
        cv.line(4, 6, 6, 3, dk)
        cv.line(6, 3, 9, 3, dk)
        cv.line(9, 3, 10, 6, dk)
        cv.hline(4, 6, 9, 83)
    elif kind == 'seeds':
        cv.ellipse(8, 10, 5.5, 4.8, 28)
        cv.rect(5, 4, 6, 4, 28)
        for y in range(5, 15):
            for x in range(9, 15):
                if cv.get(x, y) == 28:
                    cv.set(x, y, 29)
        cv.hline(5, 10, 6, lt)
        cv.hline(5, 10, 7, dk)
        cv.set(6, 11, 30)
        cv.set(9, 10, 30)
        cv.set(7, 13, 30)
        cv.hline(6, 9, 3, 28)
    elif kind == 'sickle':
        handle(cv, 3, 14, 6, 10)
        for i, (x, y) in enumerate([(6, 9), (6, 7), (7, 5), (8, 4), (10, 3), (12, 3), (13, 4), (14, 5)]):
            cv.set(x, y, lt)
            cv.set(x + 1, y, lt if i > 2 else dk)
        cv.line(7, 8, 9, 6, dk)
        cv.line(9, 6, 12, 5, dk)
    elif kind == 'brush':
        cv.rect(3, 5, 10, 4, 28)
        cv.hline(3, 12, 8, 30)
        cv.hline(4, 11, 5, lt)
        for x in range(4, 12):
            cv.vline(x, 9, 12 if x % 2 else 11, 39 if x % 2 else 40)
        cv.set(8, 6, dk)
    elif kind == 'axe':
        handle(cv, 3, 14, 11, 3)
        cv.poly([(8, 2), (13, 1), (15, 4), (14, 9), (10, 6)], lt)
        cv.line(14, 4, 14, 8, dk)
        cv.line(10, 6, 13, 7, dk)
    elif kind == 'pick':
        handle(cv, 3, 14, 10, 5)
        pts = [(2, 4), (4, 2), (7, 1), (10, 1), (12, 2), (14, 4), (15, 7)]
        for i in range(len(pts) - 1):
            cv.line(*pts[i], *pts[i + 1], lt)
            cv.line(pts[i][0], pts[i][1] + 1, pts[i + 1][0], pts[i + 1][1] + 1, dk)
    cv.outline(1)
    return cv


def produce(kind):
    cv = Canvas(16, 16)
    a, b = CROP_COL.get(kind, (0, 0))
    if kind in ('turnip', 'potato'):
        cv.ellipse(8, 10, 5, 4.2, a)
        cv.ellipse(9.5, 11.5, 3.5, 2.6, b)
        cv.ellipse(8, 10, 3, 2.5, a)
        cv.set(6, 8, 3)
        if kind == 'turnip':
            cv.line(8, 6, 6, 2, 43)
            cv.line(8, 6, 10, 2, 42)
            cv.line(8, 6, 8, 1, 43)
            cv.ellipse(8, 9, 5, 3, a)
            cv.hline(5, 11, 11, b)
            cv.hline(6, 10, 12, b)
            cv.vline(8, 13, 14, b)
        else:
            cv.set(10, 9, b)
            cv.set(6, 11, b)
    elif kind in ('strawberry', 'tomato'):
        cv.ellipse(8, 9.5, 5, 4.8 if kind == 'tomato' else 5.2, a)
        cv.ellipse(9.5, 11, 3.2, 3, b)
        cv.set(5, 7, 3)
        cv.set(6, 7, 3)
        cv.hline(6, 10, 4, 43)
        cv.set(8, 3, 44)
        if kind == 'strawberry':
            for x, y in ((6, 9), (9, 8), (8, 11), (11, 10), (6, 12)):
                cv.set(x, y, 86)
            for y in range(13, 16):
                for x in range(16):
                    if cv.get(x, y) and abs(x - 8) > 15 - y:
                        cv.set(x, y, 0)
    elif kind == 'blueberry':
        for cx, cy in ((5, 10), (10, 9), (8, 12), (7, 6)):
            cv.ellipse(cx, cy, 2.6, 2.6, a)
            cv.set(cx + 1, cy + 1, b)
            cv.set(cx - 1, cy - 1, 83)
        cv.line(9, 4, 12, 2, 43)
    elif kind == 'corn':
        cv.ellipse(8, 8, 3, 6, a)
        for y in range(3, 14):
            for x in range(5, 12):
                if cv.get(x, y) == a and (x + y) % 2:
                    cv.set(x, y, b)
        cv.line(4, 14, 6, 6, 43)
        cv.line(12, 14, 10, 6, 42)
        cv.line(5, 14, 7, 9, 44)
    elif kind == 'pumpkin':
        cv.ellipse(8, 10, 6.5, 5, a)
        for x in (5, 8, 11):
            cv.vline(x, 6, 14, b)
        cv.hline(4, 6, 7, 86)
        cv.rect(7, 3, 2, 3, 30)
        cv.set(10, 3, 43)
    elif kind == 'eggplant':
        cv.ellipse(8, 10, 4.2, 5, a)
        cv.ellipse(9.5, 11.5, 2.6, 3, b)
        cv.set(6, 8, 63)
        cv.rect(6, 3, 5, 2, 43)
        cv.set(8, 2, 44)
    cv.outline(1)
    return cv


def seedpack(kind):
    cv = Canvas(16, 16)
    a, b = CROP_COL[kind]
    cv.rect(3, 2, 10, 13, 39)
    cv.rect(11, 2, 2, 13, 40)
    cv.hline(3, 12, 2, 41)
    cv.hline(3, 12, 3, 41)
    p = produce(kind)
    for y in range(16):
        for x in range(16):
            v = p.px[y][x]
            if v and v != 1:
                xx, yy = 4 + x // 2, 5 + y // 2
                cv.set(xx, yy, v)
    cv.hline(4, 11, 13, a)
    cv.outline(1)
    return cv


def item(kind):
    cv = Canvas(16, 16)
    if kind == 'egg':
        cv.ellipse(8, 9, 4.2, 5.4, 74)
        cv.ellipse(9.5, 11, 2.6, 3, 75)
        cv.set(6, 6, 3)
    elif kind == 'milk':
        cv.rect(5, 5, 6, 10, 74)
        cv.rect(9, 5, 2, 10, 75)
        cv.rect(6, 2, 4, 3, 74)
        cv.hline(6, 9, 1, 83)
        cv.hline(5, 10, 9, 83)
        cv.hline(5, 10, 10, 83)
    elif kind == 'wool':
        for cx, cy in ((5, 10), (11, 10), (8, 7), (8, 11)):
            cv.ellipse(cx, cy, 3.4, 3.2, 74)
        for x, y in ((10, 12), (12, 10), (7, 12)):
            cv.set(x, y, 76)
        cv.set(6, 6, 3)
    elif kind == 'truffle':
        cv.ellipse(8, 9, 5, 4.4, 2)
        cv.set(6, 7, 91)
        cv.set(7, 7, 91)
        cv.set(10, 10, 1)
        cv.set(8, 11, 1)
    elif kind == 'hay':
        for x in range(3, 13):
            cv.line(x, 13, x + (1 if x % 3 == 0 else 0), 4, 11 if x % 2 else 12)
        cv.hline(3, 12, 8, 30)
        cv.hline(3, 12, 9, 31)
    elif kind == 'wood':
        cv.rect(2, 6, 12, 6, 29)
        cv.hline(2, 13, 6, 28)
        cv.hline(2, 13, 11, 30)
        cv.ellipse(13, 9, 2.5, 3.2, 28)
        cv.ellipse(13, 9, 1.2, 1.6, 30)
    elif kind == 'stone':
        cv.ellipse(8, 9, 6, 4.6, 33)
        cv.ellipse(7, 8, 3.5, 2.6, 32)
        cv.set(11, 11, 35)
        cv.set(10, 12, 34)
    elif kind == 'medicine':
        cv.rect(4, 5, 8, 10, 74)
        cv.rect(10, 5, 2, 10, 75)
        cv.rect(6, 2, 4, 3, 30)
        cv.rect(7, 8, 2, 5, 82)
        cv.rect(5, 10, 6, 1, 82)
        cv.rect(5, 9, 6, 2, 82)
        cv.rect(7, 7, 2, 6, 82)
    elif kind == 'breed':
        cv.ellipse(8, 10, 5, 4.6, 84)
        cv.rect(7, 2, 2, 4, 89)
        cv.hline(6, 9, 2, 30)
        for x, y in ((6, 9), (7, 9), (9, 9), (10, 9), (6, 10), (7, 10), (8, 10), (9, 10), (10, 10), (7, 11), (8, 11), (9, 11), (8, 12)):
            cv.set(x, y, 3)
    elif kind == 'coin':
        cv.ellipse(8, 8, 6, 6, 58)
        cv.ellipse(9, 9, 4.5, 4.5, 59)
        cv.ellipse(8, 8, 4, 4, 58)
        cv.vline(8, 5, 11, 59)
        cv.set(6, 5, 3)
    elif kind == 'heart':
        for x, y in ((5, 4), (6, 4), (10, 4), (11, 4)):
            cv.set(x, y, 84)
        cv.rect(4, 5, 9, 3, 84)
        for k in range(5):
            cv.hline(5 + k, 11 - k, 8 + k, 84)
        cv.set(5, 5, 3)
    elif kind == 'feed':
        cv.rect(3, 6, 10, 8, 11)
        cv.hline(3, 12, 6, 28)
        cv.ellipse(8, 6, 5, 2, 68)
        cv.set(6, 5, 69)
        cv.set(9, 6, 12)
    cv.outline(1)
    return cv


ITEMS = ['egg', 'milk', 'wool', 'truffle', 'hay', 'wood', 'stone', 'medicine', 'breed', 'coin', 'heart', 'feed']


def build_all():
    out = {}
    for k in TOOLS:
        for t in range(3):
            out['tool_%s_%d' % (k, t)] = tool(k, t)
    for c in CROP_COL:
        out['crop_' + c] = produce(c)
        out['seed_' + c] = seedpack(c)
    for k in ITEMS:
        out['item_' + k] = item(k)
    return out
