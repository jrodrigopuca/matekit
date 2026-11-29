import json, sys

data = json.load(open(sys.argv[1]))
OUT = sys.argv[2]

R = data["real"]
M = data["mark"]
N = data["markN25"]


def ms(d, size):  # Material Symbols: viewBox 0 -960 960 960
    return f'<svg viewBox="0 -960 960 960" width="{size}" height="{size}" fill="currentColor"><path d="{d}"/></svg>'


def mk(d, size):
    return f'<svg viewBox="0 0 24 24" width="{size}" height="{size}" fill="currentColor"><path d="{d}"/></svg>'


def mark(k, filled, size, dark=False):
    if k == "a" and dark:
        return mk(N["f" if filled else "o"], size)
    return mk(M[k]["f" if filled else "o"], size)


SIZES = [16, 24, 32, 48, 64]


def sizes_panel(dark):
    rows = []
    for filled in (False, True):
        cells = "".join(f'<figure>{mark("a", filled, s, dark)}<figcaption>{s}</figcaption></figure>' for s in SIZES)
        rows.append(f'<div class="row"><span class="lbl">{"relleno" if filled else "contorno"}</span>{cells}</div>')
    return f'<div class="panel {"dark" if dark else "light"}"><h3>{"Oscuro (grado -25)" if dark else "Claro (grado 0)"}</h3>{"".join(rows)}</div>'


ORDER = ["home", "favorite", "bookmark", "delete", "MARK", "search", "settings", "star", "info"]


def set_panel(dark):
    out = []
    for size in (24, 48):
        for filled in (False, True):
            cells = []
            for n in ORDER:
                if n == "MARK":
                    cells.append(f'<figure class="is-mark">{mark("a", filled, size, dark)}<figcaption>mate</figcaption></figure>')
                else:
                    key = ("f" if filled else "o") + ("n" if dark else "")
                    cells.append(f'<figure>{ms(R[n][key], size)}<figcaption>{n}</figcaption></figure>')
            out.append(f'<div class="row"><span class="lbl">{size} · {"relleno" if filled else "contorno"}</span>{"".join(cells)}</div>')
    return f'<div class="panel {"dark" if dark else "light"}"><h3>{"Oscuro" if dark else "Claro"}</h3>{"".join(out)}</div>'


def header(dark):
    return (f'<div class="panel {"dark" if dark else "light"}"><div class="appbar">'
            f'<span class="brand"><span class="brand-mark">{mark("a", False, 24, dark)}</span>matekit'
            f'<span class="ver">0.0.0 · draft</span></span><span class="spacer"></span>'
            f'{ms(R["search"]["on" if dark else "o"], 24)}{ms(R["settings"]["on" if dark else "o"], 24)}</div>'
            f'<div class="appbar"><span class="brand"><span class="brand-mark">{mark("a", True, 24, dark)}</span>matekit'
            f'<span class="ver">relleno</span></span></div></div>')


def tabs(dark):
    F = data["fav"]
    def tab(svg, label):
        return (f'<div class="tab"><span class="fav16">{svg}</span><span>{label}</span></div>')
    c = F["cd"] if dark else F["cl"]
    b = F["bd"] if dark else F["bl"]
    big = "".join(f'<figure><span style="width:{s}px;height:{s}px;display:block">{svg}</span><figcaption>{s}</figcaption></figure>'
                  for svg in (c, b) for s in (16, 32, 64))
    return (f'<div class="panel {"dark" if dark else "light"} tabs-panel"><h3>{"Pestaña oscura" if dark else "Pestaña clara"}</h3>'
            f'<div class="tabstrip">{tab(c, "Contenedor · matekit")}{tab(b, "Marca sola · matekit")}<div class="tab">otra pestaña</div></div>'
            f'<div class="row">{big}</div></div>')


def explorations(dark):
    names = {"a": "A · calabaza", "b": "B · camionero", "c": "C · yerba"}
    out = []
    for k in "abc":
        cells = "".join(f'<figure>{mk(M[k]["f" if fl else "o"], s)}<figcaption>{s}{" rel." if fl else ""}</figcaption></figure>'
                        for fl in (False, True) for s in (16, 24, 48))
        out.append(f'<div class="row"><span class="lbl">{names[k]}</span>{cells}</div>')
    return f'<div class="panel {"dark" if dark else "light"}">{"".join(out)}</div>'


def grid512(filled):
    lines = "".join(f'<line x1="{i}" y1="0" x2="{i}" y2="24"/><line x1="0" y1="{i}" x2="24" y2="{i}"/>' for i in range(25))
    return (f'<svg viewBox="0 0 24 24" width="512" height="512" class="big">'
            f'<g class="grid">{lines}</g><rect class="pad" x="2" y="2" width="20" height="20"/>'
            f'<circle class="pad" cx="12" cy="12" r="10"/>'
            f'<path class="ink" d="{M["a"]["f" if filled else "o"]}"/></svg>')


