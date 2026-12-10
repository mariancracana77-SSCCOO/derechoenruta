import sys, math, random
sys.path.insert(0, "/root/.claude/skills/synced/69f92958-ea90-4e99-bc00-1214872ee39c_03945099-6b25-4f0b-8285-3887ce4f06a1/blender-pro/scripts")
from base import *
import bpy
PIEZA = sys.argv[sys.argv.index("--")+1]
MUESTRAS = int(sys.argv[sys.argv.index("--")+2]) if len(sys.argv) > sys.argv.index("--")+2 else 64
OUT = "/tmp/claude-0/s/236908117294/scratchpad/bl2/salida/"
def pintura(nombre, color, rug=0.32, metal=0.0, capa=0.6):
    m = material(nombre, color, rug, metal)
    b = m.node_tree.nodes.get("Principled BSDF")
    for k in ("Coat Weight", "Clearcoat"):
        if k in b.inputs: b.inputs[k].default_value = capa
    return m
def ortho_arriba(ancho_m, centro=(0, 0, 0), alto_cam=30):
    bpy.ops.object.camera_add(location=(centro[0], centro[1], alto_cam))
    c = bpy.context.object; c.data.type = "ORTHO"; c.data.ortho_scale = ancho_m
    c.rotation_euler = (0, 0, 0); bpy.context.scene.camera = c; return c
def cielo_estudio(f=1.0):
    cielo_fisico(elevacion_sol=55, giro_sol=30, fuerza=f)

if PIEZA == "camion":
    # camión europeo genérico (cabina plana), visto desde arriba; el morro mira hacia abajo (-Y)
    escena_nueva(360, 1600, MUESTRAS)
    w = bpy.context.scene.world; w.use_nodes = True
    bg = w.node_tree.nodes.get("Background") or w.node_tree.nodes.new("ShaderNodeBackground")
    bg.inputs[0].default_value = (0.05, 0.07, 0.12, 1); bg.inputs[1].default_value = 0.6
    out = w.node_tree.nodes.get("World Output") or w.node_tree.nodes.new("ShaderNodeOutputWorld")
    w.node_tree.links.new(bg.outputs[0], out.inputs[0])
    bpy.context.scene.render.film_transparent = True
    azul = pintura("CabinaAzul", (0.012, 0.05, 0.32), 0.28, 0.25, 0.6)
    crema = pintura("Crema", (0.78, 0.7, 0.5), 0.3, 0.1, 0.5)
    granate = pintura("AzulOscuro", (0.008, 0.045, 0.2), 0.3, 0.2, 0.5)
    celeste = pintura("Celeste", (0.3, 0.55, 0.8), 0.3, 0.1, 0.5)
    techo_r = material("TechoLona", (0.62, 0.64, 0.66), 0.6)
    blanco = mat_lona = material("Lona", (0.012, 0.06, 0.24), 0.55)
    gris = material("Gris", (0.12, 0.13, 0.15), 0.6)
    negro = material("Negro", (0.02, 0.02, 0.025), 0.5)
    cristal = material("Cristal", (0.02, 0.03, 0.05), 0.05, transmision=0.0)
    cromo = material("Cromo", (0.8, 0.8, 0.82), 0.15, 1.0)
    faro = material("Faro", (1, .95, .8), 0.2, emision=(1, .93, .75), fuerza_emision=25)
    naranja = material("Galibo", (1, .5, .1), 0.3, emision=(1, .45, .08), fuerza_emision=8)
    # remolque 13,6 m (y de +0.6 a +14.2), techo con nervios
    caja("Remolque", (2.55, 13.6, 2.9), (0, 7.4, 1.1), blanco, bisel=0.06)
    for i in range(12):
        caja(f"Nervio{i}", (1.6, 0.08, 0.05), (0, 1.4 + i*1.1, 4.03), material("NervioM", (0.45, 0.47, 0.5), 0.5), bisel=0.01)
    for lado in (-1, 1):
        caja(f"Riel{lado}", (0.1, 13.5, 0.08), (lado*1.24, 7.4, 3.99), cromo_r := material("Riel", (0.7, 0.72, 0.75), 0.25, 1.0))
        caja(f"Franja{lado}", (0.06, 13.4, 0.5), (lado*1.29, 7.4, 3.0), celeste)
    for lado in (-1, 1):
        pass
    caja("TechoRemolque", (1.6, 13.4, 0.03), (0, 7.4, 4.0), techo_r)
    for i in range(2):
        caja(f"Galibo{i}", (0.08, 0.15, 0.06), ((-1, 1)[i]*1.24, 14.1, 4.0), naranja)
    # chasis y quinta rueda entre cabina y remolque
    caja("Chasis", (0.9, 3.2, 0.3), (0, -0.6, 0.9), gris)
    # cabina (y de -3.9 a -1.6), techo alto con deflector
    caja("Cabina", (2.48, 2.3, 2.9), (0, -2.75, 0.8), azul, bisel=0.12)
    caja("Techo", (2.3, 1.9, 0.5), (0, -2.55, 3.6), crema, bisel=0.18)
    caja("FrenteCrema", (2.4, 0.1, 1.2), (0, -3.88, 2.0), crema, bisel=0.04)
    caja("Rejilla", (1.3, 0.08, 1.0), (0, -3.92, 0.55), crema, bisel=0.03)
    caja("Deflector", (2.2, 0.5, 0.25), (0, -3.5, 3.65), crema, bisel=0.1)
    caja("Escotilla", (0.7, 0.7, 0.05), (0, -2.45, 4.1), material("EscM", (0.05, 0.08, 0.15), 0.2), bisel=0.03)
    caja("Parabrisas", (2.3, 0.08, 1.1), (0, -3.92, 2.2), cristal, bisel=0.03)
    caja("Visera", (2.35, 0.35, 0.08), (0, -3.95, 3.35), negro, bisel=0.02)
    for x in (-0.8, -0.3, 0.3, 0.8):
        caja(f"Luz{x}", (0.22, 0.08, 0.06), (x, -3.95, 3.43), faro)
    # espejos
    for lado in (-1, 1):
        caja(f"Brazo{lado}", (0.45, 0.06, 0.06), (lado*1.42, -3.7, 2.6), negro)
        caja(f"Espejo{lado}", (0.12, 0.28, 0.55), (lado*1.66, -3.7, 2.1), negro, bisel=0.03)
        caja(f"Faro{lado}", (0.45, 0.06, 0.18), (lado*0.85, -3.92, 0.8), faro)
        caja(f"Escalon{lado}", (0.12, 0.6, 0.6), (lado*1.27, -3.2, 0.4), cromo)
    caja("Parachoques", (2.5, 0.25, 0.4), (0, -3.95, 0.45), gris, bisel=0.05)
    luz("AREA", (12, -4, 9), 1800, (1, .96, .9), tam=5, apunta=(0, 4, 1))
    luz("AREA", (-8, 10, 12), 200, (.7, .8, 1), tam=10, apunta=(0, 4, 0))
    exposicion(0.0)
    c = ortho_arriba(21.0, centro=(0, 5.3 - 30*math.tan(math.radians(14))))
    c.rotation_euler = (math.radians(14), 0, 0)
    render(OUT + "camion-arriba.png", calidad_webp=85)

