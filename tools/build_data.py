#!/usr/bin/env python3
"""Stage 2: turn build/geo.json into data.js (STATES, CITIES, map layout) and a preview SVG.

Run tools/build_geo.py first.
"""
import json, math, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
geo = json.load(open(ROOT / 'build/geo.json'))
sys.path.insert(0, str(ROOT / 'tools'))
from meta import ENTITIES, CITIES, EXTRA_TERRITORIES   # hand-written facts

# ---- map frame ------------------------------------------------------------------------------------
S = 0.2155                       # map units per km
W, H = 1000, 1060                # viewBox (H is recomputed below)
MINX, MINY, MAXX, MAXY = geo['window']
OX, OY = 62, 40                  # where the mainland's top-left corner sits
def U(x, y):
    return (round((x - MINX) * S + OX, 1), round((y - MINY) * S + OY, 1))
def P(k):
    x, y = geo['proj'][k]
    return list(U(x, y))

def path_of(polys, fmt=U):
    out = []
    for p in polys:
        for ring in [p['ring']] + p['holes']:
            pts = [fmt(*c) for c in ring]
            # drop consecutive duplicates
            d = []
            for q in pts:
                if not d or q != d[-1]:
                    d.append(q)
            if len(d) < 3:
                continue
            out.append('M' + 'L'.join(f'{a:g},{b:g}' for a, b in d) + 'Z')
    return ''.join(out)

