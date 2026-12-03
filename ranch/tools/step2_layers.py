"""STEP 2：把小人拆成五層（膚色、眼睛、衣服、頭髮、配件），共用同一套動作。

畫格：站立 2、走路 6、跑步 8。頭的起伏畫進每一層；輪廓線最後沿整體外形加。
輸出：art/step2_layers_1x.png、art/step2_layers_10x.png
  每一列 = 一層（最後一列是合成＋輪廓），每一欄 = 一格動作。
"""
from PIL import Image

import chargen as cg
from pixlib import save_png, sheet

ROWS = [('膚色', ['skin']), ('眼睛', ['eyes']), ('衣服', ['cloth']), ('頭髮', ['hair']), ('配件', ['acc'])]


def frames():
    for action, n in cg.ACTIONS.items():
        for f in range(n):
            yield action, f


def main():
    look = cg.DEFAULT_LOOK
    imgs = []
    allf = list(frames())
    for _, only in ROWS:
        for action, f in allf:
            lay = cg.build_frame(1, 4, action, f)
            imgs.append(cg.composite(lay, look, outline=False, only=only))
    for action, f in allf:
        imgs.append(cg.composite(cg.build_frame(1, 4, action, f), look))
    sh = sheet(imgs, len(allf))
    save_png(sh, 'step2_layers_1x.png')
    save_png(sh, 'step2_layers_10x.png', scale=10)
    # 檢查：同一格動作，每一層的頭部起伏一致（頭髮最上緣 = 皮膚頭殼最上緣）
    for action, f in allf:
        lay = cg.build_frame(1, 4, action, f)
        top_skin = lay['skin'].bbox()[1]
        top_hair = lay['hair0'].bbox()[1]
        assert top_skin == top_hair, (action, f)
    print('STEP2 %d 格動作 × 5 層，頭部起伏一致' % len(allf))


if __name__ == '__main__':
    main()
