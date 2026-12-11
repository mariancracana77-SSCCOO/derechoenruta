"""Camión nuevo: tractora de nueva generación (cabina alta, morro redondeado) y semirremolque de lona azul.
Sin marcas ni rótulos. Medidas reales en metros. Frente del camión en y = 0, hacia atrás y negativo.
Uso: VISTA=tres|lado|atras|arriba|frente ANCHO=1600 MUESTRAS=96 python3.13 camion2.py
"""
import sys, os, math
sys.path.insert(0, "/root/.claude/skills/synced/69f92958-ea90-4e99-bc00-1214872ee39c_03945099-6b25-4f0b-8285-3887ce4f06a1/blender-pro/scripts")
from base import *
import bpy, bmesh
from mathutils import Vector

DIR = "/tmp/claude-0/s/236908117294/scratchpad/bl3/"
SAL = "/tmp/claude-0/s/236908117294/scratchpad/bl4/sal/"
VISTA = os.environ.get("VISTA", "tres")
ANCHO = int(os.environ.get("ANCHO", 1400))
MUESTRAS = int(os.environ.get("MUESTRAS", 64))
ALTO = int(ANCHO * float(os.environ.get("PROP", 0.5625)))

escena_nueva(ANCHO, ALTO, MUESTRAS)
sc = bpy.context.scene
sc.cycles.max_bounces = 6
sc.render.film_transparent = True
cielo_hdri(DIR + "cielos/kloppenheim_06_puresky_1k.hdr", fuerza=0.9, giro=250)
exposicion(0.1)
luz("SUN", (0, 0, 50), 4.0, (1, .95, .88), nombre="Sol")
sol = bpy.data.objects["Sol"]
sol.rotation_euler = (math.radians(52), 0, math.radians(float(os.environ.get("SOL_Z", 35))))
sol.data.angle = math.radians(3)


# ---------------- Materiales ----------------
def pintura(nombre, color, rug=.3, metal=.0, capa=.8):
    mm = material(nombre, color, rug, metal)
    bb = mm.node_tree.nodes.get("Principled BSDF")
    for k in ("Coat Weight", "Clearcoat"):
        if k in bb.inputs: bb.inputs[k].default_value = capa
    return mm


AZUL = pintura("Azul cabina", (0.006, 0.020, 0.15), .28, .3)
CREMA = pintura("Crema", (0.80, 0.70, 0.46), .32, .0)
AZUL2 = pintura("Azul oscuro", (0.006, 0.02, 0.15), .35, .2)
LONA = material("Lona", (0.006, 0.022, 0.16), .45)
LONA2 = material("Cincha", (0.012, 0.04, 0.22), .55)
NEGRO = material("Plastico negro", (0.018, 0.019, 0.022), .55)
GOMA = material("Goma", (0.022, 0.022, 0.024), .82)
CRISTAL = pintura("Cristal", (0.01, 0.014, 0.02), .04, .0, 1.0)
ALU = material("Aluminio", (0.72, 0.74, 0.76), .32, 1.0)
ACERO = material("Acero", (0.5, 0.52, 0.55), .4, 1.0)
CROMO = material("Cromo", (0.85, 0.86, 0.88), .12, 1.0)
GRIS = material("Chasis", (0.06, 0.065, 0.07), .6)
BLANCO = material("Blanco", (0.82, 0.83, 0.84), .4)
FARO = material("Faro", (1, 1, 1), .1, emision=(1, .97, .9), fuerza_emision=3.5)
AMBAR = material("Ambar", (1, .45, .05), .3, emision=(1, .42, .04), fuerza_emision=1.6)
ROJO = material("Piloto", (.7, .02, .02), .3, emision=(1, .05, .03), fuerza_emision=1.4)
REFLEJ = material("Reflectante", (.9, .75, .05), .35)

