"""Turns the house in scene.py into data for the 3D viewer (src/house3d.js).

The flat drawing only ever needed the faces its one camera could see. This adds the rest:
back and left walls, the far roof slopes, undersides, and the rooms behind the kitchen.
"""
import json, math, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import engine, scene  # noqa: E402
from scene import *  # noqa: E402,F401,F403
from scene import P  # noqa: E402

OUT, IN, ROOF = 1, 2, 4      # drawn outside / drawn inside / lifted off inside when seen from above
KEYS = [t[0] for t in scene.TRADES]
BACK = 30.0
_box = engine.Part.box


def full_box(self, x0, x1, y0, y1, z0, z1, fills, **st):
    f = dict(fills)
    base = f.get('front') or next(iter(f.values()))
    side = f.get('right') or f.get('left') or base
    for name, c in (('front', base), ('back', base), ('left', side), ('right', side), ('top', base), ('bottom', side)):
        f.setdefault(name, c)
    return _box(self, x0, x1, y0, y1, z0, z1, f, **st)


def fence3d():
    f = P('fence')
    z = 19
    f.box(28.2, 44, 1.2, 1.7, z, z + 0.15, {'front': CREAM_D})
    f.box(28.2, 44, 5.8, 6.3, z, z + 0.15, {'front': CREAM_D})
    x = 28.3
    while x < 43.8:
        f.poly([(x, 0, z - 0.1), (x + 0.6, 0, z - 0.1), (x + 0.6, 7.4, z - 0.1), (x + 0.3, 7.9, z - 0.1), (x, 7.4, z - 0.1)], '#E4E1D8')
        x += 0.9
    return f


def outer_walls():
    """Only seen from outside; the inside view leaves them off, like a dollhouse."""
    n = (0, 0, 1)
    z = BACK
    s = P('siding')
    s.poly([(0, FL, z), (28, FL, z), (28, TOP, z), (14, PEAK, z), (0, TOP, z)], CREAM_S, normal=n)
    s.poly([(0, FL, 0), (0, FL, z), (0, TOP, z), (0, TOP, 0)], CREAM_S, normal=(-1, 0, 0))
    s.poly([(28, FL, 0), (28, FL, z), (28, TOP, z), (28, TOP, 0)], CREAM_S, normal=(1, 0, 0))
    s.poly([(-20, 0.3, 1), (-20, 0.3, 25), (-20, 10, 25), (-20, 15.5, 13), (-20, 10, 1)], CREAM_D, normal=(-1, 0, 0))
    s.poly([(-20, 0.3, 25), (0, 0.3, 25), (0, 10, 25), (-20, 10, 25)], CREAM_S, normal=n)
    d = P('doors')
    def pane(x0, x1, y0, y1, zz):
        d.poly([(x0 - .4, y0 - .4, zz + .03), (x1 + .4, y0 - .4, zz + .03), (x1 + .4, y1 + .4, zz + .03), (x0 - .4, y1 + .4, zz + .03)], CREAM, normal=n)
        d.poly([(x0, y0, zz + .06), (x1, y0, zz + .06), (x1, y1, zz + .06), (x0, y1, zz + .06)], BLUE, normal=n)
    pane(4, 11, 2.4, 9.2, z)
    d.line([(7.5, 2.4, z + .09), (7.5, 9.2, z + .09)], CREAM, 2.4, normal=n)
    pane(18, 24, 5, 9.2, z)
    pane(-13, -8, 4.4, 7.6, 25)
    for za, zb in ((21, 25),):
        d.poly([(28.03, 4.6, za - .4), (28.03, 4.6, zb + .4), (28.03, 9.8, zb + .4), (28.03, 9.8, za - .4)], CREAM, normal=(1, 0, 0))
        d.poly([(28.06, 5, za), (28.06, 5, zb), (28.06, 9.4, zb), (28.06, 9.4, za)], BLUE, normal=(1, 0, 0))
    # patio door onto the deck
    d.poly([(28.03, 2.6, 9.6), (28.03, 2.6, 15.4), (28.03, 9.6, 15.4), (28.03, 9.6, 9.6)], CREAM, normal=(1, 0, 0))
    d.poly([(28.06, 2.8, 10), (28.06, 2.8, 15), (28.06, 9.2, 15), (28.06, 9.2, 10)], BLUE, normal=(1, 0, 0))
    d.line([(28.09, 2.8, 12.5), (28.09, 9.2, 12.5)], CREAM, 2.4, normal=(1, 0, 0))
    return [s, d]


def base_walls():
    f = P('found')
    f.poly([(28, 0, 0), (28, 0, BACK), (28, FL, BACK), (28, FL, 0)], '#868B90', normal=(1, 0, 0))
    f.poly([(0, 0, 0), (0, 0, BACK), (0, FL, BACK), (0, FL, 0)], '#868B90', normal=(-1, 0, 0))
    f.poly([(0, 0, BACK), (28, 0, BACK), (28, FL, BACK), (0, FL, BACK)], '#94999E', normal=(0, 0, 1))
    f.poly([(-20, 0, 1), (-20, 0, 25), (-20, .3, 25), (-20, .3, 1)], '#868B90', normal=(-1, 0, 0))
    f.poly([(-20, 0, 25), (0, 0, 25), (0, .3, 25), (-20, .3, 25)], '#94999E', normal=(0, 0, 1))
    return f


