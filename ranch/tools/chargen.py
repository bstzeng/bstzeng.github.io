"""像素小人產生器（STEP 1–4 共用）。

畫格 18×24，角色 18 格高（斜俯視鏡頭），錨點 = 腳底中間 (9, 24)。
五個圖層：膚色 skin、眼睛 eyes、衣服 cloth、頭髮 hair、配件 acc。
每層存的是「色階代碼」，不是顏色，遊戲裡再依玩家的選擇上色。

  skin : 1 底色  2 陰影
  eyes : 1 瞳孔  2 腮紅
  cloth: 1 上衣亮 2 上衣 3 上衣暗 4 褲子 5 褲子暗 6 鞋子
  hair : 1 亮 2 底色 3 暗
  acc  : 依配件種類各自的色階

所有圖層共用同一套 pose（頭的位置、起伏、手腳擺動），所以疊起來永遠對齊；
頭的起伏只跟「動作＋第幾格」有關，八個方向共用，轉向時頭不會跳。
"""
import math

from pixlib import Canvas

W, H = 18, 24
ANCHOR = (9, 24)

# 方向：順時針 0 北 1 東北 2 東 3 東南 4 南 5 西南 6 西 7 西北
DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
DIR_NAMES = ['北', '東北', '東', '東南', '南', '西南', '西', '西北']
DRAWN = [0, 1, 2, 3, 4]          # 只畫右側（含正前、正後）
MIRROR = {5: 3, 6: 2, 7: 1}      # 左側 = 右側鏡射

ACTIONS = {'stand': 2, 'walk': 6, 'run': 8}

# 鏡頭：0 平視 1 斜俯視 2 高俯視。鏡頭越高 → 身體、腿越短，頭頂露越多。
CAMS = [
    dict(name='平視', crown=1, face=6, eye=2, torso=6, legs=6),
    dict(name='斜俯視', crown=2, face=6, eye=3, torso=5, legs=5),
    dict(name='高俯視', crown=3, face=5, eye=3, torso=4, legs=4),
]

HAIR_STYLES = ['短髮', '長髮', '馬尾', '丸子頭']
ACC_TYPES = ['無', '草帽', '頭巾', '眼鏡']

# 頭的起伏（往下為正），八方向共用
BOB = {
    'stand': [0, 1],
    'walk': [0, 1, 0, 0, 1, 0],
    'run': [-1, 0, 1, 0, -1, 0, 1, 0],
}


def swing(action, f):
    """手腳擺動量 -1..1（左腳往前為正）。"""
    n = ACTIONS[action]
    if action == 'stand':
        return 0.0
    return math.sin(2 * math.pi * f / n)


class Pose:
    def __init__(self, cam, d, action, f):
        c = CAMS[cam]
        self.cam, self.d, self.action, self.f = cam, d, action, f
        self.b = BOB[action][f]
        self.s = swing(action, f)
        self.amp = {'stand': 0, 'walk': 2, 'run': 3}[action]
        self.crown, self.face, self.eye = c['crown'], c['face'], c['eye']
        self.legs = c['legs']
        self.torso = c['torso']
        self.leg_top = H - self.legs                 # 腿的第一列
        self.torso_top = self.leg_top - self.torso + self.b
        self.torso_bot = self.torso_top + self.torso - 1
        self.head_top = self.torso_top - self.crown - self.face   # 髮頂
        self.face_top = self.head_top + self.crown
        self.face_bot = self.torso_top - 1
        self.eye_y = self.face_top + self.eye


class Layers:
    def __init__(self):
        self.body = Canvas(W, H)   # 暫存：(圖層, 代碼) 混合 z-buffer
        self.owner = [[None] * W for _ in range(H)]
        self.hair = Canvas(W, H)
        self.acc = Canvas(W, H)

    def put(self, layer, x, y, code):
        x, y = int(x), int(y)
        if 0 <= x < W and 0 <= y < H:
            self.owner[y][x] = (layer, code)

    def rect(self, layer, x0, y0, x1, y1, code):
        for y in range(int(y0), int(y1) + 1):
            for x in range(int(x0), int(x1) + 1):
                self.put(layer, x, y, code)

    def split(self):
        out = {k: Canvas(W, H) for k in ('skin', 'eyes', 'cloth')}
        for y in range(H):
            for x in range(W):
                o = self.owner[y][x]
                if o:
                    out[o[0]].px[y][x] = o[1]
        out['hair'] = self.hair
        out['acc'] = self.acc
        return out


