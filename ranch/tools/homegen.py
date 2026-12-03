"""小小牧場主 — 農舍室內（等角 45 度，和戶外同一把尺：一格 32×16 菱形、1 像素 = 1 單位高）。

房間 8×8 格。後面兩面牆（y=0 那面、x=0 那面）整面畫出來，
前面兩面牆切掉只留矮牆，讓人看得到屋裡。家具各自一張圖，
錨點都在佔地範圍最上面那個角（和戶外建築一樣），遊戲裡照深度排序。

佔地（格）：
  床 (0,1) 2×2       床頭櫃 (0,3)       盆栽 (0,0)
  書櫃 (3,0) 2×1     廚房流理台 (5,0) 2×1   碗櫃 (7,0)
  壁爐 (0,5) 1×2     扶手椅 (2,5)
  圓桌 (5,4)         凳子 (6,4)、(5,3)
  門口在前面那面牆 x=4～5（地墊在 (4,7)）
"""
from pixlib import Canvas
from scenegen import Iso, rng

ROOM = 8
WALL_Z = 44
WIN_R = (1.0, 2.6, 18, 33)      # 右後牆（y=0）的窗：x 範圍、z 範圍
WIN_L = (3.3, 4.5, 20, 34)      # 左後牆（x=0）的窗：y 範圍、z 範圍


def _view(b, s, face, a, c, za, zb):
    """窗外的景色：上面天空、下面依季節換顏色的樹叢。"""
    far = [(45, 42), (47, 48), (50, 53), (14, 15)][s]
    mid = za + (zb - za) * .42
    q = b.left_rect if face == 'r' else b.right_rect
    k = 0 if face == 'r' else 0
    q(k, a, c, za, zb, 83)                 # 天空
    q(k, a, c, za, mid, far[1])            # 遠處樹叢
    r = rng('view', face, s)
    for i in range(7):
        t = a + (c - a) * (i + .5) / 7
        z = mid + r.randint(0, 3)
        q(k, t - .09, t + .09, mid, z, far[0])
    if s == 3:
        q(k, a, c, za, za + 2, 14)


def _wallpaper(b, face, a, c, base, dot, wain, rail, skirt):
    q = b.left_rect if face == 'r' else b.right_rect
    q(0, a, c, 0, WALL_Z, base)
    # 小碎花壁紙
    step = .25
    t = a + step / 2
    i = 0
    while t < c:
        for z in range(18 + (i % 2) * 4, WALL_Z - 2, 8):
            x, y = b.P(t, 0, z) if face == 'r' else b.P(0, t, z)
            b.cv.set(x, y, dot)
        t += step
        i += 1
    # 下半截木護牆板
    q(0, a, c, 0, 13, wain)
    t = a + .5
    while t < c:
        b.seg((t, 0, 2) if face == 'r' else (0, t, 2), (t, 0, 12) if face == 'r' else (0, t, 12), rail)
        t += .5
    q(0, a, c, 12, 14, rail)
    q(0, a, c, 0, 2, skirt)


