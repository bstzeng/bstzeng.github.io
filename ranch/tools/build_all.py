"""產生遊戲要用的全部像素資料（唯一來源）。

  art/sprites.json   遊戲用：斜俯視角色五層、動物、場景物件（四季）、圖示、開局地圖
  art/chars_all.json 美術工坊用：三種鏡頭的角色五層

執行：python3 tools/build_all.py   （也會順便跑 STEP 1–5 的預覽輸出）
"""
import animalgen as ag
import chargen as cg
import homegen as hg
import icongen as ig
import mapgen
import scenegen as sg
from pixlib import ALPHA, PALETTE, write_json


def char_block(cams):
    cache = {}
    frames = {}
    for cam in cams:
        fc = {}
        for d in cg.DRAWN:
            fd = {}
            for a, n in cg.ACTIONS.items():
                fd[a] = [{k: v.encode() for k, v in cg.frame_for_dir(cam, d, a, f, cache).items()} for f in range(n)]
            fc[str(d)] = fd
        frames[str(cam)] = fc
    return dict(
        w=cg.W, h=cg.H, ax=cg.ANCHOR[0], ay=cg.ANCHOR[1],
        actions=cg.ACTIONS, mirror={str(k): v for k, v in cg.MIRROR.items()},
        cams=[c['name'] for c in cg.CAMS], hairStyles=cg.HAIR_STYLES, accTypes=cg.ACC_TYPES,
        pal=dict(skins=cg.SKINS, hairs=cg.HAIRS, shirts=cg.SHIRTS, pants=cg.PANTS, shoe=cg.SHOE,
                 eye=cg.EYE, acc={str(k): v for k, v in cg.ACC_PAL.items()}, outline=cg.OUTLINE),
        frames=frames)


def animal_block():
    cache = {}
    out = {}
    for sp in ag.SPECIES:
        w, h, ax, ay = ag.CANVAS[sp]
        o = dict(w=w, h=h, ax=ax, ay=ay)
        variants = [('adult', False, False), ('baby', True, False)]
        if sp == 'sheep':
            variants.append(('sheared', False, True))
        for name, baby, sheared in variants:
            o[name] = {a: [[ag.frame_for_dir(sp, baby, a, f, d, sheared, cache).encode() for d in range(5)]
                           for f in range(n)] for a, n in ag.ACTIONS.items()}
        out[sp] = o
    for sp in ag.PETS:
        w, h, ax, ay = ag.CANVAS[sp]
        out[sp] = dict(w=w, h=h, ax=ax, ay=ay, adult={a: [[ag.frame_for_dir(sp, False, a, f, d, False, cache).encode() for d in range(5)]
                                                          for f in range(n)] for a, n in ag.ACTIONS.items()})
    return out


def object_block():
    out = {}
    objs = sg.build_all()
    objs.update(hg.build_all())
    for name, o in objs.items():
        cv0 = o['seasons'][0]
        out[name] = dict(ax=o['anchor'][0], ay=o['anchor'][1], w=cv0.w, h=cv0.h,
                         s=[cv.encode() for cv in o['seasons']])
    return out


def main():
    base = dict(palette=PALETTE, alpha=ALPHA)
    game = dict(base)
    game['char'] = char_block([1])
    game['animals'] = animal_block()
    game['animalActions'] = ag.ACTIONS
    game['objects'] = object_block()
    game['icons'] = {k: v.encode(trim=False)[4] for k, v in ig.build_all().items()}
    game['map'] = mapgen.build()
    game['home'] = dict(n=hg.ROOM, wallZ=hg.WALL_Z, winR=hg.WIN_R, winL=hg.WIN_L,
                        furniture=[dict(id=f[0], spr=f[1], x=f[2], y=f[3], w=f[4], h=f[5], name=f[6]) for f in hg.FURNITURE])
    hg.preview('home_interior_3x.png', 0, 3)
    p1 = write_json('sprites.json', game)
    full = dict(base)
    full['char'] = char_block([0, 1, 2])
    p2 = write_json('chars_all.json', full)
    import os
    print('sprites.json %.0f KB, chars_all.json %.0f KB' % (os.path.getsize(p1) / 1024, os.path.getsize(p2) / 1024))


if __name__ == '__main__':
    import step1_pixel_man
    import step2_layers
    import step3_directions
    import step4_cameras
    import step5_ranch
    step1_pixel_man.main()
    step2_layers.main()
    step3_directions.main()
    step4_cameras.main()
    main()
    step5_ranch.main()
