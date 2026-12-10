# Capa del tiempo (lluvia, niebla, nieve) para la cabina de Mi día.
# Va encima del paisaje y debajo del marco. La activa .cb-cab[data-tiempo="lluvia|niebla|nieve"].
import random
W, H = 400, 250
def f(v): return f"{v:.1f}".rstrip('0').rstrip('.')

def svg():
    random.seed(5)
    s = ['<svg class="pkt" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice">',
         '<defs><linearGradient id="pkt-niebla" x1="0" y1="0" x2="0" y2="1">'
         '<stop class="pkt-n1" offset="0" stop-opacity="0"/><stop class="pkt-n1" offset=".45" stop-opacity=".95"/>'
         '<stop class="pkt-n1" offset="1" stop-opacity=".35"/></linearGradient></defs>']
    # velo general (oscurece un poco con lluvia, blanquea con niebla o nieve)
    s.append('<rect class="pkt-velo" width="400" height="250"/>')
    # lluvia: dos capas de rayas inclinadas que caen (mosaico que se repite)
    for capa, (n, largo, ancho) in enumerate([(70, 14, .9), (40, 22, 1.4)]):
        d = []
        for _ in range(n):
            x = random.uniform(-40, 420); y = random.uniform(-20, 250)
            for dx, dy in ((0, 0), (55, -250)):
                d.append(f"M{f(x+dx)} {f(y+dy)}l{f(-largo*.22)} {f(largo)}")
        s.append(f'<path class="pkt-lluvia pkt-ll{capa}" stroke-width="{ancho}" stroke-linecap="round" d="{" ".join(d)}"/>')
    # gotas en el cristal: aparecen poco a poco y el limpiaparabrisas las quita
    g = []
    for _ in range(46):
        x = random.uniform(30, 370); y = random.uniform(20, 235); r = random.uniform(1.1, 2.6)
        g.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}"/>')
    s.append(f'<g class="pkt-gotas">{"".join(g)}</g>')
    # niebla: tres bandas que se deslizan despacio
    for i, (y, h) in enumerate([(92, 60), (118, 70), (150, 90)]):
        s.append(f'<rect class="pkt-banda pkt-b{i}" x="-200" y="{y}" width="800" height="{h}" fill="url(#pkt-niebla)" rx="40"/>')
    # nieve: copos en dos capas
    for capa, (n, rmin, rmax) in enumerate([(60, .8, 1.5), (28, 1.6, 2.6)]):
        c = []
        for _ in range(n):
            x = random.uniform(0, 400); y = random.uniform(0, 250); r = f(random.uniform(rmin, rmax))
            for dy in (0, -250):
                c.append(f'<circle cx="{f(x)}" cy="{f(y+dy)}" r="{r}"/>')
        s.append(f'<g class="pkt-nieve pkt-nv{capa}">{"".join(c)}</g>')
    s.append('</svg>')
    return ''.join(s)

