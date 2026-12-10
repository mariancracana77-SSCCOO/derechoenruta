# Paisaje de la cabina (escena «conduce») en el estilo de paisaje-web.py de Diseño.
# Mismo vocabulario: montes fractales por capas con filo de luz, bruma, pinos, carretera
# con rayas que avanzan por fases. Colores por CSS (clases pk-*) para las 4 luces.
# Uso: python3 cabina_paisaje.py salida.svg salida.css
import random, math, sys
W, H, HZ = 400, 250, 124
CX = 200
F = (H - HZ) * 1.15
CARRIL = -1.75          # el camión va por el carril derecho: el centro de la vía queda a la izquierda
K = H / 700             # escala respecto al guion de Diseño

def fmt(v): return f"{v:.1f}".rstrip('0').rstrip('.')

def ridge(seed, base, amp, rough, n=6):
    random.seed(seed)
    pts = [base + random.uniform(-amp, amp) * .3, base + random.uniform(-amp, amp) * .3]
    a = amp
    for _ in range(n):
        new = []
        for i in range(len(pts) - 1):
            new.append(pts[i]); new.append((pts[i] + pts[i + 1]) / 2 + random.uniform(-a, a))
        new.append(pts[-1]); pts = new; a *= rough
    xs = [i * W / (len(pts) - 1) for i in range(len(pts))]
    d = "M0 " + fmt(H) + " " + " ".join(f"L{fmt(x)} {fmt(y)}" for x, y in zip(xs, pts)) + f" L{W} {H}Z"
    return d, list(zip(xs, pts))

def road_x(z): return CARRIL + (0 if z < 25 else 2.2 * ((z - 25) / 100) ** 2)
def proj(X, z): return CX + X * F / z, HZ + F / z

def road(halfw=3.6, z0=.8, z1=160, n=140):
    L = []; R = []
    for i in range(n + 1):
        z = z0 * (z1 / z0) ** (i / n); c = road_x(z)
        L.append(proj(c - halfw, z)); R.append(proj(c + halfw, z))
    return "M" + " L".join(f"{fmt(x)} {fmt(y)}" for x, y in L + R[::-1]) + "Z"

def quad(c, z, za, w):
    a = proj(c(z) - w, z); b = proj(c(z) + w, z); d = proj(c(za) - w, za); e = proj(c(za) + w, za)
    return f"M{fmt(a[0])} {fmt(a[1])}L{fmt(b[0])} {fmt(b[1])}L{fmt(e[0])} {fmt(e[1])}L{fmt(d[0])} {fmt(d[1])}Z"

def dashes(phase, period=4.0, length=1.8, w=.08, z0=.8, z1=90):
    ds = []; z = z0 + phase * period
    while z < z1:
        ds.append(quad(road_x, z, z + length, w)); z += period
    return " ".join(ds)

def edge_lines(side, w=.07):
    ds = []; z = .8
    while z < 140:
        za = min(z * 1.06, 140); c = lambda q, s=side: road_x(q) + s * 3.3
        ds.append(quad(c, z, za, w)); z = za
    return " ".join(ds)

def posts(side, phase, period=12.0):
    out = []; z = 1.2 + phase * period
    while z < 80:
        x, y = proj(road_x(z) + side * 4.6, z); h = 60 * K / z * 2.2; ww = max(.5, 9 * K / z * 2.2)
        out.append(f'<rect x="{fmt(x-ww/2)}" y="{fmt(y-h)}" width="{fmt(ww)}" height="{fmt(h)}"/>'
                   f'<rect class="pk-refl" x="{fmt(x-ww/2)}" y="{fmt(y-h)}" width="{fmt(ww)}" height="{fmt(h*.22)}"/>')
        z += period
    return "".join(out)

def pines(pts, seed, scale, count):
    random.seed(seed); out = []
    for _ in range(count):
        i = random.randrange(len(pts) - 1); x, y = pts[i]
        h = random.uniform(.6, 1.2) * scale; w = h * .42; y += random.uniform(0, 2)
        out.append(f"M{fmt(x)} {fmt(y-h)}L{fmt(x+w/2)} {fmt(y)}L{fmt(x-w/2)} {fmt(y)}Z")
    return " ".join(out)

