# Escenas de la cabina (carga/espera, gasolinera, descanso, casa), segunda versión:
# todo en perspectiva con el mismo punto de fuga que «conduce», en el estilo de Diseño.
# Unidad = altura de la cámara (unos 2,4 m). pt(X, Y, z): X lateral, Y altura, z profundidad.
# Mantiene las clases que anima cabina.css: cb-persiana, cb-sem-r, cb-sem-v, cb-focos, cb-neon,
# cb-escaparate, cb-rotulo.
import random, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cabina_paisaje import fmt, W, H, HZ, CX, F
import escenas as E

def pt(X, Y, z): return (CX + X * F / z, HZ + (1 - Y) * F / z)
def poly(P, cls="", extra=""):
    d = "M" + " L".join(f"{fmt(x)} {fmt(y)}" for x, y in P) + "Z"
    return f'<path{f" class=\"{cls}\"" if cls else ""} d="{d}"{extra}/>'
def dpoly(P): return "M" + " L".join(f"{fmt(x)} {fmt(y)}" for x, y in P) + "Z"
def frente(X0, X1, Y0, Y1, z): return [pt(X0, Y0, z), pt(X1, Y0, z), pt(X1, Y1, z), pt(X0, Y1, z)]
def lado(X, Y0, Y1, z0, z1): return [pt(X, Y0, z0), pt(X, Y0, z1), pt(X, Y1, z1), pt(X, Y1, z0)]
def suelo(X0, X1, z0, z1): return [pt(X0, 0, z0), pt(X1, 0, z0), pt(X1, 0, z1), pt(X0, 0, z1)]
def techo(X0, X1, Y, z0, z1): return [pt(X0, Y, z0), pt(X1, Y, z0), pt(X1, Y, z1), pt(X0, Y, z1)]
def linea_suelo(X0, z0, X1, z1, w=.06):
    return [pt(X0 - w, 0, z0), pt(X0 + w, 0, z0), pt(X1 + w, 0, z1), pt(X1 - w, 0, z1)]
def pino(X, z, h):
    s = F / z; x, y = pt(X, 0, z); return E.pino(x, y, h * s)
def brillo(x, y, rx, ry, grad, cls="pk-luz-noche"):
    return f'<ellipse class="{cls}" cx="{fmt(x)}" cy="{fmt(y)}" rx="{fmt(rx)}" ry="{fmt(ry)}" fill="url(#{grad})"/>'
def farola(X, z, alto, pre, brazo=-.5):
    s = F / z; xb, yb = pt(X, 0, z); xt, yt = pt(X, alto, z); xl = xt + brazo * s
    return (f'<rect class="pk-pilar" x="{fmt(xb - .05*s)}" y="{fmt(yt)}" width="{fmt(.1*s)}" height="{fmt(yb-yt)}"/>'
            f'<path class="pk-brazo" fill="none" stroke-width="{fmt(.08*s)}" d="M{fmt(xt)} {fmt(yt)}L{fmt(xl)} {fmt(yt)}"/>'
            f'<rect x="{fmt(xl - .22*s)}" y="{fmt(yt)}" width="{fmt(.44*s)}" height="{fmt(.08*s)}" rx="{fmt(.04*s)}" class="pk-bombilla"/>'
            + brillo(xl, yt + .1*s, .9*s, .7*s, f"{pre}-farol", "pk-luz-noche pk-farola-luz")
            + f'<path class="pk-luz-noche pk-cono" d="{dpoly([(xl - .2*s, yt + .08*s), (xl + .2*s, yt + .08*s), (xl + .8*s, yb), (xl - .8*s, yb)])}" fill="url(#{pre}-cono)"/>')

def defs(pre):
    return (f'<defs><linearGradient id="{pre}-cono" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".22"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></linearGradient>'
            f'<radialGradient id="{pre}-charco" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe2b0" stop-opacity=".55"/><stop offset="1" stop-color="#ffe2b0" stop-opacity="0"/></radialGradient>'
            f'<radialGradient id="{pre}-lunah" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#dfe8ff" stop-opacity=".5"/><stop offset="1" stop-color="#dfe8ff" stop-opacity="0"/></radialGradient></defs>')