# ------------------------------------------------------------------ 身體
def draw_legs(L, p, near_last=True):
    """腿：回傳順序先遠後近。"""
    d = p.d
    s = p.s
    pants_top = min(p.leg_top, p.torso_bot + 1)
    legs = []
    if d in (0, 4):          # 正面 / 背面：抬腳
        lift = {'stand': 0, 'walk': 1, 'run': 2}[p.action]
        legs.append(dict(x0=6, x1=8, lift=round(max(0, s) * lift), dx=0, inner=8))
        legs.append(dict(x0=9, x1=11, lift=round(max(0, -s) * lift), dx=0, inner=9))
    elif d in (1, 3):        # 斜向：小幅前後＋抬腳
        k = 1 if d == 3 else -1
        lift = {'stand': 0, 'walk': 1, 'run': 1}[p.action]
        a = 1 if p.action != 'stand' else 0
        far = dict(x0=6, x1=8, lift=round(max(0, s) * lift), dx=round(-s * a) * k, inner=8)
        near = dict(x0=9, x1=11, lift=round(max(0, -s) * lift), dx=round(s * a) * k, inner=9)
        legs += [far, near]
    else:                    # 側面：前後跨步
        a = p.amp
        lift = 1 if p.action == 'run' else 0
        far = dict(x0=7, x1=9, lift=lift if s > .3 else 0, dx=round(-s * a), inner=None, far=True)
        near = dict(x0=7, x1=9, lift=lift if s < -.3 else 0, dx=round(s * a), inner=None)
        legs += [far, near]
    for i, lg in enumerate(legs):
        x0, x1 = lg['x0'] + lg['dx'], lg['x1'] + lg['dx']
        bot = H - 1 - lg['lift']
        far = lg.get('far')
        for y in range(pants_top, bot):
            for x in range(x0, x1 + 1):
                code = 5 if (far or x == lg['inner'] or (d in (0, 4) and x == x1 and i == 1)) else 4
                L.put('cloth', x, y, code)
        # 鞋子
        for x in range(x0, x1 + 1):
            L.put('cloth', x, bot, 6)
        if d == 2:
            L.put('cloth', x1 + 1, bot, 6)          # 鞋尖朝前
        elif d in (3, 1):
            pass


def draw_torso(L, p):
    d = p.d
    t0, t1 = p.torso_top, p.torso_bot
    if d == 2:
        x0, x1 = 6, 11
    else:
        x0, x1 = 5, 12
    for y in range(t0, t1 + 1):
        for x in range(x0, x1 + 1):
            code = 2
            if y == t0:
                code = 1
            if x == x1 and d != 2 and y > t0 + 1:
                code = 3
            if d == 2 and x == x0:
                code = 3
            L.put('cloth', x, y, code)
    # 領口（看得到脖子）
    if d == 4:
        L.put('skin', 8, t0, 1)
        L.put('skin', 9, t0, 1)
    elif d == 3:
        L.put('skin', 9, t0, 1)
        L.put('skin', 10, t0, 1)
    elif d == 2:
        L.put('skin', 10, t0, 1)
    # 腰帶列
    for x in range(x0, x1 + 1):
        if L.owner[t1][x] and L.owner[t1][x][0] == 'cloth':
            L.put('cloth', x, t1, 5 if p.torso > 4 else L.owner[t1][x][1])