elif PIEZA in ("candado", "candado-arco"):
    escena_nueva(520, 600, MUESTRAS); cielo_estudio(0.12); exposicion(-0.4)
    bpy.context.scene.render.film_transparent = True
    azul = pintura("Azul", (0.01, 0.11, 0.42), 0.25, 0.5, 0.6)
    acero = material("Acero", (0.85, 0.87, 0.9), 0.12, 1.0)
    if PIEZA == "candado":
        caja("Cuerpo", (2.2, 0.9, 1.8), (0, 0, 0.0), azul, bisel=0.28)
        # escudo en relieve
        bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.38, depth=0.08, location=(0, -0.47, 1.0), rotation=(math.pi/2, 0, 0))
        e = bpy.context.object; e.data.materials.append(acero)
        cilindro("Bombin", 0.13, 0.1, (0, -0.47, 0.45), acero, giro=(90, 0, 0))
    else:
        bpy.ops.mesh.primitive_torus_add(major_radius=0.72, minor_radius=0.16, location=(0, 0, 1.8), rotation=(math.pi/2, 0, 0))
        t = bpy.context.object; t.data.materials.append(acero)
        for x in (-0.72, 0.72): cilindro(f"Pata{x}", 0.16, 0.9, (x, 0, 1.35), acero)
        # el cuerpo tapa la parte de abajo: aquí solo el arco (se recorta con una caja invisible al render)
    luz("AREA", (3, -5, 5), 900, (1, .97, .92), tam=4, apunta=(0, 0, 1))
    luz("AREA", (-4, -2, 3), 400, (.6, .8, 1), tam=4, apunta=(0, 0, 1))
    luz("AREA", (0, 4, 4), 500, (.5, .85, 1), tam=3, apunta=(0, 0, 1))
    camara((0, -9, 1.4), (0, 0, 1.25), focal=70)
    render(OUT + PIEZA + ".png", calidad_webp=85)

elif PIEZA == "hito":
    escena_nueva(240, 380, MUESTRAS); cielo_estudio(0.12); exposicion(-0.3)
    bpy.context.scene.render.film_transparent = True
    blanco = material("Blanco", (0.9, 0.9, 0.88), 0.55)
    rojo = pintura("Rojo", (0.5, 0.015, 0.01), 0.4, 0.0, 0.2)
    # hito: prisma redondeado arriba (40 x 20 x 90 cm)
    caja("Cuerpo", (0.42, 0.2, 0.62), (0, 0, 0.0), blanco, bisel=0.0)
    cilindro("Copa", 0.21, 0.19, (0, 0, 0.62), rojo, giro=(90, 0, 0), lados=48)
    caja("Banda", (0.42, 0.2, 0.1), (0, 0, 0.55), rojo, bisel=0.005)
    caja("Refl", (0.08, 0.01, 0.12), (0, -0.105, 0.64), material("ReflH", (1, .6, .1), 0.3, emision=(1, .55, .1), fuerza_emision=3))
    luz("AREA", (1.5, -2.5, 2), 300, (1, .96, .9), tam=2, apunta=(0, 0, .4))
    luz("AREA", (-2, -1, 1), 80, (.6, .75, 1), tam=2, apunta=(0, 0, .4))
    camara((0.9, -2.6, 0.75), (0, 0, 0.45), focal=50)
    render(OUT + "hito.png", calidad_webp=85)
