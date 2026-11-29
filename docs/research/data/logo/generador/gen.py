"""Genera la marca de matekit (mate) como geometria rellena, al modo de Material Symbols.

Material Symbols dibuja contornos rellenos (no trazos): icon.css aplica `fill: currentColor` al
<svg>, asi que un SVG de trazos se rellenaria. Todo aca es fill con regla nonzero: contornos
exteriores en sentido antihorario (pantalla), huecos en sentido horario.
"""
import json, math, os, sys

OUT = sys.argv[1]
REPO = sys.argv[2]
os.makedirs(OUT, exist_ok=True)


def f(v):
    s = f"{round(v, 2):.2f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


class T:
    """Escala y desplazamiento aplicados a las coordenadas (sin transform en el SVG)."""

    def __init__(self, s=1.0, dx=0.0, dy=0.0):
        self.s, self.dx, self.dy = s, dx, dy

    def p(self, x, y):
        return f"{f(x * self.s + self.dx)} {f(y * self.s + self.dy)}"

    def r(self, r):
        return f(r * self.s)


def area(pts):
    return sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts))) / 2


def poly(pts, t, ccw=True):
    # pantalla (y hacia abajo): area positiva = horario
    if (area(pts) < 0) != ccw:
        pts = pts[::-1]
    return "M" + " L".join(t.p(*q) for q in pts) + "Z"


SQ = 1 / math.sqrt(2)


def bombilla(p0, p1, x_end, w, t, bend=True):
    """Tubo de ancho w a 45 grados (arriba a la derecha) desde p0 hasta p1; si bend, sigue
    horizontal hasta x_end (la boquilla). Extremos rectos, union en inglete, como los simbolos."""
    h = w / 2
    a = (p0[0] - h * SQ, p0[1] - h * SQ)  # borde superior-izquierdo
    fpt = (p0[0] + h * SQ, p0[1] + h * SQ)  # borde inferior-derecho
    if not bend:
        b = (p1[0] - h * SQ, p1[1] - h * SQ)
        c = (p1[0] + h * SQ, p1[1] + h * SQ)
        return poly([a, b, c, fpt], t)
    top, bot = p1[1] - h, p1[1] + h
    # recta por a con direccion (1,-1): y = a.y - k  -> x = a.x + k
    b = (a[0] + (a[1] - top), top)
    e = (fpt[0] + (fpt[1] - bot), bot)
    return poly([a, b, (x_end, top), (x_end, bot), e, fpt], t)


def gourd(cx, cy, R, yt, w, t, filled, gap=None):
    """Calabaza: circulo de radio R cortado por la cuerda y=yt (la boca). Contorno de ancho w.
    Relleno con gap: la boca (virola) queda como banda de ancho w separada del cuerpo por gap."""
    dx = math.sqrt(R * R - (cy - yt) ** 2)
    if filled and gap:
        xa = lambda y: math.sqrt(R * R - (cy - y) ** 2)
        y1, y2 = yt + w, yt + w + gap
        return (f"M{t.p(cx - dx, yt)} A{t.r(R)} {t.r(R)} 0 0 0 {t.p(cx - xa(y1), y1)} L{t.p(cx + xa(y1), y1)}"
                f" A{t.r(R)} {t.r(R)} 0 0 0 {t.p(cx + dx, yt)}Z"
                f"M{t.p(cx - xa(y2), y2)} A{t.r(R)} {t.r(R)} 0 1 0 {t.p(cx + xa(y2), y2)}Z")
    d = f"M{t.p(cx - dx, yt)} A{t.r(R)} {t.r(R)} 0 1 0 {t.p(cx + dx, yt)}Z"
    if not filled:
        r, yi = R - w, yt + w
        di = math.sqrt(r * r - (cy - yi) ** 2)
        d += f"M{t.p(cx + di, yi)} A{t.r(r)} {t.r(r)} 0 1 1 {t.p(cx - di, yi)}Z"
    return d


def cup(w, t, filled):
    """Mate camionero: virola (aro) de 3 a 19 en y 7..9, cuerpo de 4 a 18 con fondo semicircular."""
    d = (f"M{t.p(3, 7)} L{t.p(3, 9)} L{t.p(4, 9)} L{t.p(4, 15)} A{t.r(7)} {t.r(7)} 0 0 0 {t.p(18, 15)}"
         f" L{t.p(18, 9)} L{t.p(19, 9)} L{t.p(19, 7)}Z")
    if not filled:
        x0, x1, r = 4 + w, 18 - w, 7 - w
        d += f"M{t.p(x0, 9)} L{t.p(x1, 9)} L{t.p(x1, 15)} A{t.r(r)} {t.r(r)} 0 0 1 {t.p(x0, 15)}Z"
    return d


def mound(t):
    # montañita de yerba: segmento circular sobre la boca, del lado opuesto a la bombilla
    return f"M{t.p(13, 9)} A{t.r(3.7)} {t.r(3.7)} 0 0 0 {t.p(6, 9)}Z"


