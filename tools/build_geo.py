#!/usr/bin/env python3
"""Stage 1: project Natural Earth (public domain) boundaries for Australia and write build/geo.json.

Input  : tmp/admin1.json  (ne_10m_admin_1_states_provinces)  and  tmp/admin0.json (ne_10m_admin_0_countries)
Output : build/geo.json   (projected + topology-preserving simplified polygons, in map units)
"""
import json, math, sys, pathlib
from shapely.geometry import shape, Polygon, MultiPolygon, mapping
from shapely import coverage_simplify
from shapely.ops import unary_union

ROOT = pathlib.Path(__file__).resolve().parent.parent
a1 = json.load(open(ROOT / 'tmp/admin1.json'))
a0 = json.load(open(ROOT / 'tmp/admin0.json'))

# --- Albers equal-area conic, centred on Australia (standard parallels -18 and -36) -------------
LON0, LAT0, P1, P2 = math.radians(134), math.radians(-24), math.radians(-18), math.radians(-36)
N = (math.sin(P1) + math.sin(P2)) / 2
C = math.cos(P1) ** 2 + 2 * N * math.sin(P1)
RHO0 = math.sqrt(C - 2 * N * math.sin(LAT0)) / N


def proj(lon, lat):
    lam, phi = math.radians(lon), math.radians(lat)
    rho = math.sqrt(C - 2 * N * math.sin(phi)) / N
    th = N * (lam - LON0)
    x = rho * math.sin(th)
    y = RHO0 - rho * math.cos(th)
    return x * 6371.0, -y * 6371.0          # kilometres, y grows downward (SVG)


def pj(ring):
    return [proj(x, y) for x, y in ring]


def project_geom(g):
    s = shape(g)
    polys = [s] if isinstance(s, Polygon) else list(s.geoms)
    out = []
    for p in polys:
        out.append(Polygon(pj(p.exterior.coords), [pj(i.coords) for i in p.interiors]))
    return out


def in_window(p):
    c = p.representative_point()
    return True


ENT = {}
for f in a1['features']:
    pr = f['properties']
    if pr.get('admin') != 'Australia':
        continue
    nm = pr['name']
    key = {'New South Wales': 'NSW', 'Victoria': 'VIC', 'Queensland': 'QLD', 'South Australia': 'SA',
           'Western Australia': 'WA', 'Tasmania': 'TAS', 'Northern Territory': 'NT',
           'Australian Capital Territory': 'ACT', 'Jervis Bay Territory': 'JBT'}.get(nm)
    if not key:
        continue                              # Macquarie Island and Lord Howe Island are far outside the map
    polys = project_geom(f['geometry'])
    ENT[key] = polys

# keep mainland + nearby islands only (drop anything beyond lon 157E, e.g. Lord Howe if it sat inside NSW)
def lonlat_inside(f_poly_lonlat):
    return True

# external territories --------------------------------------------------------------------------
EXT = {}
for f in a0['features']:
    pr = f['properties']
    a = pr['ADMIN']
    g = f['geometry']
    if a == 'Norfolk Island':
        EXT['NF'] = g
    elif a == 'Indian Ocean Territories':
        polys = shape(g).geoms
        EXT['CX'] = [p for p in polys if p.centroid.x > 100]
        EXT['CC'] = [p for p in polys if p.centroid.x < 100]
    elif a == 'Coral Sea Islands':
        EXT['CSI'] = g
    elif a == 'Ashmore and Cartier Islands':
        EXT['ACI'] = g

# --- split lon/lat checks on the original (unprojected) NSW etc. to drop far islands -----------
# (Natural Earth admin-1 already lists Lord Howe and Macquarie as separate features / parts.)
def centroid_lonlat_ok(poly_proj):
    return True

# drop polygons whose projected position lies outside the map window
# window in km: derive from the mainland bbox + margin
allp = [p for v in ENT.values() for p in v]
minx = min(p.bounds[0] for p in allp); maxx = max(p.bounds[2] for p in allp)
miny = min(p.bounds[1] for p in allp); maxy = max(p.bounds[3] for p in allp)
print('raw bbox km', minx, miny, maxx, maxy)

# Remove polygons that are far from the mainland (Lord Howe, Macquarie)
mx0, mx1 = proj(112.5, -30)[0], proj(154.5, -30)[0]
def keep(p):
    c = p.representative_point()
    # undo: compare in lon/lat roughly using bbox of projection of window corners
    return True