def room(s):
    """地板＋後面兩面牆＋地毯＋門口地墊（全部貼地，先畫）。"""
    b = Iso(ROOM, ROOM, WALL_Z + 4)
    # 牆頂的厚度
    b.quad([(-.3, -.3, WALL_Z), (ROOM + .0, -.3, WALL_Z), (ROOM, 0, WALL_Z), (0, 0, WALL_Z)], 31)
    b.quad([(-.3, -.3, WALL_Z), (0, 0, WALL_Z), (0, ROOM, WALL_Z), (-.3, ROOM, WALL_Z)], 30)
    # 地板：木條沿 x 方向
    b.quad([(0, 0, 0), (ROOM, 0, 0), (ROOM, ROOM, 0), (0, ROOM, 0)], 29)
    r = rng('floor')
    for k in range(1, ROOM * 2):
        y = k / 2
        b.seg((0, y, 0), (ROOM, y, 0), 30)
        # 木條接縫錯開
        x = (k * 1.37) % 2.5
        while x < ROOM:
            b.seg((x, y - .5, 0), (x, y, 0), 30)
            x += 2.5
    for _ in range(70):
        x, y = b.P(r.random() * ROOM, r.random() * ROOM, 0)
        b.cv.set(x, y, 28)
    # 牆角的陰影
    b.seg((0, .06, 0), (ROOM, .06, 0), 31)
    b.seg((.06, 0, 0), (.06, ROOM, 0), 31)
    # 牆
    _wallpaper(b, 'r', 0, ROOM, 39, 90, 28, 29, 30)
    _wallpaper(b, 'l', 0, ROOM, 40, 46, 29, 30, 31)
    # 兩面牆交接的柱子
    b.seg((0, 0, 0), (0, 0, WALL_Z), 41)
    # 右後牆的窗＋窗簾
    xa, xb, za, zb = WIN_R
    b.left_rect(0, xa - .12, xb + .12, za - 3, zb + 2, 28)
    _view(b, s, 'r', xa, xb, za, zb)
    b.seg((xa, 0, (za + zb) / 2), (xb, 0, (za + zb) / 2), 28)
    b.seg(((xa + xb) / 2, 0, za), ((xa + xb) / 2, 0, zb), 28)
    b.left_rect(0, xa - .16, xb + .16, za - 4, za - 2, 29)      # 窗台
    b.left_rect(0, xa - .35, xa + .15, za - 1, zb + 4, 45)      # 窗簾
    b.left_rect(0, xb - .15, xb + .35, za - 1, zb + 4, 45)
    for x in (xa - .25, xa + .05, xb - .05, xb + .25):
        b.seg((x, 0, za), (x, 0, zb + 3), 46)
    b.left_rect(0, xa - .45, xb + .45, zb + 4, zb + 6, 30)      # 窗簾桿
    # 窗台上的小花盆
    x, y = b.P(xa + .3, 0, za - 2)
    b.cv.rect(x - 1, y - 3, 3, 3, 37)
    b.cv.set(x, y - 4, 43)
    b.cv.set(x - 1, y - 5, 85)
    b.cv.set(x + 1, y - 5, 84)
    # 左後牆的窗
    ya, yb, za, zb = WIN_L
    b.right_rect(0, ya - .12, yb + .12, za - 3, zb + 2, 29)
    _view(b, s, 'l', ya, yb, za, zb)
    b.seg((0, ya, (za + zb) / 2), (0, yb, (za + zb) / 2), 29)
    b.right_rect(0, ya - .3, ya + .1, za - 1, zb + 4, 46)
    b.right_rect(0, yb - .1, yb + .3, za - 1, zb + 4, 46)
    b.right_rect(0, ya - .4, yb + .4, zb + 4, zb + 6, 31)
    # 床頭上方的畫：山丘＋太陽
    b.right_rect(0, 1.45, 2.55, 23, 34, 30)
    b.right_rect(0, 1.55, 2.45, 24, 33, 83)
    b.right_rect(0, 1.55, 2.45, 24, 28, 43)
    b.right_rect(0, 1.9, 2.3, 24, 30, 44)
    x, y = b.P(0, 1.75, 31)
    b.cv.rect(x - 1, y - 1, 2, 2, 86)
    # 流理台上方的層架和瓶罐
    b.left_rect(0, 5.1, 6.9, 27, 29, 30)
    for i, c in enumerate([60, 68, 85, 66, 3, 83]):
        x, y = b.P(5.3 + i * .27, 0, 29)
        b.cv.rect(x - 1, y - 4, 3, 4, c)
        b.cv.set(x - 1, y - 5, 2)
        b.cv.set(x, y - 5, 2)
    # 掛在牆上的鍋子
    for i, xx in enumerate((5.4, 6.4)):
        x, y = b.P(xx, 0, 22)
        b.cv.ellipse(x, y, 3 - i * .5, 2.5 - i * .5, 57)
        b.cv.set(x, y - 1, 56)
        b.cv.vline(x, y - 5, y - 3, 2)
    # 時鐘
    x, y = b.P(7.4, 0, 36)
    b.cv.ellipse(x, y, 3.5, 3.5, 28)
    b.cv.ellipse(x, y, 2.5, 2.5, 3)
    b.cv.vline(x, y - 2, y, 1)
    b.cv.hline(x, x + 1, y, 1)
    # 地毯（紅底、奶白滾邊、菱格花紋）
    b.quad([(1.1, 4.1, 0), (3.9, 4.1, 0), (3.9, 6.9, 0), (1.1, 6.9, 0)], 3)
    b.quad([(1.2, 4.2, 0), (3.8, 4.2, 0), (3.8, 6.8, 0), (1.2, 6.8, 0)], 37)
    b.quad([(1.4, 4.4, 0), (3.6, 4.4, 0), (3.6, 6.6, 0), (1.4, 6.6, 0)], 36)
    b.quad([(2.5, 4.7, 0), (3.3, 5.5, 0), (2.5, 6.3, 0), (1.7, 5.5, 0)], 3)
    b.quad([(2.5, 5.0, 0), (3.0, 5.5, 0), (2.5, 6.0, 0), (2.0, 5.5, 0)], 86)
    for (x0, y0) in ((1.4, 4.4), (3.6, 4.4), (3.6, 6.6), (1.4, 6.6)):
        x, y = b.P(x0 + (.15 if x0 < 2 else -.15), y0 + (.15 if y0 < 5 else -.15), 0)
        b.cv.set(x, y, 86)
    # 流蘇
    for i in range(9):
        x, y = b.P(1.1 + i * .35, 6.9, 0)
        b.cv.set(x - 1, y + 1, 3)
    # 門口地墊
    b.quad([(4.1, 7.15, 0), (4.9, 7.15, 0), (4.9, 7.95, 0), (4.1, 7.95, 0)], 30)
    b.quad([(4.2, 7.25, 0), (4.8, 7.25, 0), (4.8, 7.85, 0), (4.2, 7.85, 0)], 72)
    b.seg((4.2, 7.55, 0), (4.8, 7.55, 0), 73)
    b.cv.outline(1)
    return b.cv, b.anchor()


