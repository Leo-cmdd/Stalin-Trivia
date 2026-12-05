#!/usr/bin/env python3
"""Generates the PLACEHOLDER King Leo / Roarcade SVGs from one set of shared parts.

Run:  python3 neon-arcade/brand/_src/build.py      (writes ../*.svg)
Then: node neon-arcade/brand/_src/render.js         (writes the PNGs + contact sheet)

Every pose is built from the same head, crown, sunglasses, cape and limb
definitions below, so shapes and colours stay identical across files.
Coordinates: 512 x 512 canvas. The head is drawn in "head space" (face centre = 0,0)
and placed with a transform.
"""
import json, math, os

HERE = os.path.dirname(os.path.abspath(__file__))
OUTDIR = os.path.dirname(HERE)

# ---------------------------------------------------------------- palette
C = dict(
    out='#2A0E3F',          # outline: dark plum, never black
    fur='#FFD9A0', fur_sh='#F0B26E', cream='#FFF2DC',
    mane='#FF9A2E', mane_dk='#E2681A', mane_lt='#FFD84A', mane_mid='#FFB83A',
    cape='#6B2BD9', cape_dk='#4C1A9E', lining='#FF3DBB', lining_dk='#D0249A',
    gold='#FFD84A', gold_dk='#E39A12', gold_lt='#FFF3B0',
    cyan='#2FF3FF', pink='#FF3DBB', blush='#FF6FBF', nose='#7A2550',
    ear_in='#FF9CCF', tongue='#FF6F9F', white='#FFFFFF', disco='#D9DEFF',
)
OW = 6  # outline width in canvas px

def f(v):
    return ('%.1f' % v).rstrip('0').rstrip('.')

# ---------------------------------------------------------------- shared defs
DEFS = f'''<defs>
  <radialGradient id="leo-mane" cx="0.42" cy="0.36" r="0.66">
    <stop offset="0" stop-color="{C['mane_lt']}"/><stop offset="0.55" stop-color="{C['mane']}"/><stop offset="1" stop-color="{C['mane_dk']}"/>
  </radialGradient>
  <radialGradient id="leo-mane-in" cx="0.45" cy="0.3" r="0.7">
    <stop offset="0" stop-color="#FFE98A"/><stop offset="0.6" stop-color="{C['mane_lt']}"/><stop offset="1" stop-color="{C['mane_mid']}"/>
  </radialGradient>
  <linearGradient id="leo-gold" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="{C['gold_lt']}"/><stop offset="0.45" stop-color="{C['gold']}"/><stop offset="1" stop-color="{C['gold_dk']}"/>
  </linearGradient>
  <linearGradient id="leo-lens" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#5A2A9A"/><stop offset="1" stop-color="#1B0632"/>
  </linearGradient>
  <radialGradient id="leo-disco" cx="0.35" cy="0.3" r="0.8">
    <stop offset="0" stop-color="#FFFFFF"/><stop offset="0.5" stop-color="{C['disco']}"/><stop offset="1" stop-color="#8E86D8"/>
  </radialGradient>
  <linearGradient id="leo-cape" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8A4BF0"/><stop offset="1" stop-color="{C['cape_dk']}"/>
  </linearGradient>
  <linearGradient id="leo-lining" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="{C['lining_dk']}"/><stop offset="1" stop-color="{C['lining']}"/>
  </linearGradient>
</defs>'''

# ---------------------------------------------------------------- helpers
def scallop(cx, cy, R, n, bump, phase=0.0, wobble=None):
    """Closed cloud shape: n outward arcs between points on a circle."""
    pts = []
    for i in range(n):
        a = phase + 2 * math.pi * i / n
        r = R + (wobble[i % len(wobble)] if wobble else 0)
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    d = f'M{f(pts[0][0])} {f(pts[0][1])}'
    for i in range(n):
        x, y = pts[(i + 1) % n]
        d += f' A{f(bump)} {f(bump)} 0 0 1 {f(x)} {f(y)}'
    return d + 'Z'

def star_path(cx, cy, ro, ri, n=5, rot=-90):
    d = ''
    for i in range(2 * n):
        r = ro if i % 2 == 0 else ri
        a = math.radians(rot + 180 * i / n)
        d += ('M' if i == 0 else 'L') + f'{f(cx + r*math.cos(a))} {f(cy + r*math.sin(a))}'
    return d + 'Z'