html = f"""<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Marca matekit</title>
<style>
:root {{ --l-bg:#fef7ff; --l-fg:#1d1b20; --l-var:#49454f; --l-pri:#6750a4; --l-line:#cac4d0;
        --d-bg:#141218; --d-fg:#e6e0e9; --d-var:#cac4d0; --d-pri:#d0bcff; --d-line:#49454f; }}
* {{ box-sizing:border-box }}
body {{ margin:0; padding:32px; background:#f3edf7; color:#1d1b20; font:14px/1.45 "Roboto Flex",Roboto,system-ui,sans-serif; }}
h1 {{ font-size:28px; font-weight:500; margin:0 0 4px }} h2 {{ font-size:18px; font-weight:500; margin:32px 0 8px }}
h3 {{ font-size:12px; font-weight:500; margin:0 0 12px; letter-spacing:.04em; text-transform:uppercase; opacity:.7 }}
p.spec {{ max-width:860px; margin:0 0 8px; color:#49454f }}
.pair {{ display:grid; grid-template-columns:1fr 1fr; gap:16px }}
.panel {{ border-radius:16px; padding:20px }}
.light {{ background:var(--l-bg); color:var(--l-fg) }} .dark {{ background:var(--d-bg); color:var(--d-fg) }}
.row {{ display:flex; align-items:flex-end; gap:20px; flex-wrap:wrap; margin-bottom:14px }}
.lbl {{ width:110px; font-size:12px; opacity:.7; align-self:center }}
figure {{ margin:0; display:flex; flex-direction:column; align-items:center; gap:6px }}
figcaption {{ font-size:10px; opacity:.6 }}
.is-mark figcaption {{ opacity:1; font-weight:600 }}
.appbar {{ display:flex; align-items:center; gap:16px; height:64px; padding:0 8px }}
.brand {{ display:inline-flex; align-items:center; gap:8px; font-size:22px; font-weight:500 }}
.light .brand-mark {{ color:var(--l-pri) }} .dark .brand-mark {{ color:var(--d-pri) }}
.brand-mark {{ display:inline-flex }}
.ver {{ font-size:12px; font-weight:400; opacity:.7; margin-left:4px }}
.spacer {{ flex:1 }}
.tabstrip {{ display:flex; gap:2px; margin-bottom:16px; padding:6px 6px 0; border-radius:10px 10px 0 0 }}
.light .tabstrip {{ background:#dee3eb }} .dark .tabstrip {{ background:#202124 }}
.tab {{ display:flex; align-items:center; gap:8px; height:34px; padding:0 14px; border-radius:8px 8px 0 0; font-size:12px; min-width:180px }}
.light .tab:first-child, .light .tab:nth-child(2) {{ background:#fff }} .dark .tab:first-child, .dark .tab:nth-child(2) {{ background:#35363a }}
.fav16 {{ width:16px; height:16px; display:block }} .fav16 svg, figure span svg {{ width:100%; height:100%; display:block }}
.bigs {{ display:flex; gap:24px; flex-wrap:wrap }}
.big {{ background:var(--l-bg); border-radius:16px }}
.big .grid line {{ stroke:#e7e0ec; stroke-width:.04 }} .big .pad {{ fill:none; stroke:#e8a0b0; stroke-width:.05 }}
.big .ink {{ fill:#1d1b20 }}
@media (max-width:900px) {{ .pair {{ grid-template-columns:1fr }} body {{ padding:16px }} }}
</style></head><body>
<h1>Marca matekit: el mate</h1>
<p class="spec">Construcción de Material Symbols Outlined 400, grado 0, tamaño óptico 24: cuadrícula de 24 con 2 de margen
(se dibuja en 20×20), contorno de 2 (80/960), extremos rectos y uniones en inglete, curvas circulares; contornos rellenos
(no trazos) con regla nonzero, igual que los iconos generados. Versión rellena: el interior se llena y la boca (la virola) queda como banda separada del cuerpo por 1,5.
En los paneles oscuros, la marca y los iconos usan el trazo de grado -25 (1,875), como hace icon.css.</p>

<h2>1 · Tamaños</h2>
<div class="pair">{sizes_panel(False)}{sizes_panel(True)}</div>

<h2>2 · Junto al set (8 iconos reales de src/icons)</h2>
<div class="pair">{set_panel(False)}{set_panel(True)}</div>

<h2>3 · En el encabezado del sitio</h2>
<div class="pair">{header(False)}{header(True)}</div>

<h2>4 · Favicon: contenedor (recomendado) y marca sola</h2>
<div class="pair">{tabs(False)}{tabs(True)}</div>

<h2>5 · Exploraciones</h2>
<div class="pair">{explorations(False)}{explorations(True)}</div>

<h2>6 · 512 px sobre la cuadrícula (margen de 2 y círculo guía de 20)</h2>
<div class="bigs">{grid512(False)}{grid512(True)}</div>
</body></html>
"""
open(OUT, "w").write(html)
print("ok")
