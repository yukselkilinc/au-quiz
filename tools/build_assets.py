#!/usr/bin/env python3
"""Builds flags/, plates/ and icons/ for the Australia quiz.

Flags   : cropped from the reference screenshot the owner supplied (NSW, VIC, QLD, SA, WA, TAS, NT);
          ACT = KDE KGeography flag recoloured to the colours in the screenshot (the screenshot copy has an ad overlay);
          NF, CX, CC = vector flags from the npm package region-flags (public domain).
          flags/AU.svg = Australian national flag drawn to the Flags Act 1953 dimensions.
Plates  : illustrations drawn here and rendered by headless Chrome (Wikimedia photos are not reachable from the build box).
Icons   : drawn here.
"""
import re, subprocess, pathlib, sys, math, base64, shutil, os
import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SCR = pathlib.Path(os.environ.get('SCRATCH', '/tmp/claude-0/-home-claude/a435bfdf-425e-5093-adc3-2e5fd1f846bf/scratchpad'))
CHROME = 'google-chrome'
(ROOT / 'flags').mkdir(exist_ok=True); (ROOT / 'plates').mkdir(exist_ok=True); (ROOT / 'icons').mkdir(exist_ok=True)


def chrome_shot(html_path, out_png, w, h, scale=1, transparent=True):
    args = [CHROME, '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', f'--force-device-scale-factor={scale}',
            f'--window-size={w},{h}', f'--screenshot={out_png}', 'file://' + str(html_path)]
    if transparent:
        args.insert(-1, '--default-background-color=00000000')
    subprocess.run(args, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True, timeout=120)


# ------------------------------------------------------------------------------------------------ AU flag
def star(cx, cy, R, r, n, rot=-90):
    pts = []
    for i in range(2 * n):
        a = math.radians(rot + i * 180 / n)
        q = R if i % 2 == 0 else r
        pts.append(f'{cx + q * math.cos(a):.3f},{cy + q * math.sin(a):.3f}')
    return ' '.join(pts)


def au_flag_inner(H=100.0):
    """Australian national flag, hoist H, fly 2H, to the Flags Act 1953 Schedule 1 dimensions."""
    W = 2 * H
    k = H / 30.0
    jack = (f'<svg x="0" y="0" width="{H}" height="{H / 2}" viewBox="0 0 60 30" overflow="hidden"><clipPath id="auj"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/></clipPath>'
            '<path d="M0,0 v30 h60 v-30 z" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/>'
            '<path d="M0,0 L60,30 M60,0 L0,30" clip-path="url(#auj)" stroke="#e4002b" stroke-width="4"/>'
            '<path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/><path d="M30,0 v30 M0,15 h60" stroke="#e4002b" stroke-width="6"/></svg>')
    ra = 4 / 9
    def st(cx, cy, dia, n):
        R = dia / 2
        return f'<polygon points="{star(cx, cy, R, R * ra, n)}"/>'
    stars = [st(0.5 * H, 0.75 * H, 0.3 * H, 7),                                  # Commonwealth Star
             st(1.5 * H, H - H / 6, H / 7, 7),                                   # Alpha
             st(1.5 * H - H / 4, 0.5 * H - H / 16, H / 7, 7),                    # Beta
             st(1.5 * H, H / 6, H / 7, 7),                                       # Gamma
             st(1.5 * H + 2 * H / 9, 0.5 * H - H / 16 - H / 15, H / 7, 7),       # Delta
             st(1.5 * H + H / 10, 0.5 * H + H / 24, H / 12, 5)]                  # Epsilon
    return (f'<rect width="{W}" height="{H}" fill="#012169"/>{jack}<g fill="#fff">{"".join(stars)}</g>')


def write_au_svg():
    (ROOT / 'flags/AU.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100">{au_flag_inner(100)}</svg>')


# ------------------------------------------------------------------------------------------------ flags
def flags():
    """Flags are vector files copied from the npm package @johnmorrisdotca/hata (dist/svg/au-*.svg, nf.svg, cx.svg) and
    region-flags (CC.svg); see README. Nothing is rendered here any more."""
    print('flags/*.svg are copied by hand; see README')


# ------------------------------------------------------------------------------------------------ plates
FONT = base64.b64encode((ROOT / 'fonts/overpass-latin-900-normal.woff2').read_bytes()).decode()
FONT7 = base64.b64encode((ROOT / 'fonts/overpass-latin-700-normal.woff2').read_bytes()).decode()


from fontTools.ttLib import TTFont
_F = TTFont(str(ROOT / 'fonts/overpass-latin-900-normal.woff2'))
_CMAP = _F.getBestCmap(); _HMTX = _F['hmtx']; _UPM = _F['head'].unitsPerEm
def adv(txt):
    return sum(_HMTX[_CMAP[ord(c)]][0] for c in txt) / _UPM