# ---------------------------------------------------------------- head parts (head space)
MANE_OUT = scallop(0, -2, 112, 15, 30, phase=-math.pi/2, wobble=[6, 0, 4, -2, 5, 1, 3])
MANE_IN = scallop(0, 4, 88, 13, 22, phase=-math.pi/2 + 0.12, wobble=[3, 0, 2])
FACE = ('M0 -74 C52 -74 86 -44 86 0 C86 14 84 26 80 36 L98 42 L82 52 L94 64 L70 66 '
        'C52 78 28 82 0 82 C-28 82 -52 78 -70 66 L-94 64 L-82 52 L-98 42 L-80 36 C-84 26 -86 14 -86 0 C-86 -44 -52 -74 0 -74Z')

def mane():
    # little tuft strokes for texture on the outer ring
    tufts = ''
    for i in range(15):
        a = -math.pi/2 + 2*math.pi*(i + 0.5)/15
        r1, r2 = 96, 110
        x1, y1 = r1*math.cos(a), -2 + r1*math.sin(a)
        x2, y2 = r2*math.cos(a + 0.08), -2 + r2*math.sin(a + 0.08)
        tufts += f'<path d="M{f(x1)} {f(y1)} L{f(x2)} {f(y2)}" stroke="{C["mane_dk"]}" stroke-width="5" stroke-linecap="round" opacity="0.55"/>'
    return (f'<path d="{MANE_OUT}" fill="url(#leo-mane)" stroke="{C["out"]}" stroke-width="{OW}" stroke-linejoin="round"/>'
            f'{tufts}'
            f'<path d="{MANE_IN}" fill="url(#leo-mane-in)"/>')

def ears():
    s = ''
    for sx in (-1, 1):
        x, y = 66 * sx, -66
        s += (f'<circle cx="{x}" cy="{y}" r="24" fill="{C["fur"]}" stroke="{C["out"]}" stroke-width="{OW}"/>'
              f'<circle cx="{x + 2*sx}" cy="{y + 2}" r="12" fill="{C["ear_in"]}"/>')
    return s

def face():
    # cel shade: shaded face, then a lit ellipse clipped to the face
    return (f'<clipPath id="leo-faceclip"><path d="{FACE}"/></clipPath>'
            f'<path d="{FACE}" fill="{C["fur_sh"]}"/>'
            f'<ellipse cx="-8" cy="-8" rx="86" ry="80" fill="{C["fur"]}" clip-path="url(#leo-faceclip)"/>'
            # forehead tuft (a little mane curl peeking onto the face)
            f'<path d="M-20 -73 C-14 -58 -2 -52 6 -56 C2 -62 2 -68 8 -74 C14 -64 24 -60 30 -64 C24 -70 22 -74 22 -74Z" fill="url(#leo-mane-in)"/>'
            f'<path d="{FACE}" fill="none" stroke="{C["out"]}" stroke-width="{OW}"/>'
            # blush
            f'<ellipse cx="-58" cy="30" rx="15" ry="9" fill="{C["blush"]}" opacity="0.55"/>'
            f'<ellipse cx="58" cy="30" rx="15" ry="9" fill="{C["blush"]}" opacity="0.55"/>')

def muzzle():
    return (f'<path d="M0 22 C-10 14 -46 14 -46 38 C-46 56 -22 60 0 50 C22 60 46 56 46 38 C46 14 10 14 0 22Z" fill="{C["cream"]}" stroke="{C["out"]}" stroke-width="4"/>'
            # whisker dots
            f'<g fill="{C["fur_sh"]}"><circle cx="-30" cy="34" r="2.6"/><circle cx="-22" cy="42" r="2.6"/><circle cx="-34" cy="44" r="2.6"/>'
            f'<circle cx="30" cy="34" r="2.6"/><circle cx="22" cy="42" r="2.6"/><circle cx="34" cy="44" r="2.6"/></g>'
            # nose
            f'<path d="M-15 16 C-15 8 15 8 15 16 C15 24 6 30 0 31 C-6 30 -15 24 -15 16Z" fill="{C["nose"]}" stroke="{C["out"]}" stroke-width="3"/>'
            f'<ellipse cx="-5" cy="14" rx="5" ry="2.6" fill="#FFFFFF" opacity="0.7"/>')

# ---- eyes (x = +-34, y = -6)
EX, EY = 34, -6

