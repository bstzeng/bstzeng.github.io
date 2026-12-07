"""動物產生器：雞、牛、羊、豬，成年＋寶寶，8 方向（畫右側 5 個，左側鏡射）。

做法：每隻動物用幾顆「橢球」組成，對每個像素往鏡頭方向打一條線，
找到最近的橢球表面，依法線把亮度分成「亮 / 中 / 暗」三階（一格一色，不做漸層），
最後沿外形加輪廓。鏡頭用遊戲的斜俯視角（2:1 等角，約 30 度俯角）。

動作：stand 站立 2 格、walk 走路 4 格、eat 吃東西 2 格、sleep 睡覺 1 格。
"""
import math

from pixlib import Canvas

ELEV = math.radians(30)
LIGHT = (-0.55, 0.75, 0.45)
_l = math.sqrt(sum(v * v for v in LIGHT))
LIGHT = tuple(v / _l for v in LIGHT)

# 材質：亮 / 中 / 暗 的調色盤索引
M = {
    'white': (74, 75, 76),
    'patch': (79, 79, 80),
    'pink': (90, 77, 78),
    'dpink': (77, 78, 78),
    'beak': (81, 81, 67),
    'red': (60, 82, 61),
    'hoof': (34, 35, 35),
    'horn': (3, 39, 40),
    'dark': (79, 80, 80),
    'wool': (74, 75, 76),
    'eye': (4, 4, 4),
    'chick': (86, 81, 69),       # 小雞黃
    'tan': (28, 29, 30),         # 柴犬色
    'cream': (3, 39, 40),
    'ears': (29, 30, 31),
    'ginger': (66, 67, 30),      # 橘貓
    'gdark': (67, 30, 31),
    'nose': (1, 1, 1),
}

ACTIONS = {'stand': 2, 'walk': 4, 'eat': 2, 'sleep': 1}
SPECIES = ['chicken', 'cow', 'sheep', 'pig']
SPECIES_ZH = {'chicken': '雞', 'cow': '牛', 'sheep': '羊', 'pig': '豬'}
CANVAS = {'chicken': (20, 18, 10, 14), 'cow': (36, 30, 18, 24), 'sheep': (30, 26, 15, 21), 'pig': (30, 24, 15, 20),
          'dog': (26, 22, 13, 17), 'cat': (24, 20, 12, 16)}
PETS = ['dog', 'cat']
PET_ZH = {'dog': '狗', 'cat': '貓'}


class E:
    """橢球：中心 (x 前, y 上, z 右)、半徑、材質。"""

    def __init__(self, c, r, mat, tag=None):
        self.c, self.r, self.mat, self.tag = c, r, mat, tag


def basis(d):
    th = math.radians(d * 45)
    F = (math.sin(th), 0.0, -math.cos(th))          # 世界座標 (x 右, y 上, z 朝鏡頭)
    Rt = (math.sin(th + math.pi / 2), 0.0, -math.cos(th + math.pi / 2))
    Up = (0.0, 1.0, 0.0)
    return F, Up, Rt


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def render(parts, decals, d, w, h, ax, ay):
    F, Up, Rt = basis(d)
    Rs = (1.0, 0.0, 0.0)
    Us = (0.0, math.cos(ELEV), -math.sin(ELEV))
    Vs = (0.0, math.sin(ELEV), math.cos(ELEV))

    def to_model(v):
        return (dot(v, F), dot(v, Up), dot(v, Rt))

    Rm, Um, Vm = to_model(Rs), to_model(Us), to_model(Vs)
    cv = Canvas(w, h)
    zb = [[-1e9] * w for _ in range(h)]
    for j in range(h):
        for i in range(w):
            sx = i + .5 - ax
            sy = ay - (j + .5)
            O = tuple(sx * Rm[k] + sy * Um[k] for k in range(3))
            best, bp = -1e9, None
            for p in parts:
                oc = [(O[k] - p.c[k]) / p.r[k] for k in range(3)]
                vv = [Vm[k] / p.r[k] for k in range(3)]
                A = dot(vv, vv)
                B = 2 * dot(oc, vv)
                C = dot(oc, oc) - 1
                disc = B * B - 4 * A * C
                if disc < 0:
                    continue
                t = (-B + math.sqrt(disc)) / (2 * A)
                if t > best:
                    best, bp = t, p
            if bp is None:
                continue
            P = [O[k] + best * Vm[k] for k in range(3)]
            n = [(P[k] - bp.c[k]) / (bp.r[k] ** 2) for k in range(3)]
            nl = math.sqrt(dot(n, n)) or 1
            n = [v / nl for v in n]
            nw = tuple(n[0] * F[k] + n[1] * Up[k] + n[2] * Rt[k] for k in range(3))
            lit = dot(nw, LIGHT)
            mat = bp.mat
            if callable(mat):
                mat = mat(P)
            tones = M[mat]
            if bp.tag == 'wool':
                # 羊毛的捲捲：用位置做固定的小凹凸
                bump = math.sin(P[0] * 1.9) * math.sin(P[1] * 2.1) * math.sin(P[2] * 1.7)
                lit += bump * 0.35
            tone = 0 if lit > 0.5 else (1 if lit > -0.05 else 2)
            cv.px[j][i] = tones[tone]
            zb[j][i] = best
    # 貼花（眼睛等小細節）：投影後若沒被擋住就畫一格
    for (pos, col) in decals:
        wpos = tuple(pos[0] * F[k] + pos[1] * Up[k] + pos[2] * Rt[k] for k in range(3))
        sx = dot(wpos, Rs)
        sy = dot(wpos, Us)
        depth = dot(wpos, Vs)
        i = int(math.floor(sx + ax))
        j = int(math.floor(ay - sy))
        if 0 <= i < w and 0 <= j < h and depth >= zb[j][i] - 0.9:
            cv.px[j][i] = col
    cv.outline(1)
    return cv