def centroid(polys):
    best = max(polys, key=lambda p: abs(sum(p['ring'][i][0] * p['ring'][i + 1][1] - p['ring'][i + 1][0] * p['ring'][i][1] for i in range(len(p['ring']) - 1))))
    xs = [c[0] for c in best['ring']]; ys = [c[1] for c in best['ring']]
    return U((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2)

# ---- layout of the insets (all in map units) ------------------------------------------------------
LAYOUT = {
    'W': W, 'H': H,
    # south-east close-up (ACT, Jervis Bay, Canberra, Sydney, Newcastle) sits in the empty ocean south-west of the mainland
    'se': {'win': None, 'box': [338, 700, 290, 300]},
    'ext': {
        'CX': {'box': [34, 40, 178, 112]},
        'CC': {'box': [34, 166, 170, 112]},
        'NF': {'box': [786, 40, 180, 116]},
    },
}

# SE close-up window in lon/lat -> km -> units
def ll2u(lon, lat):
    import math
    LON0, LAT0, P1, P2 = math.radians(134), math.radians(-24), math.radians(-18), math.radians(-36)
    N = (math.sin(P1) + math.sin(P2)) / 2
    C = math.cos(P1) ** 2 + 2 * N * math.sin(P1)
    RHO0 = math.sqrt(C - 2 * N * math.sin(LAT0)) / N
    lam, phi = math.radians(lon), math.radians(lat)
    rho = math.sqrt(C - 2 * N * math.sin(phi)) / N
    th = N * (lam - LON0)
    return U(rho * math.sin(th) * 6371.0, -(RHO0 - rho * math.cos(th)) * 6371.0)

x0, y0 = ll2u(148.35, -32.65)
x1, y1 = ll2u(152.35, -35.75)
SE_WIN = [round(x0, 1), round(y0, 1), round(x1 - x0, 1), round(y1 - y0, 1)]
LAYOUT['se']['win'] = SE_WIN
bw = LAYOUT['se']['box'][2]
k = bw / SE_WIN[2]
LAYOUT['se']['k'] = round(k, 3)
LAYOUT['se']['box'][3] = round(SE_WIN[3] * k, 1)
LAYOUT['se']['box'][1] = 700
H = int(700 + LAYOUT['se']['box'][3] + 16)
LAYOUT['H'] = H

# external territory insets: fit lon/lat bbox into the box
def fit_ext(key, polys, box, pad=26, maxscale=None):
    lons = [c[0] for p in polys for c in p['ring']]; lats = [c[1] for p in polys for c in p['ring']]
    lo, hi, la, lb = min(lons), max(lons), min(lats), max(lats)
    midlat = (la + lb) / 2
    cx = math.cos(math.radians(midlat))
    w = (hi - lo) * cx; h = (lb - la)
    bx, by, bwid, bh = box
    sc = min((bwid - 2 * pad) / w, (bh - 2 * pad - 14) / h)
    if maxscale: sc = min(sc, maxscale)
    ox = bx + (bwid - w * sc) / 2
    oy = by + 8 + (bh - 14 - h * sc) / 2
    def f(lon, lat):
        return (round(ox + (lon - lo) * cx * sc, 1), round(oy + (lb - lat) * sc, 1))
    return f

ext_paths, ext_dots, ext_f = {}, {}, {}
for key in ('CX', 'CC', 'NF'):
    polys = geo['ext'][key]
    f = fit_ext(key, polys, LAYOUT['ext'][key]['box'])
    ext_paths[key] = path_of(polys, f)
    ext_f[key] = f

# --------------------------------------------------------------------------------------------------------
STATES = []
for e in ENTITIES:
    a = e['a']
    d = dict(e)
    if a in geo['ent']:
        polys = geo['ent'][a]
        d['d'] = path_of(polys)
        d['c'] = list(centroid(polys))
    elif a in ext_paths:
        d['d'] = ext_paths[a]
        bx, by, bwid, bh = LAYOUT['ext'][a]['box']
        d['c'] = [bx + bwid / 2, by + bh - 10]
    STATES.append(d)

# manual label/dot overrides (map units, derived from lon/lat where it makes sense)
def at(lon, lat):
    return list(ll2u(lon, lat))
LABEL = {
    'NSW': at(146.4, -32.4), 'VIC': at(144.2, -36.9), 'QLD': at(144.2, -22.6), 'SA': at(135.2, -30.3),
    'WA': at(122.6, -25.6), 'TAS': at(146.6, -42.1), 'NT': at(133.4, -19.4),
}
for s in STATES:
    if s['a'] in LABEL:
        s['c'] = [round(LABEL[s['a']][0], 1), round(LABEL[s['a']][1], 1)]

CITYLIST = []
for c in CITIES:
    x, y = ll2u(c['lon'], c['lat'])
    d = {k: v for k, v in c.items() if k not in ('lon', 'lat')}
    d['p'] = [x, y]
    CITYLIST.append(d)

CAPDOT = {'NSW': 'Sydney', 'VIC': 'Melbourne', 'QLD': 'Brisbane', 'SA': 'Adelaide', 'WA': 'Perth', 'TAS': 'Hobart',
          'NT': 'Darwin', 'ACT': 'Canberra'}
cityby = {c['n']: c for c in CITYLIST}
for s in STATES:
    if s['a'] in CAPDOT:
        s['cp'] = cityby[CAPDOT[s['a']]]['p']
    elif s['a'] == 'JBT':
        s['cp'] = list(ll2u(150.6965, -35.1469))
    else:
        CAPLL = {'CX': (105.683, -10.425), 'NF': (167.97, -29.057), 'CC': (96.832, -12.157)}
        s['cp'] = list(ext_f[s['a']](*CAPLL[s['a']]))

# the two reference-only territories that sit inside the main frame
REF = []
for key, nm in (('ACI', 'Ashmore & Cartier Is.'), ('CSI', 'Coral Sea Islands')):
    polys = geo['ext'][key]
    lons = [c[0] for p in polys for c in p['ring']]; lats = [c[1] for p in polys for c in p['ring']]
    REF.append({'id': key, 'n': nm, 'at': list(ll2u(sum(lons) / len(lons), sum(lats) / len(lats))),
                'd': path_of(polys, lambda lon, lat: ll2u(lon, lat))})

LAYOUT['ref'] = REF
LAYOUT['lead'] = {'ACT': list(ll2u(153.5, -36.9)), 'JBT': list(ll2u(154.4, -34.7))}
for s_ in STATES:
    if s_['a'] == 'JBT':
        s_['c'] = s_['cp']
    if s_['a'] == 'ACT':
        s_['c'] = list(ll2u(149.0, -35.47))
_a = ll2u(147.4, -30.8); _b = ll2u(154.6, -38.6)
LAYOUT['touchSE'] = [round(_a[0], 1), round(_a[1], 1), round(_b[0] - _a[0], 1), round(_b[1] - _a[1], 1)]

out = '// Generated by tools/build_data.py. Map shapes: Natural Earth 1:10m (public domain), Albers equal-area projection.\n'
out += 'const STATES=' + json.dumps(STATES, ensure_ascii=False, separators=(',', ':')) + ';\n'
out += 'const CITIES=' + json.dumps(CITYLIST, ensure_ascii=False, separators=(',', ':')) + ';\n'
out += 'const LAYOUT=' + json.dumps(LAYOUT, ensure_ascii=False, separators=(',', ':')) + ';\n'
out += 'const OTHER_TERRITORIES=' + json.dumps(EXTRA_TERRITORIES, ensure_ascii=False, separators=(',', ':')) + ';\n'
(ROOT / 'data.js').write_text(out)
print('data.js', len(out) // 1024, 'KB')

# preview
svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="#dcebf3"/>']
for s in STATES:
    svg.append(f'<path d="{s["d"]}" fill="#fdf6e3" stroke="#8a9a8f" stroke-width=".8" fill-rule="evenodd"/>')
for r in REF:
    svg.append(f'<path d="{r["d"]}" fill="#999" stroke="#333"/><circle cx="{r["at"][0]}" cy="{r["at"][1]}" r="4" fill="red"/>')
for c in CITYLIST:
    svg.append(f'<circle cx="{c["p"][0]}" cy="{c["p"][1]}" r="5" fill="#17261f" stroke="#fff"/>')
for s in STATES:
    svg.append(f'<text x="{s["c"][0]}" y="{s["c"][1]}" font-size="19" font-weight="800" text-anchor="middle" fill="#17261f">{s["a"]}</text>')
for k_, b in LAYOUT['ext'].items():
    svg.append(f'<rect x="{b["box"][0]}" y="{b["box"][1]}" width="{b["box"][2]}" height="{b["box"][3]}" rx="14" fill="none" stroke="#7b9aab" stroke-dasharray="5 4"/>')
b = LAYOUT['se']['box']
svg.append(f'<rect x="{b[0]}" y="{b[1]}" width="{b[2]}" height="{b[3]}" rx="14" fill="none" stroke="#c33" stroke-dasharray="5 4"/>')
w = SE_WIN
svg.append(f'<rect x="{w[0]}" y="{w[1]}" width="{w[2]}" height="{w[3]}" fill="none" stroke="#c33"/>')
svg.append('</svg>')
(ROOT / 'build/preview.svg').write_text('\n'.join(svg))