def band(z, col):
    """The roof edge along a gable, as two flat strips."""
    r = P('roof')
    r.poly([(-1, EAVE - 1, z), (14, PEAK - 1, z), (14, PEAK, z), (-1, EAVE, z)], col)
    r.poly([(14, PEAK - 1, z), (29, EAVE - 1, z), (29, EAVE, z), (14, PEAK, z)], col)
    return r


def roof_extra():
    r = P('roof')
    # undersides
    r.poly([(-1, EAVE - .25, -1), (14, PEAK - .25, -1), (14, PEAK - .25, 31), (-1, EAVE - .25, 31)], SLATE_D, normal=(0.6, -0.8, 0))
    r.poly([(29, EAVE - .25, -1), (14, PEAK - .25, -1), (14, PEAK - .25, 31), (29, EAVE - .25, 31)], SLATE_D, normal=(-0.6, -0.8, 0))
    # garage: far slope, undersides, edges
    r.poly([(-21, 9.5, 26), (0, 9.5, 26), (0, 16, 13), (-21, 16, 13)], SLATE, normal=(0, 0.894, 0.447))
    r.poly([(-21, 9.3, 0), (0, 9.3, 0), (0, 15.8, 13), (-21, 15.8, 13)], SLATE_D, normal=(0, -0.894, 0.447))
    r.poly([(-21, 9.3, 26), (0, 9.3, 26), (0, 15.8, 13), (-21, 15.8, 13)], SLATE_D, normal=(0, -0.894, -0.447))
    r.poly([(-21, 9.0, 26.05), (0, 9.0, 26.05), (0, 9.5, 26.05), (-21, 9.5, 26.05)], SLATE_L)
    r.poly([(-21.05, 9.0, 0), (-21.05, 9.5, 0), (-21.05, 16, 13), (-21.05, 15.4, 13)], SLATE_L)
    r.poly([(-21.05, 9.0, 26), (-21.05, 9.5, 26), (-21.05, 16, 13), (-21.05, 15.4, 13)], SLATE_L)
    return [r, band(31.05, SLATE)]


def back_gable():
    return P('siding').poly([(0, TOP, BACK), (28, TOP, BACK), (14, PEAK, BACK)], CREAM_S)


def back_rooms():
    y0, y1, z0, z1 = FL, TOP, 13.2, 29.75
    out = []
    for xa, xb in ((0.25, 15.8), (16.2, 27.75)):
        sh = P('paint')
        sh.poly([(xa, y0, z0), (xb, y0, z0), (xb, y1, z0), (xa, y1, z0)], WALL_IN, normal=(0, 0, 1))
        sh.poly([(xa, y0, z1), (xb, y0, z1), (xb, y1, z1), (xa, y1, z1)], WALL_IN, normal=(0, 0, -1))
        sh.poly([(xa, y0, z0), (xa, y0, z1), (xa, y1, z1), (xa, y1, z0)], WALL_IN_S, normal=(1, 0, 0))
        sh.poly([(xb, y0, z0), (xb, y0, z1), (xb, y1, z1), (xb, y1, z0)], WALL_IN_S, normal=(-1, 0, 0))
        out.append(sh)
        out.append(P().poly([(xa, y1, z0), (xb, y1, z0), (xb, y1, z1), (xa, y1, z1)], CEIL, normal=(0, -1, 0)))
        fl = P('floor').poly([(xa, y0, z0), (xb, y0, z0), (xb, y0, z1), (xa, y0, z1)], WOOD, normal=(0, 1, 0))
        x = xa + 1.2
        while x < xb - .3:
            fl.line([(x, y0 + .02, z0), (x, y0 + .02, z1)], '#6A6458', 1.2)
            x += 1.2
        out.append(fl)
    # living room: fireplace, sofa. bedroom: bed.
    out.append(P('chim')
               .box(5.6, 10.4, y0, 6.4, z0, z0 + 1.4, {'front': CREAM_S, 'right': CREAM_D, 'top': CREAM})
               .box(6.8, 9.2, y0 + .3, 4.9, z0 + 1.3, z0 + 1.45, {'front': INK}))
    out.append(P().box(4.4, 11.6, y0, y0 + 1.5, 22, 25, {'front': BLUE_D, 'right': BLUE_DD, 'top': BLUE})
               .box(4.4, 11.6, y0 + 1.5, y0 + 3, 24.2, 25, {'front': BLUE_D, 'right': BLUE_DD, 'top': BLUE})
               .box(18.8, 25.2, y0, y0 + 1.6, z0 + .3, z0 + 8, {'front': CREAM_S, 'right': CREAM_D, 'top': CREAM})
               .box(18.8, 25.2, y0, y0 + 4, z0 + .05, z0 + .4, {'front': WOOD_L, 'right': WOOD, 'top': WOOD_L})
               .box(18.7, 25.3, y0 + 1.5, y0 + 1.75, z0 + 3.4, z0 + 8.1, {'front': BLUE, 'right': BLUE_D, 'top': BLUE}))
    return out