def eye_open(x, y, big=False, sparkle=False):
    rx, ry = (17, 22) if big else (14, 18)
    s = f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{C["out"]}"/>'
    if sparkle:
        s += f'<path d="{star_path(x+4, y-7, 9, 3.6, 4, -90)}" fill="#FFFFFF"/>'
        s += f'<circle cx="{x-6}" cy="{y+9}" r="3.4" fill="{C["cyan"]}"/>'
    else:
        s += f'<circle cx="{x+4}" cy="{y-7}" r="{6 if big else 5}" fill="#FFFFFF"/>'
        s += f'<circle cx="{x-5}" cy="{y+8}" r="2.6" fill="{C["cyan"]}"/>'
    return s

def eye_smug(x, y):
    s = eye_open(x, y)
    s += f'<path d="M{x-19} {y-7} Q{x} {y-15} {x+19} {y-7} L{x+19} {y-26} L{x-19} {y-26}Z" fill="{C["fur"]}"/>'
    s += f'<path d="M{x-18} {y-6} Q{x} {y-15} {x+18} {y-7}" fill="none" stroke="{C["out"]}" stroke-width="5" stroke-linecap="round"/>'
    return s

def eye_happy(x, y):
    return f'<path d="M{x-14} {y+6} Q{x} {y-14} {x+14} {y+6}" fill="none" stroke="{C["out"]}" stroke-width="6.5" stroke-linecap="round"/>'

def eye_cry(x, y, side):
    # squeezed shut, with a tear waterfall
    s = f'<path d="M{x-15} {y-2} Q{x} {y+10} {x+15} {y-2}" fill="none" stroke="{C["out"]}" stroke-width="6.5" stroke-linecap="round"/>'
    tx = x + 6 * side
    s += (f'<path d="M{tx-7} {y+6} C{tx-8} {y+30} {tx+2*side} {y+56} {tx+12*side} {y+84} L{tx+26*side} {y+80} C{tx+12*side} {y+52} {tx+8} {y+28} {tx+7} {y+6}Z" '
          f'fill="#9FFBFF" stroke="{C["out"]}" stroke-width="3" stroke-linejoin="round" opacity="0.95"/>')
    return s

def brows(kind):
    o = f'fill="none" stroke="{C["out"]}" stroke-width="7" stroke-linecap="round"'
    if kind == 'smug':
        return f'<path d="M-50 -36 Q-36 -40 -20 -38" {o}/><path d="M20 -44 Q38 -60 52 -46" {o}/>'
    if kind == 'happy':
        return f'<path d="M-50 -40 Q-35 -54 -20 -44" {o}/><path d="M20 -44 Q35 -54 50 -40" {o}/>'
    if kind == 'sad':
        return f'<path d="M-52 -30 Q-38 -32 -20 -46" {o}/><path d="M20 -46 Q38 -32 52 -30" {o}/>'
    if kind == 'wow':
        return f'<path d="M-52 -48 Q-36 -62 -20 -52" {o}/><path d="M20 -52 Q36 -62 52 -48" {o}/>'
    if kind == 'cool':
        return f'<path d="M-56 -46 Q-40 -54 -22 -48" {o}/><path d="M22 -50 Q40 -62 56 -52" {o}/>'
    return ''

def mouth(kind):
    if kind == 'smirk':
        return (f'<path d="M0 30 V40 M-16 42 Q-8 48 0 40 Q14 52 28 36" fill="none" stroke="{C["out"]}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>'
                f'<path d="M25 31 Q31 34 30 40" fill="none" stroke="{C["out"]}" stroke-width="3.5" stroke-linecap="round"/>')
    if kind == 'grin':
        return (f'<clipPath id="leo-grinclip"><path d="M-30 52 Q0 58 30 52 Q28 92 0 94 Q-28 92 -30 52Z"/></clipPath>'
                f'<path d="M-30 52 Q0 58 30 52 Q28 92 0 94 Q-28 92 -30 52Z" fill="{C["nose"]}"/>'
                f'<ellipse cx="0" cy="92" rx="20" ry="14" fill="{C["tongue"]}" clip-path="url(#leo-grinclip)"/>'
                f'<path d="M-24 54 L-19 64 L-14 55Z M24 54 L19 64 L14 55Z" fill="#FFFFFF"/>'
                f'<path d="M-30 52 Q0 58 30 52 Q28 92 0 94 Q-28 92 -30 52Z" fill="none" stroke="{C["out"]}" stroke-width="5" stroke-linejoin="round"/>')
    if kind == 'wail':
        d = 'M-28 82 C-24 58 -10 52 0 52 C10 52 24 58 28 82 C14 76 -14 76 -28 82Z'
        return (f'<clipPath id="leo-wailclip"><path d="{d}"/></clipPath>'
                f'<path d="{d}" fill="{C["nose"]}"/>'
                f'<ellipse cx="0" cy="84" rx="18" ry="10" fill="{C["tongue"]}" clip-path="url(#leo-wailclip)"/>'
                f'<path d="{d}" fill="none" stroke="{C["out"]}" stroke-width="5" stroke-linejoin="round"/>')
    if kind == 'oh':
        return (f'<clipPath id="leo-ohclip"><ellipse cx="0" cy="68" rx="13" ry="16"/></clipPath>'
                f'<ellipse cx="0" cy="68" rx="13" ry="16" fill="{C["nose"]}"/>'
                f'<ellipse cx="0" cy="82" rx="10" ry="8" fill="{C["tongue"]}" clip-path="url(#leo-ohclip)"/>'
                f'<ellipse cx="0" cy="68" rx="13" ry="16" fill="none" stroke="{C["out"]}" stroke-width="5"/>')
    if kind == 'cool':
        return (f'<path d="M8 44 L12 54 L17 45Z" fill="#FFFFFF" stroke="{C["out"]}" stroke-width="2.5" stroke-linejoin="round"/>'
                f'<path d="M0 30 V40 M-24 38 Q-12 50 0 40 Q12 50 26 36" fill="none" stroke="{C["out"]}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>')
    return ''