def dos_tonos():
    """Crema arriba y azul abajo; en el lateral la línea sube en diagonal hacia atrás, como en la flota real."""
    mm = pintura("Cabina dos tonos", (0.006, 0.020, 0.15), .28, .15)
    n, l = mm.node_tree.nodes, mm.node_tree.links
    b = n.get("Principled BSDF")
    co = n.new("ShaderNodeTexCoord"); sep = n.new("ShaderNodeSeparateXYZ"); l.new(co.outputs["Object"], sep.inputs[0])
    def mate(op, a, bb):
        m = n.new("ShaderNodeMath"); m.operation = op
        for i, v in enumerate((a, bb)):
            if isinstance(v, (int, float)): m.inputs[i].default_value = v
            else: l.new(v, m.inputs[i])
        return m.outputs[0]
    atras = mate("MAXIMUM", mate("SUBTRACT", mate("MULTIPLY", sep.outputs["Y"], -1.0), 1.05), 0.0)
    linea = mate("ADD", mate("MULTIPLY", atras, 1.35), 1.80)
    crema = mate("GREATER_THAN", sep.outputs["Z"], linea)
    mix = n.new("ShaderNodeMix"); mix.data_type = "RGBA"
    l.new(crema, mix.inputs["Factor"])
    mix.inputs["A"].default_value = (0.006, 0.020, 0.15, 1); mix.inputs["B"].default_value = (0.80, 0.70, 0.46, 1)
    negro = mate("MULTIPLY", mate("GREATER_THAN", sep.outputs["Z"], 1.925), mate("MULTIPLY", mate("LESS_THAN", sep.outputs["Z"], 3.03), mate("GREATER_THAN", sep.outputs["Y"], -0.40)))
    mix2 = n.new("ShaderNodeMix"); mix2.data_type = "RGBA"
    l.new(negro, mix2.inputs["Factor"]); l.new(mix.outputs["Result"], mix2.inputs["A"]); mix2.inputs["B"].default_value = (0.012, 0.012, 0.014, 1)
    l.new(mix2.outputs["Result"], b.inputs["Base Color"])
    return mm


DOS = dos_tonos()
OBJ = []


def _fin(o, mat, nombre):
    o.name = nombre
    if mat: o.data.materials.append(mat)
    OBJ.append(o)
    return o


def suaviza(bm, angulo=35):
    for f in bm.faces: f.smooth = True
    lim = math.radians(angulo)
    for e in bm.edges:
        if len(e.link_faces) == 2 and e.calc_face_angle(0) > lim: e.smooth = False


def perfil(nombre, pts, x0, x1, mat, bisel=0.0, seg=4, filtro=None):
    """Polígono en el plano YZ (lista de (y, z)) estirado de x0 a x1. bisel redondea los cantos del contorno."""
    if x0 > x1: x0, x1 = x1, x0
    bm = bmesh.new()
    a = [bm.verts.new((x0, y, z)) for y, z in pts]
    b = [bm.verts.new((x1, y, z)) for y, z in pts]
    bm.faces.new(a); bm.faces.new(list(reversed(b)))
    n = len(pts)
    for i in range(n):
        bm.faces.new((a[i], b[i], b[(i + 1) % n], a[(i + 1) % n]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if bisel:
        cantos = [e for e in bm.edges if abs(e.verts[0].co.x - e.verts[1].co.x) < 1e-6]
        if filtro:
            cantos = [e for e in cantos if filtro((e.verts[0].co + e.verts[1].co) / 2)]
        bmesh.ops.bevel(bm, geom=cantos, offset=bisel, segments=seg, profile=0.5, affect="EDGES")
    suaviza(bm)
    me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nombre, me); sc.collection.objects.link(o)
    return _fin(o, mat, nombre)


def losa(nombre, a, b, x0, x1, grosor, mat, bisel=0.0):
    """Placa entre los puntos a y b (y, z), de x0 a x1, con grosor hacia fuera (normal a la izquierda de a->b)."""
    dy, dz = b[0] - a[0], b[1] - a[1]
    L = math.hypot(dy, dz); ny, nz = -dz / L * grosor, dy / L * grosor
    return perfil(nombre, [a, b, (b[0] + ny, b[1] + nz), (a[0] + ny, a[1] + nz)], x0, x1, mat, bisel, 2)


def bloque(nombre, x, y, z, mat, bisel=0.0):
    """Caja por rangos: x = (x0, x1), y = (y0, y1), z = (z0, z1)."""
    o = caja(nombre, (abs(x[1] - x[0]), abs(y[1] - y[0]), abs(z[1] - z[0])),
             ((x[0] + x[1]) / 2, (y[0] + y[1]) / 2, min(z)), mat, bisel)
    OBJ.append(o)
    return o


def cil(nombre, r, ancho, centro, mat, bisel=0.0, lados=48, eje="X"):
    rot = (0, math.pi / 2, 0) if eje == "X" else ((math.pi / 2, 0, 0) if eje == "Y" else (0, 0, 0))
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=ancho, location=centro, rotation=rot, vertices=lados)
    o = bpy.context.active_object
    bpy.ops.object.shade_smooth()
    try: o.data.set_sharp_from_angle(angle=math.radians(40))
    except Exception: pass
    if bisel:
        m = o.modifiers.new("Bisel", "BEVEL"); m.width = bisel; m.segments = 4; m.limit_method = "ANGLE"
    return _fin(o, mat, nombre)