def luna_bonita(pre, x=86, y=40, r=10):
    # luna creciente limpia con halo suave (solo de noche)
    return (f'<g class="pk-luna2"><circle cx="{x}" cy="{y}" r="{r*3.2}" fill="url(#{pre}-lunah)"/>'
            f'<path fill="#eef3ff" d="M{x} {y-r}A{r} {r} 0 1 0 {x} {y+r}A{r*1.3} {r*1.3} 0 0 1 {x} {y-r}Z"/>'
            f'<circle cx="{x-r*.6}" cy="{y-r*.2}" r="{r*.12}" fill="#c9d3ea"/><circle cx="{x-r*.5}" cy="{y+r*.4}" r="{r*.09}" fill="#c9d3ea"/></g>')

def zoom(k): return f'<g transform="translate({CX} {HZ}) scale({k}) translate({-CX} {-HZ})">'
def base(pre, con_pinos=True):
    return f'<svg class="pk" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">' + E.fondo(pre, con_pinos) + defs(pre)

# ---------------- muelle de carga ----------------
def svg_carga():
    pre = "pkca"; s = [base(pre)]
    s.append(zoom(1.8) + f'<rect class="pk-patio" y="{HZ}" width="{W}" height="{H-HZ}"/>')
    XW = 1.9                       # pared de muelles (lado izquierdo de la nave, se va al fondo)
    Z0, Z1, ALTO = 6.5, 60, 3.6
    s.append(pino(-9, 30, 7) + pino(-12, 26, 9) + pino(-7, 40, 6) + pino(-15, 22, 8))
    # fila de farolas del patio a la izquierda
    for z in (9, 20, 40):
        s.append(farola(-4.2, z, 3.2, pre, brazo=.5))
    # nave: pared lateral con muelles, frontal cerca a la derecha
    s.append(poly(lado(XW, 0, ALTO, Z0, Z1), "pk-nave"))
    s.append(poly(frente(XW, 14, 0, ALTO, Z0), "pk-nave"))
    s.append(poly(frente(XW, 14, 0, ALTO, Z0), "pk-sombra"))
    # nervios de chapa en el frontal y en el lateral
    nerv = []
    for i in range(1, 22):
        X = XW + i * .55
        if X > 14: break
        nerv.append(f"M{fmt(pt(X,0,Z0)[0])} {fmt(pt(X,0,Z0)[1])}L{fmt(pt(X,ALTO,Z0)[0])} {fmt(pt(X,ALTO,Z0)[1])}")
    z = Z0
    while z < Z1:
        a, b = pt(XW, 0, z), pt(XW, ALTO, z); nerv.append(f"M{fmt(a[0])} {fmt(a[1])}L{fmt(b[0])} {fmt(b[1])}"); z *= 1.07
    s.append(f'<path class="pk-nave-l" fill="none" stroke-width=".7" d="{"".join(nerv)}"/>')
    s.append(poly(lado(XW, ALTO, ALTO + .18, Z0, Z1), "pk-nave-t") + poly(frente(XW, 14, ALTO, ALTO + .18, Z0), "pk-nave-t"))
    # andén elevado a lo largo de la pared
    s.append(poly(lado(XW - .5, 0, .5, Z0, Z1), "pk-muelle") + poly(techo(XW - .5, XW, .5, Z0, Z1), "pk-nave-t")
             + poly(lado(XW - .5, .47, .5, Z0, Z1), "pk-amarillo"))
    # muelles (el nuestro es el primero)
    muelles = [(8.2, 9.9), (12.5, 14.2), (17.5, 19.2), (24, 25.7), (33, 34.7)]
    for k, (za, zb) in enumerate(muelles):
        marco = lado(XW - .01, .5, 2.15, za - .15, zb + .15)
        hueco = lado(XW - .02, .5, 2.05, za, zb)
        s.append(poly(marco, "pk-azul"))
        if k == 0:
            s.append(f'<clipPath id="{pre}-hueco"><path d="{dpoly(hueco)}"/></clipPath>')
            s.append(poly(hueco, "", ' fill="#ffcf9e"'))
            # estanterías y cajas dentro
            ins = []
            for Y in (.85, 1.25, 1.62):
                ins.append(dpoly(lado(XW - .03, Y, Y + .04, za, zb)))
            s.append(f'<path fill="#a5683f" opacity=".7" d="{"".join(ins)}"/>')
            cajas = []
            for (Y, z1, z2) in ((.89, za + .2, za + .7), (.89, za + .9, za + 1.3), (1.29, za + .3, za + .9), (1.29, za + 1.1, za + 1.5), (.52, za + .4, za + 1.2)):
                cajas.append(dpoly(lado(XW - .035, Y, Y + .3, z1, z2)))
            s.append(f'<path fill="#c98a52" d="{"".join(cajas)}"/>')
            # persiana (cabina.css la sube 116 px) recortada al hueco
            lam = []
            Y = .5
            while Y < 2.05:
                lam.append(dpoly(lado(XW - .04, Y, Y + .03, za, zb))); Y += .1
            s.append(f'<g clip-path="url(#{pre}-hueco)"><g class="cb-persiana">{poly(hueco, "pk-lama")}<path class="pk-lama-l" d="{"".join(lam)}"/></g></g>')
            # semáforo a la derecha del muelle (en la pared)
            sx, sy = pt(XW - .02, 2.25, za - .6); sc = F / (za - .6)
            s.append(f'<rect x="{fmt(sx - .14*sc)}" y="{fmt(sy - .1*sc)}" width="{fmt(.28*sc)}" height="{fmt(.62*sc)}" rx="{fmt(.08*sc)}" fill="#0b0f16"/>'
                     f'<circle class="cb-sem-r" cx="{fmt(sx)}" cy="{fmt(sy + .07*sc)}" r="{fmt(.09*sc)}"/><circle class="cb-sem-v" cx="{fmt(sx)}" cy="{fmt(sy + .34*sc)}" r="{fmt(.09*sc)}"/>')
            # número del muelle
            nx, ny = pt(XW - .02, 2.35, (za + zb) / 2); ns = F / ((za + zb) / 2)
            s.append(f'<rect x="{fmt(nx - .22*ns)}" y="{fmt(ny - .16*ns)}" width="{fmt(.44*ns)}" height="{fmt(.3*ns)}" rx="{fmt(.05*ns)}" fill="#0d3b66"/>'
                     f'<text x="{fmt(nx)}" y="{fmt(ny + .08*ns)}" text-anchor="middle" font-size="{fmt(.25*ns)}" font-weight="800" fill="#fff" font-family="sans-serif">4</text>')
            gx, gy = pt(XW - .02, 2.1, zb + .5)
            s.append(f'<circle class="pk-girofaro" cx="{fmt(gx)}" cy="{fmt(gy)}" r="{fmt(.1*F/(zb+.5))}"/>')
        else:
            s.append(poly(hueco, "pk-lama"))
        # foco encima de cada muelle y su luz en el suelo
        fx, fy = pt(XW - .05, 2.05, (za + zb) / 2); fs = F / ((za + zb) / 2)
        s.append(f'<g class="cb-focos"><rect x="{fmt(fx - .2*fs)}" y="{fmt(fy)}" width="{fmt(.4*fs)}" height="{fmt(.06*fs)}" rx="{fmt(.03*fs)}" fill="#eaf4ff"/></g>')
        gx, gy = pt(XW - .9, 0, (za + zb) / 2)
        s.append(brillo(gx, gy, 1.6 * fs, .35 * fs, f"{pre}-charco"))
    # remolques aparcados en otros muelles (se ve su costado)
    for (za, zb) in reversed(muelles[2:4]):
        zc = (za + zb) / 2 - .3
        s.append(poly(frente(XW - 5.6, XW - .55, .45, 1.75, zc), "pk-remolque") + poly(frente(XW - 5.6, XW - .55, 1.62, 1.75, zc), "pk-remolque-l"))
        rx, ry = pt(XW - 5.6, .2, zc); sc = F / zc
        s.append(poly(frente(XW - 6.5, XW - 5.65, .35, 1.55, zc), "pk-cabina") + poly(frente(XW - 6.4, XW - 5.95, 1.05, 1.42, zc), "pk-coche-v"))
        for X in (XW - 1.4, XW - 2.1, XW - 6.1):
            wx, wy = pt(X, .18, zc); s.append(f'<circle fill="#0b0d11" cx="{fmt(wx)}" cy="{fmt(wy)}" r="{fmt(.2*sc)}"/>')
        for X in (XW - 5.3, XW - 3.6, XW - 1.9, XW - .8):
            gx, gy = pt(X, 1.68, zc); s.append(f'<circle class="pk-galibo" cx="{fmt(gx)}" cy="{fmt(gy)}" r="{fmt(.045*sc)}"/>')
    # marcas del patio
    marcas = []
    for (za, zb) in muelles[:3]:
        marcas.append(dpoly(linea_suelo(XW - .6, za - .2, XW - 5.5, za - .2)))
        marcas.append(dpoly(linea_suelo(XW - .6, zb + .2, XW - 5.5, zb + .2)))
    marcas.append(dpoly(linea_suelo(-1.2, 1.6, -1.2, 60, .05)))
    s.append(f'<path class="pk-raya-patio" d="{"".join(marcas)}"/>')
    # carretilla elevadora (sale del muelle y vuelve)
    s.append(carretilla())
    s.append('</g></svg>')
    return "".join(s)