# ------------------------------------------------------------------ 模型
def cow_mat(P):
    # 黑白花斑：用固定的幾個圓決定
    for cx, cy, cz, r in ((2, 11, 3, 3), (-4, 9, -3, 3.2), (-5, 12, 2, 2.4), (4, 9, -2, 2)):
        if (P[0] - cx) ** 2 + (P[1] - cy) ** 2 + (P[2] - cz) ** 2 < r * r:
            return 'patch'
    return 'white'


def legs(xs, zs, y_top, r, mat, phase, stride, hoof=None, s=1.0):
    out = []
    k = 0
    for x in xs:
        for z in zs:
            ph = phase if (k in (0, 3)) else -phase
            dx = ph * stride
            ly = y_top / 2
            out.append(E((x + dx, ly, z), (r, y_top / 2 + .3, r), mat))
            if hoof:
                out.append(E((x + dx, .6 * s, z), (r * 1.05, .8 * s, r * 1.05), hoof))
            k += 1
    return out


def model(species, baby, action, f, sheared=False):
    s = 0.62 if baby else 1.0
    hs = 1.25 if baby else 1.0      # 寶寶頭比較大
    n = ACTIONS[action]
    phase = math.sin(2 * math.pi * f / n) if action == 'walk' else 0.0
    bob = (0.5 if (action == 'stand' and f == 1) else 0) + (abs(phase) * .4 if action == 'walk' else 0)
    eat = action == 'eat'
    sleep = action == 'sleep'
    eatdip = (1.0 if f == 0 else 0.6) if eat else 0
    parts, decals = [], []

    def S(v):
        return tuple(c * s for c in v)

    if species == 'chicken':
        body_y = 4.6 if not sleep else 3.0
        mat = 'chick' if baby else 'white'
        parts.append(E(S((0, body_y - bob * .3, 0)), S((3.6, 3.0, 2.8)), mat))
        if not baby:
            parts.append(E(S((-3.2, body_y + 2, 0)), S((1.6, 2.2, 1.3)), mat))
        hx, hy = 2.6, 8.0
        if eat:
            hx, hy = 4.2, 3.2 + (1 - eatdip) * 2
        if sleep:
            hx, hy = 2.2, 6.0
        hy -= bob * .3
        hr = 1.8 * hs
        parts.append(E(S((hx, hy, 0)), S((hr, hr, hr * .9)), mat))
        parts.append(E(S((hx + 1.8 * hs, hy - .2, 0)), S((.9, .55, .55)), 'beak'))
        if not baby:
            parts.append(E(S((hx - .1, hy + 1.9, 0)), S((1.3, .9, .5)), 'red'))
            parts.append(E(S((hx + 1.0, hy - 1.2, 0)), S((.5, .7, .4)), 'red'))
        if not sleep:
            parts += legs([0], [-1.1 * s, 1.1 * s], 1.9 * s, .45 * s, 'beak', phase, 1.2 * s)
            for z in (-1, 1):
                decals.append((S((hx + .9 * hs, hy + .35, z * 1.25 * hs)), 4))
    elif species == 'cow':
        by = 10.5 if not sleep else 6.0
        parts.append(E(S((0, by - bob * .4, 0)), S((8.2, 5.0, 4.6)), cow_mat if not baby else cow_mat))
        if not baby:
            parts.append(E(S((-2, by - 5.2, 0)), S((2.0, 1.3, 1.8)), 'pink'))
        hx, hy = 9.2, 13.0
        if eat:
            hx, hy = 10.0, 5.5 + (1 - eatdip) * 2
        if sleep:
            hx, hy = 8.5, 8.0
        hy -= bob * .4
        hr = 3.0 * hs
        parts.append(E(S((hx, hy, 0)), S((hr, hr, hr * .85)), 'white'))
        parts.append(E(S((hx + 2.2 * hs, hy - 1.4 * hs, 0)), S((1.7, 1.6, 2.1)), 'pink'))
        if not baby:
            for z in (-1, 1):
                parts.append(E(S((hx - .5, hy + 3.0, z * 1.7)), S((.6, 1.1, .6)), 'horn'))
        for z in (-1, 1):
            parts.append(E(S((hx - .8, hy + 1.2, z * 3.2 * hs)), S((.8, .6, 1.4)), 'patch'))
            if not sleep:
                decals.append((S((hx + 1.6 * hs, hy + .7 * hs, z * 1.6 * hs)), 4))
        parts.append(E(S((-8.6, by - 1, 0)), S((.6, 3.4, .6)), 'white'))
        if not sleep:
            parts += legs([-5.2 * s, 5.2 * s], [-2.6 * s, 2.6 * s], 6.0 * s, 1.35 * s, 'white', phase, 1.6 * s, 'hoof', s)
    elif species == 'sheep':
        by = 8.5 if not sleep else 5.0
        if sheared:
            parts.append(E(S((0, by - bob * .4, 0)), S((5.4, 3.8, 3.4)), 'pink'))
        else:
            parts.append(E(S((0, by - bob * .4, 0)), S((6.6, 5.0, 4.6)), 'wool', 'wool'))
            parts.append(E(S((-5.5, by + 1, 0)), S((1.4, 1.6, 1.4)), 'wool', 'wool'))
        hx, hy = 7.0, 10.5
        if eat:
            hx, hy = 8.0, 4.0 + (1 - eatdip) * 2
        if sleep:
            hx, hy = 6.5, 6.8
        hy -= bob * .4
        hr = 2.4 * hs
        parts.append(E(S((hx, hy, 0)), S((hr * 1.05, hr, hr * .85)), 'dark'))
        if not sheared:
            parts.append(E(S((hx - .9, hy + 1.4, 0)), S((1.6, 1.3, 1.6)), 'wool', 'wool'))
        for z in (-1, 1):
            parts.append(E(S((hx - .6, hy + .6, z * 2.5 * hs)), S((.7, .5, 1.3)), 'dark'))
            if not sleep:
                decals.append((S((hx + 1.3 * hs, hy + .4, z * 1.1 * hs)), 3))
        if not sleep:
            parts += legs([-3.6 * s, 3.6 * s], [-2.1 * s, 2.1 * s], 4.6 * s, .9 * s, 'dark', phase, 1.4 * s)
    elif species == 'pig':
        by = 7.2 if not sleep else 4.6
        parts.append(E(S((0, by - bob * .4, 0)), S((7.2, 4.8, 4.3)), 'pink'))
        hx, hy = 7.2, 8.0
        if eat:
            hx, hy = 8.0, 4.0 + (1 - eatdip) * 2
        if sleep:
            hx, hy = 6.8, 5.6
        hy -= bob * .4
        hr = 2.9 * hs
        parts.append(E(S((hx, hy, 0)), S((hr, hr * .95, hr * .9)), 'pink'))
        parts.append(E(S((hx + 2.7 * hs, hy - .4, 0)), S((.8, 1.3, 1.4)), 'dpink'))
        for z in (-1, 1):
            parts.append(E(S((hx - .4, hy + 2.6 * hs, z * 1.8 * hs)), S((.9, 1.2, .9)), 'dpink'))
            if not sleep:
                decals.append((S((hx + 2.0 * hs, hy + .9, z * 1.1 * hs)), 4))
        parts.append(E(S((-7.4, by + 1.2, 0)), S((.6, .8, .6)), 'dpink'))
        if not sleep:
            parts += legs([-4.2 * s, 4.2 * s], [-2.3 * s, 2.3 * s], 3.4 * s, 1.2 * s, 'pink', phase, 1.3 * s, 'dpink', s)
    elif species == 'dog':
        # 柴犬：捲尾巴、立耳、白口鼻
        by = 5.2 if not sleep else 2.4
        parts.append(E((0, by - bob * .3, 0), (4.4, 2.7, 2.4), 'tan'))
        parts.append(E((.8, by - 1.4, 0), (3.0, 1.4, 1.9), 'cream'))
        hx, hy = 4.4, 8.4
        if eat:
            hx, hy = 5.4, 3.6 + (1 - eatdip) * 1.5
        if sleep:
            hx, hy = 4.0, 2.6
        hy -= bob * .3
        parts.append(E((hx, hy, 0), (2.5, 2.3, 2.3), 'tan'))
        parts.append(E((hx + 2.0, hy - .7, 0), (1.4, 1.0, 1.2), 'cream'))
        parts.append(E((hx + 3.3, hy - .4, 0), (.45, .45, .5), 'nose'))
        for z in (-1, 1):
            parts.append(E((hx - .3, hy + 2.2, z * 1.3), (.6, 1.2, .55), 'ears'))
            if not sleep:
                decals.append(((hx + 1.7, hy + .5, z * 1.0), 4))
        wag = (math.sin(f * 2.4) * .9) if action in ('stand', 'walk') else 0
        parts.append(E((-4.2, by + 2.2, wag), (1.0, 1.3, 1.0), 'tan'))
        parts.append(E((-3.7, by + 3.0, wag), (.7, .7, .7), 'cream'))
        if not sleep:
            parts += legs([-2.8, 2.8], [-1.4, 1.4], 3.2, .7, 'tan', phase, 1.3, 'cream', 1.0)
    elif species == 'cat':
        # 橘貓：虎斑、尖耳、長尾巴翹起來
        def cat_mat(P):
            return 'gdark' if math.sin(P[0] * 1.7) > .55 and P[1] > 3.5 else 'ginger'
        by = 4.6 if not sleep else 2.2
        parts.append(E((0, by - bob * .3, 0), (3.9, 2.3, 2.0), cat_mat))
        parts.append(E((.6, by - 1.2, 0), (2.5, 1.2, 1.6), 'cream'))
        hx, hy = 3.9, 7.2
        if eat:
            hx, hy = 4.8, 3.2 + (1 - eatdip) * 1.5
        if sleep:
            hx, hy = 3.4, 2.4
        hy -= bob * .3
        parts.append(E((hx, hy, 0), (2.2, 2.0, 2.1), 'ginger'))
        parts.append(E((hx + 1.7, hy - .7, 0), (.9, .7, 1.0), 'cream'))
        parts.append(E((hx + 2.4, hy - .3, 0), (.3, .3, .35), 'nose'))
        for z in (-1, 1):
            parts.append(E((hx - .2, hy + 2.0, z * 1.2), (.55, 1.0, .45), 'gdark'))
            if not sleep:
                decals.append(((hx + 1.5, hy + .4, z * .95), 4))
        sway = (math.sin(f * 1.9) * .7) if action in ('stand', 'walk') else 0
        if sleep:
            parts.append(E((-1.0, 1.2, 2.2), (3.2, .6, .6), 'ginger'))
        else:
            parts.append(E((-4.0, by + 1.6, sway), (.55, 2.4, .55), 'ginger'))
            parts.append(E((-4.3, by + 3.8, sway), (.6, .8, .6), 'gdark'))
            parts += legs([-2.4, 2.4], [-1.2, 1.2], 2.8, .6, 'ginger', phase, 1.2, 'cream', 1.0)
    return parts, decals


def build(species, baby, action, f, d, sheared=False):
    w, h, ax, ay = CANVAS[species]
    parts, decals = model(species, baby, action, f, sheared)
    return render(parts, decals, d, w, h, ax, ay)


MIRROR = {5: 3, 6: 2, 7: 1}


def frame_for_dir(species, baby, action, f, d, sheared=False, cache=None):
    src = MIRROR.get(d, d)
    key = (species, baby, action, f, src, sheared)
    if cache is not None and key in cache:
        cv = cache[key]
    else:
        cv = build(species, baby, action, f, src, sheared)
        if cache is not None:
            cache[key] = cv
    return cv.mirrored() if d in MIRROR else cv