def sunpatch():
    """白天從右後窗斜照進來的光（另外一張，晚上不畫）。"""
    b = Iso(ROOM, ROOM, WALL_Z + 4)
    b.quad([(1.1, .15, 0), (2.5, .15, 0), (3.3, 2.2, 0), (1.9, 2.2, 0)], 28)
    r = rng('sun')
    for _ in range(14):
        t, u = r.random(), r.random()
        x, y = b.P(1.1 + t * 1.4 + u * .8, .15 + u * 2.05, 0)
        b.cv.set(x, y, 3)
    return b.cv, b.anchor()


def front():
    """前面兩面牆只留矮牆（最後畫，蓋在人的腳上）。門口在 x=4～5。"""
    b = Iso(ROOM + 1, ROOM + 1, 16)
    h = 7
    b.box(-.3, ROOM, 3.85, ROOM + .3, 0, h, 31, 30, 29)
    b.box(5.15, ROOM, ROOM, ROOM + .3, 0, h, 31, 30, 29)
    b.box(ROOM, -.3, ROOM + .3, ROOM + .3, 0, h, 31, 30, 29)
    # 門框（矮柱）
    b.box(3.7, ROOM, 3.95, ROOM + .3, 0, 12, 28, 29, 28)
    b.box(5.05, ROOM, 5.3, ROOM + .3, 0, 12, 28, 29, 28)
    b.cv.outline(1)
    return b.cv, b.anchor()


# ------------------------------------------------------------------ 家具
def bed_base():
    b = Iso(2, 2, 34)
    # 床頭板（靠牆，上面刻愛心）
    b.box(0, 0, .22, 2, 0, 22, 28, 29, 28)
    x, y = b.P(.22, 1, 15)
    for dx, dy in ((-2, 0), (-1, -1), (0, 0), (1, -1), (2, 0), (-2, 1), (-1, 1), (0, 1), (1, 1), (2, 1), (-1, 2), (0, 2), (1, 2), (0, 3)):
        b.cv.set(x + dx, y + dy, 36)
    b.seg((.22, 0, 22), (.22, 2, 22), 3)
    # 床架、床墊
    b.box(.22, .02, 1.98, 1.98, 0, 6, None, 30, 29)
    b.box(.24, .06, 1.96, 1.94, 6, 11, 3, 15, 14)
    # 枕頭
    b.box(.32, .45, .78, 1.55, 11, 14, 3, 15, 14)
    b.seg((.55, .45, 14), (.55, 1.55, 14), 15)
    # 床腳
    for (x0, y0) in ((1.8, 1.8), (.22, 1.8), (1.8, .02)):
        b.box(x0, y0, x0 + .18, y0 + .18, 0, 3, None, 31, 30)
    b.cv.outline(1)
    return b.cv, b.anchor()