def carretilla():
    # dibujada de lado a la profundidad del muelle; el CSS la mueve por el patio
    z = 7.2; sc = F / z; x0, y0 = pt(-.2, 0, z)
    u = lambda v: fmt(v * sc)
    return (f'<g class="pk-carre"><g class="pk-carre-va">'
            f'<g transform="translate({fmt(x0)} {fmt(y0)})">'
            f'<rect class="pk-carre-c" x="{u(-.55)}" y="{u(-.62)}" width="{u(.95)}" height="{u(.42)}" rx="{u(.06)}"/>'
            f'<path class="pk-carre-k" fill="none" stroke-width="{u(.05)}" d="M{u(-.45)} {u(-.62)}V{u(-1.25)}H{u(.12)}V{u(-.62)}"/>'
            f'<rect class="pk-carre-m" x="{u(.42)}" y="{u(-1.35)}" width="{u(.07)}" height="{u(1.2)}"/>'
            f'<rect class="pk-carre-m" x="{u(.49)}" y="{u(-.2)}" width="{u(.5)}" height="{u(.05)}"/>'
            f'<g class="pk-pale"><rect fill="#b07a44" x="{u(.5)}" y="{u(-.27)}" width="{u(.5)}" height="{u(.07)}"/>'
            f'<rect fill="#c98a52" x="{u(.53)}" y="{u(-.62)}" width="{u(.44)}" height="{u(.35)}" rx="{u(.02)}"/><path stroke="#9a6a3a" stroke-width="{u(.02)}" d="M{u(.53)} {u(-.45)}h{u(.44)}"/></g>'
            f'<circle fill="#11151b" cx="{u(-.35)}" cy="{u(-.13)}" r="{u(.13)}"/><circle fill="#11151b" cx="{u(.22)}" cy="{u(-.13)}" r="{u(.13)}"/>'
            f'<circle class="pk-carre-luz" cx="{u(-.18)}" cy="{u(-1.3)}" r="{u(.05)}"/>'
            '</g></g></g>')