def design(name, w, t=None, filled=False, bw=None, gap=1.5):
    t = t or T()
    bw = bw or w
    if name == "a":  # calabaza + bombilla con boquilla doblada
        return gourd(11, 14, 8, 9, w, t, filled, gap) + bombilla((13, 10), (18, 5), 21.5, bw, t)
    if name == "b":  # camionero
        return cup(w, t, filled) + bombilla((13, 8), (17.5, 3.5), 21, bw, t)
    if name == "c":  # calabaza + yerba + bombilla recta
        return gourd(11, 14, 8, 9, w, t, filled) + mound(t) + bombilla((14.5, 10), (20, 4.5), 0, bw, t, bend=False)
    raise ValueError(name)


W0, WN25 = 2.0, 1.875  # 80 y 75 unidades de 960 a 24 px: grado 0 y -25 de Material Symbols 400


def svg24(d, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">'
            f'<path d="{d}"/></svg>\n')


files = {}
MAIN = "a"
files["mate-outlined.svg"] = svg24(design(MAIN, W0), "matekit")
files["mate-filled.svg"] = svg24(design(MAIN, W0, filled=True), "matekit")
files["mate-outlined-grade-n25.svg"] = svg24(design(MAIN, WN25), "matekit")
files["mate-filled-grade-n25.svg"] = svg24(design(MAIN, WN25, filled=True), "matekit")
for k, label in (("a", "calabaza"), ("b", "camionero"), ("c", "yerba")):
    files[f"alt-{k}-{label}-outlined.svg"] = svg24(design(k, W0), f"mate {label}")
    files[f"alt-{k}-{label}-filled.svg"] = svg24(design(k, W0, filled=True), f"mate {label}")

# Favicon, cuadricula 32. Marca en su version rellena (a 16 px el hueco del contorno se cierra) y
# bombilla engrosada a 2.5 unidades de 24 para que no desaparezca a 16 px.
# Caja de la marca A en unidades de 24: x 3..21.5, y 3..22 -> centro (12.25, 12.5).
def fav_container():
    s = 1.0
    t = T(s, 16 - 12.25 * s, 16 - 12.5 * s + 0.25)
    return design(MAIN, W0, t, filled=True, bw=2.5, gap=2)


def fav_bare():
    s = 32 / 22  # la caja (19 de alto) ocupa ~28 de 32
    t = T(s, 16 - 12.25 * s, 16 - 12.5 * s)
    return design(MAIN, W0, t, filled=True, bw=2.5, gap=2)


PRIMARY_L, PRIMARY_D = "#6750a4", "#d0bcff"
ONPRI_L, ONPRI_D = "#ffffff", "#381e72"
RX = 9  # esquina grande, en la linea de las formas de M3 Expressive


def favicon_container_svg(mode=None):
    if mode is None:
        style = (f"<style>.bg{{fill:{PRIMARY_L}}}.fg{{fill:{ONPRI_L}}}"
                 f"@media (prefers-color-scheme: dark){{.bg{{fill:{PRIMARY_D}}}.fg{{fill:{ONPRI_D}}}}}</style>")
        bg, fg = 'class="bg"', 'class="fg"'
    else:
        style = ""
        bg = f'fill="{PRIMARY_L if mode == "light" else PRIMARY_D}"'
        fg = f'fill="{ONPRI_L if mode == "light" else ONPRI_D}"'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">{style}'
            f'<rect {bg} width="32" height="32" rx="{RX}"/><path {fg} d="{fav_container()}"/></svg>\n')


def favicon_bare_svg(mode=None):
    if mode is None:
        style = f"<style>path{{fill:{PRIMARY_L}}}@media (prefers-color-scheme: dark){{path{{fill:{PRIMARY_D}}}}}</style>"
        attr = ""
    else:
        style, attr = "", f' fill="{PRIMARY_L if mode == "light" else PRIMARY_D}"'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">{style}<path{attr} d="{fav_bare()}"/></svg>\n'


def apple_touch_svg():
    # iOS recorta las esquinas por su cuenta y no admite transparencia: fondo lleno, sin rx.
    s = 1.0
    t = T(s, 16 - 12.25 * s, 16 - 12.5 * s + 0.25)
    d = design(MAIN, W0, t, filled=True, bw=2.25, gap=2)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect fill="{PRIMARY_L}" width="32" height="32"/>'
            f'<path fill="{ONPRI_L}" d="{d}"/></svg>\n')


files["favicon.svg"] = favicon_container_svg()
files["favicon-bare.svg"] = favicon_bare_svg()
files["apple-touch-icon.svg"] = apple_touch_svg()

for name, content in files.items():
    with open(os.path.join(OUT, name), "w") as fh:
        fh.write(content)

# ---- datos para la hoja de muestras ----
ms = json.load(open(os.path.join(REPO, "icons/material-symbols.json")))["icons"]
REAL = ["home", "favorite", "bookmark", "delete", "search", "settings", "star", "info"]
data = {
    "real": {n: {"o": ms[n]["outline"], "f": ms[n]["fill"], "on": ms[n]["outlineN25"], "fn": ms[n]["fillN25"]} for n in REAL},
    "mark": {k: {"o": design(k, W0), "f": design(k, W0, filled=True)} for k in "abc"},
    "markN25": {"o": design(MAIN, WN25), "f": design(MAIN, WN25, filled=True)},
    "fav": {
        "cl": favicon_container_svg("light"), "cd": favicon_container_svg("dark"),
        "bl": favicon_bare_svg("light"), "bd": favicon_bare_svg("dark"),
    },
}
json.dump(data, open(sys.argv[3], "w"))
print("ok", len(files))