# ---------- Lo que pasa al conducir ----------
# Un punto del suelo a la profundidad z sale en VP + (F/z)·(X, 1): es una escala 1/z
# alrededor del punto de fuga. Cada cosa se dibuja a z = 1 y el CSS la escala.
V = 22.0                      # m/s (unos 80 km/h)
Z0, Z1 = 70.0, 1.0
DUR = (Z0 - Z1) / V
def P(X, Y=0.0): return CX + X * F, HZ + F - Y * F
def poly(pts): return "M" + " L".join(f"{fmt(x)} {fmt(y)}" for x, y in pts) + "Z"
def rect(X0, X1, Y0, Y1): return poly([P(X0, Y0), P(X1, Y0), P(X1, Y1), P(X0, Y1)])
def haz():
    return poly([proj(-1.3, 1.4), proj(1.3, 1.4), proj(2.2, 26), proj(-2.2, 26)])
def pino(X, h):
    w = h * .42
    oscuro = poly([P(X - w/2, .12*h), P(X + w/2, .12*h), P(X, .72*h)]) + poly([P(X - .36*w, .42*h), P(X + .36*w, .42*h), P(X, h)])
    claro = poly([P(X, .12*h), P(X + w/2, .12*h), P(X, .72*h)]) + poly([P(X, .42*h), P(X + .36*w, .42*h), P(X, h)])
    tronco = rect(X - .035*h, X + .035*h, 0, .14*h)
    return f'<path class="pk-tronco" d="{tronco}"/><path class="pk-arbol" d="{oscuro}"/><path class="pk-arbol-luz" d="{claro}"/>'
def poste(X):
    return f'<path class="pk-poste" d="{rect(X-.07, X+.07, 0, 1.0)}"/><path class="pk-refl" d="{rect(X-.07, X+.07, .72, .94)}"/>'
def raya():
    a = P(CARRIL - .08, 0); return quad(lambda q: CARRIL, 1.0, 1.0 + 4.5, .08)