# ---------------- gasolinera ----------------
def svg_cafe():
    pre = "pkcf"; s = [base(pre)]
    s.append(E.coches_lejos(pre))
    s.append(f'<rect class="pk-patio" y="{HZ+7}" width="{W}" height="{H-HZ-7}"/>' + zoom(1.55))
    s.append(pino(-16, 30, 9) + pino(-12, 40, 7) + pino(20, 34, 8) + pino(24, 26, 10))
    # tienda a la derecha (se ve el frente y el costado)
    s.append(poly(lado(6.2, 0, 1.6, 13, 22), "pk-tienda") + poly(lado(6.2, 0, 1.6, 13, 22), "pk-sombra"))
    s.append(poly(frente(6.2, 14.2, 0, 1.6, 13), "pk-tienda"))
    s.append(poly(frente(6, 14.4, 1.6, 1.9, 12.8), "pk-nave-t") + poly(lado(6, 1.6, 1.9, 12.8, 22), "pk-nave-t"))
    s.append(poly(frente(6.8, 10.4, .35, 1.3, 12.98), "cb-escaparate", ' fill="#ffcfa6"'))
    gente = []
    for X in (7.6, 8.8, 9.7):
        cx, cy = pt(X, .95, 12.97); r = .16 * F / 13
        gente.append(f'<circle cx="{fmt(cx)}" cy="{fmt(cy)}" r="{fmt(r)}"/><rect x="{fmt(cx - r)}" y="{fmt(cy + r)}" width="{fmt(2*r)}" height="{fmt(2.6*r)}" rx="{fmt(r*.8)}"/>')
    s.append(f'<g fill="#9a5f3a" opacity=".7">{"".join(gente)}</g>')
    s.append(poly(frente(11.2, 12.4, 0, 1.25, 12.98), "", ' fill="#25334d"') + poly(frente(11.35, 12.25, .55, 1.15, 12.97), "", ' fill="#ffcfa6" opacity=".8"'))
    tx, ty = pt(8.6, 1.66, 12.8)
    s.append(f'<text x="{fmt(tx)}" y="{fmt(ty)}" text-anchor="middle" font-size="{fmt(.26*F/12.8)}" font-weight="800" fill="#ff9a4a" font-family="sans-serif" class="cb-rotulo">CAFÉ</text>')
    # tótem de precios a la izquierda
    s.append(poly(frente(-5.9, -4.9, 0, 4.2, 9), "pk-totem") + poly(frente(-5.9, -4.9, 3.5, 4.2, 9), "", ' fill="#d83a2e"'))
    for i, (txt, col) in enumerate((("1,52", "#5fe39a"), ("1,61", "#ffd34a"), ("0,99", "#bfe9ff"))):
        x, y = pt(-5.4, 3.15 - i * .5, 9)
        s.append(f'<text x="{fmt(x)}" y="{fmt(y)}" text-anchor="middle" font-size="{fmt(.32*F/9)}" font-weight="800" fill="{col}" font-family="sans-serif" class="pk-precio">{txt}</text>')
    # marquesina: luz en el suelo, pilares, surtidores, techo (se ve por abajo)
    cx, cy = pt(1, 0, 11.5)
    s.append(brillo(cx, cy, 150, 30, f"{pre}-charco"))
    for X in (-3.6, 5.6):
        for z in (9.6, 14.5):
            s.append(poly(frente(X - .12, X + .12, 0, 2.3, z), "pk-pilar"))
    for X in (-1.2, 2.8):
        s.append(poly(frente(X - .9, X + .9, 0, .12, 11.6), "pk-isleta"))
        s.append(poly(frente(X - .35, X + .35, .12, 1.05, 11.4), "pk-surtidor") + poly(frente(X - .25, X + .25, .7, .92, 11.39), "", ' fill="#0d3b66"')
                 + poly(frente(X - .35, X + .35, .98, 1.05, 11.39), "", ' fill="#d83a2e"'))
    s.append(poly(techo(-4.4, 6.4, 2.3, 9.2, 15), "pk-marquesina-b"))
    luces = []
    for X in (-2.6, 0, 2.6, 5):
        for z in (10.4, 12.2, 14):
            luces.append(dpoly([pt(X - .5, 2.29, z), pt(X + .5, 2.29, z), pt(X + .5, 2.29, z + .3), pt(X - .5, 2.29, z + .3)]))
    s.append(f'<path class="pk-plafon" d="{"".join(luces)}"/>')
    s.append(poly(frente(-4.4, 6.4, 2.3, 2.85, 9.2), "pk-marquesina") + poly(frente(-4.4, 6.4, 2.42, 2.55, 9.19), "", ' fill="#d83a2e"'))
    s.append(poly(frente(-4.3, 6.3, 2.28, 2.33, 9.18), "cb-neon", ' fill="#bfe9ff"'))
    # coche repostando
    s.append(coche_lado(.6, 12.6))
    # líneas del suelo
    s.append(f'<path class="pk-raya-patio" d="{dpoly(linea_suelo(-5.5, 1.5, -5.5, 40, .05))}{dpoly(linea_suelo(7.5, 1.5, 6.5, 12.5, .05))}"/>')
    s.append('</g></svg>')
    return "".join(s)

