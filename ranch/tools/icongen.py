"""介面圖示 16×16：七種工具 × 銅 / 銀 / 金，以及道具、作物、產品。"""
from pixlib import Canvas

TIERS = [(54, 55), (56, 57), (58, 59)]
TOOLS = ['hoe', 'can', 'seeds', 'sickle', 'brush', 'axe', 'pick', 'rod']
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
    elif kind == 'rod':
        # 釣竿：細長竿子＋捲線器（顏色跟著等級換）＋垂下來的線和浮標
        cv.line(2, 14, 13, 2, 29)
        cv.line(3, 14, 13, 3, 30)
        cv.ellipse(5, 11, 2.2, 2.2, lt)
        cv.set(5, 11, dk)
        cv.set(6, 12, dk)
        cv.vline(13, 3, 10, 3)
        cv.set(13, 11, 60)
        cv.set(13, 12, 74)
    cv.outline(1)
    return cv


# 魚：身體顏色（亮、暗）、身形（長 / 圓）
FISH = {
    'crucian': (33, 34, 'round'), 'tilapia': (87, 88, 'round'), 'carp': (72, 73, 'long'), 'loach': (91, 2, 'eel'),
    'sweetfish': (56, 57, 'long'), 'trout': (56, 84, 'long'), 'catfish': (79, 80, 'cat'), 'smelt': (26, 25, 'slim'),
    'koi': (74, 60, 'koi'), 'goldfish': (58, 66, 'gold'),
}


def fish(kind):
    lt, dk, shape = FISH[kind]
    cv = Canvas(16, 16)
    if shape == 'eel':
        for x in range(2, 14):
            y = 8 + round(1.5 * __import__('math').sin(x * .8))
            cv.vline(x, y, y + 1, lt)
            cv.set(x, y + 1, dk)
        cv.set(12, 8, 4)
    else:
        ry = {'round': 3.6, 'long': 2.8, 'cat': 3.0, 'slim': 2.2, 'koi': 3.2, 'gold': 3.4}[shape]
        rx = {'round': 4.6, 'long': 5.4, 'cat': 5.4, 'slim': 5.2, 'koi': 5.0, 'gold': 4.0}[shape]
        cv.ellipse(8, 8, rx, ry, lt)
        cv.ellipse(8, 9.5, rx - 1, ry * .55, dk if shape not in ('koi',) else lt)
        cv.poly([(8 - rx + 1, 8), (1, 4), (2, 8), (1, 12)], dk if shape != 'gold' else 66)
        cv.set(11, 7, 4)
        cv.set(10, 6, 3)
        if shape == 'koi':
            for x, y in ((6, 6), (7, 6), (8, 9), (9, 9), (5, 9)):
                cv.set(x, y, 60)
        if shape == 'cat':
            cv.line(12, 9, 15, 11, 1)
            cv.line(12, 9, 15, 8, 1)
        if shape == 'gold':
            cv.set(7, 7, 3)
            cv.set(5, 9, 3)
        cv.line(7, 5, 9, 4, dk)
    cv.outline(1)
    return cv


def boot():
    cv = Canvas(16, 16)
    cv.rect(5, 2, 5, 9, 30)
    cv.rect(5, 10, 9, 4, 30)
    cv.rect(5, 13, 9, 1, 31)
    cv.vline(9, 2, 10, 31)
    cv.set(12, 11, 23)
    cv.set(6, 4, 29)
    cv.outline(1)
    return cv


# 料理：盤子＋食物（顏色、形狀）
DISHES = {
    'hot_milk': ('cup', 74, 75), 'fried_egg': ('egg', 74, 68), 'turnip_soup': ('bowl', 62, 63), 'baked_potato': ('mound', 72, 73),
    'eggplant_dish': ('mound', 64, 65), 'jam_toast': ('toast', 28, 70), 'tomato_egg': ('mix', 60, 68), 'omelet': ('omelet', 68, 69),
    'corn_soup': ('bowl', 68, 69), 'grilled_fish': ('fish', 33, 34), 'fish_soup': ('bowl', 3, 33), 'strawberry_cake': ('cake', 3, 60),
    'pumpkin_pie': ('pie', 66, 67), 'truffle_risotto': ('mix', 39, 2),
}