def bed_blanket():
    """棉被：紅底格子，上緣反摺一截白床單。和床同一張畫布、同一個錨點。"""
    b = Iso(2, 2, 34)
    x0, x1, y0, y1, z = .82, 2.02, -.02, 2.02, 12
    b.box(x0, y0, x1, y1, 5, z, 36, 37, 37)
    # 格紋
    for t in (1.2, 1.6):
        b.seg((t, y0, z), (t, y1, z), 3)
        b.seg((t, y1, z), (t, y1, 5), 3)
    for t in (.5, 1.0, 1.5):
        b.seg((x0, t, z), (x1, t, z), 3)
        b.seg((x1, t, z), (x1, t, 5), 3)
    # 反摺的床單
    b.box(x0 - .04, y0, x0 + .2, y1, 5, z + 1, 3, 15, 14)
    b.cv.outline(1)
    return b.cv, b.anchor()


def nightstand():
    b = Iso(1, 1, 34)
    b.box(.12, .15, .78, .85, 0, 13, 28, 29, 30)
    b.seg((.12, .85, 7), (.78, .85, 7), 30)
    x, y = b.P(.45, .85, 10)
    b.cv.set(x, y, 58)
    x, y = b.P(.45, .85, 4)
    b.cv.set(x, y, 58)
    # 小檯燈
    b.box(.38, .42, .52, .56, 13, 18, 59, 59, 59)
    x, y = b.P(.45, .5, 18)
    b.cv.poly([(x - 3, y - 1), (x + 3, y - 1), (x + 2, y - 6), (x - 2, y - 6)], 68)
    b.cv.hline(x - 2, x + 1, y - 6, 86)
    b.cv.hline(x - 3, x + 2, y - 1, 69)
    # 一本書
    b.box(.18, .58, .4, .8, 13, 15, 64, 65, 65)
    b.cv.outline(1)
    return b.cv, b.anchor()


def plant():
    b = Iso(1, 1, 40)
    b.box(.28, .28, .72, .72, 0, 9, 38, 36, 37)
    b.box(.24, .24, .76, .76, 9, 11, 36, 37, 38)
    x, y = b.P(.5, .5, 11)
    r = rng('plant')
    for i in range(16):
        dx, dy = r.randint(-6, 6), -r.randint(2, 18)
        if abs(dx) > 7 - (-dy) * .25:
            continue
        b.cv.ellipse(x + dx, y + dy, 2.2, 1.6, [42, 43, 44][i % 3])
    b.cv.vline(x, y - 12, y, 44)
    b.cv.outline(1)
    return b.cv, b.anchor()


def bookshelf():
    b = Iso(2, 1, 46)
    b.box(.04, .04, 1.96, .62, 0, 40, 29, 29, 30)
    r = rng('books')
    cols = [36, 83, 85, 86, 64, 47, 66, 3, 70]
    for z0 in (3, 14, 25):
        b.left_rect(.62, .12, 1.88, z0, z0 + 10, 31)
        x = .14
        while x < 1.84:
            w = .06 + r.random() * .05
            hz = 6 + r.randint(0, 3)
            if r.random() < .12:
                x += .1
                continue
            c = r.choice(cols)
            b.left_rect(.62, x, min(1.86, x + w), z0, z0 + hz, c)
            x += w + .015
        b.left_rect(.62, .1, 1.9, z0 - 1, z0, 28)
    # 最上面放一個小擺飾和植物
    x, y = b.P(.5, .3, 40)
    b.cv.rect(x - 1, y - 4, 3, 4, 74)
    b.cv.set(x, y - 5, 81)
    x, y = b.P(1.5, .3, 40)
    b.cv.rect(x - 2, y - 3, 4, 3, 37)
    b.cv.ellipse(x, y - 6, 3, 2.5, 43)
    b.cv.outline(1)
    return b.cv, b.anchor()