def moviles():
    o = ['<g class="pk-movil">']
    # rayas del centro (la carretera cerca es recta)
    for i in range(5):
        a = proj(CARRIL - .09, 1.0); b = proj(CARRIL + .09, 1.0)
        # raya de 4,5 m que empieza en z=1: se dibuja con proj y se escala igual que todo
        d = quad(lambda q: CARRIL, 1.0, 1.0 + 4.5, .09)
        o.append(f'<path class="pk-ven pk-raya pk-n5-{i}" d="{d}"/>')
    for i in range(4):
        o.append(f'<g class="pk-ven pk-n4-{i}">{poste(CARRIL - 4.7)}{poste(CARRIL + 4.7)}</g>')
    random.seed(9)
    for i in range(7):
        for lado in (-1, 1):
            X = CARRIL + lado * random.uniform(7.5, 16); h = random.uniform(6, 12)
            o.append(f'<g class="pk-ven pk-n7-{i}">{pino(X, h)}</g>')
    # señal azul de área de servicio (pasa de vez en cuando por la derecha)
    X = CARRIL + 6.2
    o.append('<g class="pk-senal">'
             f'<path class="pk-poste" d="{rect(X-.9, X-.8, 0, 2.2)}{rect(X+.8, X+.9, 0, 2.2)}"/>'
             f'<path fill="#1f5fb0" d="{rect(X-1.1, X+1.1, 2.0, 3.9)}"/>'
             f'<path fill="#fff" d="{rect(X-1.0, X+1.0, 2.1, 2.14)}{rect(X-1.0, X+1.0, 3.76, 3.8)}"/>'
             f'<text x="{fmt(P(X,0)[0])}" y="{fmt(P(0,2.55)[1])}" font-size="{fmt(1.25*F)}" font-weight="800" font-family="sans-serif" fill="#fff" text-anchor="middle">P</text>'
             f'<text x="{fmt(P(X,0)[0])}" y="{fmt(P(0,2.2)[1])}" font-size="{fmt(.32*F)}" font-weight="700" font-family="sans-serif" fill="#fff" text-anchor="middle">12 km</text>'
             '</g>')
    # coche que viene de frente por el otro carril
    X = CARRIL - 1.75
    o.append('<g class="pk-coche">'
             f'<path class="pk-coche-c" d="{rect(X-.9, X+.9, .25, .85)}"/>'
             f'<path class="pk-coche-v" d="{poly([P(X-.72,.85),P(X+.72,.85),P(X+.55,1.35),P(X-.55,1.35)])}"/>'
             f'<path fill="#14181f" d="{rect(X-.85, X-.6, 0, .28)}{rect(X+.6, X+.85, 0, .28)}"/>'
             f'<path class="pk-faro" d="{rect(X-.8, X-.48, .5, .66)}{rect(X+.48, X+.8, .5, .66)}"/>'
             f'<ellipse class="pk-faro-brillo" cx="{fmt(P(X-.64)[0])}" cy="{fmt(P(0,.58)[1])}" rx="{fmt(.9*F)}" ry="{fmt(.5*F)}" fill="url(#pkg-brillo)"/>'
             f'<ellipse class="pk-faro-brillo" cx="{fmt(P(X+.64)[0])}" cy="{fmt(P(0,.58)[1])}" rx="{fmt(.9*F)}" ry="{fmt(.5*F)}" fill="url(#pkg-brillo)"/>'
             '</g>')
    # camión de delante, en nuestro carril
    o.append('<g class="pk-camion">'
             f'<path class="pk-remolque" d="{rect(-1.25, 1.25, .95, 4.0)}"/>'
             f'<path class="pk-remolque-l" d="{rect(-1.25, 1.25, 3.85, 4.0)}{rect(-.02, .02, 1.0, 3.85)}"/>'
             f'<path fill="#11151b" d="{rect(-1.2, 1.2, .55, .95)}{rect(-1.1, -.6, 0, .55)}{rect(.6, 1.1, 0, .55)}"/>'
             f'<path class="pk-piloto" d="{rect(-1.2, -.95, .62, .82)}{rect(.95, 1.2, .62, .82)}"/>'
             f'<ellipse class="pk-piloto-brillo" cx="{fmt(P(-1.07)[0])}" cy="{fmt(P(0,.72)[1])}" rx="{fmt(.7*F)}" ry="{fmt(.4*F)}" fill="url(#pkg-rojo)"/>'
             f'<ellipse class="pk-piloto-brillo" cx="{fmt(P(1.07)[0])}" cy="{fmt(P(0,.72)[1])}" rx="{fmt(.7*F)}" ry="{fmt(.4*F)}" fill="url(#pkg-rojo)"/>'
             '</g>')
    o.append('</g>')
    return "".join(o)
def kf_ven(z0=Z0, z1=Z1, n=24, t0=0.0, t1=100.0, fade=True):
    out = []
    for i in range(n + 1):
        z = z0 - (z0 - z1) * i / n; t = t0 + (t1 - t0) * i / n
        op = 1 if (not fade or i > 1) else (0 if i == 0 else .6)
        out.append(f"{t:.2f}%{{transform:scale({1/z:.4f});opacity:{op}}}")
    return "".join(out)