def yard_back():
    c = P('concrete').poly([(2.5, .02, 30), (13, .02, 30), (13, .02, 39), (2.5, .02, 39)], '#4F565D')
    m = P('mason').box(4, 11, 0, 1, 30, 32.4, {'front': '#B5AC9C', 'top': '#CFC7B8', 'right': '#9C9384'}) \
        .box(4, 11, 1, FL, 30, 31.2, {'front': '#B5AC9C', 'top': '#CFC7B8', 'right': '#9C9384'})
    s = P('septic').box(-14, -11, 0, .35, 33, 36, {'front': '#9AA1A8', 'right': '#7E868E', 'top': '#B3B9BF'}) \
        .box(-13, -12, .35, .6, 34, 35, {'front': SLATE, 'right': SLATE_D, 'top': SLATE_L})
    l = P('land')
    for x, z, r in ((16.5, 32, 1.3), (19.5, 32.2, 1.5), (22.6, 32, 1.2), (25.6, 32.1, 1.4), (-3, 27.6, 1.3), (-22.4, 8, 1.4), (-22.6, 12, 1.2)):
        l.dot((x, r * .85, z), r, '#2B353D')
    return [c, m, s, l]


def groups():
    b = (OUT | IN)
    g = []
    def add(parts, flags):
        for p in (parts if isinstance(parts, list) else [parts]):
            g.append((p, flags))
    gi = scene.garage_inside()
    for p in gi:     # wall battens and ceiling batts belong to one-sided walls
        n = {'drywall': (1, 0, 0), 'insul': (0, -1, 0)}.get(p.key)
        if n:
            for i, (kind, data, st) in enumerate(p.items):
                if kind == 'poly':
                    p.items[i] = (kind, (data[0], n), st)
                elif kind == 'line':
                    st['normal'] = n
    shell = scene.garage_shell()
    add(scene.ground() + yard_back() + [fence3d(), scene.deck(), scene.generator()] + scene.yard_front() + gi + [base_walls()], b)
    add([p for p in shell if p.key not in ('roof', 'solar')], b)
    add([p for p in shell if p.key in ('roof', 'solar')] + scene.house_back(0) + roof_extra(), b | ROOF)
    rf = scene.roof_front()
    add([band(-1.05, SLATE_L)] + rf[1:-1], b | ROOF)
    add(rf[-1], OUT)
    add(outer_walls() + scene.front_wall_closed() + scene.foundation_front(False), OUT)
    fo = scene.front_wall_open()
    gable = P('siding'); gable.items = [fo[0].items.pop(0)]
    add([gable, back_gable()], IN | ROOF)
    add(fo + scene.foundation_front(True) + scene.rooms(15.5) + back_rooms(), IN)
    add(scene.addition(), b | ROOF)
    return g


def dashes(pts, on=1.0, off=0.75):
    out = []
    for a, b in zip(pts, pts[1:]):
        L = math.dist(a, b)
        t = 0.0
        while t < L:
            e = min(L, t + on)
            out.append([[a[i] + (b[i] - a[i]) * s / L for i in range(3)] for s in (t, e)])
            t += on + off
    return out


def data():
    colors, parts = [], []
    def col(c):
        if c not in colors:
            colors.append(c)
        return colors.index(c)
    def r(v):
        v = round(float(v), 2)
        return int(v) if v == int(v) else v
    def flat(pts):
        return [r(min(600, max(-600, c * 3 if abs(c) == 200 else c))) for p in pts for c in p]
    for p, flags in groups():
        polys, lines, dots = [], [], []
        for kind, d, st in p.items:
            if kind == 'poly':
                pts, n = d
                polys.append([col(st['fill']), [r(x) for x in n] if n is not None else 0, st.get('opacity') or 1, flat(pts)])
                if st.get('stroke'):
                    loop = list(pts) + [pts[0]]
                    for seg in (dashes(loop) if st.get('dash') else [loop]):
                        lines.append([col(st['stroke']), st.get('sw', 1), [r(x) for x in n] if n is not None else 0, flat(seg)])
            elif kind == 'line':
                n = st.get('normal') or 0
                for seg in (dashes(d) if st.get('dash') else [d]):
                    lines.append([col(st['stroke']), st['width'], n, flat(seg)])
            else:
                dots.append([col(st['fill']), d[1], flat([d[0]])])
        parts.append([KEYS.index(p.key) if p.key else -1, flags, polys, lines, dots])
    return {'keys': KEYS, 'colors': colors, 'parts': parts}


def write(dst):
    engine.Part.box = full_box
    try:
        body = json.dumps(data(), separators=(',', ':'))
    finally:
        engine.Part.box = _box
    src = open(os.path.join(HERE, '..', '..', 'src', 'house3d.js'), encoding='utf-8').read()
    open(dst, 'w', encoding='utf-8').write(src.replace('/*DATA*/null', body))
    return len(body)


if __name__ == '__main__':
    print(write(sys.argv[1]))
