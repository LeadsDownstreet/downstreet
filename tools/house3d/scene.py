"""The Downstreet house, with every trade as a part. Two layers share one camera:

OUT: the house as you see it from the street (garage open).
IN:  the same house with the main floor's front wall taken off, so the rooms show.
"""
from engine import Part

# colors: neutrals plus blue (first) and yellow (second)
BLUE, BLUE_D, BLUE_DD, YEL, WHITE = '#3B8CFF', '#2A6FD6', '#1F4F99', '#F5C400', '#F5F3EE'
CREAM, CREAM_S, CREAM_D = '#F2F1EC', '#D9D5CB', '#BDB8AC'
SLATE, SLATE_L, SLATE_D = '#3E464E', '#4E5862', '#2A3036'
INK = '#171B1F'
WALL_IN, WALL_IN_S, CEIL = '#353D45', '#2D343B', '#262C32'
WOOD, WOOD_L = '#7B7468', '#8A8377'

PITCH = 0.75            # 9/12 roof
FL = 2.0                # main floor height
TOP = 11.5              # wall top
PEAK = TOP + 14 * PITCH  # 22.0
EAVE = TOP - PITCH       # roof edge 1 ft past the walls

TRADES = [
    # key, trade, group, jobs
    ('lights', 'Christmas lights', 'LIGHT WORK', 'Roofline lights, hung in November and down in January.'),
    ('handy', 'Handyman', 'LIGHT WORK', 'Small fixes, odd jobs and punch lists.'),
    ('paint', 'Painting', 'LIGHT WORK', 'Interior and exterior paint, trim and touch-ups.'),
    ('drywall', 'Drywall', 'LIGHT WORK', 'Hang, tape, patch and texture.'),
    ('gutter', 'Gutters & gutter cleaning', 'LIGHT WORK', 'Cleaning, guards and new seamless gutters.'),
    ('pressure', 'Pressure washing', 'LIGHT WORK', 'Sidewalks, driveways, siding and fences.'),
    ('appliance', 'Appliance repair', 'LIGHT WORK', 'Washers, dryers, fridges and ranges.'),
    ('clean', 'House cleaning', 'LIGHT WORK', 'Regular, deep and move-out cleaning.'),
    ('pest', 'Pest control', 'LIGHT WORK', 'Bugs, rodents, termites and extermination.'),
    ('floor', 'Flooring', 'MID-SIZE', 'Wood, tile, vinyl plank and carpet.'),
    ('epoxy', 'Epoxy floor coatings', 'MID-SIZE', 'Garage and shop floors that shine.'),
    ('cabinets', 'Cabinets & countertops', 'MID-SIZE', 'New cabinets, refacing, quartz and granite tops.'),
    ('doors', 'Windows & doors', 'MID-SIZE', 'Drafty windows, entry doors and patio doors.'),
    ('fence', 'Fencing', 'MID-SIZE', 'Storm repairs and new cedar or iron fences.'),
    ('deck', 'Decks', 'MID-SIZE', 'New decks, rebuilds and stain.'),
    ('insul', 'Insulation', 'MID-SIZE', 'Attic and wall insulation that cuts the bill.'),
    ('land', 'Landscaping', 'MID-SIZE', 'Sod, beds, trees and seasonal cleanup.'),
    ('chim', 'Chimney & fireplace', 'MID-SIZE', 'Sweeps, caps, cracked crowns and gas inserts.'),
    ('gen', 'Generators', 'MID-SIZE', 'Whole-home standby installs and service.'),
    ('water', 'Water treatment & softeners', 'MID-SIZE', 'Softeners, filters and whole-house systems.'),
    ('smart', 'Smart home & security', 'MID-SIZE', 'Cameras, video doorbells and smart locks.'),
    ('kitchen', 'Kitchen remodeling', 'HEAVY DUTY', 'Full kitchen remodels, layout to backsplash.'),
    ('bath', 'Bath remodeling', 'HEAVY DUTY', 'Tub-to-shower swaps, tile and full baths.'),
    ('basement', 'Basements', 'HEAVY DUTY', 'Finishing, egress windows and repairs.'),
    ('addition', 'Home additions & remodels', 'HEAVY DUTY', 'New rooms, second stories and big remodels.'),
    ('roof', 'Roofing', 'HEAVY DUTY', 'Leaks, storm and hail damage, full re-roofs.'),
    ('siding', 'Siding', 'HEAVY DUTY', 'Hail dents, rot and full re-sides.'),
    ('found', 'Foundation & waterproofing', 'HEAVY DUTY', 'Cracks, settling, drainage and piers.'),
    ('concrete', 'Concrete & driveways', 'HEAVY DUTY', 'Cracked drives, new walkways and patios.'),
    ('mason', 'Masonry & stucco', 'HEAVY DUTY', 'Brick, stone, steps and stucco repair.'),
    ('solar', 'Solar', 'HEAVY DUTY', 'Panel installs, battery backup and repairs.'),
    ('septic', 'Septic & sewer', 'HEAVY DUTY', 'Sewer lines, cleanouts and septic service.'),
]
LABEL = {k: t for k, t, g, j in TRADES}
IN_ONLY = {'kitchen', 'cabinets', 'bath', 'floor', 'clean'}


