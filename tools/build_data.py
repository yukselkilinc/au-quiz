#!/usr/bin/env python3
"""Stage 2: turn build/geo.json into data.js (STATES, CITIES, LAYOUT) and a preview SVG. Run tools/build_geo.py first."""
import json, math, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
geo = json.load(open(ROOT / 'build/geo.json'))
sys.path.insert(0, str(ROOT / 'tools'))
from meta import ENTITIES, CITIES

S = 0.2155                                   # map units per km
W, H = 1000, 1071
MINX, MINY, MAXX, MAXY = geo['window']
OX, OY = 62, 40


def U(x, y):
    return (round((x - MINX) * S + OX, 1), round((y - MINY) * S + OY, 1))


LON0, LAT0, P1, P2 = math.radians(134), math.radians(-24), math.radians(-18), math.radians(-36)
N = (math.sin(P1) + math.sin(P2)) / 2
C = math.cos(P1) ** 2 + 2 * N * math.sin(P1)
RHO0 = math.sqrt(C - 2 * N * math.sin(LAT0)) / N


def ll2u(lon, lat):
    lam, phi = math.radians(lon), math.radians(lat)
    rho = math.sqrt(C - 2 * N * math.sin(phi)) / N
    th = N * (lam - LON0)
    return U(rho * math.sin(th) * 6371.0, -(RHO0 - rho * math.cos(th)) * 6371.0)


def path_of(polys, fmt=U):
    out = []
    for p in polys:
        for r in [p['ring']] + p['holes']:
            d = []
            for c in r:
                q = fmt(*c)
                if not d or q != d[-1]:
                    d.append(q)
            if len(d) >= 3:
                out.append('M' + 'L'.join(f'{a:g},{b:g}' for a, b in d) + 'Z')
    return ''.join(out)


