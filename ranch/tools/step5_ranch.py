"""STEP 5：用同一把尺，蓋一座等角小牧場。

一格 = 32×16 菱形，場景像素和角色像素一樣大（角色 18 格高 ≈ 一格地塊的 1.1 倍寬）。
物件由遠到近畫（深度 = 腳底的 tx+ty）；建築切成 16 像素寬的直條，每條用它最前面那格的深度，
所以小人走到房子後面會被遮住、走到前面會擋住房子。遊戲（JavaScript）用的是同一套規則。

輸出：
  art/step5_ranch_1x.png    開局農場（春）
  art/step5_ranch_2x.png    同上放大 2 倍
  art/step5_seasons.png     四季對照（含作物、動物、小人；小人站在農舍後面被遮住）
  art/step5_occlusion_4x.png 遮擋特寫
"""
from PIL import Image

import animalgen as ag
import chargen as cg
import mapgen
import scenegen as sg
from pixlib import save_png, sheet

_img_cache = {}


def pil(cv):
    k = id(cv)
    if k not in _img_cache:
        _img_cache[k] = (cv, cv.to_image())
    return _img_cache[k][1]


class Scene:
    def __init__(self, m, season, objs):
        self.m, self.s, self.objs = m, season, objs
        self.n = m['n']
        self.pad = 70
        self.OX = self.n * 16 + 8
        self.OY = self.pad
        self.W = self.n * 32 + 16
        self.H = self.n * 16 + self.pad + 10
        self.draw = []

    def P(self, tx, ty):
        return (self.OX + (tx - ty) * 16, self.OY + (tx + ty) * 8)

    def add(self, depth, img, x, y, clip=None, order=1):
        self.draw.append((depth, order, len(self.draw), img, int(round(x)), int(round(y)), clip))

    def sprite(self, name, tx, ty, depth=None, season=None):
        o = self.objs[name]
        cv = o['seasons'][(self.s if season is None else season) % len(o['seasons'])]
        ax, ay = o['anchor']
        cx, cy = self.P(tx + .5, ty + .5)
        self.add(tx + ty + 1 if depth is None else depth, pil(cv), cx - ax, cy - ay)

    def building(self, name, x0, y0, w, h):
        o = self.objs[name]
        cv = o['seasons'][self.s % len(o['seasons'])]
        ax, ay = o['anchor']
        px, py = self.P(x0, y0)
        img = pil(cv)
        left = px - ax
        # 依佔地切成 16px 直條
        kmin = x0 - (y0 + h)
        kmax = x0 + w - y0
        for k in range(kmin - 1, kmax + 1):
            depth = None
            for ty in range(y0, y0 + h):
                for tx in range(x0, x0 + w):
                    if tx - ty in (k, k + 1):
                        dd = tx + ty + 1
                        depth = dd if depth is None else max(depth, dd)
            if depth is None:
                continue
            sx0 = self.OX + k * 16
            self.add(depth, img, left, py - ay, clip=(sx0, sx0 + 16))

    def render(self, extra=None):
        m, s = self.m, self.s
        out = Image.new('RGBA', (self.W, self.H), (38, 58, 40, 255))
        g = m['ground']
        for y in range(self.n):
            for x in range(self.n):
                c = g[y][x]
                name = {'0': 'grass%d' % ((x * 7 + y * 13) % 4), '1': 'soil', '2': 'soilwet',
                        '3': 'path%d' % ((x + y) % 2), '4': 'water0'}[c]
                o = self.objs[name]
                px, py = self.P(x, y)
                out.alpha_composite(pil(o['seasons'][s]), (px - 16, py))
                if c == '4':
                    for e, (dx, dy) in {'ne': (0, -1), 'nw': (-1, 0), 'se': (1, 0), 'sw': (0, 1)}.items():
                        xx, yy = x + dx, y + dy
                        if 0 <= xx < self.n and 0 <= yy < self.n and g[yy][xx] != '4':
                            out.alpha_composite(pil(self.objs['shore_' + e]['seasons'][s]), (px - 16, py))
        fences = {(o[1], o[2]) for o in m['objs'] if o[0] in ('fence', 'gate')}
        for kind, x, y in m['objs']:
            v = (x * 5 + y * 3) % 2
            if kind.startswith('edge_'):
                self.sprite('tree_' + kind[5:], x, y)
            elif kind.startswith('tree_'):
                self.sprite(kind, x, y)
            elif kind == 'weed':
                self.sprite('weed%d' % v, x, y)
            elif kind == 'stone':
                self.sprite('stone%d' % v, x, y)
            elif kind in ('boulder', 'stump', 'branch'):
                self.sprite(kind, x, y)
            elif kind == 'gate':
                axis = 'y' if (x, y - 1) in fences else 'x'
                self.sprite('gate_' + axis, x, y)
            elif kind == 'fence':
                self.fence(x, y, fences)
            elif kind.startswith('crop_'):
                self.sprite(kind, x, y)
        for b in m['buildings']:
            self.building(b['kind'], b['x'], b['y'], b['w'], b['h'])
        if extra:
            extra(self)
        for depth, order, _, img, x, y, clip in sorted(self.draw, key=lambda t: (t[0], t[1], t[2])):
            if clip:
                cx0, cx1 = clip
                a = max(0, cx0 - x)
                b = min(img.width, cx1 - x)
                if b <= a:
                    continue
                out.alpha_composite(img.crop((a, 0, b, img.height)), (x + a, y))
            else:
                out.alpha_composite(img, (x, y))
        return out

    def fence(self, x, y, fences):
        o = self.objs
        cx, cy = self.P(x + .5, y + .5)
        ax, ay = o['fence_post']['anchor']
        d = x + y + 1
        parts = []
        for k, (dx, dy) in (('mx', (-1, 0)), ('my', (0, -1))):
            if (x + dx, y + dy) in fences:
                parts.append('fence_rail_' + k)
        parts.append('fence_post')
        for k, (dx, dy) in (('px', (1, 0)), ('py', (0, 1))):
            if (x + dx, y + dy) in fences:
                parts.append('fence_rail_' + k)
        for i, p in enumerate(parts):
            self.add(d + i * 0.001, pil(o[p]['seasons'][self.s]), cx - ax, cy - ay)

    def person(self, fx, fy, d, action='stand', f=0, look=None, cam=1):
        img = cg.composite(cg.frame_for_dir(cam, d, action, f), look or cg.DEFAULT_LOOK)
        px, py = self.P(fx, fy)
        self.add(fx + fy, img, px - cg.ANCHOR[0], py - cg.ANCHOR[1], order=2)

    def animal(self, sp, fx, fy, d, baby=False, action='stand'):
        w, h, ax, ay = ag.CANVAS[sp]
        cv = ag.frame_for_dir(sp, baby, action, 0, d)
        px, py = self.P(fx, fy)
        self.add(fx + fy, pil(cv), px - ax, py - ay, order=2)


