#!/usr/bin/env python3
# v495: parte un mapa grande de Europa (PMTiles, zoom 0-13) en cuadros pequeños para «Mapa sin internet» (cada conductor baja los de SU ruta).
#   go-pmtiles extract https://build.protomaps.com/AAAAMMDD.pmtiles europa.pmtiles --bbox=-10,35.9,30,56 --maxzoom=13
#   python3 mapas-cuadros.py europa.pmtiles carpeta
# Cuadros: «b» (uno solo, zoom 0-6), «m» (zoom 7-9, por cuadro de zoom 7) y «d» (zoom 10-13, por cuadro de zoom 10, unos 28 km de lado).
# Cada archivo se rellena con ceros hasta un múltiplo de 64 KB y se llama <múltiplos>-<número>: así la lista que pide Cloudflare al subir
# se calcula sola con las cuentas por tamaño (cuentas.json). «indice.json» dice qué archivo es cada cuadro.
import sys, json, os, mmap, io, collections
from pmtiles.reader import Reader, MmapSource
from pmtiles.tile import tileid_to_zxy, deserialize_directory, zxy_to_tileid, TileType, Compression
from pmtiles.writer import Writer
ENT, SAL = sys.argv[1], sys.argv[2]; os.makedirs(SAL, exist_ok=True); PASO = 65536
f = open(ENT, "rb"); src = MmapSource(f); r = Reader(src); h = r.header(); meta = r.metadata()
def entradas(off, n):
    for e in deserialize_directory(src(off, n)):
        if e.run_length == 0: yield from entradas(h["leaf_directory_offset"] + e.offset, e.length)
        else: yield e
celdas = collections.defaultdict(list)
for e in entradas(h["root_offset"], h["root_length"]):
    for i in range(e.run_length):
        t = e.tile_id + i; z, x, y = tileid_to_zxy(t)
        k = ("b", 0, 0) if z <= 6 else ("m", x >> (z - 7), y >> (z - 7)) if z <= 9 else ("d", x >> (z - 10), y >> (z - 10))
        celdas[k].append((t, e.offset, e.length))
print(len(celdas), "cuadros"); num = collections.Counter(); ind = {}
quita = {k: meta[k] for k in ("attribution", "vector_layers", "name") if k in meta}
for k in sorted(celdas):
    l = sorted(celdas[k])
    if k[0] != "b" and len({o for _, o, _ in l}) == 1: continue  # todo mar
    b = io.BytesIO(); w = Writer(b)
    for t, o, n in l: w.write_tile(t, src(h["tile_data_offset"] + o, n))
    w.finalize({"tile_type": h["tile_type"], "tile_compression": h["tile_compression"], "min_zoom": min(tileid_to_zxy(l[0][0])[0], 13), "max_zoom": tileid_to_zxy(l[-1][0])[0],
        "min_lon_e7": h["min_lon_e7"], "min_lat_e7": h["min_lat_e7"], "max_lon_e7": h["max_lon_e7"], "max_lat_e7": h["max_lat_e7"], "center_zoom": 0, "center_lon_e7": 0, "center_lat_e7": 0}, quita)
    d = b.getvalue(); c = -(-len(d) // PASO); nom = f"{c}-{num[c]}"; num[c] += 1
    assert c * PASO <= 25 * 1024 * 1024, (k, len(d))
    with open(f"{SAL}/{nom}.pmtiles", "wb") as g: g.write(d); g.write(b"\0" * (c * PASO - len(d)))
    ind.setdefault(k[0], {})[f"{k[1]}-{k[2]}"] = nom
json.dump(ind, open(f"{SAL}/indice.json", "w"), separators=(",", ":")); json.dump(num, open("cuentas.json", "w"), separators=(",", ":"))
print(sum(num.values()), "archivos", sum(c * n for c, n in num.items()) * PASO / 1e9, "GB; mayor", max(num) * PASO / 1e6, "MB", os.path.getsize(f"{SAL}/indice.json"))