def arm_column(L, p, x, dy, sleeve_code, front=True):
    """一條直的手臂：袖子 2 格，接著皮膚，最後一格是手。dy = 手往下(+)/往上(-)。"""
    t0 = p.torso_top
    length = p.torso - 1 + dy
    length = max(2, length)
    for i in range(length):
        y = t0 + i
        if i < 2:
            L.put('cloth', x, y, sleeve_code)
        else:
            L.put('skin', x, y, 1 if front else 2)


def draw_arms_front(L, p, order):
    """正面 / 背面 / 斜向的手臂。order: 'far' 或 'near' 決定畫哪一隻。"""
    d = p.d
    s = p.s
    k = {'stand': 0, 'walk': 1, 'run': 1}[p.action]
    if d in (0, 4):
        if order == 'near':
            arm_column(L, p, 4, round(-s * k), 3)
            arm_column(L, p, 13, round(s * k), 3)
    elif d == 3:   # 東南：右手（近）在畫面右側
        if order == 'far':
            arm_column(L, p, 4, round(-s * k), 3, front=False)
        else:
            arm_column(L, p, 13, round(s * k), 3)
    elif d == 1:   # 東北
        if order == 'far':
            arm_column(L, p, 13, round(s * k), 3, front=False)
        else:
            arm_column(L, p, 4, round(-s * k), 3)


def draw_arm_side(L, p, near):
    """側面手臂：從肩膀往下，手依擺動前後移。"""
    a = {'stand': 0, 'walk': 1.5, 'run': 2.5}[p.action]
    s = -p.s if near else p.s
    off = s * a
    t0 = p.torso_top
    n = p.torso
    sx = 8.5
    for i in range(n):
        frac = i / max(1, n - 1)
        x = int(math.floor(sx + off * frac))
        y = t0 + i
        if i < 2:
            L.put('cloth', x, y, 3 if not near else 2)
            L.put('cloth', x + 1, y, 3 if not near else 2)
        else:
            L.put('skin', x, y, 1 if near else 2)
            if i == n - 1:
                L.put('skin', x + 1, y, 1 if near else 2)
            else:
                L.put('cloth' if i < 2 else 'skin', x + 1, y, 1 if near else 2)


def draw_head(L, p):
    d = p.d
    ft, fb = p.face_top, p.face_bot
    ht = p.head_top
    # 頭殼（被頭髮蓋住的部分先用皮膚墊底，換髮型時不會破洞）
    for y in range(ht, fb + 1):
        x0, x1 = 5, 12
        if y == ht:
            x0, x1 = 6, 11
        if y == fb:
            x0, x1 = 6, 11
        for x in range(x0, x1 + 1):
            code = 1
            if d in (4, 3) and x == x1:
                code = 2
            if y == fb and d in (4, 3, 2):
                code = 2 if x in (x0, x1) else 1
            L.put('skin', x, y, code)
    if d == 2:   # 側面：鼻子
        L.put('skin', 13, p.eye_y + 1, 1)
    # 眼睛
    ey = p.eye_y
    eh = 2 if p.face >= 6 else 1
    eyes = {4: [7, 10], 3: [9, 12], 2: [11]}.get(d, [])
    if d == 3:
        eyes = [8, 11]
    for ex in eyes:
        for k in range(eh):
            L.put('eyes', ex, ey + k, 1)
    # 腮紅
    by = ey + eh
    if by < fb:
        if d == 4:
            L.put('eyes', 6, by, 2)
            L.put('eyes', 11, by, 2)
        elif d == 3:
            L.put('eyes', 12, by, 2)
        elif d == 2:
            L.put('eyes', 10, by, 2)