def css_moviles():
    org = f"transform-box:view-box;transform-origin:{CX}px {HZ}px"
    c = [f'.pk .pk-ven,.pk .pk-senal,.pk .pk-coche,.pk .pk-camion{{{org}}}']
    # sin movimiento: cada cosa quieta en su sitio
    for n in (4, 5, 7):
        for i in range(n):
            z = Z1 + (Z0 - Z1) * ((i + .5) / n)
            c.append(f'.pk .pk-n{n}-{i}{{transform:scale({1/z:.4f})}}')
    c.append('.pk .pk-senal,.pk .pk-coche{opacity:0}.pk .pk-camion{transform:scale(.055)}')
    m = ['@media (prefers-reduced-motion:no-preference){',
         f'@keyframes pkVen{{{kf_ven()}}}',
         f'.pk .pk-ven{{animation:pkVen {DUR:.2f}s linear infinite}}']
    for n in (4, 5, 7):
        for i in range(n):
            m.append(f'.pk .pk-n{n}-{i}{{animation-delay:-{DUR*i/n:.3f}s}}')
    # señal: un paso cada 15 s
    p = DUR / 15 * 100
    m.append(f'@keyframes pkSenal{{{kf_ven(t1=p)}{p+.01:.2f}%,100%{{transform:scale(1);opacity:0}}}}')
    m.append('.pk .pk-senal{animation:pkSenal 15s linear 4s infinite}')
    # coche de frente: se acerca a 22 + 25 m/s
    dc = (90 - 1.2) / 47; p = dc / 8 * 100
    m.append(f'@keyframes pkCoche{{{kf_ven(90, 1.2, 24, 0, p)}{p+.01:.2f}%,100%{{transform:scale(1);opacity:0}}}}')
    m.append('.pk .pk-coche{animation:pkCoche 8s linear 1s infinite}')
    # camión de delante: se acerca y se aleja despacio
    m.append('@keyframes pkCamion{0%{transform:scale(.042)}50%{transform:scale(.06)}100%{transform:scale(.042)}}')
    m.append('.pk .pk-camion{animation:pkCamion 22s ease-in-out infinite}')
    m.append('}')
    return "\n".join(c + m)