def crown():
    """Small gold crown with a mini disco ball. Crown space: band centre = 0,0."""
    pts = 'M-44 10 L-50 -30 L-24 -10 L0 -38 L24 -10 L50 -30 L44 10Z'
    facets = ''
    # disco ball facet grid, clipped
    for yy in (-58, -52, -46, -40):
        facets += f'<path d="M-16 {yy} H16" />'
    for xx in (-10, -4, 2, 8):
        facets += f'<path d="M{xx} -66 Q{xx + (xx*0.4)} -50 {xx} -32" />'
    return (f'<g>'
            f'<path d="{pts}" fill="url(#leo-gold)" stroke="{C["out"]}" stroke-width="{OW}" stroke-linejoin="round"/>'
            f'<rect x="-46" y="2" width="92" height="18" rx="7" fill="url(#leo-gold)" stroke="{C["out"]}" stroke-width="{OW}"/>'
            f'<circle cx="-50" cy="-32" r="7" fill="{C["gold"]}" stroke="{C["out"]}" stroke-width="4"/>'
            f'<circle cx="50" cy="-32" r="7" fill="{C["gold"]}" stroke="{C["out"]}" stroke-width="4"/>'
            # disco ball
            f'<clipPath id="leo-discoclip"><circle cx="0" cy="-49" r="16"/></clipPath>'
            f'<circle cx="0" cy="-49" r="16" fill="url(#leo-disco)"/>'
            f'<g clip-path="url(#leo-discoclip)" stroke="#7D74C9" stroke-width="1.6" fill="none">{facets}</g>'
            f'<rect x="-9" y="-60" width="6" height="6" fill="#FFFFFF"/><rect x="3" y="-48" width="5" height="5" fill="{C["cyan"]}"/><rect x="-6" y="-42" width="5" height="5" fill="{C["pink"]}" opacity="0.8"/>'
            f'<circle cx="0" cy="-49" r="16" fill="none" stroke="{C["out"]}" stroke-width="4"/>'
            # gems on the band
            f'<path d="M0 4 L7 11 L0 18 L-7 11Z" fill="{C["pink"]}" stroke="{C["out"]}" stroke-width="2.5" stroke-linejoin="round"/>'
            f'<circle cx="-26" cy="11" r="4.5" fill="{C["cyan"]}" stroke="{C["out"]}" stroke-width="2.5"/>'
            f'<circle cx="26" cy="11" r="4.5" fill="{C["cyan"]}" stroke="{C["out"]}" stroke-width="2.5"/>'
            f'<path d="M-38 6 H34" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>'
            f'</g>')

def shades():
    """Gold star sunglasses. Shades space: lens centres at (+-34, 0)."""
    s = ''
    L = star_path(-34, 0, 31, 16)
    R = star_path(34, 0, 31, 16)
    s += f'<path d="M-12 -4 Q0 -12 12 -4" fill="none" stroke="{C["out"]}" stroke-width="12" stroke-linecap="round"/>'
    s += f'<path d="{L}{R}" fill="none" stroke="{C["out"]}" stroke-width="15" stroke-linejoin="round"/>'
    s += f'<path d="M-12 -4 Q0 -12 12 -4" fill="none" stroke="{C["gold"]}" stroke-width="5" stroke-linecap="round"/>'
    s += f'<path d="{L}{R}" fill="url(#leo-lens)" stroke="{C["gold"]}" stroke-width="7" stroke-linejoin="round"/>'
    for cx in (-34, 34):
        s += f'<path d="M{cx-12} {-2} L{cx-2} {-14}" stroke="{C["cyan"]}" stroke-width="4" stroke-linecap="round" opacity="0.9"/>'
        s += f'<path d="M{cx-6} {6} L{cx+2} {-4}" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.6"/>'
    return s