def coche_lado(X, z):
    sc = F / z
    a = frente(X - .9, X + .9, .15, .55, z)
    b = [pt(X - .6, .55, z), pt(X + .45, .55, z), pt(X + .3, .85, z), pt(X - .4, .85, z)]
    w1, w2 = pt(X - .55, .14, z), pt(X + .55, .14, z)
    return (poly(a, "pk-coche-c") + poly(b, "pk-coche-v")
            + f'<circle fill="#0b0d11" cx="{fmt(w1[0])}" cy="{fmt(w1[1])}" r="{fmt(.15*sc)}"/><circle fill="#0b0d11" cx="{fmt(w2[0])}" cy="{fmt(w2[1])}" r="{fmt(.15*sc)}"/>'
            + f'<circle class="pk-piloto-l" cx="{fmt(pt(X-.88, .45, z)[0])}" cy="{fmt(pt(X-.88, .45, z)[1])}" r="{fmt(.06*sc)}"/>')

# ---------------- área de descanso (noche) ----------------
def svg_duerme():
    pre = "pkdu"; s = [base(pre)]
    s.append(luna_bonita(pre, 120, 34, 9))
    s.append(E.coches_lejos(pre))
    s.append(f'<rect class="pk-patio" y="{HZ+7}" width="{W}" height="{H-HZ-7}"/>' + zoom(1.8))
    s.append(pino(-9, 22, 7) + pino(-11, 30, 9) + pino(-14, 18, 6) + pino(-6, 40, 6))
    s.append(farola(-2.2, 12, 3.6, pre, brazo=.6))
    # fila de camiones aparcados a la derecha: se ve la trasera y el costado
    plazas = []
    for k, X in enumerate((3.4, 2.0, .6)):
        z0 = 10 + k * 0.0; z1 = z0 + 5.5
        s.append(poly(lado(X, .45, 1.75, z0, z1), "pk-remolque") + poly(lado(X, .45, 1.75, z0, z1), "pk-sombra"))
        s.append(poly(lado(X, 1.62, 1.75, z0, z1), "pk-remolque-l"))
        s.append(poly(frente(X, X + 1.05, .45, 1.75, z0), "pk-remolque") + poly(frente(X + .5, X + .55, .5, 1.7, z0 - .01), "pk-remolque-l"))
        for dX in (.12, .93):
            px, py = pt(X + dX, .62, z0 - .02); s.append(f'<circle class="pk-piloto-l" cx="{fmt(px)}" cy="{fmt(py)}" r="{fmt(.05*F/z0)}"/>')
        for dX in (.1, .52, .95):
            gx, gy = pt(X + dX, 1.7, z0 - .02); s.append(f'<circle class="pk-galibo" cx="{fmt(gx)}" cy="{fmt(gy)}" r="{fmt(.04*F/z0)}"/>')
        for z in (z0 + .6, z0 + 1.1):
            wx, wy = pt(X, .2, z); s.append(f'<circle fill="#0b0d11" cx="{fmt(wx)}" cy="{fmt(wy)}" r="{fmt(.2*F/z)}"/>')
        plazas.append(dpoly(linea_suelo(X - .25, z0 - .5, X - .25, z1 + 1, .04)))
    plazas.append(dpoly(linea_suelo(4.75, 9.5, 4.75, 17, .04)))
    s.append(f'<path class="pk-raya-patio" d="{"".join(plazas)}"/>')
    # señal P
    px, py = pt(-3.6, 0, 16); ps = F / 16
    s.append(f'<rect class="pk-pilar" x="{fmt(px - .05*ps)}" y="{fmt(py - 2.4*ps)}" width="{fmt(.1*ps)}" height="{fmt(2.4*ps)}"/>'
             f'<rect x="{fmt(px - .4*ps)}" y="{fmt(py - 3.1*ps)}" width="{fmt(.8*ps)}" height="{fmt(.8*ps)}" rx="{fmt(.1*ps)}" fill="#1f5fb0"/>'
             f'<text x="{fmt(px)}" y="{fmt(py - 2.48*ps)}" text-anchor="middle" font-size="{fmt(.62*ps)}" font-weight="800" fill="#fff" font-family="sans-serif">P</text>')
    s.append('</g></svg>')
    return "".join(s)

