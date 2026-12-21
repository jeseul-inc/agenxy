"""Build penguin.blend from an empty scene: mesh `penguin` + armature `penguin_rig` +
the role props on their socket bones (contract §5).

    blender -b -P assets/office/scripts/build_penguin.py -- --save assets/office/src/penguin.blend
"""
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib  # noqa: E402
import penguin_prod  # noqa: E402


def main(argv):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    col = lib.collection('penguin')
    penguin_prod.build_all(col)
    if '--save' in argv:
        path = os.path.abspath(argv[argv.index('--save') + 1])
        os.makedirs(os.path.dirname(path), exist_ok=True)
        bpy.ops.file.pack_all()
        bpy.ops.wm.save_as_mainfile(filepath=path)
        print('saved', path)


if __name__ == '__main__':
    main(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
