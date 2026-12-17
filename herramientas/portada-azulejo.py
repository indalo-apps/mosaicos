#!/usr/bin/env python3
# 5.7.1 · Portada de Inicio: el «Lazo de 8» del Patio de las Muñecas como alicatado de verdad (piezas de barro vidriado
# cortadas, juntas de cal, esmalte con aguas, brillo distinto en cada pieza, craquelado y algún desconchón).
# Uso: python3 herramientas/portada-azulejo.py herramientas/lazo-de-8.svg  → escribe portada-azulejo.webp (1600 × 832) y herramientas/portada-azulejo.svg.txt (el <svg> de la portada, que se pega en src/cuerpo.html)
#   lazo-de-8.svg es el SVG de la miniatura «Lazo de 8» de la lista del Alcázar (polígonos con su color, cuadro de 24 unidades).
# Necesita: pip install cairocffi opencv-python-headless numpy pillow
import re, sys, math, os
import numpy as np, cairocffi as cairo, cv2
from PIL import Image

RAIZ = os.path.join(os.path.dirname(__file__), '..')
W, H = 1600, 832           # 4 px por unidad del viewBox de la portada (-200 -104 400 208)
PX = 4.0                   # px por unidad del SVG
S = 6.0                    # unidades del SVG por unidad del patrón (cuadro de 24 → 144)
C0 = (12, 12)              # la estrella negra del centro va en el centro de la banda
PER = 24
JUNTA = 0.055              # media junta, en unidades del patrón

svg = open(sys.argv[1]).read()
polis = []
for m in re.finditer(r'<polygon[^>]*points="([^"]+)"[^>]*fill="(#\w+)"', svg):
    pts = [tuple(map(float, p.split(','))) for p in m.group(1).split()]
    polis.append((pts, m.group(2)))

# La cinta (lacería): caminos con trazo blanco encima de las piezas
cintas = []
for m in re.finditer(r'<path d="([^"]+)"[^>]*stroke="#fbfaf5"[^>]*stroke-width="([\d.]+)"', svg):
    d = m.group(1).strip(); cerr = d.endswith('Z')
    pts = [tuple(map(float, p.split(','))) for p in d.rstrip('Z').lstrip('M').split('L')]
    if cerr: pts.append(pts[0])
    cintas.append(pts); ANCHO = float(m.group(2))
ANCHO *= 1.12

# Se repite el cuadro hasta cubrir la banda y se quitan las piezas repetidas
mx, my = 200 / S + 3, 104 / S + 3
piezas, vistos = [], set()
for i in range(-3, 4):
    for j in range(-2, 3):
        for pts, col in polis:
            q = [(x + i * PER - C0[0], y + j * PER - C0[1]) for x, y in pts]
            cx = sum(p[0] for p in q) / len(q); cy = sum(p[1] for p in q) / len(q)
            if abs(cx) > mx + 4 or abs(cy) > my + 4: continue
            k = (round(cx, 1), round(cy, 1), col)
            if k in vistos: continue
            vistos.add(k); piezas.append((q, col))

lazos, vistos_l = [], set()
for i in range(-3, 4):
    for j in range(-2, 3):
        for pts in cintas:
            q = [(x + i * PER - C0[0], y + j * PER - C0[1]) for x, y in pts]
            if abs(i * PER - C0[0] + 12) > mx + 14 or abs(j * PER - C0[1] + 12) > my + 14: continue
            # solo vale lo que cae dentro de su cuadro (fuera, los caminos de la miniatura no se repiten igual)
            lazos.append((q, (i * PER - C0[0], j * PER - C0[1])))

def a_px(x, y):  # unidad del patrón → píxel
    return W / 2 + x * S * PX, H / 2 + y * S * PX

