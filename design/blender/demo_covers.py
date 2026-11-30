"""Images de démonstration Golden Flow, rendues avec Blender (EEVEE).

Lancer depuis le dossier golden-flow :
  "C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe" -b -P design/blender/demo_covers.py

Produit public/demo/*.jpg : couverture + 1 photo de galerie pour chaque exemple.
"""
import math
import os
import random

import bpy
from mathutils import Vector

OUT = os.path.join(os.getcwd(), "public", "demo")
os.makedirs(OUT, exist_ok=True)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
        try:
            sc.render.engine = eng
            break
        except Exception:
            pass
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1350
    sc.render.image_settings.file_format = "JPEG"
    sc.render.image_settings.quality = 85
    try:
        sc.view_settings.view_transform = "AgX"
        sc.view_settings.look = "AgX - Punchy"
    except Exception:
        pass
    return sc


def mat(name, rgb, rough=0.5, metal=0.0, emit=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit[0], 1)
        b.inputs["Emission Strength"].default_value = emit[1]
    return m


def world(rgb, strength=1.0):
    w = bpy.data.worlds.new("W")
    bpy.context.scene.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (*rgb, 1)
    bg.inputs["Strength"].default_value = strength


def add(obj, m):
    obj.data.materials.append(m)
    for p in getattr(obj.data, "polygons", []):
        p.use_smooth = True
    return obj


def camera(loc, target, lens=70, fstop=None, focus=None):
    bpy.ops.object.camera_add(location=loc)
    cam = bpy.context.active_object
    cam.data.lens = lens
    cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    if fstop:
        cam.data.dof.use_dof = True
        cam.data.dof.aperture_fstop = fstop
        cam.data.dof.focus_distance = focus or (Vector(target) - Vector(loc)).length
    bpy.context.scene.camera = cam
    return cam


def light(kind, loc, energy, size=1.0, rot=(0, 0, 0), color=(1, 1, 1)):
    bpy.ops.object.light_add(type=kind, location=loc, rotation=rot)
    lt = bpy.context.active_object
    lt.data.energy = energy
    lt.data.color = color
    if kind == "AREA":
        lt.data.size = size
    return lt


def bokeh(n, colors, zone, seed=1):
    """Petites sphères lumineuses floues en arrière-plan."""
    random.seed(seed)
    for i in range(n):
        c = random.choice(colors)
        m = mat(f"bk{i}", c, emit=(c, random.uniform(4, 12)))
        bpy.ops.mesh.primitive_uv_sphere_add(
            radius=random.uniform(0.02, 0.06),
            location=(random.uniform(*zone[0]), random.uniform(*zone[1]), random.uniform(*zone[2])),
        )
        add(bpy.context.active_object, m)


def render(name):
    bpy.context.scene.render.filepath = os.path.join(OUT, name)
    bpy.ops.render.render(write_still=True)
    print("OK", name)


# ---------- Mariage : deux alliances dorées sur un tissu crème ----------
def wedding(variant):
    reset()
    world((0.16, 0.12, 0.08), 0.6)
    gold = mat("Or", (1.0, 0.68, 0.22), rough=0.15, metal=1.0)
    cloth = mat("Tissu", (0.85, 0.78, 0.66), rough=0.9)
    bpy.ops.mesh.primitive_plane_add(size=8)
    floor = bpy.context.active_object
    add(floor, cloth)
    mod = floor.modifiers.new("ondulation", "WAVE")
    mod.height, mod.width, mod.speed = 0.05, 0.9, 0
    bpy.ops.object.modifier_add(type="SUBSURF")
    floor.modifiers[-1].levels = 3
    bpy.ops.mesh.primitive_torus_add(major_radius=0.32, minor_radius=0.045, location=(-0.12, 0, 0.32), rotation=(math.radians(75), 0, math.radians(20)))
    add(bpy.context.active_object, gold)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.27, minor_radius=0.04, location=(0.2, 0.05, 0.27), rotation=(math.radians(70), math.radians(25), math.radians(-35)))
    add(bpy.context.active_object, gold)
    bokeh(40, [(1, 0.8, 0.45), (1, 0.9, 0.7)], ((-3, 3), (2, 5), (0.3, 2.5)), seed=3)
    light("AREA", (-1.5, -1.5, 2.5), 400, 2, rot=(math.radians(45), 0, math.radians(-45)), color=(1, 0.9, 0.75))
    light("AREA", (2, 1, 1.5), 120, 1.5, rot=(math.radians(60), 0, math.radians(120)))
    if variant == "cover":
        camera((0, -2.2, 1.0), (0, 0, 0.3), lens=60, fstop=1.4)
    else:
        camera((1.2, -1.2, 0.6), (0.05, 0, 0.3), lens=85, fstop=1.2)
    render(f"mariage-{variant}.jpg")