def prisma(nombre, pts, y0, y1, mat):
    """Polígono en el plano XZ (lista de (x, z)) estirado de y0 a y1 (para piezas del frontal)."""
    bm = bmesh.new()
    a = [bm.verts.new((x, y0, z)) for x, z in pts]; b = [bm.verts.new((x, y1, z)) for x, z in pts]
    bm.faces.new(a); bm.faces.new(list(reversed(b)))
    for i in range(len(pts)):
        bm.faces.new((a[i], b[i], b[(i + 1) % len(pts)], a[(i + 1) % len(pts)]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nombre, me); sc.collection.objects.link(o)
    return _fin(o, mat, nombre)


def arco(cy, cz, r, a0, a1, n=14):
    return [(cy + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


# ---------------- Ruedas ----------------
def rueda(nombre, y, lado, radio=0.52, ancho=0.32, gemela=False, hundida=False, x_ext=1.25):
    """lado = +1 derecha, -1 izquierda. x_ext = cara exterior del neumático."""
    total = ancho * 2 + 0.03 if gemela else ancho
    xc = lado * (x_ext - total / 2)
    if gemela:
        for k in (-1, 1):
            cil(nombre + " goma", radio, ancho, (xc + k * (ancho + .03) / 2, y, radio), GOMA, .045, 56)
    else:
        cil(nombre + " goma", radio, ancho, (xc, y, radio), GOMA, .05, 56)
    cara = lado * x_ext
    fondo = .11 if hundida else .035
    # llanta: aro, plato y buje
    cil(nombre + " aro", radio * .6, .05, (cara - lado * .012, y, radio), ALU, .012)
    cil(nombre + " hueco", radio * .54, .06, (cara - lado * (fondo * .5), y, radio), GRIS)
    cil(nombre + " plato", radio * .52, .03, (cara - lado * fondo, y, radio), ALU, .008)
    if hundida:
        cil(nombre + " buje", radio * .2, .12, (cara - lado * (fondo - .03), y, radio), ACERO, .02)
    else:
        cil(nombre + " buje", radio * .23, .14, (cara + lado * .03, y, radio), ALU, .03)
    for i in range(10):
        a = math.radians(36 * i + 18)
        cil(nombre + " tuerca", .018, .03, (cara - lado * (fondo - .02), y + math.cos(a) * radio * .34, radio + math.sin(a) * radio * .34), CROMO, 0, 8)
    # agujeros de ventilación del plato
    for i in range(10 if not hundida else 0):
        a = math.radians(36 * i)
        cil(nombre + " ojo", .028, .04, (cara - lado * fondo, y + math.cos(a) * radio * .44, radio + math.sin(a) * radio * .44), GRIS, 0, 12)


# ---------------- Tractora ----------------
EJE1, EJE2 = -1.38, -5.15       # eje delantero y eje motriz
R = 0.52
FIN_CAB = -2.42
TECHO = 3.93


def cabina():
    # silueta lateral: morro algo salido, parabrisas casi de pie, frente del techo alto y redondo (cabina alta de nueva generación)
    sil = [(0.0, 0.60), (0.07, 1.15), (0.06, 1.86), (-0.12, 2.97), (-0.22, 3.38), (-0.44, 3.70), (-0.85, 3.88), (-1.5, TECHO), (FIN_CAB, TECHO),
           (FIN_CAB, 0.60)]
    cab = perfil("Cabina", sil, -1.25, 1.25, DOS, bisel=0.20, seg=8)
    corta = cil("Corta paso", 0.69, 3.0, (0, EJE1, R), None, 0, 64)
    corta.hide_render = True; corta.display_type = "WIRE"
    bo = cab.modifiers.new("Paso", "BOOLEAN"); bo.operation = "DIFFERENCE"; bo.object = corta; bo.solver = "EXACT"
    # parabrisas (el marco y los montantes negros los pinta el material de la cabina)
    losa("Parabrisas", (0.046, 1.965), (-0.106, 2.90), -1.06, 1.06, .016, CRISTAL, .006)
    perfil("Visera", [(-0.13, 2.98), (0.13, 3.0), (0.15, 3.05), (-0.15, 3.13)], -1.17, 1.17, NEGRO, .02, 3)
    for x in (-.62, -.02, .58):
        losa("Limpia", (0.064, 1.94), (0.02, 2.21), x, x + .022, .018, NEGRO)
    # calandra grande en trapecio (más ancha arriba) con marco cromado en U, lamas y placa lisa donde iría la marca
    hw = lambda z: 0.80 + 0.19 * (z - 0.70) / 1.06
    prisma("Calandra", [(-hw(.70), .70), (hw(.70), .70), (hw(1.76), 1.76), (-hw(1.76), 1.76)], 0.05, 0.088, NEGRO)
    for i in range(6):
        z = 0.80 + i * .112
        bloque("Lama", (-hw(z) + .08, hw(z) - .08), (0.086, 0.108), (z, z + .05), GRIS, .008)
        bloque("Lama cromo", (-hw(z) + .08, hw(z) - .08), (0.106, 0.114), (z + .032, z + .05), CROMO, .003)
    bloque("Placa marca", (-hw(1.5) + .09, hw(1.5) - .09), (0.086, 0.116), (1.475, 1.635), ALU, .012)
    for s in (-1, 1):
        prisma("Marco cromo lado", [(s * (hw(.70) - .065), .70), (s * hw(.70), .70), (s * hw(1.70), 1.70), (s * (hw(1.70) - .065), 1.70)], 0.086, 0.12, CROMO)
        bloque("Esquina cromo", (s * .30, s * hw(1.70)), (0.086, 0.118), (1.655, 1.70), CROMO, .006)
    bloque("Marco cromo bajo", (-hw(.70), hw(.70)), (0.086, 0.12), (0.70, 0.765), CROMO, .012)
    # parachoques y faldón
    perfil("Parachoques", [(0.0, 0.50), (0.10, 0.52), (0.118, 0.69), (0.04, 0.71)], -1.24, 1.24, AZUL, .03, 3)
    perfil("Faldon", [(-0.3, 0.28), (0.08, 0.28), (0.10, 0.52), (-0.3, 0.52)], -1.22, 1.22, AZUL2, .03, 3)
    bloque("Toma baja", (-.72, .72), (0.092, 0.11), (0.33, 0.45), NEGRO, .01)
    bloque("Matricula", (-.26, .26), (0.116, 0.128), (0.545, 0.655), BLANCO, .005)
    for s in (-1, 1):
        # faros en las esquinas bajas, con la luz de día en L
        bloque("Optica", (s * .88, s * 1.15), (0.07, 0.108), (0.745, 0.985), CRISTAL, .035)
        bloque("Led dia", (s * .90, s * 1.13), (0.104, 0.114), (0.945, 0.968), FARO, .004)
        bloque("Led dia v", (s * 1.105, s * 1.13), (0.104, 0.114), (0.77, 0.968), FARO, .004)
        cil("Lente", .05, .02, (s * .98, 0.108, 0.845), FARO, .004, 20, eje="Y")
        bloque("Antiniebla", (s * .90, s * 1.10), (0.10, 0.113), (0.56, 0.63), FARO, .012)
        losa("Luz techo", (-0.232, 3.41), (-0.385, 3.63), s * .52, s * 1.0, .014, CRISTAL, .008)
        bloque("Led techo", (s * .58, s * .94), (-0.335, -0.29), (3.49, 3.55), FARO, .01)
        perfil("Moldura paso", arco(EJE1, R, 0.775, 4, 176, 20) + list(reversed(arco(EJE1, R, 0.69, 4, 176, 20))), s * 1.243, s * 1.262, NEGRO, 0)
        x = s * 1.25
        # ventanilla, marco, puerta (juntas), tirador
        vent = [(-0.26, 1.90), (-0.46, 2.88), (-1.36, 2.88), (-1.36, 2.02), (-0.78, 2.02), (-0.58, 1.90)]
        perfil("Ventanilla", vent, x - s * .004, x + s * .012, CRISTAL, 0)
        marco = [(-0.22, 1.85), (-0.43, 2.93), (-1.41, 2.93), (-1.41, 1.97), (-0.76, 1.97), (-0.56, 1.85)]
        perfil("Marco ventanilla", marco, x - s * .006, x + s * .006, NEGRO, 0)
        for (ya, za, yb, zb) in ((-1.47, 0.98, -1.47, 3.0), (-0.20, 1.02, -0.20, 1.85), (-1.47, 3.0, -0.46, 3.0)):
            perfil("Junta puerta", [(ya - .008, za), (yb - .008, zb), (yb + .008, zb + .001), (ya + .008, za + .001)] if ya == yb else
                   [(ya, za - .008), (yb, zb - .008), (yb, zb + .008), (ya, za + .008)], x - s * .003, x + s * .004, NEGRO, 0)
        bloque("Tirador", (x - s * .005, x + s * .022), (-1.40, -1.22), (1.62, 1.68), NEGRO, .008)
        # ventanilla trasera pequeña de la litera
        perfil("Ojo litera", [(-1.70, 2.25), (-1.70, 2.75), (-2.15, 2.75), (-2.15, 2.25)], x - s * .004, x + s * .01, CRISTAL, .0)
        # peldaños delante de la rueda
        bloque("Hueco peldanos", (x - s * .05, x + s * .006), (-0.66, -0.16), (0.66, 1.22), NEGRO, .01)
        for z in (0.72, 0.98):
            bloque("Peldano", (x - s * .10, x + s * .03), (-0.64, -0.18), (z, z + .035), ALU, .008)
        # deflector de esquina y retrovisores
        bloque("Brazo espejo", (x - s * .02, x + s * .2), (-0.10, -0.06), (2.9, 2.95), NEGRO, .01)
        bloque("Brazo espejo b", (x - s * .02, x + s * .2), (-0.10, -0.06), (2.02, 2.07), NEGRO, .01)
        perfil("Espejo", [(-0.03, 2.16), (-0.045, 2.80), (-0.10, 2.86), (-0.135, 2.80), (-0.13, 2.16), (-0.08, 2.10)], x + s * .14, x + s * .30, NEGRO, .03, 3)
        bloque("Luna espejo", (x + s * .155, x + s * .29), (-0.139, -0.128), (2.19, 2.78), CROMO, .005)
        # carenado lateral tras la cabina y faldón entre ejes
        perfil("Carenado", [(FIN_CAB, 1.0), (FIN_CAB, TECHO - .04), (FIN_CAB - .50, TECHO + .02), (FIN_CAB - .50, 1.0)], x - s * .05, x - s * .01, AZUL, .0)
        perfil("Faldon lateral", [(-2.10, 0.42), (-2.10, 0.98), (-4.30, 0.98), (-4.30, 0.42)], x - s * .05, x - s * .005, AZUL, .012, 2)
        bloque("Luz galibo", (s * .95, s * 1.05), (-0.60, -0.56), (3.76, 3.80), AMBAR, .004)
        # aleta delantera negra dentro del paso de rueda
        perfil("Aleta", arco(EJE1, R, 0.70, 0, 180, 16) + list(reversed(arco(EJE1, R, 0.66, 0, 180, 16))), x - s * .42, x - s * .01, NEGRO, 0)
    # deflector de techo
    perfil("Deflector techo", [(-1.5, TECHO - .02), (FIN_CAB - .05, TECHO + .07), (FIN_CAB - .05, TECHO - .02)], -1.15, 1.15, CREMA, .03, 3)



def chasis_tractora():
    bloque("Motor", (-1.05, 1.05), (-2.3, -0.25), (0.45, 1.3), GRIS)
    for s in (-1, 1):
        bloque("Larguero", (s * .38, s * .47), (-6.15, -0.4), (0.72, 0.98), GRIS, .01)
    bloque("Travesano", (-.47, .47), (-6.15, -6.05), (0.72, 0.98), GRIS, .01)
    # depósitos detrás del faldón (asoman por abajo) y escape
    cil("Deposito", .33, 1.5, (0, 0, 0), ALU, .04, 40, eje="Y").location = (0.88, -3.2, 0.72)
    cil("Deposito adblue", .30, .7, (0, 0, 0), NEGRO, .04, 40, eje="Y").location = (-0.90, -2.8, 0.72)
    bloque("Baterias", (-1.2, -.62), (-4.2, -3.3), (0.45, 0.98), GRIS, .02)
    # quinta rueda
    bloque("Placa quinta", (-.5, .5), (-5.35, -4.45), (0.98, 1.06), GRIS, .02)
    cil("Quinta rueda", .48, .07, (0, -4.9, 1.10), ACERO, .015, 40, eje="Z")
    # pared trasera de cabina: conexiones
    bloque("Torre conexiones", (-.25, .25), (FIN_CAB - .12, FIN_CAB), (1.0, 2.0), GRIS, .02)
    for s in (-1, 1):
        # guardabarros traseros en tres piezas
        g = arco(EJE2, R, 0.62, 12, 168, 18) + list(reversed(arco(EJE2, R, 0.585, 12, 168, 18)))
        perfil("Guardabarros", g, s * .58, s * 1.26, NEGRO, 0)
        bloque("Faldilla", (s * .60, s * 1.25), (EJE2 - .64, EJE2 - .62), (0.22, 0.66), GOMA)
        bloque("Piloto tractora", (s * .60, s * 1.0), (-6.18, -6.15), (0.80, 0.92), ROJO, .01)
        rueda("Rueda del", EJE1, s, R, .315)
        rueda("Rueda motriz", EJE2, s, R, .30, gemela=True, hundida=True)


# ---------------- Semirremolque ----------------
Y0 = -3.20          # frente del remolque
LARGO = 13.6
Y1 = Y0 - LARGO
SUELO = 1.18
ALTO_T = 4.0
EJES_R = (Y1 + 4.42, Y1 + 3.11, Y1 + 1.80)
RR = 0.535


def remolque():
    A = 1.275
    # caja de lona: laterales azules con ligera caída, techo y frentes
    bloque("Lona", (-A + .02, A - .02), (Y1 + .06, Y0 - .06), (SUELO + .16, ALTO_T - .10), LONA, .01)
    bloque("Techo", (-A, A), (Y1, Y0), (ALTO_T - .10, ALTO_T), BLANCO, .03)
    bloque("Larguero sup", (-A, A), (Y1, Y0), (ALTO_T - .22, ALTO_T - .10), ALU, .01)
    bloque("Bastidor", (-A, A), (Y1, Y0), (SUELO, SUELO + .16), ALU, .012)
    bloque("Frontal", (-A, A), (Y0 - .07, Y0), (SUELO, ALTO_T), AZUL2, .02)
    for s in (-1, 1):
        bloque("Pilar del", (s * (A - .09), s * A), (Y0 - .10, Y0), (SUELO, ALTO_T), ALU, .015)
        bloque("Pilar tras", (s * (A - .09), s * A), (Y1, Y1 + .10), (SUELO, ALTO_T), ALU, .015)
        # cinchas verticales con hebilla y pliegues de la lona
        n = 22
        for i in range(n):
            y = Y0 - .42 - i * (LARGO - .84) / (n - 1)
            bloque("Cincha", (s * (A - .022), s * (A - .012)), (y - .022, y + .022), (SUELO + .10, ALTO_T - .24), LONA2)
            bloque("Hebilla", (s * (A - .02), s * (A + .004)), (y - .03, y + .03), (SUELO + .09, SUELO + .20), ACERO, .004)
        bloque("Linea blanca", (s * (A - .018), s * (A - .008)), (Y1 + .3, Y0 - .3), (SUELO + .30, SUELO + .33), BLANCO)
        # cinta reflectante de contorno y luces laterales
        bloque("Contorno", (s * (A - .002), s * (A + .003)), (Y1 + .2, Y0 - .2), (SUELO + .055, SUELO + .105), REFLEJ)
        for i in range(6):
            y = Y0 - 1.0 - i * 2.3
            bloque("Luz lateral", (s * (A - .002), s * (A + .008)), (y - .05, y + .05), (SUELO + .02, SUELO + .05), AMBAR)
        # protección lateral (dos barras) y cajón de palés
        for z in (0.52, 0.80):
            bloque("Barra lateral", (s * (A - .06), s * (A - .02)), (EJES_R[0] + .75, Y0 - 3.1), (z, z + .12), ALU, .01)
        for y in (EJES_R[0] + 1.0, Y0 - 3.4, (EJES_R[0] + Y0) / 2 - 1.0):
            bloque("Soporte barra", (s * (A - .1), s * (A - .06)), (y - .03, y + .03), (0.50, SUELO), GRIS)
        # guardabarros de los tres ejes
        for e in EJES_R:
            g = arco(e, RR, 0.62, 20, 160, 14) + list(reversed(arco(e, RR, 0.59, 20, 160, 14)))
            perfil("Guardabarros rem", g, s * .80, s * 1.27, NEGRO, 0)
            rueda("Rueda rem", e, s, RR, .385, x_ext=1.27)
        bloque("Faldilla rem", (s * .82, s * 1.26), (EJES_R[2] - .66, EJES_R[2] - .64), (0.2, 0.7), GOMA)
        # patas de apoyo
        bloque("Pata", (s * .78, s * .90), (Y0 - 2.55, Y0 - 2.43), (0.32, SUELO), ACERO, .01)
        bloque("Zapata", (s * .70, s * .98), (Y0 - 2.63, Y0 - 2.35), (0.27, 0.32), ACERO, .01)
        # largueros del chasis
        bloque("Larguero rem", (s * .50, s * .62), (Y1 + .25, Y0 - 1.0), (0.86, SUELO), GRIS, .01)
        # trasera: pilotos
        bloque("Piloto", (s * .72, s * 1.2), (Y1 - .035, Y1), (0.86, 1.0), ROJO, .012)
        bloque("Piloto ambar", (s * 1.0, s * 1.2), (Y1 - .037, Y1), (0.88, 0.98), AMBAR, .01)
        bloque("Galibo tras", (s * 1.12, s * 1.24), (Y1 - .02, Y1), (ALTO_T - .09, ALTO_T - .04), ROJO, .005)
    bloque("Cajon pales", (-1.15, 1.15), (EJES_R[0] + 1.3, EJES_R[0] + 3.6), (0.50, 0.92), GRIS, .02)
    bloque("Ejes", (-1.0, 1.0), (EJES_R[2] - .1, EJES_R[0] + .1), (0.42, 0.62), GRIS)
    # puertas traseras
    bloque("Puertas", (-A + .09, A - .09), (Y1 - .02, Y1 + .04), (SUELO + .04, ALTO_T - .12), AZUL2, .01)
    bloque("Junta puertas", (-.008, .008), (Y1 - .026, Y1), (SUELO + .04, ALTO_T - .12), NEGRO)
    for x in (-.85, -.32, .32, .85):
        cil("Falleba", .018, ALTO_T - SUELO - .12, (x, Y1 - .045, (SUELO + ALTO_T) / 2 - .02), ACERO, 0, 12, eje="Z")
        bloque("Maneta", (x - .02, x + .16), (Y1 - .07, Y1 - .05), (1.9, 1.94), ACERO, .005)
        for z in (SUELO + .1, ALTO_T - .2):
            bloque("Cierre", (x - .05, x + .05), (Y1 - .06, Y1 - .02), (z, z + .06), ACERO, .008)
    for s in (-1, 1):
        for z in (1.6, 2.3, 3.0, 3.6):
            bloque("Bisagra", (s * (A - .2), s * (A - .02)), (Y1 - .035, Y1 - .01), (z, z + .05), ACERO, .005)
    bloque("Contorno tras", (-A + .1, A - .1), (Y1 - .024, Y1 - .018), (SUELO + .05, SUELO + .1), REFLEJ)
    # barra antiempotramiento y matrícula
    bloque("Antiempotramiento", (-1.2, 1.2), (Y1 - .02, Y1 + .1), (0.46, 0.58), ALU, .015)
    for x in (-.55, .55):
        bloque("Soporte antiemp", (x - .04, x + .04), (Y1 + .0, Y1 + .1), (0.5, SUELO), GRIS)
    bloque("Matricula tras", (-.26, .26), (Y1 - .04, Y1 - .02), (0.72, 0.84), BLANCO, .004)
    bloque("Travesano tras", (-A, A), (Y1, Y1 + .12), (0.84, SUELO), GRIS, .01)


cabina(); chasis_tractora(); N_TRACTORA = len(OBJ); remolque()

raiz = bpy.data.objects.new("Camion", None); sc.collection.objects.link(raiz)
for o in OBJ:
    if o.parent is None: o.parent = raiz

# suelo que solo recoge la sombra
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, -8, 0))
suelo = bpy.context.active_object; suelo.is_shadow_catcher = True

CENTRO = (0, -8.4, 1.9)
VISTAS = {
    "tres":   ((9.5, 9.0, 4.2), (0, -6.0, 1.9), 42),
    "morro":  ((5.2, 5.6, 2.4), (0, -1.6, 2.0), 40),
    "lado":   ((44, -8.4, 2.2), CENTRO, 76),
    "atras":  ((8.5, -27.5, 4.4), (0, -10.5, 1.9), 42),
    "arriba": ((10, 4, 22), (0, -8.4, 1.0), 50),
    "frente": ((0, 14, 2.3), (0, 0, 2.1), 60),
    "cenital": ((0, -8.38, 40), (0, -8.38, 0), 50),
}
pos, mir, foc = VISTAS[VISTA]
camara(pos, mir, focal=foc)
if VISTA == "cenital":
    # desde arriba y sin perspectiva, con el morro hacia arriba de la imagen: es el camión que recorre la ruta en el mapa
    cam_o = sc.camera
    for c in list(cam_o.constraints): cam_o.constraints.remove(c)
    cam_o.rotation_euler = (0, 0, 0); cam_o.data.type = "ORTHO"; cam_o.data.ortho_scale = 17.6
    # en el mapa el techo va en azul (con sus arquillos) para que desde arriba se lea como el camión azul y no como una caja blanca
    techo_azul = material("Techo azul", (0.012, 0.045, 0.30), .5)
    bpy.data.objects["Techo"].data.materials[0] = techo_azul
    for i in range(11):
        yy = Y0 - .7 - i * (LARGO - 1.4) / 10
        bloque("Arquillo", (-1.24, 1.24), (yy - .03, yy + .03), (ALTO_T, ALTO_T + .012), material("Arquillo", (0.03, 0.10, 0.42), .5))
    suelo.hide_render = True
    sol.rotation_euler = (math.radians(18), 0, math.radians(20)); sol.data.energy = 2.5
CAPA = os.environ.get("CAPA", "")
if CAPA:
    from bpy_extras.object_utils import world_to_camera_view as w2c
    cam = sc.camera; bpy.context.view_layer.update()
    for nombre, y, r in (("del", EJE1, R), ("motriz", EJE2, R), ("rem1", EJES_R[0], RR), ("rem2", EJES_R[1], RR), ("rem3", EJES_R[2], RR)):
        c = w2c(sc, cam, Vector((1.26, y, r))); t = w2c(sc, cam, Vector((1.26, y, 2 * r)))
        print("RUEDA", nombre, round(c.x, 5), round(1 - c.y, 5), round(t.y - c.y, 5))
    for k, o in enumerate(OBJ):
        if CAPA in ("tractora", "remolque"):   # para el mapa: la cabeza y el remolque por separado, que se articulan en la quinta rueda
            o.hide_render = ((k >= N_TRACTORA) if CAPA == "tractora" else (k < N_TRACTORA)) or o.hide_render
            continue
        es = o.name.startswith("Rueda")
        o.hide_render = (es if CAPA == "cuerpo" else not es) or o.hide_render
    if CAPA == "ruedas": suelo.hide_render = True
    VISTA = VISTA + "-" + CAPA
render(SAL + VISTA + ".png")
print("HECHO", VISTA, len(OBJ), "piezas")
