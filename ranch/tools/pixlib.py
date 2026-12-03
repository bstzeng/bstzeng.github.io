"""小小牧場主 — 像素美術共用函式庫。

規則：一格一色、不用漸層、不用半透明。所有圖都用「調色盤索引」存，
Python 拿來輸出預覽 PNG，遊戲（JavaScript）讀同一份 JSON 即時上色。
"""
import json
import math
import os

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ART = os.path.normpath(os.path.join(HERE, '..', 'art'))
os.makedirs(ART, exist_ok=True)

# ---------------------------------------------------------------- 調色盤
# 溫暖柔和的田園風：陰影偏紫、亮部偏黃、輪廓用深棕色。
PALETTE = [
    None,        # 0 透明
    '#3b2723',   # 1 輪廓深棕
    '#5c3d34',   # 2 深棕
    '#fff6e0',   # 3 奶白（高光）
    '#2b2238',   # 4 眼睛深紫
    # 草地：春 / 夏 / 秋 / 冬(雪)
    '#a7d86a', '#82bf55', '#5f9a48',          # 5-7 春草
    '#86c45a', '#5fa548', '#437f3d',          # 8-10 夏草
    '#e0bf62', '#c49a4c', '#9a7340',          # 11-13 秋草
    '#f6f7fb', '#dde3ef', '#b8c2d8',          # 14-16 雪
    # 泥土 乾 / 濕
    '#c48a58', '#a06a42', '#7a4c30',          # 17-19 乾土
    '#86583a', '#68412b', '#4d2f21',          # 20-22 濕土
    # 水 / 冰
    '#8fd2ec', '#5fb0dc', '#3f86bb', '#d7eef8', '#a9d4ea',  # 23-27
    # 木頭
    '#e2ab6e', '#bb824c', '#8f5c36', '#673f26',             # 28-31
    # 石頭
    '#d6d0c4', '#ada69a', '#827b72', '#5e5852',             # 32-35
    # 屋頂紅
    '#e07a62', '#b8524a', '#8a3a38',                        # 36-38
    # 牆（米白）
    '#f4e2c0', '#dcc39a', '#b89c76',                        # 39-41
    # 樹葉：春 / 夏 / 秋
    '#9ad06a', '#6fae4f', '#4a8340',                        # 42-44 春葉
    '#f2b8c6', '#d98aa6',                                   # 45-46 春櫻
    '#5fae52', '#3f8a44', '#2d6438',                        # 47-49 夏葉
    '#f0a24a', '#d9663a', '#a8452e', '#f4cd56',             # 50-53 秋葉
    # 金屬 / 銅銀金
    '#e8a070', '#b86a44',                                   # 54-55 銅
    '#e6ecf2', '#a8b4c4',                                   # 56-57 銀
    '#ffe27a', '#d6a83a',                                   # 58-59 金
    # 作物色
    '#e84a4a', '#b8303a',                                   # 60-61 紅
    '#f6e8f2', '#c9a0d8',                                   # 62-63 蕪菁白紫
    '#8a5ab8', '#5e3a8a',                                   # 64-65 茄子紫
    '#f29a3a', '#c86a22',                                   # 66-67 南瓜橘
    '#ffd84a', '#d8a828',                                   # 68-69 玉米黃
    '#5a7ad8', '#3a4ea0',                                   # 70-71 藍莓
    '#d8b070', '#a8804a',                                   # 72-73 馬鈴薯
    # 動物
    '#ffffff', '#e8e2dc', '#c4bab4',                        # 74-76 白毛
    '#f5b8b0', '#d88a88',                                   # 77-78 粉紅（豬）
    '#4a3a36', '#2e2422',                                   # 79-80 黑斑
    '#ffc23a', '#e0442e',                                   # 81-82 喙 / 雞冠
    # 介面 / 其他
    '#7ec8ff', '#ff7aa8', '#9ee86a', '#ffde4a',             # 83-86 藍 粉 綠 黃
    '#6a7a4a', '#4a5a34',                                   # 87-88 雜草深綠
    '#b8e0f0',                                              # 89 玻璃
    '#ffd8cc',                                              # 90 淡粉（豬亮部）
    '#8a6a50',                                              # 91 棕（牛角陰影 / 鳥巢）
]
assert len(PALETTE) <= 92
ALPHA = ''.join(chr(c) for c in range(33, 127) if chr(c) not in '\\".')  # 91 個字元（'.' 代表透明）
TRANS = '.'