def head(expr, shades_on=False, crown_tilt=12, crown_pos=(16, -122), shades_tilt=-6):
    eyes = {
        'smug':  lambda: eye_smug(-EX, EY) + eye_smug(EX, EY),
        'happy': lambda: eye_happy(-EX, EY) + eye_happy(EX, EY),
        'sad':   lambda: eye_cry(-EX, EY, -1) + eye_cry(EX, EY, 1),
        'wow':   lambda: eye_open(-EX, EY - 2, big=True, sparkle=True) + eye_open(EX, EY - 2, big=True, sparkle=True),
        'cool':  lambda: '',
    }[expr]()
    m = {'smug': 'smirk', 'happy': 'grin', 'sad': 'wail', 'wow': 'oh', 'cool': 'cool'}[expr]
    parts = [mane(), ears()]
    parts.append(face())
    parts.append(muzzle())
    parts.append(mouth(m))
    parts.append(eyes)
    if not shades_on:
        parts.append(brows(expr))
        # pushed up onto the mane
        parts.append(f'<g transform="translate(0 -84) rotate({shades_tilt}) scale(0.72)">{shades()}</g>')
    else:
        parts.append(brows(expr))
        parts.append(f'<g transform="translate(0 {EY-5}) rotate({shades_tilt})">{shades()}</g>')
    cx, cy = crown_pos
    parts.append(f'<g transform="translate({cx} {cy}) rotate({crown_tilt})">{crown()}</g>')
    return ''.join(parts)

# ---------------------------------------------------------------- body parts (canvas space)
HX, HY = 256, 200  # head centre for full-body poses

def cape():
    outer = ('M206 318 C176 360 156 420 140 476 Q160 486 184 478 Q206 492 230 480 Q256 494 282 480 '
             'Q306 492 328 478 Q352 486 372 476 C356 420 336 360 306 318Z')
    inner = ('M214 330 C192 372 176 424 166 468 Q184 474 200 468 Q218 478 236 470 Q256 480 276 470 '
             'Q294 478 312 468 Q328 474 346 468 C336 424 320 372 298 330Z')
    return (f'<path d="{outer}" fill="url(#leo-cape)" stroke="{C["out"]}" stroke-width="{OW}" stroke-linejoin="round"/>'
            f'<path d="{inner}" fill="url(#leo-lining)"/>'
            f'<path d="M180 450 Q200 400 214 350 M332 450 Q312 400 298 350" stroke="{C["lining_dk"]}" stroke-width="4" fill="none" opacity="0.5" stroke-linecap="round"/>')

def tail():
    return (f'<path d="M296 436 C340 452 378 440 384 398" fill="none" stroke="{C["out"]}" stroke-width="22" stroke-linecap="round"/>'
            f'<path d="M296 436 C340 452 378 440 384 398" fill="none" stroke="{C["fur"]}" stroke-width="10" stroke-linecap="round"/>'
            f'<path d="{scallop(386, 388, 14, 7, 10, phase=-1.2)}" fill="url(#leo-mane)" stroke="{C["out"]}" stroke-width="5" stroke-linejoin="round"/>')

TORSO = 'M216 316 C198 356 192 418 214 452 L298 452 C320 418 314 356 296 316Z'

def torso():
    return (f'<clipPath id="leo-torsoclip"><path d="{TORSO}"/></clipPath>'
            f'<path d="{TORSO}" fill="{C["fur_sh"]}"/>'
            f'<ellipse cx="246" cy="380" rx="62" ry="90" fill="{C["fur"]}" clip-path="url(#leo-torsoclip)"/>'
            f'<ellipse cx="256" cy="412" rx="34" ry="32" fill="{C["cream"]}" clip-path="url(#leo-torsoclip)"/>'
            f'<path d="{TORSO}" fill="none" stroke="{C["out"]}" stroke-width="{OW}" stroke-linejoin="round"/>')