def svg():
    m1, p1 = ridge(3, HZ - 52, 66, .52)
    m2, p2 = ridge(11, HZ - 28, 38, .55)
    m3, p3 = ridge(23, HZ - 14, 16, .58)
    m4, p4 = ridge(41, HZ - 3, 6, .6)
    linea = lambda P: "M" + " L".join(f"{fmt(x)} {fmt(y)}" for x, y in P)
    s = [f'<svg class="pk" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">']
    s.append('<defs>'
             '<linearGradient id="pkg-cielo" x1="0" y1="0" x2="0" y2="1"><stop class="pk-s1" offset="0"/><stop class="pk-s2" offset=".55"/><stop class="pk-s3" offset=".85"/><stop class="pk-s4" offset="1"/></linearGradient>'
             '<linearGradient id="pkg-bruma" x1="0" y1="0" x2="0" y2="1"><stop class="pk-b" offset="0" stop-opacity="0"/><stop class="pk-b" offset="1" stop-opacity=".3"/></linearGradient>'
             '<linearGradient id="pkg-asf" x1="0" y1="0" x2="0" y2="1"><stop class="pk-a1" offset="0"/><stop class="pk-a2" offset=".35"/><stop class="pk-a3" offset="1"/></linearGradient>'
             '<linearGradient id="pkg-suelo" x1="0" y1="0" x2="0" y2="1"><stop class="pk-g1" offset="0"/><stop class="pk-g2" offset="1"/></linearGradient>'
             '<radialGradient id="pkg-halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd08a" stop-opacity=".95"/><stop offset=".45" stop-color="#ff9a55" stop-opacity=".45"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient>'
             '<radialGradient id="pkg-farol" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb46b" stop-opacity=".9"/><stop offset="1" stop-color="#ffb46b" stop-opacity="0"/></radialGradient>'
             '<linearGradient id="pkg-haz" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff3dc" stop-opacity=".38"/><stop offset="1" stop-color="#fff3dc" stop-opacity="0"/></linearGradient>'
             '<radialGradient id="pkg-brillo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
             '<radialGradient id="pkg-rojo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff3b30" stop-opacity=".8"/><stop offset="1" stop-color="#ff3b30" stop-opacity="0"/></radialGradient>'
             '</defs>')
    s.append(f'<rect width="{W}" height="{H}" fill="url(#pkg-cielo)"/>')
    # estrellas y luna (solo de noche, lo decide el CSS)
    random.seed(5)
    est = "".join(f'<circle cx="{fmt(random.uniform(0,W))}" cy="{fmt(random.uniform(4,HZ-60))}" r="{fmt(random.uniform(.4,1.1))}"/>' for _ in range(34))
    s.append(f'<g class="pk-estrellas">{est}</g>')
    s.append('<g class="pk-luna"><circle cx="318" cy="34" r="9" fill="#eef3ff"/><circle cx="314" cy="30.5" r="9" class="pk-luna-sombra"/></g>')
    sx, sy = proj(road_x(160), 160)
    s.append(f'<g class="pk-sol"><circle cx="{fmt(sx+40)}" cy="{fmt(sy-12)}" r="70" fill="url(#pkg-halo)"/><circle cx="{fmt(sx+40)}" cy="{fmt(sy-12)}" r="24" fill="#fff1cf"/></g>')
    s.append('<g class="pk-nubes"><path d="M-80 52h60a14 14 0 0 1 26-8a18 18 0 0 1 32 4h40a8 8 0 0 1 0 8H-80z"/><path d="M150 30h44a10 10 0 0 1 18-6a13 13 0 0 1 24 3h26a6 6 0 0 1 0 7H150z"/></g>')
    s.append(f'<g class="pk-c1"><path class="pk-m1" d="{m1}"/><path class="pk-filo" fill="none" stroke-opacity=".55" stroke-width="1.2" d="{linea(p1)}"/><rect y="{HZ-70}" width="{W}" height="80" fill="url(#pkg-bruma)"/></g>')
    s.append(f'<g class="pk-c2"><path class="pk-m2" d="{m2}"/><path class="pk-filo" fill="none" stroke-opacity=".3" stroke-width=".9" d="{linea(p2)}"/><rect y="{HZ-42}" width="{W}" height="50" fill="url(#pkg-bruma)"/></g>')
    s.append(f'<g class="pk-c3"><path class="pk-m3" d="{m3}"/><path class="pk-m3" d="{pines(p3,5,9,70)}"/><rect y="{HZ-20}" width="{W}" height="24" fill="url(#pkg-bruma)"/></g>')
    s.append(f'<path class="pk-m4" d="{m4}"/><rect y="{HZ}" width="{W}" height="{H-HZ}" fill="url(#pkg-suelo)"/>')
    # gasolinera a lo lejos (luz que respira; de día apagada)
    gx, gy = proj(road_x(55) + 11, 55)
    s.append(f'<g class="pk-gaso"><circle class="pk-gaso-luz" cx="{fmt(gx)}" cy="{fmt(gy-3)}" r="18" fill="url(#pkg-farol)"/><rect x="{fmt(gx-8)}" y="{fmt(gy-6)}" width="16" height="1.6" fill="#ffd9a8"/><rect x="{fmt(gx-7)}" y="{fmt(gy-4.4)}" width=".8" height="4.4" fill="#6d7a92"/><rect x="{fmt(gx+6.2)}" y="{fmt(gy-4.4)}" width=".8" height="4.4" fill="#6d7a92"/><rect x="{fmt(gx+9)}" y="{fmt(gy-5)}" width="7" height="5" fill="#25334d"/><rect x="{fmt(gx+10)}" y="{fmt(gy-4)}" width="5" height="2" fill="#ffc074"/></g>')
    random.seed(77); near = []
    for _ in range(140):
        z = random.uniform(26, 70); side = random.choice([-1, -1, 1]); off = random.uniform(9, 40)
        x, y = proj(road_x(z) + side * off, z); h = 700 * K / z * random.uniform(.7, 1.4) * 1.6; w = h * .36
        if x < -20 or x > W + 20: continue
        near.append((z, f"M{fmt(x)} {fmt(y-h)}L{fmt(x+w/2)} {fmt(y)}L{fmt(x-w/2)} {fmt(y)}Z"))
    near.sort(key=lambda t: -t[0])
    s.append(f'<path class="pk-pino" d="{" ".join(p for _, p in near)}"/>')
    s.append(f'<path fill="url(#pkg-asf)" d="{road()}"/>')
    s.append(f'<path class="pk-haz" d="{haz()}" fill="url(#pkg-haz)"/>')
    s.append(f'<path class="pk-borde" d="{edge_lines(-1)} {edge_lines(1)}"/>')
    s.append(moviles())
    s.append('</svg>')
    return "".join(s)