# ---------- Anniversaire : ballons et confettis ----------
def birthday(variant):
    reset()
    world((0.25, 0.1, 0.06), 0.8)
    colors = [(0.75, 0.3, 0.15), (0.95, 0.72, 0.25), (0.1, 0.45, 0.33), (0.85, 0.5, 0.35)]
    random.seed(7)
    for i in range(9):
        c = colors[i % len(colors)]
        m = mat(f"ballon{i}", c, rough=0.25)
        loc = (random.uniform(-1.1, 1.1), random.uniform(-0.3, 0.6), random.uniform(0.6, 2.2))
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.32, location=loc, segments=48, ring_count=24)
        b = bpy.context.active_object
        b.scale = (1, 1, 1.2)
        add(b, m)
    conf = [mat(f"conf{i}", c, rough=0.4, metal=0.6) for i, c in enumerate(colors)]
    for i in range(140):
        bpy.ops.mesh.primitive_plane_add(
            size=0.05,
            location=(random.uniform(-1.6, 1.6), random.uniform(-0.8, 0.8), random.uniform(0, 2.6)),
            rotation=(random.random() * 3, random.random() * 3, random.random() * 3),
        )
        add(bpy.context.active_object, random.choice(conf))
    light("AREA", (-1.5, -2, 3), 600, 3, rot=(math.radians(40), 0, math.radians(-35)), color=(1, 0.85, 0.7))
    light("AREA", (2, -1, 1), 200, 2, rot=(math.radians(70), 0, math.radians(60)))
    if variant == "cover":
        camera((0, -4.2, 1.4), (0, 0, 1.35), lens=45, fstop=2.8)
    else:
        camera((1.5, -3, 0.8), (0, 0.2, 1.4), lens=70, fstop=1.8)
    render(f"anniversaire-{variant}.jpg")


# ---------- Baptême : ciel bleu, nuages doux et étoiles dorées ----------
def baptism(variant):
    reset()
    world((0.32, 0.47, 0.72), 1.2)
    cloud = mat("Nuage", (0.98, 0.98, 1.0), rough=1.0)
    star = mat("Etoile", (1.0, 0.8, 0.35), rough=0.3, metal=0.3, emit=((1.0, 0.8, 0.4), 2.5))
    random.seed(11)
    for i in range(16):
        r = random.uniform(0.3, 0.6)
        bpy.ops.mesh.primitive_uv_sphere_add(
            radius=r, segments=48, ring_count=24,
            location=(random.uniform(-1.8, 1.8), random.uniform(0.3, 1.2), random.uniform(-0.3, 0.25)),
        )
        add(bpy.context.active_object, cloud)
    for i in range(26):
        bpy.ops.mesh.primitive_cone_add(
            vertices=5,
            radius1=random.uniform(0.05, 0.13),
            depth=0.03,
            location=(random.uniform(-1.5, 1.5), random.uniform(-0.4, 0.8), random.uniform(0.7, 2.5)),
            rotation=(math.radians(90), 0, random.random() * 3),
        )
        add(bpy.context.active_object, star)
    # Croissant de lune : une sphère dorée dont on « mord » un côté avec une autre sphère.
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.38, location=(0.45, 0.3, 1.75), segments=64, ring_count=32)
    moon = bpy.context.active_object
    add(moon, star)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.36, location=(0.62, 0.12, 1.85), segments=64, ring_count=32)
    cutter = bpy.context.active_object
    boo = moon.modifiers.new("croissant", "BOOLEAN")
    boo.operation, boo.object = "DIFFERENCE", cutter
    cutter.hide_render = True
    cutter.hide_viewport = True
    light("AREA", (-1.5, -2.5, 3.5), 500, 4, rot=(math.radians(40), 0, math.radians(-30)), color=(1, 0.96, 0.9))
    light("AREA", (2, -1.5, 1), 150, 3, rot=(math.radians(70), 0, math.radians(55)), color=(0.85, 0.9, 1))
    if variant == "cover":
        camera((0, -4.4, 1.2), (0, 0, 1.05), lens=40, fstop=4)
    else:
        camera((-1, -3.4, 1.8), (0.35, 0.2, 1.6), lens=65, fstop=2)
    render(f"bapteme-{variant}.jpg")


import sys

only = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
for fn in (wedding, birthday, baptism):
    if only and fn.__name__ not in only:
        continue
    for v in ("cover", "galerie"):
        fn(v)