def dish(kind):
    shape, a, b = DISHES[kind]
    cv = Canvas(16, 16)
    if shape == 'cup':
        cv.rect(4, 5, 7, 8, 28)
        cv.rect(9, 5, 2, 8, 29)
        cv.hline(4, 10, 5, a)
        cv.hline(5, 9, 6, b)
        cv.ellipse(12, 9, 2, 2.4, 29)
        cv.set(12, 9, 0)
        for x, y in ((6, 3), (7, 2), (8, 3)):
            cv.set(x, y, 3)
        cv.hline(3, 12, 13, 30)
    elif shape == 'bowl':
        cv.ellipse(8, 8, 6, 2.4, b)
        cv.ellipse(8, 7.6, 5, 1.8, a)
        cv.poly([(2, 8), (14, 8), (12, 13), (4, 13)], 83)
        cv.hline(4, 11, 12, 71)
        cv.set(6, 7, 3)
        for x, y in ((7, 4), (8, 3), (9, 4)):
            cv.set(x, y, 3)
    elif shape == 'cake':
        cv.rect(3, 6, 10, 7, a)
        cv.rect(3, 9, 10, 1, 60)
        cv.rect(3, 12, 10, 1, 39)
        for x in (5, 8, 11):
            cv.ellipse(x, 5, 1.4, 1.4, b)
            cv.set(x, 3, 43)
        cv.hline(2, 13, 13, 75)
    else:
        cv.ellipse(8, 11, 7, 3, 75)
        cv.ellipse(8, 10.5, 6, 2.4, 74)
        if shape == 'egg':
            cv.ellipse(8, 9, 4, 2.4, a)
            cv.ellipse(8, 9, 1.6, 1.3, b)
        elif shape == 'mound':
            cv.ellipse(8, 8, 4, 3, a)
            cv.ellipse(9, 9, 3, 2, b)
            cv.set(6, 6, 3)
            cv.set(9, 5, 43)
        elif shape == 'toast':
            cv.rect(4, 4, 8, 7, a)
            cv.rect(5, 5, 6, 5, 39)
            cv.rect(6, 6, 4, 3, b)
            cv.set(6, 6, 84)
        elif shape == 'mix':
            cv.ellipse(8, 9, 5, 2.4, a)
            for x, y in ((6, 8), (9, 9), (10, 8), (7, 10)):
                cv.set(x, y, b)
            cv.set(8, 7, 43)
        elif shape == 'omelet':
            cv.ellipse(8, 8.5, 5, 2.6, a)
            cv.hline(5, 11, 10, b)
            cv.line(6, 7, 10, 7, 60)
        elif shape == 'fish':
            cv.ellipse(8, 9, 4.5, 2, a)
            cv.poly([(4, 9), (1, 7), (1, 11)], b)
            cv.set(11, 8, 4)
            cv.line(6, 8, 9, 10, 30)
            cv.ellipse(13, 9, 1.2, 1, 86)
        elif shape == 'pie':
            cv.ellipse(8, 8.5, 5.5, 2.8, 28)
            cv.ellipse(8, 8.2, 4.4, 2, a)
            cv.line(5, 8, 11, 8, 28)
            cv.line(8, 7, 8, 10, 28)
    cv.outline(1)
    return cv


def star(cv):
    """優質：左上角一顆金星。"""
    out = Canvas(16, 16)
    out.blit(cv, 0, 0)
    for x, y in ((2, 0), (1, 1), (2, 1), (3, 1), (0, 2), (1, 2), (2, 2), (3, 2), (4, 2), (1, 3), (3, 3)):
        out.set(x, y + 1, 58)
    out.set(2, 2, 3)
    for x, y in ((2, -1), (0, 1), (4, 1), (-1, 3), (5, 3), (0, 4), (4, 4), (2, 3)):
        if out.get(x, y + 1) == 0:
            out.set(x, y + 1, 1)
    return out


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
    for k in ('egg', 'milk', 'wool', 'truffle'):
        out['item_%s_good' % k] = star(out['item_' + k])
    for k in FISH:
        out['fish_' + k] = fish(k)
    out['item_boot'] = boot()
    for k in DISHES:
        out['dish_' + k] = dish(k)
    return out