def thylacine(x, y, s, col):
    # a small stylised thylacine in profile (stripes across the rump), about 90 x 46 units before scaling
    g = f'<g transform="translate({x} {y}) scale({s})" fill="{col}">'
    g += '<path d="M18,20 C24,12 40,11 54,13 C62,13 68,16 70,22 L70,26 C66,25 62,26 60,28 L36,28 C30,28 24,27 18,24 Z"/>'
    g += '<path d="M19,19 L7,24 L2,30 L6,33 L19,29 Z"/><path d="M16,18 L18,10 L23,16 Z"/>'
    g += '<path d="M66,20 L90,27 L89,30 L66,27 Z"/>'
    g += '<rect x="19" y="27" width="4.2" height="17"/><rect x="27" y="27" width="4.2" height="16"/><rect x="55" y="27" width="4.2" height="16"/><rect x="63" y="27" width="4.2" height="17"/>'
    g += '</g>'
    st = ''.join(f'<path d="M{x + (46 + i * 4.6) * s:.1f},{y + 12.5 * s:.1f} l{3.2 * s:.1f},{11 * s:.1f}" stroke="#fff" stroke-width="{1.6 * s:.2f}"/>' for i in range(5))
    return g + st


def skyline(fg):
    xs = [(78, 8, 14), (88, 6, 22), (96, 9, 12), (107, 7, 18), (116, 10, 26), (128, 6, 14), (136, 8, 20),
          (230, 7, 18), (239, 9, 28), (250, 6, 14), (258, 8, 22), (268, 10, 12), (280, 7, 18), (289, 6, 10)]
    return ''.join(f'<rect x="{x}" y="{41 - h}" width="{w}" height="{h}" fill="{fg}"/>' for x, w, h in xs) + f'<rect x="72" y="40" width="228" height="3" fill="{fg}"/>'


def serial_el(ser, cx, fg, target, maxfs):
    parts, seps = [], []
    cur = ''
    for ch in ser:
        if ch in '· ':
            parts.append(cur); seps.append(ch); cur = ''
        else:
            cur += ch
    parts.append(cur)
    gap = {'·': .34, ' ': .36}
    em = sum(adv(t) for t in parts) + sum(gap[c] for c in seps)
    fs = min(maxfs, target / em)
    x = cx - em * fs / 2
    out = ''
    for i, t in enumerate(parts):
        out += f'<text x="{x:.1f}" y="__Y__" font-family="Overpass" font-weight="900" font-size="{fs:.1f}" fill="{fg}">{t}</text>'
        x += adv(t) * fs
        if i < len(seps):
            if seps[i] == '·':
                out += f'<circle cx="{x + gap["·"] * fs / 2:.1f}" cy="__DY__" r="{fs * .06:.1f}" fill="{fg}"/>'
            x += gap[seps[i]] * fs
    return out, fs


def plate_svg(p, tag):
    bg, fg, ser, leg = p['bg'], p['fg'], p['serial'], p['legend']
    t = p['trend']
    top = ''
    cx, target, maxfs = 186, 306, 80
    base = 88 if leg else 94
    if t == 'wa':
        top = f'<g><circle cx="186" cy="33" r="14" fill="#f08a1d"/>{skyline(fg)}</g>'
        base = 92; maxfs = 66
    if t == 'tas':
        top = thylacine(20, 38, .74, fg)
        cx, target, maxfs = 222, 236, 70
        base = 90
    el, fs = serial_el(ser, cx, fg, target, maxfs)
    el = el.replace('__Y__', str(base)).replace('__DY__', f'{base - fs * .3:.1f}')
    leg_el = ''
    if leg:
        ltl = min(300, 11.4 * len(leg))
        leg_el = f'<text x="186" y="121" text-anchor="middle" font-family="Overpass" font-weight="700" font-size="14.5" letter-spacing="1" fill="{fg}" textLength="{ltl}" lengthAdjust="spacingAndGlyphs">{leg}</text>'
    edge = '#6d7882'
    screws = '<circle cx="15" cy="67" r="4" fill="#c3c9ce" opacity=".9"/><circle cx="357" cy="67" r="4" fill="#c3c9ce" opacity=".9"/>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 372 134" width="372" height="134">'
            f'<rect x="1.5" y="1.5" width="369" height="131" rx="10" fill="{bg}" stroke="{edge}" stroke-width="2.4"/>'
            f'<rect x="7" y="7" width="358" height="120" rx="6" fill="none" stroke="{fg}" stroke-opacity=".28" stroke-width="1.4"/>'
            f'{screws}{top}{el}{leg_el}</svg>')