# ---------------- en casa ----------------
def svg_casa():
    pre = "pkcs"; s = [base(pre)]
    s.append(zoom(1.75) + f'<rect class="pk-prado" y="{HZ}" width="{W}" height="{H-HZ}"/>')
    # camino que lleva a la casa
    s.append(poly([pt(-1.3, 0, 1.2), pt(1.3, 0, 1.2), pt(1.1, 0, 60), pt(-1.1, 0, 60)], "pk-camino"))
    # otra casa lejos a la izquierda
    s.append(casa(-9, -4.5, 26, 1.3, "b"))
    s.append(pino(-14, 20, 8) + pino(-6, 32, 6) + pino(12, 34, 7) + pino(16, 24, 9))
    # nuestra casa a la derecha
    s.append(casa(2.2, 7.4, 11, 1.6, "a"))
    s.append(pino(9.5, 14, 6.5))
    # valla a lo largo del camino
    v = []
    z = 3.0
    while z < 11:
        a, b = pt(1.7, 0, z), pt(1.7, .5, z); w = .05 * F / z
        v.append(f'<rect x="{fmt(a[0]-w/2)}" y="{fmt(b[1])}" width="{fmt(w)}" height="{fmt(a[1]-b[1])}"/>'); z *= 1.18
    s.append(f'<g class="pk-valla-p">{"".join(v)}</g>')
    s.append(poly(lado(1.7, .34, .39, 3, 11), "pk-valla-p") + poly(lado(1.7, .16, .21, 3, 11), "pk-valla-p"))
    # buzón
    bx, by = pt(1.5, 0, 4.2); bs = F / 4.2
    s.append(f'<rect class="pk-pilar" x="{fmt(bx - .03*bs)}" y="{fmt(by - .55*bs)}" width="{fmt(.06*bs)}" height="{fmt(.55*bs)}"/><rect x="{fmt(bx - .14*bs)}" y="{fmt(by - .72*bs)}" width="{fmt(.28*bs)}" height="{fmt(.2*bs)}" rx="{fmt(.08*bs)}" fill="#d83a2e"/>')
    s.append('</g></svg>')
    return "".join(s)