def medallion():
    return (f'<path d="M226 318 L256 352 L286 318" fill="none" stroke="{C["out"]}" stroke-width="9" stroke-linejoin="round"/>'
            f'<path d="M226 318 L256 352 L286 318" fill="none" stroke="{C["gold"]}" stroke-width="4" stroke-linejoin="round"/>'
            f'<circle cx="256" cy="360" r="17" fill="url(#leo-gold)" stroke="{C["out"]}" stroke-width="5"/>'
            f'<path d="M251 351 V367 H263" fill="none" stroke="{C["out"]}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>')

def legs():
    s = ''
    for (x1, y1, x2, y2, fx) in ((236, 440, 232, 474, 226), (276, 440, 280, 474, 286)):
        s += f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{C["out"]}" stroke-width="40" stroke-linecap="round"/>'
        s += f'<ellipse cx="{fx}" cy="484" rx="28" ry="16" fill="{C["out"]}"/>'
    for (x1, y1, x2, y2, fx) in ((236, 440, 232, 474, 226), (276, 440, 280, 474, 286)):
        s += f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{C["fur"]}" stroke-width="28" stroke-linecap="round"/>'
        s += f'<ellipse cx="{fx}" cy="484" rx="22" ry="10" fill="{C["fur"]}"/>'
        s += f'<path d="M{fx-8} 480 V490 M{fx+4} 480 V490" stroke="{C["fur_sh"]}" stroke-width="3" stroke-linecap="round"/>'
    return s

def arm(path, paw, finger=None):
    """path: SVG path from shoulder to paw centre. finger: (dx, dy) for a pointing finger."""
    px, py = paw
    o = f'<path d="{path}" fill="none" stroke="{C["out"]}" stroke-width="36" stroke-linecap="round" stroke-linejoin="round"/>'
    o += f'<circle cx="{px}" cy="{py}" r="22" fill="{C["out"]}"/>'
    i = f'<path d="{path}" fill="none" stroke="{C["fur"]}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>'
    i += f'<circle cx="{px}" cy="{py}" r="16" fill="{C["fur"]}"/>'
    if finger:
        fx, fy = px + finger[0], py + finger[1]
        o += f'<path d="M{px} {py} L{fx} {fy}" stroke="{C["out"]}" stroke-width="22" stroke-linecap="round"/>'
        i += f'<path d="M{px} {py} L{fx} {fy}" stroke="{C["fur"]}" stroke-width="10" stroke-linecap="round"/>'
    return o + i

def cuff(x, y, ang):
    """Gold bracelet on a wrist."""
    return (f'<g transform="translate({x} {y}) rotate({ang})"><rect x="-6" y="-15" width="12" height="30" rx="5" '
            f'fill="url(#leo-gold)" stroke="{C["out"]}" stroke-width="4"/></g>')

def sparkle(x, y, r, color):
    return f'<path d="{star_path(x, y, r, r*0.38, 4, -90)}" fill="{color}" stroke="{C["out"]}" stroke-width="3" stroke-linejoin="round"/>'

def confetti(x, y, w, h, ang, color):
    return f'<rect x="{x - w/2}" y="{y - h/2}" width="{w}" height="{h}" rx="2" fill="{color}" transform="rotate({ang} {x} {y})"/>'

def svg(body, title, vb='0 0 512 512', size=512):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{size}" height="{size if vb.endswith("512") else ""}">'
            f'<title>{title}</title>\n{DEFS}\n{body}\n</svg>\n').replace(' height=""', '')

def full_body(expr, arms_back, arms_front, head_tf='', shades_on=False, extras_back='', extras_front='', **hk):
    return (extras_back + cape() + tail() + legs() + arms_back + torso() + medallion()
            + f'<g transform="translate({HX} {HY}){head_tf}">{head(expr, shades_on=shades_on, **hk)}</g>'
            + arms_front + extras_front)

# ---------------------------------------------------------------- poses
def pose_idle():
    # hands on hips, chin up, smug
    a = (arm('M214 340 Q148 376 200 416', (200, 416)) + arm('M298 340 Q364 376 312 416', (312, 416)))
    return full_body('smug', '', a, head_tf=' rotate(-3)')

def pose_happy():
    a = (arm('M222 346 Q150 330 120 252', (120, 248)) + cuff(128, 274, 25)
         + arm('M290 346 Q362 330 392 252', (392, 248)) + cuff(384, 274, -25))
    conf = (confetti(70, 120, 14, 8, 30, C['pink']) + confetti(440, 110, 14, 8, -20, C['cyan'])
            + confetti(60, 330, 12, 7, 60, C['gold']) + confetti(455, 330, 12, 7, -50, C['pink'])
            + confetti(110, 60, 12, 7, -15, C['gold']) + confetti(410, 50, 12, 7, 40, C['gold'])
            + sparkle(76, 200, 14, C['gold']) + sparkle(440, 190, 14, C['cyan']))
    return full_body('happy', '', a, head_tf=' translate(0 -6)', extras_back=conf)

