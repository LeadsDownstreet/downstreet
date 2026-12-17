"""Tiny perspective engine: 3D polygons in feet -> SVG in a 640x520 panel.

World: x right, y up, z away from the street. The house front sits on z = 0.
"""
import math
import numpy as np

W, H = 640, 520


class Cam:
    def __init__(self, pos, target, fov=58.0, shift=(0.0, 0.0)):
        self.pos = np.array(pos, float)
        fwd = np.array(target, float) - self.pos
        self.w = fwd / np.linalg.norm(fwd)
        r = np.cross([0.0, 1.0, 0.0], self.w)
        self.r = r / np.linalg.norm(r)
        self.u = np.cross(self.w, self.r)
        self.f = (H / 2) / math.tan(math.radians(fov) / 2)
        self.cx = W / 2 + shift[0]
        self.cy = H / 2 + shift[1]

    def cam(self, p):
        d = np.array(p, float) - self.pos
        return np.array([d @ self.r, d @ self.u, d @ self.w])

    def scr(self, c):
        return (self.cx + self.f * c[0] / c[2], self.cy - self.f * c[1] / c[2])

    def proj(self, p):
        return self.scr(self.cam(p))

    def facing(self, pts, normal):
        """True when the outward normal points at the camera."""
        cen = np.mean(np.array(pts, float), axis=0)
        return float(np.dot(np.array(normal, float), self.pos - cen)) > 0


NEAR = 0.5


def clip_near(cpts):
    out = []
    n = len(cpts)
    for i in range(n):
        a, b = cpts[i], cpts[(i + 1) % n]
        ina, inb = a[2] >= NEAR, b[2] >= NEAR
        if ina:
            out.append(a)
        if ina != inb:
            t = (NEAR - a[2]) / (b[2] - a[2])
            out.append(a + t * (b - a))
    return out


def fmt(v):
    return ('%.1f' % v).rstrip('0').rstrip('.')


class Part:
    """One hotspot (key) or decoration (key None): polygons, lines and dots."""

    def __init__(self, key=None, label=None):
        self.key, self.label = key, label
        self.items = []  # (kind, data, style)

    def poly(self, pts, fill, normal=None, **st):
        self.items.append(('poly', (pts, normal), dict(fill=fill, **st)))
        return self

    def line(self, pts, stroke, width=1.5, **st):
        self.items.append(('line', pts, dict(stroke=stroke, width=width, **st)))
        return self

    def dot(self, p, r, fill, **st):
        self.items.append(('dot', (p, r), dict(fill=fill, **st)))
        return self

    def box(self, x0, x1, y0, y1, z0, z1, fills, **st):
        """fills: dict face->color for faces front/back/left/right/top/bottom (missing = skip)."""
        F = {
            'front': ([(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0)], (0, 0, -1)),
            'back': ([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], (0, 0, 1)),
            'left': ([(x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0)], (-1, 0, 0)),
            'right': ([(x1, y0, z0), (x1, y0, z1), (x1, y1, z1), (x1, y1, z0)], (1, 0, 0)),
            'top': ([(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)], (0, 1, 0)),
            'bottom': ([(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], (0, -1, 0)),
        }
        for name in ('back', 'bottom', 'left', 'right', 'top', 'front'):
            if name in fills:
                pts, n = F[name]
                self.poly(pts, fills[name], normal=n, **st)
        return self

    def svg(self, cam, hit_pad=0):
        out = []
        boxes = []
        for kind, data, st in self.items:
            if kind == 'poly':
                pts, normal = data
                if normal is not None and not cam.facing(pts, normal):
                    continue
                c = clip_near([cam.cam(p) for p in pts])
                if len(c) < 3:
                    continue
                s = [cam.scr(p) for p in c]
                boxes += s
                attrs = 'fill="%s"' % st['fill']
                if st.get('stroke'):
                    attrs += ' stroke="%s" stroke-width="%s" stroke-linejoin="round"' % (st['stroke'], st.get('sw', 1))
                    if st.get('dash'):
                        attrs += ' stroke-dasharray="%s"' % st['dash']
                if st.get('opacity') is not None:
                    attrs += ' fill-opacity="%s"' % st['opacity']
                out.append('<path d="M%s Z" %s/>' % (' L'.join('%s %s' % (fmt(x), fmt(y)) for x, y in s), attrs))
            elif kind == 'line':
                cs = [cam.cam(p) for p in data]
                if any(c[2] < NEAR for c in cs):
                    continue
                s = [cam.scr(c) for c in cs]
                boxes += s
                attrs = 'fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round"' % (st['stroke'], st['width'])
                if st.get('dash'):
                    attrs += ' stroke-dasharray="%s"' % st['dash']
                if st.get('opacity') is not None:
                    attrs += ' stroke-opacity="%s"' % st['opacity']
                out.append('<path d="M%s" %s/>' % (' L'.join('%s %s' % (fmt(x), fmt(y)) for x, y in s), attrs))
            elif kind == 'dot':
                p, r = data
                c = cam.cam(p)
                if c[2] < NEAR:
                    continue
                x, y = cam.scr(c)
                rr = max(1.6, cam.f * r / c[2])
                boxes.append((x, y))
                out.append('<circle cx="%s" cy="%s" r="%s" fill="%s"/>' % (fmt(x), fmt(y), fmt(rr), st['fill']))
        if not out:
            return ''
        if hit_pad and boxes:
            xs = [b[0] for b in boxes]
            ys = [b[1] for b in boxes]
            out.insert(0, '<rect x="%s" y="%s" width="%s" height="%s" fill="transparent"/>' % (
                fmt(min(xs) - hit_pad), fmt(min(ys) - hit_pad), fmt(max(xs) - min(xs) + 2 * hit_pad), fmt(max(ys) - min(ys) + 2 * hit_pad)))
        body = ''.join(out)
        if self.key:
            return '<g class="hs" data-k="%s" tabindex="0" role="button" aria-label="%s">%s</g>' % (self.key, self.label, body)
        return '<g class="deco">%s</g>' % body