def dibujar(fn, antialias=True, fondo=(0, 0, 0)):
    sup = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H); c = cairo.Context(sup)
    if not antialias: c.set_antialias(cairo.ANTIALIAS_NONE)
    c.set_source_rgb(*fondo); c.paint(); fn(c); sup.flush()
    a = np.frombuffer(sup.get_data(), np.uint8).reshape(H, sup.get_stride() // 4, 4)[:, :W]
    return a[..., 2::-1].copy()  # BGRA → RGB

def camino(c, q):
    c.move_to(*a_px(*q[0]))
    for p in q[1:]: c.line_to(*a_px(*p))
    c.close_path()

# Mapa de piezas: 0 = cinta blanca (lo que no es pieza de color), 1..n = cada pieza. Las juntas se sacan de los bordes.
def ids(c):
    for n, (q, col) in enumerate(piezas, 1):
        c.set_source_rgb((n & 255) / 255, ((n >> 8) & 255) / 255, 0); camino(c, q); c.fill()
BASE = len(piezas) + 10
idm = dibujar(ids, antialias=False)
lab = idm[..., 0].astype(np.int32) + (idm[..., 1].astype(np.int32) << 8)
# La cinta: su forma entera (con las esquinas a inglete) y, dentro, cada tramo recto es una pieza. En los cruces una pasa
# por encima y la otra se corta, como en la obra.
def forma_cinta(c):
    c.set_source_rgb(1, 1, 1); c.set_line_width(ANCHO * S * PX); c.set_line_join(cairo.LINE_JOIN_MITER); c.set_miter_limit(8)
    for q, (ox, oy) in lazos:
        c.save(); x0, y0 = a_px(ox, oy); c.rectangle(x0 - .5, y0 - .5, PER * S * PX + 1, PER * S * PX + 1); c.clip()
        c.move_to(*a_px(*q[0]))
        for p in q[1:]: c.line_to(*a_px(*p))
        c.stroke(); c.restore()
cinta = dibujar(forma_cinta, antialias=False)[..., 0] > 127
segs, vs = [], set()
for q, o in lazos:
    for a_, b_ in zip(q, q[1:]):
        k = tuple(sorted([(round(a_[0], 2), round(a_[1], 2)), (round(b_[0], 2), round(b_[1], 2))]))
        if k in vs or k[0] == k[1]: continue
        vs.add(k); segs.append(k)
orden_s = np.random.default_rng(3).permutation(len(segs))
def tramos(c):
    c.set_line_width(ANCHO * S * PX); c.set_line_cap(cairo.LINE_CAP_BUTT)
    for n in orden_s:
        k = n + 1; a_, b_ = segs[n]
        c.set_source_rgb((k & 255) / 255, ((k >> 8) & 255) / 255, 0)
        c.move_to(*a_px(*a_)); c.line_to(*a_px(*b_)); c.stroke()
tm = dibujar(tramos, antialias=False); tl = tm[..., 0].astype(np.int32) + (tm[..., 1].astype(np.int32) << 8)
# esquinas sin tramo: toman el del vecino más cercano
sin = cinta & (tl == 0)
if sin.any():
    _, idx = cv2.distanceTransformWithLabels((tl == 0).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys0, xs0 = np.nonzero(tl > 0); lbl = np.zeros(idx.max() + 1, np.int32)
    ids0 = idx[ys0, xs0]; lbl[ids0] = tl[ys0, xs0]
    tl = np.where(sin, lbl[idx], tl)

base = BASE
lab = np.where(cinta, base + tl, lab)
rng = np.random.default_rng(8)
gx, gy = np.meshgrid(np.arange(W), np.arange(H))
npz = max(int(lab.max()) + 1, len(piezas) + 1)

# Juntas: donde cambia la pieza. Se ensanchan a ~JUNTA·2 unidades.
borde = np.zeros((H, W), bool)
borde[:, 1:] |= lab[:, 1:] != lab[:, :-1]; borde[1:, :] |= lab[1:, :] != lab[:-1, :]
jpx = 3
junta = cv2.dilate(borde.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (jpx, jpx))) > 0
# Distancia de cada punto de pieza a su junta (para el bisel y el borde del esmalte)
dpz = cv2.distanceTransform((~junta).astype(np.uint8), cv2.DIST_L2, 5)

# Colores del libro, vidriados: verde de cobre, negro de manganeso, blanco de estaño
COL = {'#1f5f5b': (30, 92, 82), '#161616': (24, 22, 21), '#fbfaf5': (232, 225, 206)}
col_pz = np.zeros((npz, 3), np.float32); var = rng.normal(0, 1, (npz, 4)).astype(np.float32)
col_pz[:] = COL['#fbfaf5']
for n, (q, col) in enumerate(piezas, 1): col_pz[n] = COL.get(col, (120, 120, 120))
# cada pieza, su tono (el esmalte de cada hornada no sale igual)
tono = col_pz * (1 + 0.05 * var[:, :1]) + 2.5 * var[:, 1:4] * (col_pz.mean(1, keepdims=True) / 120)
img = tono[lab]

# Ruido suave de varias escalas
def ruido(esc, semilla):
    r = np.random.default_rng(semilla).normal(0, 1, (H // esc + 2, W // esc + 2)).astype(np.float32)
    return cv2.resize(r, (W, H), interpolation=cv2.INTER_CUBIC)
n1, n2, n3 = ruido(90, 1), ruido(24, 2), ruido(6, 3)

# Aguas del esmalte: más espeso y oscuro en el centro de cada pieza, más fino y claro en los cantos
grosor = np.clip(dpz / 9.0, 0, 1)
oscuro = col_pz[lab].mean(-1) < 60
verde = (lab >= 1) & (lab < base) & ~oscuro
img *= (1 + 0.05 * n1[..., None] + 0.035 * n2[..., None])
img[verde] *= (0.86 + 0.2 * (1 - grosor[verde]))[:, None]            # el verde clarea en el canto
blanco = lab >= base
img[blanco] -= (np.array([10, 9, 4]) * np.clip(n1[blanco] + .3, 0, 2)[:, None])  # blanco de estaño, algo cremoso

# Relieve: cada pieza un poco inclinada (no hay dos que reflejen igual), canto redondeado y superficie ondulada
inc = rng.normal(0, 0.045, (npz, 2)).astype(np.float32)
alt = np.clip(dpz / 3.0, 0, 1) ** 0.6                                   # canto redondeado (≈4 px)
gy_, gx_ = np.gradient(cv2.GaussianBlur(alt, (0, 0), 1.2))
nx = -gx_ * 2.2 + inc[lab, 0] + 0.03 * cv2.Sobel(n2, cv2.CV_32F, 1, 0, ksize=3)
ny = -gy_ * 2.2 + inc[lab, 1] + 0.03 * cv2.Sobel(n2, cv2.CV_32F, 0, 1, ksize=3)
nz = np.ones_like(nx); nn = np.sqrt(nx ** 2 + ny ** 2 + nz ** 2); nx /= nn; ny /= nn; nz /= nn
# Luz de ventana arriba a la izquierda
L = np.array([-0.45, -0.55, 0.7]); L /= np.linalg.norm(L)
dif = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)
img *= (0.72 + 0.4 * dif)[..., None]
# Reflejo de la ventana: depende de la inclinación de cada pieza y de dónde está (la ventana se refleja en una zona ancha)
V = np.array([0, 0, 1.0])
Hh = (L + V); Hh /= np.linalg.norm(Hh)
# el reflejo «viaja» por la pared: se desplaza la normal según la posición
px_ = (gx / W - 0.62) * 0.22; py_ = (gy / H - 0.35) * 0.22
spec = np.clip((nx + px_) * Hh[0] + (ny + py_) * Hh[1] + nz * Hh[2], 0, 1)
brillo = np.minimum(spec ** 260 * 140 + spec ** 40 * 10, 95)
brillo *= (~junta) * np.clip(dpz / 1.5, 0, 1)
img += brillo[..., None] * np.array([1.0, 0.99, 0.95])

# Craquelado fino en el blanco (red de grietas)
cr = np.zeros((H, W), np.float32)
pts = rng.uniform(0, 1, (7000, 2)) * [W, H]
sub = cv2.Subdiv2D((0, 0, W + 1, H + 1))
for p in pts: sub.insert((float(p[0]), float(p[1])))
facets, _ = sub.getVoronoiFacetList([])
for f in facets:
    f = (f + rng.normal(0, 1.5, f.shape)).astype(np.int32)
    cv2.polylines(cr, [f], True, 1.0, 1, cv2.LINE_AA)
cr = cv2.GaussianBlur(cr, (0, 0), 0.5)
img -= (cr * (blanco & ~junta) * 9)[..., None]

# Desconchones: algún canto saltado deja ver el barro rojo
salto = (ruido(10, 9) > 2.9) & (dpz < 3) & ~junta
img[salto] = np.array([168, 104, 72]) * (0.85 + 0.15 * n3[salto, None])
# poros y motas
motas = (n3 > 2.6) & ~junta
img[motas] *= 0.8

# Juntas de cal, hundidas: grises, con arena, y en sombra por el lado de la luz
cal = np.array([182, 172, 152], np.float32) * (0.92 + 0.06 * n3[..., None] + 0.05 * n1[..., None])
somb = cv2.GaussianBlur(junta.astype(np.float32), (0, 0), 1.2)
desp = np.roll(np.roll(junta, 1, 0), 1, 1)
cal *= np.where(desp, 0.78, 1.0)[..., None]
img = np.where(junta[..., None], cal, img)
# sombra suave de la junta sobre el canto de la pieza
img *= (1 - 0.18 * somb * ~junta)[..., None]

# Toda la pared: algo de caída de luz hacia los bordes y grano de foto
viñ = 1 - 0.2 * (((gx / W - 0.55) / 0.8) ** 2 + ((gy / H - 0.45) / 0.9) ** 2)
img *= viñ[..., None]
img += rng.normal(0, 2.2, img.shape).astype(np.float32)
img = np.clip(img, 0, 255).astype(np.uint8)
# un desenfoque mínimo, como una foto
img = cv2.GaussianBlur(img, (0, 0), 0.6)

sal = os.path.join(RAIZ, 'portada-azulejo.webp')
Image.fromarray(img).save(sal, 'WEBP', quality=80, method=6)
print('escrito', sal, os.path.getsize(sal) // 1024, 'KB')

# El dibujo a lápiz que va antes del azulejo, en las mismas coordenadas de la portada (viewBox -200 -104 400 208):
# la construcción (red de cuadrados, diagonales y círculos en cada estrella) y los dos bordes de cada cinta, sacados de la
# forma de la cinta ya recortada (así cada línea cae justo encima de una junta del alicatado). Solo la parte que se ve
# (la izquierda de la banda se funde con la tarjeta).
cont, _ = cv2.findContours(cinta.astype(np.uint8), cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
lineas = []
for c_ in cont:
    c_ = cv2.approxPolyDP(c_, 1.3, True).reshape(-1, 2)
    if len(c_) < 3 or c_[:, 0].max() < W * 0.25: continue
    pts = [((x - W / 2) / PX, (y - H / 2) / PX) for x, y in c_]
    lineas.append('M' + 'L'.join(f'{x:.1f} {y:.1f}'.replace('.0', '') for x, y in pts) + 'Z')
P = PER * S / 2   # media celda: 42
red = []
for k in range(-5, 6):
    x = k * P
    if -60 <= x <= 205: red.append(f'M{x:g} -110V110')
    if abs(x) <= 110: red.append(f'M-60 {x:g}H205')
for k in range(-8, 9):  # diagonales a 45°
    red.append(f'M{k*P-120:g} -120L{k*P+120:g} 120'); red.append(f'M{k*P-120:g} 120L{k*P+120:g} -120')
circ = ''.join(f'<circle cx="{i*P:g}" cy="{j*P:g}" r="{P*0.42:.1f}"/>' for i in range(-1, 5) for j in range(-3, 4) if (i + j) % 2 == 0 and abs(j * P) < 120)
marca = ('<svg class="azulejo" aria-hidden="true" viewBox="-200 -104 400 208" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">'
  '<g class="compas" fill="none" stroke="currentColor">'
  f'<path class="red" stroke-width=".3" d="{"".join(red)}"/><g class="circ" stroke-width=".35">{circ}</g>'
  f'<path class="lazo" stroke-width=".55" d="{"".join(lineas)}"/></g>'
  '<g class="esmalte"><image href="portada-azulejo.webp" x="-200" y="-104" width="400" height="208" preserveAspectRatio="xMidYMid slice"/></g></svg>')
open(os.path.join(RAIZ, 'herramientas', 'portada-azulejo.svg.txt'), 'w').write(marca)
print('dibujo', len(marca) // 1024, 'KB')