def pose_sad():
    # back of paw to forehead, other arm limp. head thrown back.
    back = arm('M214 344 Q176 392 168 438', (168, 440))
    front = arm('M298 342 Q384 300 330 150', (328, 146))
    drops = (f'<path d="M96 210 C96 222 108 222 108 210 L102 198Z" fill="#9FFBFF" stroke="{C["out"]}" stroke-width="3" stroke-linejoin="round"/>'
             f'<path d="M412 236 C412 248 424 248 424 236 L418 224Z" fill="#9FFBFF" stroke="{C["out"]}" stroke-width="3" stroke-linejoin="round"/>'
             f'<path d="M80 280 C80 290 90 290 90 280 L85 270Z" fill="#9FFBFF" stroke="{C["out"]}" stroke-width="3" stroke-linejoin="round"/>')
    return full_body('sad', back, front, head_tf=' rotate(-10)', crown_tilt=-28, crown_pos=(-30, -118),
                     shades_tilt=12, extras_front=drops)

def pose_wow():
    a = (arm('M220 350 Q160 360 118 318', (114, 314)) + cuff(136, 334, 60) + arm('M292 350 Q352 360 394 318', (398, 314)) + cuff(376, 334, -60))
    sp = (sparkle(70, 110, 20, C['gold']) + sparkle(448, 96, 16, C['cyan']) + sparkle(462, 250, 12, C['pink'])
          + sparkle(52, 260, 12, C['cyan']) + sparkle(100, 40, 10, C['pink']) + sparkle(420, 30, 10, C['gold']))
    return full_body('wow', '', a, extras_back=sp, head_tf=' translate(0 -8)')

def pose_point():
    hip = arm('M214 340 Q148 376 200 416', (200, 416))
    pt = arm('M296 344 Q360 346 410 310', (412, 308), finger=(26, -12))
    lines = (f'<path d="M462 268 L478 256 M470 292 L490 290 M462 316 L476 326" stroke="{C["gold"]}" stroke-width="6" stroke-linecap="round"/>')
    return full_body('cool', '', hip + pt + cuff(394, 322, -55), head_tf=' rotate(4)', shades_on=True, extras_front=lines, shades_tilt=-4)

def pose_head():
    return f'<g transform="translate(256 290) scale(1.42)">{head("smug")}</g>'

# ---------------------------------------------------------------- icon
def icon():
    rays = ''
    for i in range(16):
        a0 = math.radians(i * 22.5 - 4); a1 = math.radians(i * 22.5 + 4)
        rays += f'M256 256 L{f(256 + 420*math.cos(a0))} {f(256 + 420*math.sin(a0))} L{f(256 + 420*math.cos(a1))} {f(256 + 420*math.sin(a1))}Z '
    return (f'<defs><radialGradient id="icon-bg" cx="0.5" cy="0.42" r="0.75">'
            f'<stop offset="0" stop-color="#B46CFF"/><stop offset="0.45" stop-color="#7A2FE6"/><stop offset="1" stop-color="#3A1380"/></radialGradient>'
            f'<linearGradient id="icon-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3B0"/><stop offset="0.5" stop-color="{C["gold"]}"/><stop offset="1" stop-color="{C["gold_dk"]}"/></linearGradient>'
            f'<clipPath id="icon-clip"><rect width="512" height="512"/></clipPath></defs>'
            f'<rect width="512" height="512" fill="url(#icon-bg)"/>'
            f'<g clip-path="url(#icon-clip)"><path d="{rays}" fill="#FFFFFF" opacity="0.07"/></g>'
            f'<circle cx="256" cy="250" r="190" fill="{C["pink"]}" opacity="0.18"/>'
            + sparkle(70, 86, 14, C['gold']) + sparkle(446, 430, 12, C['cyan']) + sparkle(446, 92, 9, C['pink'])
            + f'<g transform="translate(256 296) scale(1.36)">{head("smug")}</g>'
            f'<rect x="10" y="10" width="492" height="492" rx="104" fill="none" stroke="{C["out"]}" stroke-width="12" opacity="0.5"/>'
            f'<rect x="12" y="12" width="488" height="488" rx="102" fill="none" stroke="url(#icon-rim)" stroke-width="16"/>')