def P(key=None):
    return Part(key, LABEL.get(key))


# ---------------------------------------------------------------- pieces

def ground():
    parts = []
    parts.append(P().poly([(-200, 0, -12), (200, 0, -12), (200, 0, -200), (-200, 0, -200)], '#121518'))   # street
    parts.append(P('land').poly([(-200, 0, -9), (200, 0, -9), (200, 0, 200), (-200, 0, 200)], '#1D2328'))
    parts.append(P('concrete')
                 .poly([(-17, 0.02, -9), (-3, 0.02, -9), (-3, 0.02, 1), (-17, 0.02, 1)], '#4F565D')
                 .poly([(5, 0.02, -9), (9, 0.02, -9), (9, 0.02, -3.4), (5, 0.02, -3.4)], BLUE))
    side = P('pressure')
    side.poly([(-200, 0.03, -12.5), (200, 0.03, -12.5), (200, 0.03, -9), (-200, 0.03, -9)], '#3A4046')
    side.poly([(12, 0.04, -12.5), (21, 0.04, -12.5), (23, 0.04, -9), (14, 0.04, -9)], '#A3A9AF')
    for x in range(-60, 61, 5):
        side.line([(x, 0.05, -12.5), (x, 0.05, -9)], '#2C3136', 1.2)
    side.line([(-200, 0.05, -12.5), (200, 0.05, -12.5)], '#5A6168', 1.5)
    parts.append(side)
    return parts


def fence():
    f = P('fence')
    z = 19
    f.poly([(28.2, 1.2, z), (70, 1.2, z), (70, 1.7, z), (28.2, 1.7, z)], CREAM_D)
    f.poly([(28.2, 5.8, z), (70, 5.8, z), (70, 6.3, z), (28.2, 6.3, z)], CREAM_D)
    x = 28.3
    while x < 69.8:
        f.poly([(x, 0, z - 0.1), (x + 0.6, 0, z - 0.1), (x + 0.6, 7.4, z - 0.1), (x + 0.3, 7.9, z - 0.1), (x, 7.4, z - 0.1)], '#E4E1D8')
        x += 0.9
    return f