def centroid(polys):
    def area(p):
        r = p['ring']
        return abs(sum(r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1] for i in range(len(r) - 1)))
    best = max(polys, key=area)
    xs = [c[0] for c in best['ring']]; ys = [c[1] for c in best['ring']]
    return U((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2)


def window(lon0, lon1, lat0, lat1):
    pts = [ll2u(a, b) for a in (lon0, lon1) for b in (lat0, lat1)]
    x0 = min(p[0] for p in pts); x1 = max(p[0] for p in pts); y0 = min(p[1] for p in pts); y1 = max(p[1] for p in pts)
    return [round(x0, 1), round(y0, 1), round(x1 - x0, 1), round(y1 - y0, 1)]


def inset(win, x, y, w):
    k = w / win[2]
    return {'win': win, 'box': [x, y, w, round(win[3] * k, 1)], 'k': round(k, 3)}


LAYOUT = {'W': W, 'H': H, 'insets': {
    # Canberra, Jervis Bay, Sydney, Newcastle, Maitland, Wollongong: in the empty ocean south of the Bight
    'SE': inset(window(147.65, 152.4, -32.3, -35.8), 318, 700, 300),
    # Brisbane, Gold Coast, Sunshine Coast: in the Coral Sea (City game only)
    'SEQ': inset(window(152.15, 154.35, -26.2, -28.5), 804, 24, 186),
}, 'ext': {
    'CX': {'box': [34, 40, 178, 112]}, 'CC': {'box': [34, 166, 178, 112]}, 'ACI': {'box': [236, 40, 150, 100]},
    'NF': {'box': [790, 40, 190, 120]}, 'CSI': {'box': [806, 172, 176, 104]}, 'LHI': {'box': [804, 790, 186, 130]},
    'HIMI': {'box': [34, 760, 190, 140]}, 'AAT': {'box': [34, 912, 270, 148]},
}}


def fit_ext(polys, box, pad=24, flat=False):
    lons = [c[0] for p in polys for c in p['ring']]; lats = [c[1] for p in polys for c in p['ring']]
    lo, hi, la, lb = min(lons), max(lons), min(lats), max(lats)
    cx = 1.0 if flat else math.cos(math.radians((la + lb) / 2))
    w = (hi - lo) * cx; h = (lb - la)
    bx, by, bw, bh = box
    sc = min((bw - 2 * pad) / w, (bh - 2 * pad - 12) / h)
    ox = bx + (bw - w * sc) / 2
    oy = by + 6 + (bh - 12 - h * sc) / 2
    return lambda lon, lat: (round(ox + (lon - lo) * cx * sc, 1), round(oy + (lb - lat) * sc, 1))


ext_paths, ext_f = {}, {}
for key, v in LAYOUT['ext'].items():
    ext_f[key] = fit_ext(geo['ext'][key], v['box'], flat=(key == 'AAT'), pad=30 if key != 'AAT' else 14)
    ext_paths[key] = path_of(geo['ext'][key], ext_f[key])

LABEL = {'NSW': (146.4, -32.4), 'VIC': (144.2, -36.9), 'QLD': (144.2, -22.6), 'SA': (135.2, -30.3), 'WA': (122.6, -25.6),
         'TAS': (146.6, -42.1), 'NT': (133.4, -19.4)}
CITYLIST = []
for c in CITIES:
    d = {k: v for k, v in c.items() if k not in ('lon', 'lat')}
    d['p'] = list(ll2u(c['lon'], c['lat']))
    CITYLIST.append(d)
cityby = {c['n']: c for c in CITYLIST}
CAPDOT = {'NSW': 'Sydney', 'VIC': 'Melbourne', 'QLD': 'Brisbane', 'SA': 'Adelaide', 'WA': 'Perth', 'TAS': 'Hobart', 'NT': 'Darwin', 'ACT': 'Canberra'}
CAPLL = {'CX': (105.683, -10.425), 'NF': (167.97, -29.057), 'CC': (96.832, -12.157)}

STATES = []
for e in ENTITIES:
    a = e['a']; d = dict(e)
    if a in geo['ent']:
        polys = geo['ent'][a]
        d['d'] = path_of(polys); d['c'] = list(centroid(polys))
        if a in LABEL:
            d['c'] = list(ll2u(*LABEL[a]))
        d['cp'] = cityby[CAPDOT[a]]['p'] if a in CAPDOT else list(ll2u(150.6965, -35.1469))
        if a == 'JBT':
            d['c'] = d['cp']
        if a == 'ACT':
            d['c'] = list(ll2u(149.0, -35.47))
    else:
        bx, by, bw, bh = LAYOUT['ext'][a]['box']
        d['d'] = ext_paths[a]; d['c'] = [bx + bw / 2, by + bh - 12]
        d['cp'] = list(ext_f[a](*CAPLL[a])) if a in CAPLL else None
    STATES.append(d)
LAYOUT['lead'] = {'ACT': list(ll2u(153.5, -36.9)), 'JBT': list(ll2u(154.4, -34.7))}

out = '// Generated by tools/build_data.py. Map shapes: Natural Earth 1:10m (public domain), Albers equal-area projection.\n'
out += 'const STATES=' + json.dumps(STATES, ensure_ascii=False, separators=(',', ':')) + ';\n'
out += 'const CITIES=' + json.dumps(CITYLIST, ensure_ascii=False, separators=(',', ':')) + ';\n'
out += 'const LAYOUT=' + json.dumps(LAYOUT, ensure_ascii=False, separators=(',', ':')) + ';\n'
(ROOT / 'data.js').write_text(out)
print('data.js', len(out) // 1024, 'KB', LAYOUT['insets'])

svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="#dcebf3"/>']
for s in STATES:
    svg.append(f'<path d="{s["d"]}" fill="#fdf6e3" stroke="#8a9a8f" stroke-width=".8" fill-rule="evenodd"/>')
for c in CITYLIST:
    svg.append(f'<circle cx="{c["p"][0]}" cy="{c["p"][1]}" r="4" fill="#17261f"/>')
for k, b in LAYOUT['ext'].items():
    svg.append(f'<rect x="{b["box"][0]}" y="{b["box"][1]}" width="{b["box"][2]}" height="{b["box"][3]}" rx="12" fill="none" stroke="#7b9aab" stroke-dasharray="5 4"/><text x="{b["box"][0]+6}" y="{b["box"][1]+16}" font-size="14">{k}</text>')
for k, ins in LAYOUT['insets'].items():
    b = ins['box']; w = ins['win']
    svg.append(f'<rect x="{b[0]}" y="{b[1]}" width="{b[2]}" height="{b[3]}" rx="12" fill="none" stroke="#c33" stroke-dasharray="5 4"/><rect x="{w[0]}" y="{w[1]}" width="{w[2]}" height="{w[3]}" fill="none" stroke="#c33"/>')
svg.append('</svg>')
(ROOT / 'build/preview.svg').write_text('\n'.join(svg))
