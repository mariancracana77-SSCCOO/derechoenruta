# Las otras escenas de la cabina (carga/espera, gasolinera, descanso, casa) con el mismo
# fondo que «conduce» (estilo Diseño). Mantiene las clases que ya anima cabina.css:
# cb-persiana, cb-sem-r, cb-sem-v, cb-focos, cb-neon, cb-escaparate, cb-rotulo.
# Uso: python3 escenas.py carpeta_salida
import random, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cabina_paisaje import ridge, fmt, W, H, HZ

# Cada escena tiene su paisaje propio (mismo estilo): semillas y alturas distintas.
FONDOS = {
  "pkca": dict(sem=(51, 52, 53, 54), alto=.45, extra="fabrica"),   # polígono: colinas bajas y una fábrica lejos
  "pkcf": dict(sem=(61, 62, 63, 64), alto=.8,  extra=""),          # gasolinera de carretera: sierra media
  "pkdu": dict(sem=(71, 72, 73, 74), alto=.6,  extra="pueblo"),    # área de descanso: luces de un pueblo al fondo
  "pkcs": dict(sem=(81, 82, 83, 84), alto=1.1, extra=""),          # casa: montaña alta y prado
}
def fondo(pre, con_pinos=True):
    f = FONDOS[pre]; a = f["alto"]; e = f["sem"]
    m1, p1 = ridge(e[0], HZ - 52 * a, 66 * a, .52)
    m2, p2 = ridge(e[1], HZ - 28 * a, 38 * a, .55)
    m3, p3 = ridge(e[2], HZ - 14, 16, .58)
    m4, _ = ridge(e[3], HZ - 3, 6, .6)
    linea = lambda P: "M" + " L".join(f"{fmt(x)} {fmt(y)}" for x, y in P)
    random.seed(5)
    est = "".join(f'<circle cx="{fmt(random.uniform(0,W))}" cy="{fmt(random.uniform(4,HZ-60))}" r="{fmt(random.uniform(.4,1.1))}"/>' for _ in range(34))
    random.seed(8); pin = []
    for _ in range(60):
        i = random.randrange(len(p3) - 1); x, y = p3[i]; h = random.uniform(5, 10); w = h * .42
        pin.append(f"M{fmt(x)} {fmt(y-h)}L{fmt(x+w/2)} {fmt(y)}L{fmt(x-w/2)} {fmt(y)}Z")
    s = [f'<defs><linearGradient id="{pre}-cielo" x1="0" y1="0" x2="0" y2="1"><stop class="pk-s1" offset="0"/><stop class="pk-s2" offset=".55"/><stop class="pk-s3" offset=".85"/><stop class="pk-s4" offset="1"/></linearGradient>'
         f'<linearGradient id="{pre}-bruma" x1="0" y1="0" x2="0" y2="1"><stop class="pk-b" offset="0" stop-opacity="0"/><stop class="pk-b" offset="1" stop-opacity=".3"/></linearGradient>'
         f'<radialGradient id="{pre}-halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd08a" stop-opacity=".95"/><stop offset=".45" stop-color="#ff9a55" stop-opacity=".45"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient>'
         f'<radialGradient id="{pre}-farol" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffc27a" stop-opacity=".85"/><stop offset="1" stop-color="#ffb46b" stop-opacity="0"/></radialGradient>'
         f'<radialGradient id="{pre}-blanca" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#eaf4ff" stop-opacity=".7"/><stop offset="1" stop-color="#eaf4ff" stop-opacity="0"/></radialGradient>'
         '</defs>',
         f'<rect width="{W}" height="{H}" fill="url(#{pre}-cielo)"/>',
         f'<g class="pk-estrellas">{est}</g>',
         '<g class="pk-luna"><circle cx="318" cy="34" r="9" fill="#eef3ff"/><circle cx="314" cy="30.5" r="9" class="pk-luna-sombra"/></g>',
         f'<g class="pk-sol"><circle cx="300" cy="96" r="70" fill="url(#{pre}-halo)"/><circle cx="300" cy="96" r="24" fill="#fff1cf"/></g>',
         '<g class="pk-nubes"><path d="M-80 52h60a14 14 0 0 1 26-8a18 18 0 0 1 32 4h40a8 8 0 0 1 0 8H-80z"/><path d="M150 30h44a10 10 0 0 1 18-6a13 13 0 0 1 24 3h26a6 6 0 0 1 0 7H150z"/></g>',
         f'<g class="pk-c1"><path class="pk-m1" d="{m1}"/><path class="pk-filo" fill="none" stroke-opacity=".55" stroke-width="1.2" d="{linea(p1)}"/><rect y="{HZ-70}" width="{W}" height="80" fill="url(#{pre}-bruma)"/></g>',
         f'<g class="pk-c2"><path class="pk-m2" d="{m2}"/><path class="pk-filo" fill="none" stroke-opacity=".3" stroke-width=".9" d="{linea(p2)}"/><rect y="{HZ-42}" width="{W}" height="50" fill="url(#{pre}-bruma)"/></g>',
         f'<g class="pk-c3"><path class="pk-m3" d="{m3}"/>' + (f'<path class="pk-m3" d="{" ".join(pin)}"/>' if con_pinos else '') + f'<rect y="{HZ-20}" width="{W}" height="24" fill="url(#{pre}-bruma)"/></g>',
         f'<path class="pk-m4" d="{m4}"/>']
    if f["extra"] == "fabrica":
        s.append('<g class="pk-m2"><rect x="300" y="96" width="46" height="26"/><rect x="306" y="72" width="6" height="26"/><rect x="320" y="80" width="5" height="18"/><path d="M346 104l10-8v8l10-8v8l10-8v26h-30z"/></g>'
                 '<g class="pk-humo-f"><circle cx="309" cy="66" r="4"/><circle cx="312" cy="58" r="5"/><circle cx="308" cy="48" r="6"/></g>')
    if f["extra"] == "pueblo":
        random.seed(12)
        s.append('<g class="pk-pueblo">' + "".join(f'<rect x="{fmt(random.uniform(60,340))}" y="{fmt(HZ-4-random.uniform(0,6))}" width="1.6" height="1.6"/>' for _ in range(40)) + '</g>'
                 + '<g class="pk-m3"><path d="M150 124v-8h6v-4h4v4h8v8zM240 124v-10h8v10zM252 124v-6h10v6z"/></g>')
    return "".join(s)