def demo_map(base):
    import copy
    m = copy.deepcopy(base)
    g = [list(r) for r in m['ground']]
    objs = [o for o in m['objs'] if not (11 <= o[1] <= 18 and 19 <= o[2] <= 24)]
    crops = sg.CROPS
    for y in range(19, 25):
        for x in range(11, 19):
            g[y][x] = '1' if (x + y) % 3 else '2'
            objs.append(['crop_%s_%d' % (crops[(x - 11) % 8], min(4, (y - 19) + (x % 2))), x, y])
    m['ground'] = [''.join(r) for r in g]
    m['objs'] = objs
    return m


def demo_extra(sc):
    sc.person(17.25, 10.45, 3, 'walk', 1)                          # 站在農舍後面 → 被遮住
    sc.person(16.0, 16.2, 3, 'stand', 0, dict(cg.DEFAULT_LOOK, acc=0, hair=1, hairc=1, shirt=1))
    sc.person(13.5, 21.5, 2, 'walk', 2, dict(cg.DEFAULT_LOOK, acc=2, hair=2, hairc=3, shirt=2, skin=3))
    sc.animal('cow', 24.5, 20.5, 3)
    sc.animal('cow', 26.5, 22.2, 6, baby=True)
    sc.animal('sheep', 28.5, 20.5, 5)
    sc.animal('pig', 23.5, 17.8, 2, action='eat')
    sc.animal('chicken', 25.5, 18.3, 4)
    sc.animal('chicken', 26.2, 18.9, 2, baby=True)


def main():
    objs = sg.build_all()
    m = mapgen.build()
    start = Scene(m, 0, objs).render()
    save_png(start, 'step5_ranch_1x.png')
    save_png(start, 'step5_ranch_2x.png', scale=2)
    dm = demo_map(m)
    seasons = []
    for s in range(4):
        sc = Scene(dm, s, objs)
        img = sc.render(demo_extra)
        # 裁出中間的牧場
        x0, y0 = sc.P(8, 6)
        crop = img.crop((x0 - 260, y0 - 40, x0 + 300, y0 + 330))
        seasons.append(crop)
    save_png(sheet(seasons, 2, pad=6), 'step5_seasons.png')
    sc = Scene(dm, 0, objs)
    img = sc.render(demo_extra)
    px, py = sc.P(17.25, 10.45)
    save_png(img.crop((px - 70, py - 70, px + 90, py + 40)), 'step5_occlusion_4x.png', scale=4)
    print('STEP5 開局農場 %d×%d 格，%d 個物件，%d 棟建築' % (m['n'], m['n'], len(m['objs']), len(m['buildings'])))


if __name__ == '__main__':
    main()
