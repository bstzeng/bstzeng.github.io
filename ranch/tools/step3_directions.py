"""STEP 3：補齊八個方向（每 45 度一個，順時針：北 東北 東 東南 南 西南 西 西北）。

只畫右側（北、東北、東、東南、南），左側（西南、西、西北）用鏡射直接輸出。
每個方向的頭部起伏一致，轉向時不會跳。
輸出：art/step3_dirs_1x.png、art/step3_dirs_10x.png（列 = 方向，欄 = 站立/走路/跑步每一格）
"""
import chargen as cg
from pixlib import save_png, sheet


def main():
    look = cg.DEFAULT_LOOK
    cache = {}
    imgs = []
    allf = [(a, f) for a, n in cg.ACTIONS.items() for f in range(n)]
    for d in range(8):
        for a, f in allf:
            imgs.append(cg.composite(cg.frame_for_dir(1, d, a, f, cache), look))
    sh = sheet(imgs, len(allf))
    save_png(sh, 'step3_dirs_1x.png')
    save_png(sh, 'step3_dirs_10x.png', scale=10)
    # 檢查：同一格動作，八個方向的頭頂高度完全一樣
    for a, f in allf:
        tops = {cg.frame_for_dir(1, d, a, f, cache)['skin'].bbox()[1] for d in range(8)}
        assert len(tops) == 1, (a, f, tops)
    # 檢查：左側確實是右側的鏡射
    l = cg.frame_for_dir(1, 6, 'walk', 2, cache)['cloth']
    r = cg.frame_for_dir(1, 2, 'walk', 2, cache)['cloth']
    assert l.px == r.mirrored().px
    print('STEP3 八方向 × %d 格，頭部高度一致，左側為鏡射' % len(allf))


if __name__ == '__main__':
    main()