def pino(x, y, h, cls="pk-arbol"):
    w = h * .42
    return (f'<path class="pk-tronco" d="M{fmt(x-.04*h)} {fmt(y)}h{fmt(.08*h)}v{fmt(-.14*h)}h{fmt(-.08*h)}z"/>'
            f'<path class="{cls}" d="M{fmt(x-w/2)} {fmt(y-.12*h)}L{fmt(x+w/2)} {fmt(y-.12*h)}L{fmt(x)} {fmt(y-.72*h)}ZM{fmt(x-.36*w)} {fmt(y-.42*h)}L{fmt(x+.36*w)} {fmt(y-.42*h)}L{fmt(x)} {fmt(y-h)}Z"/>'
            f'<path class="pk-arbol-luz" d="M{fmt(x)} {fmt(y-.12*h)}L{fmt(x+w/2)} {fmt(y-.12*h)}L{fmt(x)} {fmt(y-.72*h)}ZM{fmt(x)} {fmt(y-.42*h)}L{fmt(x+.36*w)} {fmt(y-.42*h)}L{fmt(x)} {fmt(y-h)}Z"/>')

def coches_lejos(pre):
    # carretera al fondo con coches que cruzan (de día carrocería, de noche faros)
    return (f'<rect class="pk-via" y="{HZ+1}" width="{W}" height="5"/>'
            f'<g class="pk-cruza pk-cruza1"><rect x="-14" y="{HZ+.5}" width="12" height="4" rx="1.5" class="pk-coche-c"/><circle class="pk-faro-l" cx="-1.5" cy="{HZ+3}" r="1.1"/></g>'
            f'<g class="pk-cruza pk-cruza2"><rect x="0" y="{HZ+2}" width="22" height="6" rx="1" class="pk-remolque"/><rect x="-6" y="{HZ+3}" width="6" height="5" rx="1" class="pk-coche-c"/><circle class="pk-piloto-l" cx="22" cy="{HZ+7}" r="1"/></g>')