def casa(X0, X1, z, alto, k):
    # casa con el hastial hacia nosotros; si está a la derecha se ve su costado izquierdo
    s = []
    fondo = 5.0; mid = (X0 + X1) / 2; cumbre = alto + (X1 - X0) * .42
    if X0 > 0:
        s.append(poly(lado(X0, 0, alto, z, z + fondo), "pk-pared") + poly(lado(X0, 0, alto, z, z + fondo), "pk-sombra"))
        s.append(poly([pt(X0 - .25, alto - .05, z - .2), pt(mid, cumbre, z - .2), pt(mid, cumbre, z + fondo), pt(X0 - .25, alto - .05, z + fondo)], "pk-tejado"))
        for zz in (z + 1.2, z + 3.2):
            s.append(poly(lado(X0 - .01, .45, 1.1, zz, zz + .9), "pk-ventana"))
    s.append(poly([pt(X0, 0, z), pt(X1, 0, z), pt(X1, alto, z), pt(mid, cumbre, z), pt(X0, alto, z)], "pk-pared"))
    s.append(poly([pt(X0 - .3, alto - .1, z - .02), pt(mid, cumbre + .2, z - .02), pt(X1 + .3, alto - .1, z - .02), pt(X1 + .3, alto - .32, z - .02), pt(mid, cumbre - .02, z - .02), pt(X0 - .3, alto - .32, z - .02)], "pk-tejado"))
    if k == "a":
        s.append(poly(frente(X0 + .6, X0 + 1.9, .5, 1.25, z - .01), "pk-ventana") + poly(frente(X1 - 1.9, X1 - .6, .5, 1.25, z - .01), "pk-ventana"))
        s.append(poly(frente(mid - .35, mid + .35, 0, 1.0, z - .01), "pk-puerta"))
        s.append(poly(frente(mid - .4, mid + .4, cumbre - 1.05, cumbre - .55, z - .01), "pk-ventana"))
        ch = frente(X1 - 1.5, X1 - 1.05, cumbre - .9, cumbre + .4, z + 1.5)
        s.append(poly(ch, "pk-chimenea"))
        hx, hy = pt(X1 - 1.27, cumbre + .4, z + 1.5); hs = F / (z + 1.5)
        s.append(f'<g class="pk-humo" style="transform:translate({fmt(hx)}px,{fmt(hy)}px)"><circle cx="0" cy="-{fmt(.3*hs)}" r="{fmt(.22*hs)}"/><circle cx="{fmt(.1*hs)}" cy="-{fmt(.7*hs)}" r="{fmt(.3*hs)}"/><circle cx="-{fmt(.05*hs)}" cy="-{fmt(1.2*hs)}" r="{fmt(.36*hs)}"/></g>')
        lx, ly = pt(mid, 0, z - .5)
        s.append(brillo(lx, ly, 2.6 * F / z, .5 * F / z, "pkcs-charco"))
    else:
        s.append(poly(frente(mid - .4, mid + .4, .45, .95, z - .01), "pk-ventana"))
    return "".join(s)