def plate_jbt():
    """Jervis Bay Territory plate, drawn by hand on the ACT design: blue on white, ACT above, the territory's name below."""
    fg, bg = '#1f4fe0', '#f6f7f9'
    el, fs = serial_el('YJJ·62A', 186, fg, 318, 72)
    base = 96
    el = el.replace('__Y__', str(base))
    def dia(m):
        cx, cy, r = float(m.group(1)), base - fs * .3, fs * .1
        return f'<polygon points="{cx:.1f},{cy - r * 1.5:.1f} {cx + r * 1.1:.1f},{cy:.1f} {cx:.1f},{cy + r * 1.5:.1f} {cx - r * 1.1:.1f},{cy:.1f}" fill="{fg}"/>'
    el = re.sub(r'<circle cx="([\d.]+)" cy="__DY__" r="[\d.]+" fill="[^"]+"/>', dia, el)
    holes = ''.join(f'<circle cx="{x}" cy="{y}" r="2.6" fill="#1b1f27"/>' for x, y in [(11, 11), (361, 11), (11, 123), (361, 123), (96, 10), (268, 10)])
    screws = ''.join(f'<g><circle cx="{x}" cy="11" r="5.2" fill="#c9ced4" stroke="#8d949b" stroke-width=".8"/><path d="M{x - 2.6},11 h5.2 M{x},8.4 v5.2" stroke="#7d848b" stroke-width="1"/></g>' for x in (122, 248))
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 372 134" width="372" height="134">'
            f'<rect x="1" y="1" width="370" height="132" rx="11" fill="{fg}"/>'
            f'<rect x="5.5" y="5.5" width="361" height="123" rx="8" fill="{bg}"/>'
            f'{holes}{screws}'
            f'<text x="186" y="29" text-anchor="middle" font-family="Overpass" font-weight="700" font-size="15" letter-spacing="3.5" fill="{fg}">ACT</text>'
            f'{el}'
            f'<text x="186" y="121" text-anchor="middle" font-family="Overpass" font-weight="700" font-size="14" fill="{fg}" textLength="226" lengthAdjust="spacingAndGlyphs">JERVIS BAY TERRITORY</text>'
            '</svg>')


def plates():
    sys.path.insert(0, str(ROOT / 'tools'))
    from meta import ENTITIES
    for e in ENTITIES:
        a = e['a']
        if not (e.get('plate') and e['plate'].get('illus')):
            continue                                   # the other plates are real photos, not generated
        svg = plate_jbt() if a == 'JBT' else plate_svg(e['plate'], a)
        (SCR / f'p_{a}.svg').write_text(svg)
        html = SCR / f'p_{a}.html'
        html.write_text(f'<html><head><style>@font-face{{font-family:Overpass;font-weight:900;src:url(data:font/woff2;base64,{FONT})}}'
                        f'@font-face{{font-family:Overpass;font-weight:700;src:url(data:font/woff2;base64,{FONT7})}}'
                        f'html,body{{margin:0;background:transparent}}svg{{display:block}}</style></head><body>{svg}</body></html>')
        chrome_shot(html, SCR / f'p_{a}.png', 372, 134, 4)
        Image.open(SCR / f'p_{a}.png').convert('RGBA').save(ROOT / f'plates/{a}.webp', quality=90, method=6)


# ------------------------------------------------------------------------------------------------ icons
def icons():
    svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101a3f"/><stop offset=".45" stop-color="#4b3b78"/><stop offset=".75" stop-color="#e8745a"/><stop offset="1" stop-color="#ffc56e"/></linearGradient>
<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d5a8a"/><stop offset="1" stop-color="#0c1d33"/></linearGradient></defs>
<rect width="512" height="512" fill="url(#s)"/><circle cx="360" cy="290" r="70" fill="#ffd98a" opacity=".85"/>
<path d="M-20,360 C60,330 120,318 190,322 L250,300 C300,296 330,306 372,318 L420,322 C470,326 510,336 540,360 L540,372 L-20,372 Z" fill="#b5532c"/>
<path d="M60,372 C70,330 120,300 190,302 C250,300 300,310 330,372 Z" fill="#c9623a"/>
<rect y="372" width="512" height="140" fill="url(#w)"/>
<g fill="#f7efe3"><path d="M96,380 C96,330 140,296 190,292 C160,310 140,340 140,380 Z"/><path d="M150,380 C150,320 200,282 256,280 C220,300 196,338 196,380 Z"/><path d="M204,380 C210,330 260,300 316,300 C282,318 256,344 250,380 Z"/><path d="M262,380 C274,342 312,320 360,324 C332,340 312,356 306,380 Z"/></g>
<text x="256" y="190" text-anchor="middle" font-family="Pacifico,cursive,sans-serif" font-size="92" font-weight="700" fill="#fff">AU Quiz</text></svg>'''
    html = SCR / 'icon.html'
    pac = base64.b64encode((ROOT / 'fonts/pacifico-latin-400-normal.woff2').read_bytes()).decode()
    html.write_text(f'<html><head><style>@font-face{{font-family:Pacifico;src:url(data:font/woff2;base64,{pac})}}html,body{{margin:0}}svg{{display:block;width:512px;height:512px}}</style></head><body>{svg}</body></html>')
    chrome_shot(html, SCR / 'icon512.png', 512, 512, 1, transparent=False)
    im = Image.open(SCR / 'icon512.png').convert('RGB')
    for n in (512, 192, 180):
        im.resize((n, n), Image.LANCZOS).save(ROOT / f'icons/icon-{n}-v1.png')


if __name__ == '__main__':
    what = sys.argv[1:] or ['au', 'flags', 'plates', 'icons']
    if 'au' in what: write_au_svg()
    if 'flags' in what: flags()
    if 'plates' in what: plates()
    if 'icons' in what: icons()
    print('assets ok')