def svg_carga():
    pre = "pkca"
    s = [f'<svg class="pk" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">', fondo(pre)]
    s.append(f'<defs><linearGradient id="{pre}-dentro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6cf"/><stop offset="1" stop-color="#ffb98a"/></linearGradient>'
             f'<pattern id="{pre}-lamas" width="8" height="9" patternUnits="userSpaceOnUse"><rect width="8" height="9" class="pk-lama"/><rect y="7.5" width="8" height="1.5" class="pk-lama-l"/></pattern></defs>')
    s.append(f'<rect class="pk-patio" y="{HZ}" width="{W}" height="{H-HZ}"/>')
    s.append(pino(22, 150, 46) + pino(46, 146, 34) + pino(378, 150, 50) + pino(356, 146, 30))
    # nave
    s.append('<rect class="pk-nave" x="62" y="40" width="276" height="160"/>')
    s.append('<path class="pk-nave-l" d="' + "".join(f"M{x} 46v150" for x in range(74, 338, 14)) + '" stroke-width="1.4"/>')
    s.append('<rect class="pk-nave-t" x="56" y="34" width="288" height="8" rx="1"/>')
    s.append('<g class="cb-focos"><rect x="74" y="50" width="22" height="3" rx="1.5" fill="#eaf4ff"/><rect x="304" y="50" width="22" height="3" rx="1.5" fill="#eaf4ff"/></g>')
    s.append(f'<g class="pk-luz-noche"><ellipse cx="85" cy="70" rx="26" ry="30" fill="url(#{pre}-blanca)"/><ellipse cx="315" cy="70" rx="26" ry="30" fill="url(#{pre}-blanca)"/></g>')
    # muelle con su puerta (mismas medidas que antes: la persiana sube 116)
    s.append('<rect x="100" y="64" width="200" height="132" fill="#0b0f16"/>')
    s.append(f'<rect x="108" y="72" width="184" height="124" fill="url(#{pre}-dentro)"/>')
    s.append('<g opacity=".8"><path d="M120 96h160M120 132h160M120 168h160" stroke="#a5683f" stroke-width="3"/><path d="M122 82v110M278 82v110M200 82v110" stroke="#8a5631" stroke-width="3"/>'
             '<g fill="#c98a52"><rect x="128" y="104" width="22" height="26" rx="2"/><rect x="154" y="110" width="18" height="20" rx="2"/><rect x="208" y="102" width="26" height="28" rx="2"/><rect x="240" y="110" width="20" height="20" rx="2"/><rect x="130" y="142" width="26" height="24" rx="2"/><rect x="214" y="140" width="22" height="26" rx="2"/><rect x="244" y="146" width="24" height="20" rx="2"/></g></g>')
    s.append(f'<rect class="cb-persiana" x="108" y="72" width="184" height="124" fill="url(#{pre}-lamas)"/>')
    s.append('<rect x="100" y="64" width="6" height="132" fill="#1f5fb0"/><rect x="294" y="64" width="6" height="132" fill="#1f5fb0"/><rect x="100" y="60" width="200" height="6" fill="#1f5fb0"/>')
    s.append('<rect x="186" y="44" width="28" height="13" rx="3" fill="#0d3b66"/><text x="200" y="54.5" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" font-family="sans-serif">4</text>')
    s.append('<rect x="306" y="70" width="16" height="32" rx="4" fill="#0b0f16"/><circle class="cb-sem-r" cx="314" cy="79" r="4.6"/><circle class="cb-sem-v" cx="314" cy="93" r="4.6"/>')
    s.append('<circle class="pk-girofaro" cx="92" cy="60" r="3.2"/>')
    # muelle elevado, topes y suelo del patio
    s.append('<rect class="pk-muelle" x="62" y="196" width="276" height="8"/><path d="M62 196h276" stroke="#f2c230" stroke-width="2"/>'
             '<g fill="#111"><rect x="112" y="194" width="8" height="12" rx="1.5"/><rect x="280" y="194" width="8" height="12" rx="1.5"/></g>')
    s.append('<path d="M0 222h400" stroke="#e8eef5" stroke-width="2.4" stroke-dasharray="18 12" opacity=".5"/><path d="M96 206l-30 44M304 206l30 44" stroke="#f2c230" stroke-width="2.4" opacity=".7"/>')
    s.append('</svg>')
    return "".join(s)