def counter():
    b = Iso(2, 1, 30)
    b.box(.02, .05, 1.98, .82, 0, 14, 32, 28, 29)
    b.left_rect(.82, .02, 1.98, 0, 2, 30)
    for xa in (.12, 1.04):
        b.left_rect(.82, xa, xa + .84, 3, 11, 29)
        b.left_rect(.82, xa + .06, xa + .78, 4, 10, 28)
        x, y = b.P(xa + .7, .82, 8)
        b.cv.set(x, y, 58)
    b.seg((.02, .82, 14), (1.98, .82, 14), 33)
    # 爐子上的湯鍋（冒蒸氣）
    x, y = b.P(.45, .42, 14)
    b.cv.ellipse(x, y - 3, 5, 3, 57)
    b.cv.rect(x - 4, y - 4, 9, 4, 57)
    b.cv.hline(x - 4, x + 4, y - 5, 56)
    b.cv.hline(x - 3, x + 3, y - 6, 34)
    for dx, dy in ((-1, -9), (0, -10), (1, -12), (0, -13)):
        b.cv.set(x + dx, y + dy, 3)
    # 砧板和蔬菜
    b.box(1.15, .25, 1.75, .65, 14, 15, 28, 29, 29)
    x, y = b.P(1.4, .45, 15)
    b.cv.rect(x - 1, y - 2, 3, 2, 62)
    b.cv.set(x, y - 3, 43)
    b.cv.rect(x + 3, y - 1, 3, 1, 66)
    b.cv.outline(1)
    return b.cv, b.anchor()


def cupboard():
    b = Iso(1, 1, 40)
    b.box(.08, .05, .92, .7, 0, 32, 29, 28, 29)
    b.left_rect(.7, .14, .86, 15, 29, 30)
    b.left_rect(.7, .18, .82, 16, 28, 27)
    for z in (19, 24):
        b.left_rect(.7, .18, .82, z, z + 1, 28)
        for i in range(3):
            x, y = b.P(.3 + i * .2, .7, z + 1)
            b.cv.rect(x - 1, y - 3, 3, 3, 3)
            b.cv.set(x, y - 2, 83)
    b.seg((.5, .7, 15), (.5, .7, 29), 30)
    b.left_rect(.7, .14, .86, 2, 13, 29)
    b.seg((.5, .7, 2), (.5, .7, 13), 30)
    for xx in (.43, .57):
        x, y = b.P(xx, .7, 8)
        b.cv.set(x, y, 58)
    b.box(.04, .02, .96, .73, 32, 34, 30, 30, 31)
    b.cv.outline(1)
    return b.cv, b.anchor()


def fireplace():
    b = Iso(1, 2, 50)
    # 煙囪（貼牆往上到天花板）
    b.box(0, .25, .42, 1.75, 26, WALL_Z, None, 33, 32)
    r = rng('chim')
    for _ in range(18):
        x, y = b.P(.42, .3 + r.random() * 1.4, 28 + r.random() * 14)
        b.cv.set(x, y, 34)
        b.cv.set(x + 1, y, 34)
    # 爐身
    b.box(0, 0, .62, 2, 0, 24, 33, 33, 32)
    for z in range(4, 24, 5):
        b.seg((.62, 0, z), (.62, 2, z), 34)
        b.seg((0, 2, z), (.62, 2, z), 34)
    # 爐口（黑）
    b.right_rect(.62, .45, 1.55, 2, 15, 1)
    b.right_rect(.62, .5, 1.5, 2, 14, 2)
    x, y = b.P(.62, 1.0, 15)
    b.cv.hline(x - 6, x + 6, y, 1)
    # 柴
    b.right_rect(.62, .6, 1.4, 2, 4, 30)
    b.seg((.62, .65, 4), (.62, 1.35, 5), 31)
    # 壁爐台
    b.box(-.02, -.12, .76, 2.12, 24, 27, 28, 29, 28)
    # 台上：蠟燭、相框、小陶壺
    x, y = b.P(.4, .3, 27)
    b.cv.rect(x, y - 5, 2, 5, 3)
    b.cv.set(x, y - 6, 58)
    x, y = b.P(.3, 1.0, 27)
    b.cv.rect(x - 2, y - 7, 5, 6, 30)
    b.cv.rect(x - 1, y - 6, 3, 4, 90)
    x, y = b.P(.4, 1.6, 27)
    b.cv.ellipse(x, y - 3, 2.5, 2.5, 37)
    b.cv.set(x - 1, y - 4, 36)
    # 前面的石板
    b.box(.62, .25, 1.0, 1.75, 0, 1, 32, 33, 34)
    b.cv.outline(1)
    return b.cv, b.anchor()