# ---------------------------------------------------------------- logo
def logo():
    g = json.load(open(os.path.join(HERE, 'lilita-glyphs.json')))['glyphs']
    word = 'ROARCADE'
    track = 20
    x = 0
    letters = []
    for i, ch in enumerate(word):
        letters.append((ch, x, i))
        x += g[ch]['adv'] + track
    total = x - track
    sc = 0.12
    W = total * sc + 60
    # positions (font units -> canvas): baseline at y=150
    def glyph_group(ch, gx, fill, idx):
        rot = (-4, 3, -3, 4, -3, 3, -4, 3)[idx]
        cx = gx + g[ch]['adv'] / 2
        return (f'<g transform="translate({f(30 + gx*sc)} 150) scale({sc}) rotate({rot} {g[ch]["adv"]/2} -350)">'
                f'<path d="{g[ch]["d"]}" fill="{fill}"/></g>')
    layers = ['', '', '', '']
    for ch, gx, i in letters:
        rot = (-4, 3, -3, 4, -3, 3, -4, 3)[i]
        tf = f'translate({f(30 + gx*sc)} 150) scale({sc}) rotate({rot} {g[ch]["adv"]/2} -350)'
        d = g[ch]['d']
        is_roar = i < 4
        layers[0] += f'<path transform="translate(0 10) {tf}" d="{d}" fill="{C["out"]}" stroke="{C["out"]}" stroke-width="150" stroke-linejoin="round"/>'
        layers[1] += f'<path transform="{tf}" d="{d}" fill="{C["out"]}" stroke="{C["out"]}" stroke-width="150" stroke-linejoin="round"/>'
        fill = 'url(#logo-gold)' if is_roar else 'url(#logo-pink)'
        layers[2] += f'<path transform="{tf}" d="{d}" fill="{fill}" stroke="{C["white"] if False else (C["pink"] if is_roar else C["gold"])}" stroke-width="40" stroke-linejoin="round" paint-order="stroke"/>'
        layers[3] += f'<path transform="{tf}" d="{d}" fill="{fill}"/>'
    # gloss: highlight band clipped to letters
    clip = ''.join(f'<path transform="translate({f(30 + gx*sc)} 150) scale({sc}) rotate({(-4, 3, -3, 4, -3, 3, -4, 3)[i]} {g[ch]["adv"]/2} -350)" d="{g[ch]["d"]}"/>' for ch, gx, i in letters)
    H = 200
    defs = (f'<defs><linearGradient id="logo-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3B0"/><stop offset="0.5" stop-color="{C["gold"]}"/><stop offset="1" stop-color="#FFAA1C"/></linearGradient>'
            f'<linearGradient id="logo-pink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB3E6"/><stop offset="0.5" stop-color="{C["pink"]}"/><stop offset="1" stop-color="#C21C8E"/></linearGradient>'
            f'<clipPath id="logo-clip">{clip}</clipPath></defs>')
    gloss = f'<rect x="0" y="60" width="{f(W)}" height="34" fill="#FFFFFF" opacity="0.28" clip-path="url(#logo-clip)"/>'
    # crown on the first R (top left), reusing Leo's crown
    rx = 30 + letters[0][1] * sc
    crown_g = f'<g transform="translate({f(rx + 30)} 50) rotate(-18) scale(0.8)">{crown()}</g>'
    body = defs + ''.join(layers) + gloss + crown_g
    return body, W, H

def write(name, content):
    with open(os.path.join(OUTDIR, name), 'w') as fh:
        fh.write(content)
    print('wrote', name, len(content), 'bytes')

if __name__ == '__main__':
    write('leo-idle.svg', svg(pose_idle(), 'King Leo (placeholder): idle'))
    write('leo-happy.svg', svg(pose_happy(), 'King Leo (placeholder): happy'))
    write('leo-sad.svg', svg(pose_sad(), 'King Leo (placeholder): sad'))
    write('leo-wow.svg', svg(pose_wow(), 'King Leo (placeholder): wow'))
    write('leo-point.svg', svg(pose_point(), 'King Leo (placeholder): point'))
    write('leo-head.svg', svg(pose_head(), 'King Leo (placeholder): head'))
    write('icon.svg', svg(icon(), 'Roarcade app icon (placeholder)'))
    body, W, H = logo()
    write('logo.svg', f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -26 {f(W+14)} {H+26}" width="{f(W+14)}" height="{H+26}">'
                      f'<title>Roarcade logo (placeholder)</title>\n{DEFS}\n{body}\n</svg>\n')