def svg_cafe():
    pre = "pkcf"
    s = [f'<svg class="pk" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">', fondo(pre)]
    s.append(coches_lejos(pre))
    s.append(f'<rect class="pk-patio" y="{HZ+7}" width="{W}" height="{H-HZ-7}"/>')
    s.append(pino(16, 168, 52) + pino(384, 160, 44))
    # tienda
    s.append('<rect class="pk-tienda" x="282" y="100" width="100" height="74"/><rect class="pk-nave-t" x="278" y="94" width="108" height="8"/>')
    s.append('<rect class="cb-escaparate" x="292" y="112" width="58" height="40" rx="2" fill="#ffcfa6"/>'
             '<g fill="#9a5f3a" opacity=".75"><circle cx="308" cy="132" r="5"/><rect x="303" y="137" width="10" height="15" rx="4"/><circle cx="334" cy="130" r="5"/><rect x="329" y="135" width="10" height="17" rx="4"/></g>'
             '<rect x="356" y="122" width="18" height="52" fill="#25334d"/><rect x="359" y="126" width="12" height="20" fill="#ffcfa6" opacity=".8"/>'
             '<text x="321" y="168" text-anchor="middle" font-size="10" font-weight="800" fill="#ff9a4a" font-family="sans-serif" class="cb-rotulo">CAFÉ</text>')
    # marquesina con su luz
    s.append(f'<g class="pk-luz-noche"><ellipse cx="160" cy="176" rx="120" ry="26" fill="url(#{pre}-blanca)"/></g>')
    s.append('<rect x="64" y="76" width="8" height="100" class="pk-pilar"/><rect x="248" y="76" width="8" height="100" class="pk-pilar"/>')
    s.append('<rect class="pk-marquesina" x="40" y="58" width="240" height="18" rx="2"/><rect x="40" y="70" width="240" height="4" fill="#d83a2e"/>')
    s.append('<rect class="cb-neon" x="48" y="76" width="224" height="3" rx="1.5" fill="#bfe9ff"/>')
    s.append('<g><rect x="118" y="122" width="22" height="52" rx="3" class="pk-surtidor"/><rect x="123" y="130" width="12" height="9" rx="1.5" fill="#0d3b66"/><rect x="170" y="122" width="22" height="52" rx="3" class="pk-surtidor"/><rect x="175" y="130" width="12" height="9" rx="1.5" fill="#0d3b66"/>'
             '<rect x="114" y="172" width="82" height="5" rx="2" class="pk-isleta"/></g>')
    # precio que parpadea un poco de noche
    s.append('<rect x="18" y="88" width="30" height="46" rx="2" class="pk-totem"/><text x="33" y="104" text-anchor="middle" font-size="8" font-weight="800" fill="#5fe39a" font-family="sans-serif" class="pk-precio">1,52</text><text x="33" y="120" text-anchor="middle" font-size="8" font-weight="800" fill="#ffd34a" font-family="sans-serif" class="pk-precio">1,61</text><rect x="31" y="134" width="4" height="40" class="pk-pilar"/>')
    s.append('<path d="M0 200h400" stroke="#e8eef5" stroke-width="2" stroke-dasharray="16 12" opacity=".35"/>')
    s.append('</svg>')
    return "".join(s)

def svg_duerme():
    pre = "pkdu"
    s = [f'<svg class="pk" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">', fondo(pre)]
    s.append(coches_lejos(pre))
    s.append(f'<rect class="pk-patio" y="{HZ+7}" width="{W}" height="{H-HZ-7}"/>')
    s.append(pino(150, 140, 40) + pino(170, 136, 28) + pino(236, 138, 34))
    # camiones aparcados (remolques de lado), con sus luces de gálibo
    def camion(x, y, largo, alto, cab):
        r = f'<rect class="pk-remolque" x="{x}" y="{y-alto}" width="{largo}" height="{alto}" rx="1.5"/><rect class="pk-remolque-l" x="{x}" y="{y-alto}" width="{largo}" height="3"/>'
        cx = x + largo + 2 if cab == 1 else x - 22
        r += f'<rect class="pk-cabina" x="{cx}" y="{y-alto*.82}" width="20" height="{alto*.82}" rx="3"/><rect class="pk-coche-v" x="{cx+(12 if cab==1 else 2)}" y="{y-alto*.74}" width="6" height="{alto*.26}" rx="1"/>'
        r += f'<rect fill="#11151b" x="{x+6}" y="{y-1}" width="{largo-12}" height="4"/>'
        for k in range(4):
            r += f'<circle class="pk-galibo" cx="{fmt(x+6+k*(largo-12)/3)}" cy="{y-alto+6}" r="1.4"/>'
        return r + f'<circle fill="#0b0d11" cx="{x+12}" cy="{y+3}" r="5"/><circle fill="#0b0d11" cx="{x+26}" cy="{y+3}" r="5"/><circle fill="#0b0d11" cx="{x+largo-14}" cy="{y+3}" r="5"/>'
    s.append(camion(18, 176, 110, 52, 1) + camion(270, 172, 104, 46, -1))
    # farola de sodio
    s.append(f'<g class="pk-farola"><ellipse class="pk-farola-luz" cx="210" cy="150" rx="80" ry="60" fill="url(#{pre}-farol)"/></g>'
             '<rect x="208" y="58" width="4" height="122" class="pk-pilar"/><path d="M210 60h16" stroke-width="3" class="pk-brazo"/><rect x="222" y="58" width="12" height="4" rx="2" fill="#ffd9a8"/>')
    s.append('<g class="pk-plazas" stroke="#e8eef5" stroke-width="2" opacity=".45"><path d="M150 250l14-58M246 250l-6-58M340 250l-24-58"/><path d="M0 192h400"/></g>')
    s.append('<g class="pk-senal-p"><rect x="370" y="96" width="4" height="84" class="pk-pilar"/><rect x="358" y="78" width="28" height="24" rx="3" fill="#1f5fb0"/><text x="372" y="96" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="sans-serif">P</text></g>')
    s.append('</svg>')
    return "".join(s)