# do the filtering by lon/lat instead: invert by testing the original features
def filter_by_lonlat(feature_geom, lonmax=155.5, latmin=-44.5):
    s = shape(feature_geom)
    polys = [s] if isinstance(s, Polygon) else list(s.geoms)
    keepers = []
    for p in polys:
        c = p.representative_point()
        if c.x <= lonmax and c.y >= latmin:
            keepers.append(p)
    return keepers

ENT = {}
for f in a1['features']:
    pr = f['properties']
    if pr.get('admin') != 'Australia':
        continue
    key = {'New South Wales': 'NSW', 'Victoria': 'VIC', 'Queensland': 'QLD', 'South Australia': 'SA',
           'Western Australia': 'WA', 'Tasmania': 'TAS', 'Northern Territory': 'NT',
           'Australian Capital Territory': 'ACT', 'Jervis Bay Territory': 'JBT'}.get(pr['name'])
    if not key:
        continue
    ps = filter_by_lonlat(f['geometry'])
    # drop minuscule islets (< ~3 km2) except for JBT / ACT
    out = []
    for p in ps:
        proj_p = Polygon(pj(p.exterior.coords), [pj(i.coords) for i in p.interiors])
        if key in ('JBT', 'ACT') or proj_p.area >= 4.0:
            out.append(proj_p)
    ENT[key] = out

# --- topology-preserving simplification of the shared-border coverage -----------------------------
keys = list(ENT)
flat, owner = [], []
for k in keys:
    for p in ENT[k]:
        flat.append(p.buffer(0) if not p.is_valid else p)
        owner.append(k)
TOL_KM = 1.6
simp = list(coverage_simplify(flat, tolerance=TOL_KM, simplify_boundary=True))
res = {k: [] for k in keys}
for k, p in zip(owner, simp):
    if p.is_empty:
        continue
    if isinstance(p, MultiPolygon):
        res[k] += list(p.geoms)
    else:
        res[k].append(p)

def coords(p):
    return {'ext': [list(map(list, p.exterior.coords))], 'holes': [list(map(list, i.coords)) for i in p.interiors]}

geo = {'ent': {k: [{'ring': [list(c) for c in p.exterior.coords], 'holes': [[list(c) for c in i.coords] for i in p.interiors]} for p in v] for k, v in res.items()}}

# external territories stay in lon/lat (they are drawn in their own insets)
def ll(poly):
    return {'ring': [list(c) for c in poly.exterior.coords], 'holes': [[list(c) for c in i.coords] for i in poly.interiors]}

ext_out = {}
for k, g in EXT.items():
    if isinstance(g, list):
        polys = g
    else:
        s = shape(g)
        polys = [s] if isinstance(s, Polygon) else list(s.geoms)
    ext_out[k] = [ll(p) for p in polys]
geo['ext'] = ext_out

# a few useful anchors in km
geo['proj'] = {k: proj(*v) for k, v in {
    'Sydney': (151.2093, -33.8688), 'Melbourne': (144.9631, -37.8136), 'Brisbane': (153.0251, -27.4698),
    'Perth': (115.8605, -31.9505), 'Adelaide': (138.6007, -34.9285), 'Hobart': (147.3272, -42.8821),
    'Darwin': (130.8456, -12.4634), 'Canberra': (149.1300, -35.2809), 'AliceSprings': (133.8807, -23.6980),
    'Cairns': (145.7781, -16.9186), 'Townsville': (146.8169, -19.2590), 'Newcastle': (151.7817, -32.9283),
    'Kalgoorlie': (121.4658, -30.7489), 'PortHedland': (118.6011, -20.3106), 'JervisBay': (150.6965, -35.1469)}.items()}
geo['window'] = [minx, miny, maxx, maxy]
(ROOT / 'build').mkdir(exist_ok=True)
json.dump(geo, open(ROOT / 'build/geo.json', 'w'))
allb = [p.bounds for v in res.values() for p in v]
print('mainland bbox km', min(b[0] for b in allb), min(b[1] for b in allb), max(b[2] for b in allb), max(b[3] for b in allb))
print({k: len(v) for k, v in res.items()})
print('ext', {k: len(v) for k, v in ext_out.items()})
