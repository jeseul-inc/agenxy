from pathlib import Path
import sys
import bpy
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(Path.cwd() / "assets/office/export/penguin.glb"))
scene = bpy.context.scene
for obj in scene.objects:
    if obj.name.startswith("prop."):
        obj.hide_render = True

body = bpy.data.objects["penguin"]
points = [body.matrix_world @ Vector(p) for p in body.bound_box]
low = min(p.z for p in points)
high = max(p.z for p in points)
target = Vector((0, 0, (high + low) / 2))

def aim(obj, point):
    obj.rotation_euler = (point - obj.location).to_track_quat('-Z', 'Y').to_euler()

def light(location, energy, size):
    bpy.ops.object.light_add(type='AREA', location=location)
    obj = bpy.context.object
    obj.data.energy = energy
    obj.data.shape = 'DISK'
    obj.data.size = size
    aim(obj, target)

light((-2, -3, 4), 350, 3)
light((2, -1, 2), 160, 2)
light((0, 2, 3), 220, 2)
scene.world = bpy.data.worlds.new("Ongol reference lighting")
scene.world.use_nodes = True
scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.45
scene.render.engine = 'CYCLES'
scene.cycles.samples = 6
scene.cycles.use_denoising = True
scene.view_settings.view_transform = 'Standard'
scene.render.resolution_x = 384
scene.render.resolution_y = 384
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'PNG'
bpy.ops.object.camera_add(location=(1.2, -3, target.z + 0.35))
camera = bpy.context.object
aim(camera, target)
camera.data.type = 'ORTHO'
camera.data.ortho_scale = (high - low) * 1.28
scene.camera = camera
rig = next(obj for obj in scene.objects if obj.type == 'ARMATURE')
rig.animation_data_create()
for track in rig.animation_data.nla_tracks:
    track.mute = True
out = Path(__file__).resolve().parent / 'poses'
out.mkdir(exist_ok=True)
for name, count in [('stand', 1), ('walk', 8), ('wave', 8), ('hop', 6)]:
    if '--' in sys.argv and name not in sys.argv[sys.argv.index('--')+1:]:
        continue
    camera.data.ortho_scale = (high-low) * (1.8 if name == 'hop' else 1.28)
    action = next(action for action in bpy.data.actions if action.name == name or action.name.endswith('_'+name))
    rig.animation_data.action = action
    rig.animation_data.action_slot = next((slot for slot in action.slots if 'rig' in slot.identifier.lower()), action.slots[0])
    first, last = action.frame_range
    for i in range(count):
        scene.frame_set(round(first + (last-first)*i/count))
        scene.render.filepath = str(out / f'{name}-{i}.png')
        bpy.ops.render.render(write_still=True)