# 季節：0 春 1 夏 2 秋 3 冬
GRASS = [(5, 6, 7), (8, 9, 10), (11, 12, 13), (14, 15, 16)]
LEAF = [(42, 43, 44), (47, 48, 49), (50, 51, 52), None]


def hex2rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


class Canvas:
    """一張用調色盤索引記錄的小圖。0 = 透明。"""

    def __init__(self, w, h):
        self.w, self.h = w, h
        self.px = [[0] * w for _ in range(h)]

    def get(self, x, y):
        if 0 <= x < self.w and 0 <= y < self.h:
            return self.px[y][x]
        return 0

    def set(self, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < self.w and 0 <= y < self.h and c is not None:
            self.px[y][x] = c

    def rect(self, x, y, w, h, c):
        for yy in range(int(y), int(y + h)):
            for xx in range(int(x), int(x + w)):
                self.set(xx, yy, c)

    def hline(self, x0, x1, y, c):
        for x in range(int(min(x0, x1)), int(max(x0, x1)) + 1):
            self.set(x, y, c)

    def vline(self, x, y0, y1, c):
        for y in range(int(min(y0, y1)), int(max(y0, y1)) + 1):
            self.set(x, y, c)

    def line(self, x0, y0, x1, y1, c):
        x0, y0, x1, y1 = int(round(x0)), int(round(y0)), int(round(x1)), int(round(y1))
        dx, dy = abs(x1 - x0), -abs(y1 - y0)
        sx, sy = (1 if x0 < x1 else -1), (1 if y0 < y1 else -1)
        err = dx + dy
        while True:
            self.set(x0, y0, c)
            if x0 == x1 and y0 == y1:
                break
            e2 = 2 * err
            if e2 >= dy:
                err += dy
                x0 += sx
            if e2 <= dx:
                err += dx
                y0 += sy

    def ellipse(self, cx, cy, rx, ry, c):
        for y in range(int(cy - ry - 1), int(cy + ry + 2)):
            for x in range(int(cx - rx - 1), int(cx + rx + 2)):
                if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1:
                    self.set(x, y, c)

    def poly(self, pts, c):
        """實心多邊形（取像素中心判斷）。"""
        ys = [p[1] for p in pts]
        for y in range(int(math.floor(min(ys))), int(math.ceil(max(ys))) + 1):
            yc = y + .5
            xs = []
            n = len(pts)
            for i in range(n):
                x0, y0 = pts[i]
                x1, y1 = pts[(i + 1) % n]
                if (y0 <= yc < y1) or (y1 <= yc < y0):
                    xs.append(x0 + (yc - y0) * (x1 - x0) / (y1 - y0))
            xs.sort()
            for i in range(0, len(xs) - 1, 2):
                for x in range(int(math.ceil(xs[i] - .5)), int(math.floor(xs[i + 1] - .5)) + 1):
                    self.set(x, y, c)

    def blit(self, other, ox, oy, mirror=False):
        for y in range(other.h):
            for x in range(other.w):
                c = other.px[y][other.w - 1 - x if mirror else x]
                if c:
                    self.set(ox + x, oy + y, c)

    def mirrored(self):
        m = Canvas(self.w, self.h)
        m.blit(self, 0, 0, mirror=True)
        return m

    def mask(self):
        return [[1 if v else 0 for v in row] for row in self.px]

    def outline(self, c=1, diag=False):
        """沿整體外形加一圈輪廓線（畫在外側）。"""
        m = self.mask()
        out = []
        for y in range(self.h):
            for x in range(self.w):
                if m[y][x]:
                    continue
                nb = [(1, 0), (-1, 0), (0, 1), (0, -1)]
                if diag:
                    nb += [(1, 1), (1, -1), (-1, 1), (-1, -1)]
                for dx, dy in nb:
                    xx, yy = x + dx, y + dy
                    if 0 <= xx < self.w and 0 <= yy < self.h and m[yy][xx]:
                        out.append((x, y))
                        break
        for x, y in out:
            self.px[y][x] = c
        return self

    def bbox(self):
        xs, ys = [], []
        for y in range(self.h):
            for x in range(self.w):
                if self.px[y][x]:
                    xs.append(x)
                    ys.append(y)
        if not xs:
            return (0, 0, 0, 0)
        return (min(xs), min(ys), max(xs) - min(xs) + 1, max(ys) - min(ys) + 1)

    def encode(self, trim=True):
        """編碼成 [x, y, w, h, '字串']，每個字元 = 一格的調色盤索引。"""
        if trim:
            x0, y0, w, h = self.bbox()
        else:
            x0, y0, w, h = 0, 0, self.w, self.h
        s = []
        for y in range(y0, y0 + h):
            for x in range(x0, x0 + w):
                v = self.px[y][x]
                s.append(TRANS if v == 0 else ALPHA[v - 1])
        return [x0, y0, w, h, ''.join(s)]

    def to_image(self, palette=None, scale=1, bg=None):
        pal = palette or PALETTE
        img = Image.new('RGBA', (self.w, self.h), bg or (0, 0, 0, 0))
        pix = img.load()
        for y in range(self.h):
            for x in range(self.w):
                v = self.px[y][x]
                if v:
                    pix[x, y] = hex2rgb(pal[v]) + (255,)
        if scale != 1:
            img = img.resize((self.w * scale, self.h * scale), Image.NEAREST)
        return img


def decode(enc, w, h):
    x0, y0, bw, bh, s = enc
    c = Canvas(w, h)
    i = 0
    for y in range(bh):
        for x in range(bw):
            ch = s[i]
            i += 1
            if ch != TRANS:
                c.px[y0 + y][x0 + x] = ALPHA.index(ch) + 1
    return c


def save_png(canvas_or_img, name, scale=1, bg=None, grid=False):
    """輸出 PNG。scale>1 時用最近鄰放大；grid=True 在放大圖上畫格線方便數格子。"""
    img = canvas_or_img.to_image(bg=bg) if isinstance(canvas_or_img, Canvas) else canvas_or_img
    if scale != 1:
        img = img.resize((img.width * scale, img.height * scale), Image.NEAREST)
        if grid and scale >= 6:
            px = img.load()
            for y in range(img.height):
                for x in range(img.width):
                    if x % scale == 0 or y % scale == 0:
                        r, g, b, a = px[x, y]
                        if a == 0:
                            px[x, y] = (230, 222, 206, 255)
                        else:
                            px[x, y] = (max(r - 18, 0), max(g - 18, 0), max(b - 18, 0), 255)
    path = os.path.join(ART, name)
    img.save(path)
    return path


def sheet(images, cols, pad=2, bg=(246, 238, 220, 255)):
    """把多張 PIL 圖排成一張表。"""
    if not images:
        return Image.new('RGBA', (1, 1), bg)
    w = max(i.width for i in images)
    h = max(i.height for i in images)
    rows = (len(images) + cols - 1) // cols
    out = Image.new('RGBA', (cols * (w + pad) + pad, rows * (h + pad) + pad), bg)
    for k, im in enumerate(images):
        x = pad + (k % cols) * (w + pad)
        y = pad + (k // cols) * (h + pad)
        out.alpha_composite(im, (x, y))
    return out


def write_json(name, data):
    path = os.path.join(ART, name)
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    return path
