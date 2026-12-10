#!/usr/bin/env python3
"""建置「從夸克到宇宙」的台灣與台北地形高度圖。

來源：AWS Terrain Tiles（Mapzen Terrarium 格式，https://registry.opendata.aws/terrain-tiles/）
     資料來源包含 SRTM、ETOPO1、GMTED 等公開資料，使用時需標示出處。

輸出（皆以「當地平面」重新取樣，x 向東、y 向北，單位公尺）：
  ../data/taiwan.png  台灣全島，中心 23.75N 120.95E，邊長 800 公里
  ../data/taipei.png  台北盆地，中心為大安森林公園 25.0300N 121.5357E，邊長 64 公里
編碼：v = round((h + 11000) * 4)，R = v >> 8，G = v & 255（高度精度 0.25 公尺）

用法：python3 build_terrain.py   （下載的圖磚暫存在 ./cache）
"""
import math, os, io, urllib.request
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, 'cache')
OUT = os.path.join(HERE, '..', 'data')
URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
R_EARTH = 6371008.8

def tile_xy(lat, lon, z):
    n = 2 ** z
    x = (lon + 180) / 360 * n
    y = (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n
    return x, y

def get_tile(z, x, y):
    os.makedirs(CACHE, exist_ok=True)
    p = os.path.join(CACHE, f'{z}_{x}_{y}.png')
    if not os.path.exists(p):
        with urllib.request.urlopen(URL.format(z=z, x=x, y=y), timeout=60) as r:
            open(p, 'wb').write(r.read())
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float64)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768

def build(name, lat0, lon0, size_m, n, z):
    half = size_m / 2
    xs = np.linspace(-half, half, n)
    ys = np.linspace(half, -half, n)   # 圖片第一列是北邊
    X, Y = np.meshgrid(xs, ys)
    lat = lat0 + np.degrees(Y / R_EARTH)
    lon = lon0 + np.degrees(X / (R_EARTH * np.cos(np.radians(lat))))
    tx, ty = tile_xy(lat, lon, z)
    x0, x1 = int(tx.min()), int(tx.max())
    y0, y1 = int(ty.min()), int(ty.max())
    big = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256))
    for ty_ in range(y0, y1 + 1):
        for tx_ in range(x0, x1 + 1):
            big[(ty_ - y0) * 256:(ty_ - y0 + 1) * 256, (tx_ - x0) * 256:(tx_ - x0 + 1) * 256] = get_tile(z, tx_, ty_)
    px = (tx - x0) * 256 - 0.5
    py = (ty - y0) * 256 - 0.5
    ix = np.clip(np.floor(px).astype(int), 0, big.shape[1] - 2)
    iy = np.clip(np.floor(py).astype(int), 0, big.shape[0] - 2)
    fx = np.clip(px - ix, 0, 1); fy = np.clip(py - iy, 0, 1)
    h = (big[iy, ix] * (1 - fx) * (1 - fy) + big[iy, ix + 1] * fx * (1 - fy)
         + big[iy + 1, ix] * (1 - fx) * fy + big[iy + 1, ix + 1] * fx * fy)
    v = np.clip(np.round((h + 11000) * 4), 0, 65535).astype(np.uint32)
    img = np.zeros((n, n, 3), np.uint8)
    img[..., 0] = v >> 8; img[..., 1] = v & 255
    Image.fromarray(img).save(os.path.join(OUT, name + '.png'), optimize=True)
    print(name, 'tiles', (x1 - x0 + 1) * (y1 - y0 + 1), 'h range', h.min(), h.max())

if __name__ == '__main__':
    build('taiwan', 23.75, 120.95, 800000, 1024, 8)
    build('taipei', 25.0300, 121.5357, 64000, 1024, 12)
