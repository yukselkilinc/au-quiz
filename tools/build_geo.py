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

# ---- better shapes -------------------------------------------------------------------------------
def chaikin(pts, n=3):
    for _ in range(n):
        out = []
        for i in range(len(pts) - 1):
            (x0, y0), (x1, y1) = pts[i], pts[i + 1]
            out += [(.75 * x0 + .25 * x1, .75 * y0 + .25 * y1), (.25 * x0 + .75 * x1, .25 * y0 + .75 * y1)]
        pts = out + [out[0]]
    return pts
# Lord Howe Island: Natural Earth gives only 16 corner points, so round them off into a natural crescent
EXT['LHI'] = [Polygon(chaikin(list(EXT['LHI'][0].exterior.coords))).buffer(0)]
# Coral Sea Islands: the Natural Earth polygon is a 4-point speck (Frederick Reef). The territory is really a scatter of
# tiny reefs and cays, so draw each one at its true position, enlarged so it can be seen (name, lon, lat, rx, ry in degrees).
CSI_REEFS = [('Osprey Reef', 146.58, -13.88, .42, .28), ('Bougainville Reef', 147.08, -15.5, .34, .24), ('Holmes Reef', 147.93, -16.45, .34, .24),
             ('Flinders Reefs', 148.42, -17.7, .46, .26), ('Willis Island', 149.98, -16.29, .26, .26), ('Coringa-Herald Cays', 149.93, -16.93, .34, .26),
             ('Lihou Reef', 151.67, -17.42, .55, .3), ('Marion Reef', 152.33, -19.17, .5, .3), ('Mellish Reef', 155.85, -17.42, .36, .26),
             ('Frederick Reef', 154.39, -21.03, .34, .26), ('Saumarez Reef', 153.6, -21.85, .46, .28), ('Kenn Reef', 155.78, -21.27, .34, .26),
             ('Wreck Reef', 155.3, -22.2, .42, .26), ('Cato Reef', 155.53, -23.25, .3, .26)]
def blob(lon, lat, rx, ry, k=18):
    return Polygon([(lon + rx * math.cos(2 * math.pi * i / k) * (1 + .12 * math.sin(3 * i + lon)), lat + ry * math.sin(2 * math.pi * i / k) * (1 + .12 * math.cos(2 * i + lat))) for i in range(k)])
EXT['CSI'] = [blob(*r[1:]) for r in CSI_REEFS]
# Ashmore and Cartier Islands: Natural Earth has only a 4-point box for Cartier and nothing for Ashmore, so these are drawn by hand:
# Ashmore Reef as an oval reef flat with its lagoon and three islets, Cartier as a small reef, both at their approximate true
# positions and slightly enlarged (the real Ashmore Reef is roughly 25 km long, Cartier's islet well under 1 km).
def oval(lon, lat, rx, ry, rot=0.0, k=40, wob=0.08, ph=0.0):
    c, sn = math.cos(math.radians(rot)), math.sin(math.radians(rot)); pts = []
    for i in range(k):
        t = 2 * math.pi * i / k; r = 1 + wob * math.sin(3 * t + ph) + wob * .6 * math.cos(5 * t + ph)
        x, y = rx * math.cos(t) * r, ry * math.sin(t) * r
        pts.append((lon + x * c - y * sn, lat + x * sn + y * c))
    return pts
ash = Polygon(oval(122.99, -12.25, .125, .06, -8, ph=.4), [oval(122.995, -12.252, .085, .03, -8, ph=1.3)])
islets = [blob(122.945, -12.262, .014, .012, 10), blob(123.0, -12.247, .012, .01, 10), blob(123.06, -12.255, .015, .011, 10)]
EXT['ACI'] = [ash] + islets + [Polygon(oval(123.55, -12.53, .055, .038, 20, k=24, wob=.1, ph=2.0))]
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

# ---- distance from each territory to the nearest Australian state coast (for the Ext. Territory map) ----
import numpy as np
from scipy.spatial import cKDTree
from shapely import segmentize
from shapely.geometry import box as sbox
def xyz(lon, lat):
    la, lo = np.radians(lat), np.radians(lon)
    return np.c_[np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)]
def coast_pts(polys, step=.04):
    out = []
    for p in polys:
        out += list(segmentize(p.exterior, step).coords)
    return np.array(out)
main_ll = []
for f in a1['features']:
    pr = f['properties']
    if pr.get('admin') == 'Australia' and KEYS.get(pr['name']) in ('NSW', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'NT'):
        main_ll += polys_of(f['geometry'])
mp = coast_pts(main_ll); tree = cKDTree(xyz(mp[:, 0], mp[:, 1]))
aat_ll = unary_union([Polygon(p.exterior).buffer(0) for p in polys_of(ant)]).intersection(unary_union([sbox(45, -90, 136, -60), sbox(142, -90, 160, -60)]))
aat_pts = np.array([c for g in (aat_ll.geoms if hasattr(aat_ll, 'geoms') else [aat_ll]) for c in segmentize(g.exterior, .1).coords if c[1] > -78])
geo['near'] = {}
for k in list(EXT) + ['AAT']:
    pts = aat_pts if k == 'AAT' else np.array([(r[1], r[2]) for r in CSI_REEFS]) if k == 'CSI' else coast_pts(EXT[k])
    d, i = tree.query(xyz(pts[:, 0], pts[:, 1]))
    j = int(np.argmin(d))
    geo['near'][k] = {'km': round(float(2 * np.arcsin(min(1, d[j] / 2))) * 6371), 'main': [round(float(mp[i[j]][0]), 3), round(float(mp[i[j]][1]), 3)], 'isl': [round(float(pts[j][0]), 3), round(float(pts[j][1]), 3)]}
print(geo['near'])
geo['proj'] = {}
geo['window'] = [min(p.bounds[0] for v in res.values() for p in v), min(p.bounds[1] for v in res.values() for p in v),
                 max(p.bounds[2] for v in res.values() for p in v), max(p.bounds[3] for v in res.values() for p in v)]
(ROOT / 'build').mkdir(exist_ok=True)
json.dump(geo, open(ROOT / 'build/geo.json', 'w'))
print({k: len(v) for k, v in res.items()}, {k: len(v) for k, v in geo['ext'].items()}, geo['window'])