def fire(frame):
    """壁爐裡的火（兩格動畫，疊在壁爐上）。"""
    b = Iso(1, 2, 50)
    x, y = b.P(.62, 1.0, 4)
    shapes = [
        [(-4, 0, 3, 5), (-1, 0, 4, 8), (3, 0, 3, 6)],
        [(-4, 0, 3, 6), (-1, 0, 4, 7), (2, 0, 3, 7)],
    ][frame]
    for dx, _, w, h in shapes:
        b.cv.rect(x + dx, y - h, w, h, 60)
        b.cv.rect(x + dx, y - h + 2, w, h - 2, 66)
        b.cv.rect(x + dx + 1, y - h + 4, max(1, w - 2), max(1, h - 4), 68)
    b.cv.set(x - 1 + frame, y - 9 + frame, 86)
    return b.cv, b.anchor()


def armchair():
    """扶手椅，面向壁爐（-x 方向），椅背在 +x 那側。"""
    b = Iso(1, 1, 34)
    b.box(.15, .12, .82, .88, 0, 3, None, 31, 30)
    b.box(.15, .12, .82, .88, 3, 9, 43, 44, 43)
    b.box(.15, .06, .86, .26, 3, 14, 42, 44, 43)        # 後面的扶手
    b.box(.68, .1, .95, .9, 3, 22, 42, 43, 44)         # 椅背
    b.box(.15, .74, .86, .94, 3, 14, 42, 44, 43)       # 前面的扶手
    # 椅背上的毛毯
    b.box(.66, .3, .97, .66, 10, 22, 84, 46, 84)
    b.seg((.97, .3, 15), (.97, .66, 15), 3)
    # 坐墊上的抱枕
    b.box(.55, .38, .7, .62, 9, 15, 86, 69, 68)
    b.cv.outline(1)
    return b.cv, b.anchor()