def svg_casa():
    pre = "pkcs"
    s = [f'<svg class="pk" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">', fondo(pre)]
    s.append(f'<rect class="pk-prado" y="{HZ}" width="{W}" height="{H-HZ}"/>')
    s.append(pino(30, 160, 60) + pino(60, 156, 40) + pino(380, 166, 64))
    s.append('<g class="pk-casa"><path class="pk-pared" d="M236 124l56-40 56 40v54H236z"/>'
             '<path class="pk-tejado" d="M224 128l68-52 68 52-7 6-61-46-61 46z"/>'
             '<rect class="pk-chimenea" x="318" y="86" width="12" height="22"/>'
             '<rect class="pk-ventana" x="252" y="134" width="26" height="20" rx="2"/><path d="M265 134v20M252 144h26" stroke="#0000" stroke-width="0"/>'
             '<rect class="pk-puerta" x="304" y="140" width="22" height="38" rx="2"/><circle cx="321" cy="160" r="1.4" fill="#ffd34a"/></g>')
    s.append('<g class="pk-humo"><circle cx="324" cy="80" r="5"/><circle cx="328" cy="70" r="6"/><circle cx="322" cy="58" r="7"/></g>')
    s.append('<g class="pk-valla" stroke-width="3"><path d="M90 150h130M90 164h130"/><path d="M98 142v36M124 142v36M150 142v36M176 142v36M202 142v36"/></g>')
    s.append('<path class="pk-camino" d="M304 178l-40 72h70l-8-72z"/>')
    s.append('</svg>')
    return "".join(s)

