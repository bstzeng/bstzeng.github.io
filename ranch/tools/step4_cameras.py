"""STEP 4：三種 isometric 鏡頭視角：平視、斜俯視、高俯視。

鏡頭越高 → 身體和腿越短、頭頂露出越多；腳底錨點三種都一樣 (9, 24)。
輸出：art/step4_cams_1x.png、art/step4_cams_10x.png
  三大列 = 三種鏡頭；每列 8 個方向站立 + 南向走路 6 格。
"""
from PIL import Image, ImageDraw

import chargen as cg
from pixlib import save_png, sheet


def main():
    look = cg.DEFAULT_LOOK
    cache = {}
    imgs = []
    for cam in range(3):
        for d in range(8):
            imgs.append(cg.composite(cg.frame_for_dir(cam, d, 'stand', 0, cache), look))
        for f in range(6):
            imgs.append(cg.composite(cg.frame_for_dir(cam, 4, 'walk', f, cache), look))
    sh = sheet(imgs, 14)
    save_png(sh, 'step4_cams_1x.png')
    big = sh.resize((sh.width * 10, sh.height * 10), Image.NEAREST)
    dr = ImageDraw.Draw(big)
    for r in range(3):   # 每一列畫出同一條腳底線
        y = (2 + r * (cg.H + 2) + cg.H) * 10
        dr.line([(0, y), (big.width, y)], fill=(216, 80, 74, 255), width=2)
    save_png(big, 'step4_cams_10x.png')
    for cam in range(3):
        lay = cg.build_frame(cam, 4, 'stand', 0)
        x, y, w, h = lay['cloth'].bbox()
        assert y + h == cg.H, cam          # 腳底都在最後一列
        print('STEP4 %s：身體高 %d 格（頭頂露 %d 列，軀幹 %d，腿 %d）' % (
            cg.CAMS[cam]['name'], cg.H - lay['skin'].bbox()[1],
            cg.CAMS[cam]['crown'], cg.CAMS[cam]['torso'], cg.CAMS[cam]['legs']))


if __name__ == '__main__':
    main()