def table():
    b = Iso(1, 1, 34)
    x, y = b.P(.5, .5, 0)
    b.cv.ellipse(x, y, 5, 2.5, 31)
    b.cv.rect(x - 1, y - 12, 3, 12, 30)
    x, y = b.P(.5, .5, 12)
    b.cv.ellipse(x, y + 1, 12, 6, 29)
    b.cv.ellipse(x, y, 12, 6, 28)
    # 桌巾
    b.cv.ellipse(x, y, 8, 4, 3)
    b.cv.ellipse(x, y + 1, 8, 4, 3)
    for dx in range(-7, 8, 3):
        b.cv.set(x + dx, y + 4 - abs(dx) // 4, 90)
    # 花瓶和花
    b.cv.rect(x - 1, y - 5, 3, 5, 83)
    b.cv.set(x + 1, y - 4, 70)
    for dx, dy, c in ((-2, -8, 45), (0, -9, 86), (2, -8, 84), (-1, -10, 46), (1, -7, 3)):
        b.cv.set(x + dx, y + dy, c)
        b.cv.set(x + dx, y + dy + 1, 43)
    # 茶杯
    b.cv.rect(x + 4, y, 3, 2, 3)
    b.cv.set(x + 7, y, 3)
    b.cv.set(x + 5, y, 30)
    b.cv.outline(1)
    return b.cv, b.anchor()


def stool():
    b = Iso(1, 1, 34)
    x, y = b.P(.5, .5, 0)
    for dx, dy in ((-4, -1), (4, -1), (-2, 1), (2, 1)):
        b.cv.vline(x + dx, y + dy - 8, y + dy, 30)
    x, y = b.P(.5, .5, 9)
    b.cv.ellipse(x, y + 1, 6, 3, 29)
    b.cv.ellipse(x, y, 6, 3, 28)
    b.cv.ellipse(x, y, 4, 2, 84)
    b.cv.set(x - 1, y - 1, 90)
    b.cv.outline(1)
    return b.cv, b.anchor()


# 遊戲用的家具清單：名稱、佔地、圖
FURNITURE = [
    # id, sprite, x, y, w, h, 中文名
    ('bed', 'home_bed', 0, 1, 2, 2, '床'),
    ('nightstand', 'home_nightstand', 0, 3, 1, 1, '床頭櫃'),
    ('plant', 'home_plant', 0, 0, 1, 1, '盆栽'),
    ('bookshelf', 'home_bookshelf', 3, 0, 2, 1, '書櫃'),
    ('counter', 'home_counter', 5, 0, 2, 1, '廚房'),
    ('cupboard', 'home_cupboard', 7, 0, 1, 1, '碗櫃'),
    ('fireplace', 'home_fireplace', 0, 5, 1, 2, '壁爐'),
    ('armchair', 'home_armchair', 2, 5, 1, 1, '扶手椅'),
    ('table', 'home_table', 5, 4, 1, 1, '圓桌'),
    ('stool1', 'home_stool', 6, 4, 1, 1, '凳子'),
    ('stool2', 'home_stool', 5, 3, 1, 1, '凳子'),
]


def build_all():
    out = {}

    def add(name, fn, seasonal=False):
        if seasonal:
            res = [fn(s) for s in range(4)]
            out[name] = dict(anchor=res[0][1], seasons=[r[0] for r in res])
        else:
            cv, an = fn()
            out[name] = dict(anchor=an, seasons=[cv])

    add('home_room', room, seasonal=True)
    add('home_sun', sunpatch)
    add('home_front', front)
    add('home_bed', bed_base)
    add('home_blanket', bed_blanket)
    add('home_nightstand', nightstand)
    add('home_plant', plant)
    add('home_bookshelf', bookshelf)
    add('home_counter', counter)
    add('home_cupboard', cupboard)
    add('home_fireplace', fireplace)
    add('home_fire0', lambda: fire(0))
    add('home_fire1', lambda: fire(1))
    add('home_armchair', armchair)
    add('home_table', table)
    add('home_stool', stool)
    return out


def preview(path_name='home_interior_2x.png', s=0, scale=2):
    """輸出一張室內預覽圖（Python 端組合，和遊戲同樣的排序規則）。"""
    from pixlib import save_png
    objs = build_all()
    rm = objs['home_room']
    W, H = 340, 230
    cv = Canvas(W, H)
    ox, oy = 170, 46

    def P(tx, ty):
        return ox + (tx - ty) * 16, oy + (tx + ty) * 8

    def put(o, x, y, si=0):
        c = o['seasons'][si if len(o['seasons']) > 1 else 0]
        ax, ay = o['anchor']
        cv.blit(c, round(x - ax), round(y - ay))

    put(rm, *P(0, 0), s)
    put(objs['home_sun'], *P(0, 0))
    items = []
    for fid, spr, x, y, w, h, _ in FURNITURE:
        items.append((x + w - 1 + y + h - 1 + 1, spr, x, y))
    items.append((1 + 2 + 1 + .002, 'home_blanket', 0, 1))
    items.append((5 + 4 + 1 + .001, 'home_fire0', 0, 5))
    items.sort()
    for depth, spr, x, y in items:
        put(objs[spr], *P(x, y))
    put(objs['home_front'], *P(0, 0))
    save_png(cv, path_name, scale, bg=(42, 29, 24, 255))