def garage_inside():
    parts = []
    x0, x1, y0, y1, z0, z1 = -19.6, -0.4, 0.3, 9.6, 1.3, 24.6
    parts.append(P().poly([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], '#2E363D', normal=(0, 0, -1)))
    dw = P('drywall').poly([(x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0)], '#B9B6AE', normal=(1, 0, 0))
    for z in (5.3, 9.3, 13.3, 17.3):
        dw.line([(x0 + 0.02, y0, z), (x0 + 0.02, y1, z)], '#F2F1EC', 2.2)
    dw.line([(x0 + 0.02, 4.6, z0), (x0 + 0.02, 4.6, z1)], '#F2F1EC', 2.2)
    parts.append(dw)
    ep = P('epoxy').poly([(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], '#1E2B3A', normal=(0, 1, 0))
    ep.poly([(-17, 0, 0.99), (-3, 0, 0.99), (-3, y0, 0.99), (-17, y0, 0.99)], '#2C4A72')
    ep.poly([(-8, y0 + 0.01, z0), (-5, y0 + 0.01, z0), (-2, y0 + 0.01, z1), (-4, y0 + 0.01, z1)], '#2C4A72')
    parts.append(ep)
    ins = P('insul').poly([(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)], '#3A424A', normal=(0, -1, 0))
    for x in (-18.4, -13.4, -8.4, -3.4):
        ins.poly([(x, y1 - 0.02, 7.5), (x + 1.8, y1 - 0.02, 7.5), (x + 1.8, y1 - 0.02, z1), (x, y1 - 0.02, z1)], YEL)
    parts.append(ins)
    parts.append(P('water')
                 .box(-8.4, -6.9, 0.3, 5.2, 2.6, 4.1, {'front': BLUE, 'right': BLUE_D, 'left': BLUE_D, 'top': '#6FA8FF'})
                 .box(-6.4, -4.6, 0.3, 3.3, 2.8, 4.4, {'front': CREAM_S, 'right': CREAM_D, 'left': CREAM_D, 'top': CREAM}))
    parts.append(P('appliance')
                 .box(-13.0, -10.2, 0.3, 3.5, 2.6, 5.4, {'front': CREAM, 'left': CREAM_S, 'right': CREAM_S, 'top': CREAM_S})
                 .dot((-11.6, 2.0, 2.58), 0.85, BLUE))
    return parts


def garage_shell():
    parts = []
    s = P('siding')
    s.poly([(-20, 0.3, 1), (-17, 0.3, 1), (-17, 10, 1), (-20, 10, 1)], CREAM_S)
    s.poly([(-3, 0.3, 1), (0, 0.3, 1), (0, 10, 1), (-3, 10, 1)], CREAM_S)
    s.poly([(-17, 8.3, 1), (-3, 8.3, 1), (-3, 10, 1), (-17, 10, 1)], CREAM_S)
    parts.append(s)
    parts.append(P('found').poly([(-20, 0, 0.98), (0, 0, 0.98), (0, 0.3, 0.98), (-20, 0.3, 0.98)], '#9EA2A6'))
    r = P('roof')
    r.poly([(-21, 9.5, 0), (0, 9.5, 0), (0, 16, 13), (-21, 16, 13)], SLATE_L, normal=(0, 0.894, -0.447))
    r.poly([(-21, 9.0, -0.05), (0, 9.0, -0.05), (0, 9.5, -0.05), (-21, 9.5, -0.05)], SLATE)
    parts.append(r)
    sol = P('solar')
    n = (0, 0.894, -0.447)
    def onroof(x, t):  # t along the slope 0..1 from eave to ridge
        z = 0 + 13 * t
        y = 9.5 + 6.5 * t
        return (x + n[0] * 0.25, y + n[1] * 0.25, z + n[2] * 0.25)
    for row in range(2):
        for col in range(4):
            xa = -18.6 + col * 4.1
            ta, tb = 0.22 + row * 0.32, 0.22 + row * 0.32 + 0.29
            sol.poly([onroof(xa, ta), onroof(xa + 3.8, ta), onroof(xa + 3.8, tb), onroof(xa, tb)], BLUE_DD, stroke=BLUE, sw=1.3)
    parts.append(sol)
    return parts


def addition():
    a = P('addition')
    st = dict(stroke=BLUE, sw=2, dash='7 6', opacity=0.08)
    a.poly([(-19.5, 10.2, 2), (-0.5, 10.2, 2), (-0.5, 19, 2), (-10, 25, 2), (-19.5, 19, 2)], BLUE, **st)
    a.poly([(-0.5, 10.2, 2), (-0.5, 10.2, 24), (-0.5, 19, 24), (-0.5, 19, 2)], BLUE, normal=(1, 0, 0), **st)
    a.line([(-10, 25, 2), (-10, 25, 24), (-0.5, 19, 24)], BLUE, 2, dash='7 6')
    a.poly([(-14.5, 13, 1.98), (-11.5, 13, 1.98), (-11.5, 16.5, 1.98), (-14.5, 16.5, 1.98)], BLUE, stroke=BLUE, sw=1.5, dash='5 5', opacity=0.12)
    return a


def generator():
    g = P('gen').box(24.8, 27.2, 0, 2.0, -2.5, -0.7, {'front': '#6B737B', 'right': '#545C64', 'top': '#858D95'})
    for y in (0.6, 1.0, 1.4):
        g.line([(25.1, y, -2.52), (26.5, y, -2.52)], '#454C53', 1.4)
    g.dot((26.85, 1.6, -2.53), 0.16, BLUE)
    return g


def rooms(cam_x):
    """Inside the main floor: entry (paint), kitchen, bath. Shells, then contents, farthest room first."""
    y0, y1, z0, z1 = FL, TOP, 0.25, 13.0
    rooms = [('paint', 0.25, 7.8), ('kitchen', 8.2, 19.8), ('bath', 20.2, 27.75)]
    rooms.sort(key=lambda r: -abs((r[1] + r[2]) / 2 - cam_x))
    out = []
    for key, xa, xb in rooms:
        sh = P(key) if key else P()
        sh.poly([(xa, y0, z1), (xb, y0, z1), (xb, y1, z1), (xa, y1, z1)], WALL_IN, normal=(0, 0, -1))
        sh.poly([(xa, y0, z0), (xa, y0, z1), (xa, y1, z1), (xa, y1, z0)], WALL_IN_S, normal=(1, 0, 0))
        sh.poly([(xb, y0, z0), (xb, y0, z1), (xb, y1, z1), (xb, y1, z0)], WALL_IN_S, normal=(-1, 0, 0))
        out.append(sh)
        out.append(P().poly([(xa, y1, z0), (xb, y1, z0), (xb, y1, z1), (xa, y1, z1)], CEIL, normal=(0, -1, 0)))
        fl = P('floor').poly([(xa, y0, z0), (xb, y0, z0), (xb, y0, z1), (xa, y0, z1)], WOOD, normal=(0, 1, 0))
        x = xa + 1.2
        while x < xb - 0.3:
            fl.line([(x, y0 + 0.01, z0), (x, y0 + 0.01, z1)], '#6A6458', 1.2)
            x += 1.2
        out.append(fl)
        if key == 'paint':
            p = P('paint')
            p.poly([(2.2, 3.2, z1 - 0.02), (4.0, 3.2, z1 - 0.02), (4.0, 10.2, z1 - 0.02), (2.2, 10.2, z1 - 0.02)], YEL)
            p.poly([(5.0, 6.2, z1 - 0.05), (6.6, 6.2, z1 - 0.05), (6.6, 6.9, z1 - 0.05), (5.0, 6.9, z1 - 0.05)], CREAM)
            p.line([(5.8, 6.2, z1 - 0.05), (5.8, 4.2, z1 - 0.3), (5.8, 2.0, z1 - 1.2)], CREAM_D, 2)
            out.append(p)
            c = P('clean')   # bucket and mop
            c.box(5.4, 6.7, y0, y0 + 1.1, 3.0, 4.3, {'front': BLUE, 'left': BLUE_D, 'right': BLUE_D, 'top': BLUE_DD})
            c.line([(5.4, y0 + 1.1, 3.0), (6.7, y0 + 1.1, 3.0)], '#6FA8FF', 1.6)
            c.box(6.9, 7.6, y0, y0 + 0.3, 3.2, 4.0, {'front': CREAM_S, 'top': CREAM, 'left': CREAM_D, 'right': CREAM_D})
            c.line([(7.25, y0 + 0.3, 3.6), (6.6, y0 + 6.4, 4.8)], CREAM_D, 2.2)
            out.append(c)
        if key == 'kitchen':
            k = P('kitchen')
            for y in (5.7, 6.1):
                k.line([(8.6, y, z1 - 0.02), (12.5, y, z1 - 0.02)], '#4A535C', 1.2)
            out.append(k)
            out.append(P('doors')
                       .poly([(12.6, 6.3, z1 - 0.03), (15.8, 6.3, z1 - 0.03), (15.8, 9.7, z1 - 0.03), (12.6, 9.7, z1 - 0.03)], CREAM)
                       .poly([(12.9, 6.6, z1 - 0.05), (15.5, 6.6, z1 - 0.05), (15.5, 9.4, z1 - 0.05), (12.9, 9.4, z1 - 0.05)], BLUE))
            out.append(P('appliance')
                       .box(16.4, 19.4, y0, 9.4, 10.3, z1, {'front': CREAM_S, 'left': CREAM_D, 'right': CREAM_D, 'top': CREAM_D})
                       .line([(16.8, 5.2, 10.28), (16.8, 7.6, 10.28)], SLATE_D, 2.2))
            out.append(P('cabinets')
                       .box(8.6, 12.4, 7.2, 9.9, 11.8, z1, {'front': CREAM, 'bottom': CREAM_D, 'right': CREAM_S, 'left': CREAM_S})
                       .box(8.6, 16.2, y0, 4.9, 10.7, z1, {'front': CREAM, 'right': CREAM_S, 'left': CREAM_S, 'top': CREAM_S})
                       .box(8.5, 16.3, 4.9, 5.3, 10.5, z1, {'front': SLATE_D, 'top': '#3A424A', 'bottom': '#20252A', 'right': SLATE_D, 'left': SLATE_D})
                       .line([(12.4, 2.2, 10.68), (12.4, 4.7, 10.68)], CREAM_D, 1.4)
                       .line([(10.5, 7.4, 11.78), (10.5, 9.7, 11.78)], CREAM_D, 1.4))
        if key == 'bath':
            b = P('bath')
            b.poly([(20.4, 4.0, z1 - 0.02), (27.6, 4.0, z1 - 0.02), (27.6, 8.6, z1 - 0.02), (20.4, 8.6, z1 - 0.02)], '#2D5FA8')
            for y in (5.15, 6.3, 7.45):
                b.line([(20.4, y, z1 - 0.03), (27.6, y, z1 - 0.03)], '#4F86D9', 1.1)
            for x in (21.6, 22.8, 24.0, 25.2, 26.4):
                b.line([(x, 4.0, z1 - 0.03), (x, 8.6, z1 - 0.03)], '#4F86D9', 1.1)
            b.box(20.6, 27.4, y0, 4.1, 9.8, z1, {'front': CREAM, 'top': CREAM_S, 'left': CREAM_S, 'right': CREAM_S})
            b.line([(24.0, 8.9, z1 - 0.1), (24.0, 9.6, z1 - 0.1)], CREAM_D, 2.4)
            out.append(b)
    return out


def house_back(cam_x):
    """Chimney and roof planes: behind the front wall."""
    parts = []
    parts.append(P('chim')
                 .box(19.8, 22.4, 13, 25.0, 4, 6.6, {'front': CREAM_S, 'right': CREAM_D, 'left': CREAM_D})
                 .box(19.4, 22.8, 25.0, 25.7, 3.6, 7.0, {'front': SLATE, 'right': SLATE_D, 'left': SLATE_D, 'top': SLATE_L}))
    r = P('roof')
    r.poly([(-1, EAVE, -1), (14, PEAK, -1), (14, PEAK, 31), (-1, EAVE, 31)], SLATE, normal=(-0.6, 0.8, 0))
    r.poly([(29, EAVE, -1), (14, PEAK, -1), (14, PEAK, 31), (29, EAVE, 31)], SLATE_L, normal=(0.6, 0.8, 0))
    parts.append(r)
    return parts


def house_side():
    s = P('siding').poly([(28, FL, 0), (28, FL, 30), (28, TOP, 30), (28, TOP, 0)], CREAM_S, normal=(1, 0, 0))
    f = P('found').poly([(28, 0, 0), (28, 0, 30), (28, FL, 30), (28, FL, 0)], '#868B90', normal=(1, 0, 0))
    return [s, f]


def front_wall_closed():
    parts = []
    parts.append(P('siding').poly([(0, FL, 0), (28, FL, 0), (28, TOP, 0), (14, PEAK, 0), (0, TOP, 0)], CREAM))
    parts.append(P('doors')
                 .poly([(4.8, FL, -0.03), (9.2, FL, -0.03), (9.2, 9.6, -0.03), (4.8, 9.6, -0.03)], CREAM_S)
                 .poly([(5.2, FL, -0.06), (8.8, FL, -0.06), (8.8, 9.2, -0.06), (5.2, 9.2, -0.06)], BLUE)
                 .dot((8.2, 5.6, -0.1), 0.17, INK)
                 .poly([(15.6, 4.6, -0.03), (24.4, 4.6, -0.03), (24.4, 9.8, -0.03), (15.6, 9.8, -0.03)], CREAM_S)
                 .poly([(16.0, 5.0, -0.06), (24.0, 5.0, -0.06), (24.0, 9.4, -0.06), (16.0, 9.4, -0.06)], BLUE)
                 .line([(20, 5.0, -0.08), (20, 9.4, -0.08)], CREAM_S, 2.4))
    parts.append(P('paint')
                 .poly([(1.6, 5.0, -0.04), (2.8, 5.0, -0.04), (2.8, 9.6, -0.04), (1.6, 9.6, -0.04)], YEL)
                 .poly([(1.45, 4.3, -0.3), (2.95, 4.3, -0.3), (2.95, 5.0, -0.3), (1.45, 5.0, -0.3)], CREAM_S)
                 .line([(2.2, 4.3, -0.3), (2.2, 2.6, -1.0), (2.2, 0.05, -2.2)], CREAM_D, 2.2))
    parts.append(P('smart').poly([(9.7, 5.3, -0.05), (10.3, 5.3, -0.05), (10.3, 6.6, -0.05), (9.7, 6.6, -0.05)], SLATE_D).dot((10.0, 6.2, -0.08), 0.12, BLUE))
    return parts


def front_wall_open():
    parts = []
    parts.append(P('siding')
                 .poly([(0, TOP, 0), (28, TOP, 0), (14, PEAK, 0)], CREAM)
                 .poly([(0, FL, -0.01), (0.25, FL, -0.01), (0.25, TOP, -0.01), (0, TOP, -0.01)], CREAM)
                 .poly([(27.75, FL, -0.01), (28, FL, -0.01), (28, TOP, -0.01), (27.75, TOP, -0.01)], CREAM))
    parts.append(P().poly([(0, TOP - 0.1, -0.02), (28, TOP - 0.1, -0.02), (28, TOP + 0.5, -0.02), (0, TOP + 0.5, -0.02)], CREAM_S)
                 .poly([(7.8, FL, -0.01), (8.2, FL, -0.01), (8.2, TOP, -0.01), (7.8, TOP, -0.01)], CREAM_S)
                 .poly([(19.8, FL, -0.01), (20.2, FL, -0.01), (20.2, TOP, -0.01), (19.8, TOP, -0.01)], CREAM_S))
    parts.append(P('floor').poly([(0, 1.55, -0.02), (28, 1.55, -0.02), (28, FL, -0.02), (0, FL, -0.02)], WOOD_L))
    return parts


def foundation_front(open_):
    top = 1.55 if open_ else FL
    f = P('found').poly([(0, 0, -0.02), (28, 0, -0.02), (28, top, -0.02), (0, top, -0.02)], '#A3A7AB')
    b = (P('basement')
         .poly([(16.6, 0.35, -0.04), (23.4, 0.35, -0.04), (23.4, 1.45, -0.04), (16.6, 1.45, -0.04)], '#6B737B')
         .poly([(17.0, 0.55, -0.06), (23.0, 0.55, -0.06), (23.0, 1.3, -0.06), (17.0, 1.3, -0.06)], BLUE_DD)
         .box(16.2, 23.8, 0, 0.55, -2.0, -1.7, {'front': '#8C9399', 'top': '#A3A9AF', 'right': '#6B737B', 'left': '#6B737B'}))
    return [f, b]


def roof_front():
    parts = []
    r = P('roof').poly([(-1, EAVE, -1.05), (14, PEAK, -1.05), (29, EAVE, -1.05), (29, EAVE - 1.0, -1.05),
                        (14, PEAK - 1.0, -1.05), (-1, EAVE - 1.0, -1.05)], SLATE_L)
    parts.append(r)
    g = P('gutter')
    g.box(28.55, 29.25, EAVE - 0.7, EAVE - 0.05, -1.1, 31, {'front': '#9AA1A8', 'right': '#7E868E', 'top': '#B3B9BF'})
    g.box(-1.25, -0.55, EAVE - 0.7, EAVE - 0.05, -1.1, 31, {'front': '#9AA1A8', 'left': '#7E868E', 'top': '#B3B9BF'})
    g.box(28.05, 28.55, FL, EAVE - 0.6, -0.6, -0.1, {'front': '#9AA1A8', 'right': '#7E868E', 'left': '#7E868E'})
    g.box(27.6, 28.55, 1.9, 2.35, -1.6, -0.1, {'front': '#9AA1A8', 'right': '#7E868E', 'top': '#B3B9BF'})
    parts.append(g)
    cols = [YEL, BLUE, WHITE]
    l = P('lights')
    pts = []
    for side in (-1, 1):
        x0 = -1 if side < 0 else 29
        n = 11
        for i in range(n + 1):
            t = i / n
            x = x0 + (14 - x0) * t
            y = EAVE - 1.0 + (PEAK - EAVE) * t - 0.35 - 0.25 * (i % 2)
            pts.append((x, y, -1.15))
    l.line([(-1, EAVE - 1.1, -1.12), (14, PEAK - 1.1, -1.12), (29, EAVE - 1.1, -1.12)], '#20252A', 1.2)
    for i, p in enumerate(pts):
        l.dot(p, 0.3, cols[i % 3])
    parts.append(l)
    parts.append(P('smart').box(26.5, 27.6, EAVE - 1.9, EAVE - 1.1, -0.9, 0, {'front': SLATE_D, 'bottom': '#20252A', 'left': '#20252A', 'right': '#20252A'})
                 .dot((27.05, EAVE - 1.5, -0.92), 0.2, BLUE))
    return parts


def deck():
    d = P('deck')
    d.box(28.6, 38, 0, 2.6, 7, 17, {'front': WOOD, 'right': '#655F55', 'top': WOOD_L})
    for x in (28.9, 32.0, 35.0, 37.7):
        d.box(x, x + 0.35, 2.6, 5.6, 6.9, 7.25, {'front': WOOD_L, 'right': WOOD})
    for z in (10.5, 13.8, 16.6):
        d.box(37.65, 38.0, 2.6, 5.6, z, z + 0.35, {'front': WOOD_L, 'right': WOOD})
    d.box(28.6, 38.1, 5.4, 5.8, 6.8, 7.3, {'front': WOOD_L, 'top': '#9A9387', 'right': WOOD})
    d.box(37.6, 38.1, 5.4, 5.8, 6.8, 17, {'right': WOOD, 'top': '#9A9387', 'front': WOOD_L})
    x = 29.6
    while x < 37.6:
        d.line([(x, 2.6, 7.08), (x, 5.4, 7.08)], WOOD_L, 1.4)
        x += 0.75
    return d


def yard_front():
    parts = []
    m = P('mason')
    m.box(4.5, 9.5, 0, 1.0, -3.4, -1.7, {'front': '#B5AC9C', 'top': '#CFC7B8', 'right': '#9C9384', 'left': '#9C9384'})
    m.box(4.5, 9.5, 1.0, FL, -1.7, 0, {'front': '#B5AC9C', 'top': '#CFC7B8', 'right': '#9C9384', 'left': '#9C9384'})
    for y, z, xs in ((0.5, -3.42, (5.5, 6.75, 8.0, 9.25)), (1.5, -1.72, (5.0, 6.25, 7.5, 8.75))):
        m.line([(4.5, y, z), (9.5, y, z)], '#8E8577', 1.1)
    parts.append(m)
    parts.append(P('septic').box(3.4, 4.0, 0, 1.0, -7.4, -6.8, {'front': '#E4E1D8', 'right': CREAM_D, 'left': CREAM_D})
                 .box(3.25, 4.15, 1.0, 1.25, -7.55, -6.65, {'front': '#9AA1A8', 'top': '#B3B9BF', 'right': '#7E868E', 'left': '#7E868E'}))
    parts.append(P('land').dot((11.3, 1.1, -1.5), 1.2, '#2B353D')
                 .dot((2.6, 1.0, -1.4), 1.1, '#2B353D'))
    parts.append(P('pest').box(17.0, 18.4, 0, 0.75, -0.95, -0.25, {'front': SLATE_L, 'top': SLATE, 'right': SLATE_D, 'left': SLATE_D})
                 .poly([(17.0, 0.42, -0.97), (18.4, 0.42, -0.97), (18.4, 0.56, -0.97), (17.0, 0.56, -0.97)], YEL)
                 .dot((16.5, 0.05, -1.3), 0.09, CREAM_D).dot((16.0, 0.05, -1.55), 0.09, CREAM_D).dot((15.5, 0.05, -1.7), 0.09, CREAM_D))
    parts.append(P('handy').box(12.2, 14.6, 0, 1.15, -5.4, -4.2, {'front': BLUE, 'top': '#6FA8FF', 'right': BLUE_D, 'left': BLUE_D})
                 .line([(12.8, 1.15, -4.8), (12.8, 1.6, -4.8), (14.0, 1.6, -4.8), (14.0, 1.15, -4.8)], YEL, 2.6))
    return parts


def layer(mode, cam_x):
    """mode 'out' or 'in'. Returns Parts back to front."""
    parts = []
    parts += ground()
    side_yard = [fence(), deck()]
    if cam_x < 28:          # seen through the house: the house hides them
        parts += side_yard
    parts += garage_inside()
    parts.append(addition())
    parts += garage_shell()
    parts += house_back(cam_x)
    if mode == 'in':
        parts += rooms(cam_x)
    parts += house_side()
    if cam_x >= 28:         # seen from the side: in front of the side wall
        parts += side_yard
    parts += front_wall_open() if mode == 'in' else front_wall_closed()
    parts += foundation_front(mode == 'in')
    parts += roof_front()
    parts.append(generator())
    parts += yard_front()
    return parts


PAD = {'pest': 8, 'clean': 4, 'smart': 10, 'septic': 12, 'handy': 6, 'gen': 4, 'lights': 0, 'water': 4, 'appliance': 4, 'epoxy': 7}


def render(cam, mode):
    out = []
    for p in layer(mode, cam.pos[0]):
        out.append(p.svg(cam, PAD.get(p.key, 0)))
    return ''.join(out)
