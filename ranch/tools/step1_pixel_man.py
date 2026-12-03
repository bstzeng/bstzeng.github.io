"""STEP 1：在 18×24 的畫格裡畫一個像素小人。

角色 18 格高，錨點在腳底中間 (9, 24)。一格一色、沒有漸層和半透明。
輸出：art/step1_man_1x.png（原圖）、art/step1_man_10x.png（10 倍放大，附格線與錨點）
"""
from PIL import Image, ImageDraw

import chargen as cg
from pixlib import save_png


def main():
    lay = cg.build_frame(1, 4, 'stand', 0)
    img = cg.composite(lay)
    save_png(img, 'step1_man_1x.png')
    big = img.resize((cg.W * 10, cg.H * 10), Image.NEAREST)
    bg = Image.new('RGBA', big.size, (246, 238, 220, 255))
    bg.alpha_composite(big)
    d = ImageDraw.Draw(bg)
    for x in range(0, bg.width + 1, 10):
        d.line([(x, 0), (x, bg.height)], fill=(225, 214, 192, 255))
    for y in range(0, bg.height + 1, 10):
        d.line([(0, y), (bg.width, y)], fill=(225, 214, 192, 255))
    bg.alpha_composite(big)
    # 角色高度範圍（18 格）與錨點
    top = cg.H - 18
    d.line([(0, top * 10), (bg.width, top * 10)], fill=(90, 170, 230, 255))
    ax, ay = cg.ANCHOR
    d.ellipse([ax * 10 - 4, ay * 10 - 4, ax * 10 + 4, ay * 10 + 4], outline=(216, 80, 74, 255), width=2)
    bg.save(save_png(bg, 'step1_man_10x.png'))
    # 檢查：顏色都是不透明、實際高度
    px = img.load()
    rows = [y for y in range(cg.H) for x in range(cg.W) if px[x, y][3]]
    assert all(px[x, y][3] in (0, 255) for x in range(cg.W) for y in range(cg.H))
    body = cg.H - lay['skin'].bbox()[1]
    assert body == 18
    print('STEP1 角色本體 %d 格高（不含草帽與輪廓），錨點 %s' % (body, cg.ANCHOR))


if __name__ == '__main__':
    main()