CSS = r"""
/* ===== tiempo real encima del paisaje (lluvia, niebla, nieve) ===== */
.pkt { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 3; pointer-events: none; }
.pkt > * { display: none; }
.pkt-velo { fill: #1b2738; opacity: 0; transition: opacity 1.2s; }
.pkt-n1 { stop-color: #d7dde6; }
.cb-cab[data-luz="noche"] .pkt-n1 { stop-color: #7d8aa3; }
.cb-cab[data-luz="alba"] .pkt-n1, .cb-cab[data-luz="tarde"] .pkt-n1 { stop-color: #e9c9c0; }
.pkt-lluvia { stroke: #cfe0f5; fill: none; opacity: .55; }
.pkt-ll1 { opacity: .75; }
.cb-cab[data-luz="noche"] .pkt-lluvia { stroke: #9fb6d6; }
.pkt-gotas circle { fill: #e8f2ff; fill-opacity: .28; stroke: #fff; stroke-opacity: .35; stroke-width: .5; }
.pkt-nieve circle { fill: #fff; opacity: .85; }
.pkt-nv0 circle { opacity: .6; }

/* lluvia */
.cb-cab[data-tiempo="lluvia"] :is(.pkt-velo, .pkt-lluvia, .pkt-gotas) { display: inline; }
.cb-cab[data-tiempo="lluvia"] .pkt-velo { opacity: .28; }
/* niebla */
.cb-cab[data-tiempo="niebla"] :is(.pkt-velo, .pkt-banda) { display: inline; }
.cb-cab[data-tiempo="niebla"] .pkt-velo { fill: #d3d9e2; opacity: .5; }
.cb-cab[data-tiempo="niebla"][data-luz="noche"] .pkt-velo { fill: #56627a; opacity: .4; }
/* nieve */
.cb-cab[data-tiempo="nieve"] :is(.pkt-velo, .pkt-nieve) { display: inline; }
.cb-cab[data-tiempo="nieve"] .pkt-velo { fill: #dfe6ef; opacity: .18; }
.cb-cab[data-tiempo="nieve"][data-luz="noche"] .pkt-velo { fill: #3b4a63; opacity: .25; }
/* con niebla o nieve el paisaje lejano se ve menos */
.cb-cab:is([data-tiempo="niebla"], [data-tiempo="nieve"]) .pk :is(.pk-c1, .pk-c2) { opacity: .45; }
.cb-cab[data-tiempo] .pk .pk-sol { opacity: .3; }

@keyframes pktCae { from { transform: translate(0, 0); } to { transform: translate(-55px, 250px); } }
@keyframes pktNieva { from { transform: translate(0, 0); } 50% { transform: translate(10px, 125px); } to { transform: translate(0, 250px); } }
@keyframes pktDesliza { from { transform: translateX(-60px); } to { transform: translateX(60px); } }
@keyframes pktGotas { 0%, 8% { opacity: 0; } 70%, 100% { opacity: 1; } }
@keyframes pktLimpia { 0%, 62% { transform: rotate(0); } 78% { transform: rotate(-82deg); } 94%, 100% { transform: rotate(0); } }
@media (prefers-reduced-motion: no-preference) {
  .cb-cab:not([data-efectos="no"]) .pkt-ll0 { animation: pktCae .7s linear infinite; }
  .cb-cab:not([data-efectos="no"]) .pkt-ll1 { animation: pktCae .45s linear infinite; }
  .cb-cab:not([data-efectos="no"]) .pkt-gotas { animation: pktGotas 2.6s linear infinite; }
  .cb-cab:not([data-efectos="no"]) .pkt-nv0 { animation: pktNieva 9s linear infinite; }
  .cb-cab:not([data-efectos="no"]) .pkt-nv1 { animation: pktNieva 5.5s linear infinite; }
  .cb-cab:not([data-efectos="no"]) .pkt-b0 { animation: pktDesliza 26s ease-in-out infinite alternate; }
  .cb-cab:not([data-efectos="no"]) .pkt-b1 { animation: pktDesliza 34s ease-in-out infinite alternate-reverse; }
  .cb-cab:not([data-efectos="no"]) .pkt-b2 { animation: pktDesliza 41s ease-in-out infinite alternate; }
  /* el limpiaparabrisas barre solo con lluvia o nieve, al compás de las gotas */
  .cb-cab:not([data-efectos="no"]):is([data-tiempo="lluvia"], [data-tiempo="nieve"]):not(.cb-barre) .cb-limpia { animation: pktLimpia 2.6s cubic-bezier(.65, 0, .35, 1) infinite; }
  .cb-cab:not([data-efectos="no"]):is([data-tiempo="lluvia"], [data-tiempo="nieve"]):not(.cb-barre) .cb-l2 { animation-delay: .06s; }
}
.pkt-nieve, .pkt-lluvia { transform-box: view-box; }
.cb-cab[data-tiempo] .pk :is(.pk-estrellas, .pk-luna, .pk-luna-sombra) { opacity: .15; }

"""

if __name__ == '__main__':
    import sys
    open(sys.argv[1], 'w').write(svg())
    open(sys.argv[2], 'w').write(CSS)