def css():
    P = {  # nave, lama, lama-l, patio, tienda, marquesina, pilar, surtidor, totem, cabina, prado, pared, tejado, ventana, puerta, valla, camino, via
     "noche": "#2a3850 #3a4a63 #232e40 #10151f #26334a #c9d3e0 #5b6779 #d9e0ea #1a2232 #2b3a52 #0c1a2c #3b4660 #4a2630 #ffcf7a #2a1e1a #4a5670 #161d2a #0e1420",
     "alba":  "#7a6a86 #8f7f97 #5e506a #2a2030 #5e4a64 #e7d6dc #8a7686 #efe3e8 #3a2a40 #6a4a5c #2c2032 #8a6f7e #7a3a40 #ffd59a #4a2e26 #8a7486 #3a2c3c #2a1e2c",
     "dia":   "#c9d2dc #b8c3cf #94a1b0 #6f7782 #e6dccb #ffffff #9aa4b0 #f4f6f9 #2b3446 #3d6fa8 #6f9f55 #ead9bf #a24a38 #7fa8c8 #6b4a35 #f4efe6 #b8a587 #4a505a",
     "tarde": "#6a5470 #7c6684 #4f4058 #251a2a #5a4660 #e9d4d8 #7f6a80 #eadde3 #33243a #5e3f58 #281c2c #7e6474 #6e3238 #ffd08a #3e2822 #7e6a7c #33263a #261a28",
    }
    claves = "nave lama lama-l patio tienda marquesina pilar surtidor totem cabina prado pared tejado ventana puerta valla camino via".split()
    c = ['/* Escenas de la cabina (carga, gasolinera, descanso, casa) en el estilo de Diseño */']
    for luz, v in P.items():
        q = f'.cb-cab[data-luz="{luz}"] .pk'
        cols = dict(zip(claves, v.split()))
        r = ""
        for k, col in cols.items():
            prop = "stroke" if k in ("valla",) else "fill"
            r += f'{q} .pk-{k}{{{prop}:{col}}}'
        r += f'{q} .pk-nave-l{{stroke:{cols["lama-l"]};opacity:.5}}{q} .pk-nave-t{{fill:{cols["lama-l"]}}}{q} .pk-muelle{{fill:{cols["lama-l"]}}}{q} .pk-isleta{{fill:{cols["pilar"]}}}{q} .pk-brazo{{stroke:{cols["pilar"]}}}{q} .pk-chimenea{{fill:{cols["tejado"]}}}'
        c.append(r)
    c.append('.pk .pk-luz-noche,.pk .pk-faro-l{opacity:0}.pk .pk-galibo{fill:#ff9a3d}.pk .pk-piloto-l{fill:#ff3b30}.pk .pk-faro-l{fill:#fffbe8}'
             '.pk .pk-humo,.pk .pk-humo-f{fill:#e8ecf2;opacity:.35}.pk .pk-pueblo{fill:#ffc27a;opacity:0}.cb-cab:is([data-luz="noche"],[data-luz="tarde"],[data-luz="alba"]) .pk .pk-pueblo{opacity:.9}'
             '.pk .pk-girofaro{fill:#ff9a3d;opacity:.35}.pk .pk-precio{opacity:.9}'
             '.cb-cab:is([data-luz="noche"],[data-luz="tarde"]) .pk :is(.pk-luz-noche,.pk-faro-l){opacity:1}'
             '.cb-cab[data-luz="alba"] .pk .pk-luz-noche{opacity:.5}'
             '.cb-cab[data-luz="dia"] .pk .pk-farola-luz{opacity:0}.cb-cab[data-luz="dia"] .pk .pk-ventana{fill:#7fa8c8}'
             '.cb-cab:is([data-luz="noche"],[data-luz="tarde"]) .pk .pk-ventana{filter:drop-shadow(0 0 6px #ffcf7a)}'
             '.cb-cab[data-modo="espera"] .pk .pk-girofaro{opacity:.2}')
    c.append('@media (prefers-reduced-motion:no-preference){'
             '.pk .pk-cruza{animation:pkCruza 11s linear infinite}.pk .pk-cruza2{animation-duration:16s;animation-delay:-6s;animation-direction:reverse}'
             '@keyframes pkCruza{from{transform:translateX(-30px)}to{transform:translateX(430px)}}'
             '.pk .pk-galibo{animation:pkGalibo 3s ease-in-out infinite alternate}@keyframes pkGalibo{to{opacity:.35}}'
             '.pk .pk-farola-luz{animation:pkLuz 4s ease-in-out infinite alternate}'
             '.cb-cab:is([data-modo="carga"],[data-modo="descarga"]) .pk .pk-girofaro{animation:pkGiro .9s steps(2) infinite}@keyframes pkGiro{50%{opacity:1;filter:drop-shadow(0 0 5px #ff9a3d)}}'
             '.pk .pk-humo-f circle{animation:pkHumo 5s ease-out infinite;transform-box:fill-box;transform-origin:center}.pk .pk-humo-f circle:nth-child(2){animation-delay:-1.7s}.pk .pk-humo-f circle:nth-child(3){animation-delay:-3.4s}'
             '.pk .pk-humo circle{animation:pkHumo 4s ease-out infinite;transform-box:fill-box;transform-origin:center}'
             '.pk .pk-humo circle:nth-child(2){animation-delay:-1.3s}.pk .pk-humo circle:nth-child(3){animation-delay:-2.6s}'
             '@keyframes pkHumo{0%{transform:translate(0,14px) scale(.5);opacity:0}30%{opacity:.6}100%{transform:translate(6px,-14px) scale(1.4);opacity:0}}'
             '.cb-cab:is([data-luz="noche"],[data-luz="tarde"]) .pk .pk-precio{animation:pkLuz 2.5s ease-in-out infinite alternate}'
             '}')
    return "\n".join(c)

if __name__ == "__main__":
    d = sys.argv[1]
    for n, f in (("carga", svg_carga), ("cafe", svg_cafe), ("duerme", svg_duerme), ("casa", svg_casa)):
        open(os.path.join(d, f"esc_{n}.svg"), "w").write(f())
    open(os.path.join(d, "escenas.css"), "w").write(css())
    print("ok")
