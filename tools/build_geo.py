#!/usr/bin/env python3
"""Stage 1: project Natural Earth (public domain) boundaries for Australia and write build/geo.json.

Input : tmp/admin1.json (ne_10m_admin_1_states_provinces) and tmp/admin0.json (ne_10m_admin_0_countries)
Output: build/geo.json  (mainland + near islands projected and topology-preserving simplified;
        external territories kept in lon/lat, the Antarctic Territory in a polar plane)
"""
import json, math, pathlib
from shapely.geometry import shape, Polygon, MultiPolygon, Point
from shapely import coverage_simplify
from shapely.ops import unary_union

ROOT = pathlib.Path(__file__).resolve().parent.parent
a1 = json.load(open(ROOT / 'tmp/admin1.json'))
a0 = json.load(open(ROOT / 'tmp/admin0.json'))

# Albers equal-area conic centred on Australia (standard parallels -18 and -36)
LON0, LAT0, P1, P2 = math.radians(134), math.radians(-24), math.radians(-18), math.radians(-36)
N = (math.sin(P1) + math.sin(P2)) / 2
C = math.cos(P1) ** 2 + 2 * N * math.sin(P1)
RHO0 = math.sqrt(C - 2 * N * math.sin(LAT0)) / N


def proj(lon, lat):
    lam, phi = math.radians(lon), math.radians(lat)
    rho = math.sqrt(C - 2 * N * math.sin(phi)) / N
    th = N * (lam - LON0)
    return rho * math.sin(th) * 6371.0, -(RHO0 - rho * math.cos(th)) * 6371.0     # km, y down


def polys_of(g):
    s = shape(g)
    return [s] if isinstance(s, Polygon) else list(s.geoms)


KEYS = {'New South Wales': 'NSW', 'Victoria': 'VIC', 'Queensland': 'QLD', 'South Australia': 'SA', 'Western Australia': 'WA',
        'Tasmania': 'TAS', 'Northern Territory': 'NT', 'Australian Capital Territory': 'ACT', 'Jervis Bay Territory': 'JBT'}
ENT, LHI = {}, []
for f in a1['features']:
    pr = f['properties']
    if pr.get('admin') != 'Australia':
        continue
    if pr['name'] == 'Lord Howe Island':
        LHI = polys_of(f['geometry'])
    key = KEYS.get(pr['name'])
    if not key:
        continue                                   # Macquarie Island is not drawn
    out = []
    for p in polys_of(f['geometry']):
        q = Polygon([proj(*c) for c in p.exterior.coords], [[proj(*c) for c in i.coords] for i in p.interiors])
        if key in ('JBT', 'ACT') or q.area >= 4.0:   # drop islets under ~4 km2
            out.append(q)
    ENT[key] = out

keys = list(ENT)
flat, owner = [], []
for k in keys:
    for p in ENT[k]:
        flat.append(p if p.is_valid else p.buffer(0)); owner.append(k)
simp = list(coverage_simplify(flat, tolerance=1.6, simplify_boundary=True))
res = {k: [] for k in keys}
for k, p in zip(owner, simp):
    if p.is_empty:
        continue
    res[k] += list(p.geoms) if isinstance(p, MultiPolygon) else [p]


def ring(p):
    return {'ring': [list(c) for c in p.exterior.coords], 'holes': [[list(c) for c in i.coords] for i in p.interiors]}


geo = {'ent': {k: [ring(p) for p in v] for k, v in res.items()}}

# ---- external territories (lon/lat) ---------------------------------------------------------------
EXT = {'LHI': LHI}
for f in a0['features']:
    a = f['properties']['ADMIN']
    if a == 'Norfolk Island':
        EXT['NF'] = polys_of(f['geometry'])
    elif a == 'Indian Ocean Territories':
        ps = polys_of(f['geometry'])
        EXT['CX'] = [p for p in ps if p.centroid.x > 100]
        EXT['CC'] = [p for p in ps if p.centroid.x < 100]
    elif a == 'Coral Sea Islands':
        EXT['CSI'] = polys_of(f['geometry'])
    elif a == 'Ashmore and Cartier Islands':
        EXT['ACI'] = polys_of(f['geometry'])
    elif a == 'Heard Island and McDonald Islands':
        EXT['HIMI'] = polys_of(f['geometry'])
geo['ext'] = {k: [ring(p) for p in v] for k, v in EXT.items()}

# ---- Australian Antarctic Territory: Antarctica between 45E and 160E, minus Adelie Land (136E-142E) ---
ant = [f for f in a0['features'] if f['properties']['ADMIN'] == 'Antarctica'][0]['geometry']
MID = 102.5
def plane(lon, lat):
    r = lat + 90.0; t = math.radians(lon - MID)
    return r * math.sin(t), r * math.cos(t)                 # y up: the coast is "north" of the pole
pl = unary_union([Polygon([plane(*c) for c in p.exterior.coords]).buffer(0) for p in polys_of(ant)])
def wedge(l0, l1, r=31.0):
    pts = [(0.0, 0.0)] + [plane(l0 + (l1 - l0) * i / 40, -90 + r) for i in range(41)]
    return Polygon(pts)
aat = pl.intersection(unary_union([wedge(45, 136), wedge(142, 160)])).simplify(0.12)
geo['ext']['AAT'] = [{'ring': [[x, y] for x, y in p.exterior.coords], 'holes': []} for p in (aat.geoms if hasattr(aat, 'geoms') else [aat]) if p.area > 5]

geo['proj'] = {}
geo['window'] = [min(p.bounds[0] for v in res.values() for p in v), min(p.bounds[1] for v in res.values() for p in v),
                 max(p.bounds[2] for v in res.values() for p in v), max(p.bounds[3] for v in res.values() for p in v)]
(ROOT / 'build').mkdir(exist_ok=True)
json.dump(geo, open(ROOT / 'build/geo.json', 'w'))
print({k: len(v) for k, v in res.items()}, {k: len(v) for k, v in geo['ext'].items()}, geo['window'])