def css():
    P = {
     "noche": dict(s=["#050c1c", "#0B1E3C", "#1b3a66", "#2c5288"], m=["#1d3a68", "#162f57", "#102546", "#0b1a33"], filo="#7ea3dc", b="#9fc6ff",
                   a=["#2a3550", "#1d2536", "#121722"], g=["#0c1a30", "#050b16"], pino="#08142a", luna="#0B1E3C",
                   ar="#0a1a33", arl="#173056", tr="#0b1424", cc="#1a2130", cv="#0d1118", re="#2a3446", rel="#3d4a60", faro="#fffbe8"),
     "alba":  dict(s=["#0B1E3C", "#3b3f73", "#c2566a", "#ff8a3d"], m=["#8a4f78", "#6a3b66", "#4a2a52", "#2c1b38"], filo="#ffb38a", b="#ffb07a",
                   a=["#6b4a63", "#2c2235", "#15111d"], g=["#2a1c33", "#0d0a14"], pino="#140d1c", luna="#3b3f73",
                   ar="#1c1227", arl="#3a2443", tr="#150d1c", cc="#7a3040", cv="#241a2c", re="#8f7f92", rel="#b49aa8", faro="#fff3dc"),
     "dia":   dict(s=["#2f7fd0", "#6fb2ea", "#bfe1fa", "#e6f4ff"], m=["#8fb2d3", "#7398bd", "#557c62", "#3f6449"], filo="#e8f3ff", b="#ffffff",
                   a=["#6d7682", "#4a525d", "#2f353d"], g=["#5d8a4c", "#3c6534"], pino="#284a2e", luna="#6fb2ea",
                   ar="#2b5530", arl="#4b8043", tr="#5a4130", cc="#c63c34", cv="#2b3a4c", re="#e4e8ee", rel="#b3bcc8", faro="#f6f7f9"),
     "tarde": dict(s=["#1d2350", "#5a3d78", "#c4567a", "#ff9a5a"], m=["#7a4a6e", "#5e3a5e", "#432a4c", "#2a1b36"], filo="#ffa070", b="#ffb08a",
                   a=["#5e4258", "#2c2235", "#15111d"], g=["#2e1d33", "#0f0a14"], pino="#170e1d", luna="#5a3d78",
                   ar="#1a1023", arl="#3a2040", tr="#130b19", cc="#6e2a3a", cv="#1f1626", re="#7d6a84", rel="#a08aa0", faro="#fff3dc"),
    }
    c = ['/* Paisaje de la cabina, estilo Diseño (generado por cabina_paisaje.py) */']
    for luz, p in P.items():
        q = f'.cb-cab[data-luz="{luz}"] .pk'
        c.append(f'{q} .pk-s1{{stop-color:{p["s"][0]}}}{q} .pk-s2{{stop-color:{p["s"][1]}}}{q} .pk-s3{{stop-color:{p["s"][2]}}}{q} .pk-s4{{stop-color:{p["s"][3]}}}'
                 f'{q} .pk-m1{{fill:{p["m"][0]}}}{q} .pk-m2{{fill:{p["m"][1]}}}{q} .pk-m3{{fill:{p["m"][2]}}}{q} .pk-m4{{fill:{p["m"][3]}}}'
                 f'{q} .pk-filo{{stroke:{p["filo"]}}}{q} .pk-b{{stop-color:{p["b"]}}}'
                 f'{q} .pk-a1{{stop-color:{p["a"][0]}}}{q} .pk-a2{{stop-color:{p["a"][1]}}}{q} .pk-a3{{stop-color:{p["a"][2]}}}'
                 f'{q} .pk-g1{{stop-color:{p["g"][0]}}}{q} .pk-g2{{stop-color:{p["g"][1]}}}{q} .pk-pino{{fill:{p["pino"]}}}{q} .pk-luna-sombra{{fill:{p["luna"]}}}'
                 f'{q} .pk-arbol{{fill:{p["ar"]}}}{q} .pk-arbol-luz{{fill:{p["arl"]}}}{q} .pk-tronco{{fill:{p["tr"]}}}'
                 f'{q} .pk-coche-c{{fill:{p["cc"]}}}{q} .pk-coche-v{{fill:{p["cv"]}}}{q} .pk-remolque{{fill:{p["re"]}}}{q} .pk-remolque-l{{fill:{p["rel"]}}}{q} .pk-faro{{fill:{p["faro"]}}}')
    c.append('.pk .pk-estrellas{fill:#dfe8ff}.pk .pk-borde{fill:#e9edf3;opacity:.85}.pk .pk-raya{fill:#f6f1df}.pk .pk-poste{fill:#dfe5ee}.pk .pk-refl{fill:#ff9a3d}'
             '.pk .pk-piloto{fill:#ff3b30}.pk .pk-nubes{fill:#fff;opacity:0}'
             '.pk .pk-sol,.pk .pk-luna,.pk .pk-estrellas,.pk .pk-gaso-luz,.pk .pk-haz,.pk .pk-faro-brillo,.pk .pk-piloto-brillo{opacity:0}')
    c.append('.cb-cab[data-luz="noche"] .pk :is(.pk-estrellas,.pk-luna,.pk-haz,.pk-faro-brillo,.pk-piloto-brillo){opacity:1}'
             '.cb-cab[data-luz="noche"] .pk .pk-refl{fill:#ffb35a}.cb-cab[data-luz="noche"] .pk .pk-poste{fill:#9aa6b8}'
             '.cb-cab[data-luz="noche"] .pk .pk-raya{fill:#fff6dc}'
             '.cb-cab[data-luz="tarde"] .pk :is(.pk-haz,.pk-faro-brillo,.pk-piloto-brillo){opacity:.6}'
             '.cb-cab[data-luz="alba"] .pk .pk-haz{opacity:.3}.cb-cab[data-luz="alba"] .pk :is(.pk-faro-brillo,.pk-piloto-brillo){opacity:.4}'
             '.cb-cab[data-luz="alba"] .pk .pk-estrellas{opacity:.35}'
             '.cb-cab[data-luz="alba"] .pk .pk-sol,.cb-cab[data-luz="tarde"] .pk .pk-sol{opacity:1}'
             '.cb-cab[data-luz="tarde"] .pk .pk-sol{transform:translateX(-150px)}'
             '.cb-cab[data-luz="dia"] .pk .pk-sol{opacity:1;transform:translate(-60px,-70px) scale(.8)}'
             '.cb-cab[data-luz="dia"] .pk .pk-nubes{opacity:.85}.cb-cab[data-luz="alba"] .pk .pk-nubes{opacity:.18}'
             '.cb-cab[data-luz="dia"] .pk .pk-refl{fill:#e88a3a}'
             '.cb-cab:is([data-luz="noche"],[data-luz="tarde"],[data-luz="alba"]) .pk .pk-gaso-luz{opacity:1}')
    c.append(css_moviles())
    c.append('@media (prefers-reduced-motion:no-preference){'
             '.pk .pk-gaso-luz{animation:pkLuz 3.5s ease-in-out infinite alternate}@keyframes pkLuz{to{opacity:.55}}'
             '.pk .pk-nubes{animation:pkNube 90s linear infinite}@keyframes pkNube{to{transform:translateX(160px)}}'
             '.pk .pk-c1{animation:pkDeriva 40s ease-in-out infinite alternate}.pk .pk-c2{animation:pkDeriva 30s ease-in-out infinite alternate}'
             '@keyframes pkDeriva{to{transform:translateX(-6px)}}'
             '}')
    return "\n".join(c)

if __name__ == "__main__":
    open(sys.argv[1], "w").write(svg())
    open(sys.argv[2], "w").write(css())