# ------------------------------------------------------------------ 頭髮
def draw_hair(L, p, style):
    c = L.hair
    d = p.d
    ht, ft, fb = p.head_top, p.face_top, p.face_bot
    # 頭頂（crown）
    for y in range(ht, ft):
        x0, x1 = (6, 11) if y == ht else (5, 12)
        for x in range(x0, x1 + 1):
            code = 2
            if y == ht or (y == ht + 1 and x in (6, 7)):
                code = 1
            if x == x1:
                code = 3
            c.set(x, y, code)
    if d == 4:          # 正面：瀏海＋兩側
        c.hline(5, 12, ft, 2)
        c.set(6, ft, 1)
        for x in (5, 6, 9, 11, 12):
            c.set(x, ft + 1, 2 if x != 12 else 3)
        side_len = 3 if style != 1 else (fb - ft + 1)
        for y in range(ft, ft + side_len):
            c.set(4, y, 2)
            c.set(13, y, 3)
        if style == 1:  # 長髮：披到肩上
            for y in range(fb + 1, fb + 3):
                c.set(4, y, 2)
                c.set(13, y, 3)
    elif d == 3:        # 東南：瀏海偏右、左側（後腦）頭髮多
        c.hline(5, 12, ft, 2)
        c.set(13, ft, 3)
        for y in range(ft, ft + 4):
            c.set(4, y, 2)
            c.set(5, y, 2)
            c.set(6, y, 3 if y > ft else 2)
        for x in (10, 12):
            c.set(x, ft + 1, 2)
        c.set(13, ft + 1, 3)
        if style == 1:
            for y in range(ft + 4, fb + 3):
                c.set(4, y, 2)
                c.set(5, y, 3 if y > fb else 2)
        if style == 2:   # 馬尾從左後方露出
            for y in range(ft, ft + 4):
                c.set(3, y, 3 if y > ft + 1 else 2)
    elif d == 2:        # 側面
        for y in range(ft, ft + 2):
            c.hline(5, 12, y, 2)
        c.set(12, ft + 1, 3)
        c.set(11, ft + 1, 0)
        for y in range(ft + 2, ft + 4):
            c.hline(5, 8, y, 2)
            c.set(5, y, 3)
        if style == 1:
            for y in range(ft + 4, fb + 3):
                c.hline(5, 7, y, 2)
                c.set(5, y, 3)
        if style == 2:   # 馬尾往後甩
            sw = 0 if p.action == 'stand' else round(p.s)
            for y in range(ft, ft + 5):
                c.set(4, y + (1 if y > ft + 2 else 0), 2)
                c.set(3, y + 1 + sw * (y - ft) // 4, 3)
        # 耳朵前的鬢角
        c.set(9, ft + 2, 3)
    elif d == 1:        # 東北：大部分是後腦
        for y in range(ft, fb + 1):
            x1 = 10 if y > ft + 1 else 12
            for x in range(5, x1 + 1):
                c.set(x, y, 3 if x == 5 else 2)
        c.set(4, ft, 2)
        c.set(4, ft + 1, 3)
        if style == 1:
            for y in range(fb + 1, fb + 3):
                c.hline(5, 9, y, 2)
                c.set(5, y, 3)
        if style == 2:
            for y in range(ft + 1, ft + 5):
                c.set(6, y, 1 if y == ft + 1 else 3)
                c.set(7, y + 1, 2)
    elif d == 0:        # 背面：整顆頭都是頭髮
        for y in range(ft, fb + 1):
            x0, x1 = (5, 12) if y < fb else (6, 11)
            for x in range(x0, x1 + 1):
                c.set(x, y, 3 if x in (x0, x1) else 2)
        for y in range(ft, ft + 3):
            c.set(4, y, 3)
            c.set(13, y, 3)
        if style == 1:
            for y in range(fb, fb + 3):
                c.hline(5, 12, y, 2)
                c.set(5, y, 3)
                c.set(12, y, 3)
        if style == 2:
            c.set(8, ft, 1)
            c.set(9, ft, 1)
            for y in range(ft + 1, fb + 3):
                c.set(8, y, 3)
                c.set(9, y, 2)
    if style == 3:      # 丸子頭：頭頂上一顆
        bx = {4: 8, 3: 7, 2: 7, 1: 8, 0: 8}[d]
        y0 = ht - 2
        c.hline(bx, bx + 1, y0, 1)
        c.hline(bx - 1, bx + 2, y0 + 1, 2)
        c.set(bx + 2, y0 + 1, 3)
    if style == 0 and d in (4, 3):
        # 短髮：側邊翹起一撮
        c.set(13 if d == 4 else 4, ft + 3, 0)


# ------------------------------------------------------------------ 配件
def draw_acc(L, p, kind):
    c = L.acc
    d = p.d
    ht, ft = p.head_top, p.face_top
    if kind == 1:   # 草帽：1 亮 2 草色 3 暗 4 紅帶
        top = ht - 2
        for y in range(top, ft):
            x0, x1 = (6, 11) if y == top else (5, 12)
            for x in range(x0, x1 + 1):
                c.set(x, y, 1 if y == top else 2)
        band = ft - 1
        c.hline(5, 12, band, 4)
        brim = ft
        thick = 1 if p.cam == 0 else 2
        for k in range(thick):
            y = brim + k - (1 if p.cam > 0 else 0)
            x0, x1 = (2, 15) if k == thick - 1 else (3, 14)
            if p.cam > 0 and k == 0:
                x0, x1 = 3, 14
            for x in range(x0, x1 + 1):
                c.set(x, y, 2 if k == 0 and thick > 1 else 3)
        if d in (4, 3, 2):
            c.set(2, brim, 3)
    elif kind == 2:  # 頭巾：1 亮 2 紅 3 暗 4 白點
        for y in range(ht, ft + 1):
            x0, x1 = (6, 11) if y == ht else (5, 12)
            if y == ft:
                x0, x1 = 4, 13
            for x in range(x0, x1 + 1):
                c.set(x, y, 3 if (y == ft or x == x1) else 2)
        c.set(7, ht + 1 if ht + 1 < ft else ht, 4)
        c.set(10, ht, 4)
        if d == 4:
            c.set(9, ft, 4)
        # 結：在後腦
        if d == 2:
            c.set(4, ft, 2)
            c.set(3, ft + 1, 3)
            c.set(4, ft + 1, 2)
        elif d == 3:
            c.set(3, ft, 2)
            c.set(3, ft + 1, 3)
        elif d in (0, 1):
            kx = 8 if d == 0 else 7
            c.set(kx, ft + 1, 2)
            c.set(kx + 1, ft + 1, 2)
            c.set(kx, ft + 2, 3)
            c.set(kx + 1, ft + 2, 3)
    elif kind == 3:  # 眼鏡：1 鏡框 2 反光
        ey = p.eye_y
        eh = 2 if p.face >= 6 else 1
        lenses = {4: [7, 10], 3: [8, 11], 2: [11]}.get(d, [])
        for ex in lenses:
            for x in range(ex - 1, ex + 2):
                c.set(x, ey - 1, 1)
                c.set(x, ey + eh, 1)
            for y in range(ey, ey + eh):
                c.set(ex - 1, y, 1)
                c.set(ex + 1, y, 1)
            c.set(ex + 1, ey, 2)
        if d == 2:
            c.hline(8, 9, ey - 1, 1)


# ------------------------------------------------------------------ 組合
def build_frame(cam, d, action, f):
    """回傳 {'skin','eyes','cloth','hair0..3','acc1..3'} 每層一張 Canvas（只畫右側方向）。"""
    p = Pose(cam, d, action, f)
    L = Layers()
    side = d == 2
    # 由遠到近：遠手 → 腿 → 身體 → 近手 → 頭
    if side:
        draw_arm_side(L, p, near=False)
    else:
        draw_arms_front(L, p, 'far')
    draw_legs(L, p)
    draw_torso(L, p)
    if side:
        draw_arm_side(L, p, near=True)
    else:
        draw_arms_front(L, p, 'near')
    draw_head(L, p)
    base = L.split()
    out = {'skin': base['skin'], 'eyes': base['eyes'], 'cloth': base['cloth']}
    for st in range(len(HAIR_STYLES)):
        L.hair = Canvas(W, H)
        draw_hair(L, p, st)
        out['hair%d' % st] = L.hair
    for k in range(1, len(ACC_TYPES)):
        L.acc = Canvas(W, H)
        draw_acc(L, p, k)
        out['acc%d' % k] = L.acc
    return out


LAYER_KEYS = ['skin', 'eyes', 'cloth'] + ['hair%d' % i for i in range(4)] + ['acc%d' % i for i in range(1, 4)]

# ------------------------------------------------------------------ 上色
SKINS = [('#ffe0c2', '#efb995'), ('#f6c796', '#d9996c'), ('#d9a070', '#b0764a'), ('#94603e', '#6c412a')]
HAIRS = [('#a8703e', '#7a4a2a', '#56321e'), ('#f2d27a', '#d6a848', '#a87a30'),
         ('#4a3a3a', '#2e2424', '#1c1616'), ('#e8885a', '#c25a38', '#8e3c28'),
         ('#c8c4d8', '#9a94b0', '#6e6888'), ('#7ab0e0', '#4a7ec0', '#34589a')]
SHIRTS = [('#9ed6a0', '#6aae78', '#4a8a5c'), ('#f6a890', '#e07a62', '#b0524a'),
          ('#a8c8f0', '#6e9ad8', '#4a6eb0'), ('#ffe08a', '#f2b84a', '#c88a30'),
          ('#f4f0e8', '#d8d0c4', '#aca290'), ('#d8a8e0', '#b07ac0', '#84589a')]
PANTS = [('#5a78b0', '#40588a'), ('#8a6a4a', '#664c34'), ('#5a5a6a', '#40404c'), ('#7a9a5a', '#58723e')]
SHOE = '#5c3d34'
EYE = ('#2b2238', '#f4a0a0')
ACC_PAL = {1: ('#fff0b0', '#f0cf70', '#c89a44', '#d8504a'),
           2: ('#f08a80', '#d8504a', '#a83838', '#fff6e0'),
           3: ('#3b2723', '#ffffff')}
OUTLINE = '#3b2723'

DEFAULT_LOOK = dict(skin=1, hair=0, hairc=0, shirt=0, pants=0, acc=1)


def layer_colors(look):
    return {
        'skin': SKINS[look['skin']],
        'eyes': EYE,
        'cloth': SHIRTS[look['shirt']] + PANTS[look['pants']] + (SHOE,),
        'hair': HAIRS[look['hairc']],
        'acc': ACC_PAL.get(look['acc'], ()),
    }


def hex2rgba(h):
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)