def css():
    c = [E.css()]
    P = {"noche": "#c9d3e0 #2a3850 #cfd6e2 #34405a #f2c230 #1f5fb0",
         "alba":  "#e7d6dc #6a5a74 #e8d8de #6f5c72 #e0b040 #2a62a8",
         "dia":   "#ffffff #e7e9ee #ffffff #f4f1ea #f2c230 #1f5fb0",
         "tarde": "#e9d4d8 #5e4b66 #eadbe0 #6a5670 #e8b23a #2a5ea6"}
    for luz, v in P.items():
        q = f'.cb-cab[data-luz="{luz}"] .pk'
        marq, bajo, raya, valla, amar, azul = v.split()
        c.append(f'{q} .pk-marquesina-b{{fill:{bajo}}}{q} .pk-raya-patio{{fill:{raya};opacity:.5}}{q} .pk-valla-p{{fill:{valla}}}{q} .pk-amarillo{{fill:{amar}}}{q} .pk-azul{{fill:{azul}}}')
    c.append('.pk .pk-sombra{fill:#000;opacity:.16}.cb-cab[data-luz="dia"] .pk .pk-sombra{opacity:.1}'
             '.pk .pk-plafon{fill:#f4f8ff;opacity:.5}.cb-cab:is([data-luz="noche"],[data-luz="tarde"]) .pk .pk-plafon{opacity:1;filter:drop-shadow(0 0 3px #eaf4ff)}'
             '.pk .pk-bombilla{fill:#ffe2b8}.pk .pk-cono{opacity:0}.cb-cab:is([data-luz="noche"],[data-luz="tarde"]) .pk .pk-cono{opacity:1}'
             '.pk .pk-luna2{display:none}.cb-cab[data-luz="noche"] .pk .pk-luna2{display:inline}.cb-cab[data-luz="noche"] .pk-dun .pk-luna{display:none}'
             '.pk .pk-carre-c{fill:#ff8a3d}.pk .pk-carre-k{stroke:#2b3446}.pk .pk-carre-m{fill:#3a4558}.pk .pk-carre-luz{fill:#ff9a3d}'
             '.pk .pk-carre-va{transform-box:fill-box;transform-origin:center}.cb-esc-duerme .pk .pk-luna{display:none}.pk .pk-carre{opacity:0;transition:opacity .4s}.cb-cab:is([data-modo="carga"],[data-modo="descarga"]) .pk .pk-carre{opacity:1;transition-delay:1.4s}'
             '.cb-cab[data-modo="carga"] .pk .pk-pale{opacity:1}'
             '.cb-cab :is(.cb-carretilla,.cb-caja,.cb-taza,.cb-luna,.cb-zzz){display:none!important}'
             '.cb-cab[data-modo="duerme"] .cb-cortina{width:24%}')
    c.append('@media (prefers-reduced-motion:no-preference){'
             '.cb-cab:not([data-efectos="no"]):is([data-modo="carga"],[data-modo="descarga"]) .pk .pk-carre-va{animation:pkCarre 7s ease-in-out infinite 1.4s}'
             '@keyframes pkCarre{0%,6%{transform:translateX(0) scaleX(1)}40%{transform:translateX(-95px) scaleX(1)}46%{transform:translateX(-95px) scaleX(-1)}86%{transform:translateX(0) scaleX(-1)}92%,100%{transform:translateX(0) scaleX(1)}}'
             '.cb-cab[data-modo="carga"]:not([data-efectos="no"]) .pk .pk-pale{animation:pkPale 7s steps(1) infinite 1.4s}@keyframes pkPale{0%,40%{opacity:1}41%,100%{opacity:0}}'
             '.cb-cab[data-modo="descarga"]:not([data-efectos="no"]) .pk .pk-pale{animation:pkPale2 7s steps(1) infinite 1.4s}@keyframes pkPale2{0%,40%{opacity:0}41%,100%{opacity:1}}'
             '.cb-cab:not([data-efectos="no"]):is([data-modo="carga"],[data-modo="descarga"]) .pk .pk-carre-luz{animation:pkGiro .6s steps(2) infinite}'
             '.cb-cab:not([data-efectos="no"]) .pk .pk-estrellas circle:nth-child(3n){animation:pkTitila 3s ease-in-out infinite alternate}.cb-cab:not([data-efectos="no"]) .pk .pk-estrellas circle:nth-child(5n){animation:pkTitila 4.4s ease-in-out infinite alternate-reverse}'
             '@keyframes pkTitila{to{opacity:.25}}'
             '}')
    return "\n".join(c)

if __name__ == "__main__":
    d = sys.argv[1]
    for n, f in (("carga", svg_carga), ("cafe", svg_cafe), ("duerme", svg_duerme), ("casa", svg_casa)):
        open(os.path.join(d, f"esc_{n}.svg"), "w").write(f())
    open(os.path.join(d, "escenas.css"), "w").write(css())
    print("ok")