def composite(layers, look=None, outline=True, only=None):
    """疊圖：膚色 → 眼睛 → 衣服 → 頭髮 → 配件，最後沿整體外形加輪廓。回傳 PIL Image。"""
    from PIL import Image
    look = look or DEFAULT_LOOK
    cols = layer_colors(look)
    order = [('skin', 'skin'), ('eyes', 'eyes'), ('cloth', 'cloth'),
             ('hair%d' % look['hair'], 'hair')]
    if look['acc']:
        order.append(('acc%d' % look['acc'], 'acc'))
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    pix = img.load()
    mask = [[0] * W for _ in range(H)]
    for key, pal in order:
        if only and pal not in only:
            continue
        cv = layers[key]
        for y in range(H):
            for x in range(W):
                v = cv.px[y][x]
                if v:
                    pix[x, y] = hex2rgba(cols[pal][v - 1])
                    mask[y][x] = 1
    if outline:
        ol = hex2rgba(OUTLINE)
        for y in range(H):
            for x in range(W):
                if mask[y][x]:
                    continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    xx, yy = x + dx, y + dy
                    if 0 <= xx < W and 0 <= yy < H and mask[yy][xx]:
                        pix[x, y] = ol
                        break
    return img


def frame_for_dir(cam, d, action, f, cache=None):
    """任何方向都能取（左側 = 鏡射）。"""
    src = MIRROR.get(d, d)
    key = (cam, src, action, f)
    if cache is not None and key in cache:
        lay = cache[key]
    else:
        lay = build_frame(cam, src, action, f)
        if cache is not None:
            cache[key] = lay
    if d in MIRROR:
        return {k: v.mirrored() for k, v in lay.items()}
    return lay
