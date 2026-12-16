"""Swap the Pro home hero map for an interactive house: point at a part, see its trade.

Run once: python3 tools/house_hero.py   (edits src/pro.dc.html and src/pro.es.dc.html)
"""
import io, re, sys

CREAM, ROOF, BLUE, DARK, GREY = '#F2F1EC', '#E2DFD6', '#3B8CFF', '#2A3036', '#3A4148'

# key: (English trade, Spanish trade, English jobs, Spanish jobs)
TRADES = {
    'roof':   ('Roofing', 'Techos', 'Leaks, storm and hail damage, full re-roofs.', 'Goteras, daños por tormenta o granizo, techos nuevos.'),
    'solar':  ('Solar', 'Paneles solares', 'Panel installs, battery backup, repairs.', 'Instalación de paneles, baterías de respaldo, reparaciones.'),
    'chim':   ('Chimney & fireplace', 'Chimeneas', 'Sweeps, caps, cracked crowns, gas inserts.', 'Limpieza, tapas, coronas agrietadas, insertos de gas.'),
    'gutter': ('Gutters & gutter cleaning', 'Canaletas y limpieza de canaletas', 'Cleaning, guards, new seamless gutters.', 'Limpieza, protectores, canaletas nuevas sin uniones.'),
    'lights': ('Christmas lights', 'Luces de Navidad', 'Roofline lights, hung in November, down in January.', 'Luces en el techo, se ponen en noviembre y se quitan en enero.'),
    'siding': ('Siding', 'Revestimiento exterior (siding)', 'Hail dents, rot, full re-sides.', 'Abolladuras por granizo, madera podrida, revestimiento nuevo.'),
    'doors':  ('Windows & doors', 'Ventanas y puertas', 'Drafty windows, new entry and patio doors.', 'Ventanas con corriente de aire, puertas de entrada y de patio nuevas.'),
    'found':  ('Foundation & waterproofing', 'Cimientos e impermeabilización', 'Cracks, settling, drainage, piers.', 'Grietas, hundimientos, drenaje, pilotes.'),
    'conc':   ('Concrete & driveways', 'Concreto y entradas de auto', 'Cracked drives, new walkways and patios.', 'Entradas agrietadas, banquetas y patios nuevos.'),
    'fence':  ('Fencing', 'Cercas', 'Storm repairs, new cedar and iron fences.', 'Reparaciones por tormenta, cercas nuevas de cedro o hierro.'),
    'land':   ('Landscaping', 'Jardinería y paisajismo', 'Sod, beds, trees, seasonal cleanup.', 'Pasto, jardineras, árboles, limpieza de temporada.'),
    'gen':    ('Generators', 'Generadores', 'Whole-home standby installs and service.', 'Instalación y servicio de generadores para toda la casa.'),
    'smart':  ('Smart home & security', 'Casa inteligente y seguridad', 'Cameras, video doorbells, smart locks.', 'Cámaras, timbres con video, cerraduras inteligentes.'),
    'mason':  ('Masonry & stucco', 'Albañilería y estuco', 'Brick, stone, mailboxes, stucco repair.', 'Ladrillo, piedra, buzones, reparación de estuco.'),
}

def hs(key, label, body, extra=''):
    return ('<g class="{{hs.%s}}" data-k="%s" tabindex="0" role="button" aria-label="%s" '
            'onMouseEnter="{{housePick}}" onFocus="{{housePick}}" onClick="{{housePick}}"%s>%s</g>'
            % (key, key, label, extra, body))

def svg(lang):
    L = lambda k: TRADES[k][0 if lang == 'en' else 1]
    sl = 23 + 0.25  # unused helper
    parts = []
    # lawn and sidewalk
    parts.append(hs('land', L('land'),
        '<rect x="0" y="416" width="730" height="46" fill="#1D2622"/>'
        '<circle cx="56" cy="322" r="44" fill="#24463A"/><circle cx="30" cy="350" r="26" fill="#24463A"/>'
        '<circle cx="84" cy="350" r="24" fill="#2C5446"/><rect x="51" y="360" width="10" height="56" fill="#4A3F35"/>'))
    parts.append(hs('conc', L('conc'),
        '<rect x="0" y="462" width="730" height="24" fill="%s"/>'
        '<path d="M120 462 V486 M240 462 V486 M400 462 V486 M520 462 V486 M640 462 V486" stroke="#2C333A" stroke-width="2"/>'
        '<path d="M208 416 H252 L270 462 H190 Z" fill="%s"/>' % (GREY, BLUE)))
    # chimney sits behind the roof
    parts.append(hs('chim', L('chim'),
        '<rect x="290" y="150" width="28" height="70" fill="%s"/><rect x="285" y="143" width="38" height="10" rx="2" fill="#C9C5BA"/>' % ROOF))
    parts.append(hs('roof', L('roof'),
        '<path d="M230 126 L378 252 H82 Z" fill="%s"/>' % ROOF))
    # solar panels on the left slope (slope angle about 40.3 degrees)
    panel = ''.join('<rect x="%d" y="-11" width="24" height="22" fill="#1E3A66" stroke="%s" stroke-width="1.5"/>' % (x, BLUE) for x in (-38, -12, 14))
    parts.append(hs('solar', L('solar'), '<g transform="translate(162 210) rotate(-40.3)">%s</g>' % panel))
    lights = []
    cols = ['#F5C400', '#FF6B5B', BLUE, '#5BD18B']
    for i in range(1, 10):
        t = i / 10.0
        for (x0, y0) in ((82, 252), (378, 252)):
            x, y = x0 + (230 - x0) * t, y0 + (126 - y0) * t
            lights.append('<circle cx="%.1f" cy="%.1f" r="4" fill="%s"/>' % (x, y - 3, cols[(i + (x0 > 200)) % 4]))
    parts.append(hs('lights', L('lights'), '<path d="M82 249 L230 123 L378 249" fill="none" stroke="transparent" stroke-width="16"/><path d="M82 249 L230 123 L378 249" fill="none" stroke="#5B6168" stroke-width="1.5"/>' + ''.join(lights)))
    parts.append(hs('siding', L('siding'),
        '<rect x="110" y="252" width="240" height="150" fill="%s"/>'
        '<path d="M110 282 H350 M110 312 H350 M110 342 H350 M110 372 H350" stroke="#E4E2DA" stroke-width="2"/>' % CREAM))
    parts.append(hs('found', L('found'), '<rect x="104" y="400" width="252" height="16" fill="#B9B5AA"/>'))
    parts.append(hs('gutter', L('gutter'),
        '<rect x="80" y="251" width="300" height="9" rx="2" fill="#8C9399"/><rect x="340" y="258" width="8" height="142" fill="#8C9399"/>'))
    win = lambda x: ('<rect x="%d" y="282" width="50" height="50" fill="%s"/><path d="M%d 282 V332 M%d 307 H%d" stroke="%s" stroke-width="4"/>'
                     % (x, DARK, x + 25, x, x + 50, CREAM))
    parts.append(hs('doors', L('doors'), win(132) + win(278) + '<rect x="206" y="304" width="48" height="96" fill="%s"/><circle cx="246" cy="354" r="3" fill="#1E2226"/>' % BLUE))
    parts.append(hs('smart', L('smart'),
        '<rect x="256" y="278" width="30" height="30" fill="transparent"/><rect x="262" y="286" width="16" height="10" rx="3" fill="%s"/><circle cx="267" cy="291" r="2.5" fill="%s"/>' % (DARK, BLUE)))
    parts.append(hs('gen', L('gen'),
        '<rect x="362" y="374" width="40" height="42" rx="3" fill="%s"/><path d="M369 384 H395 M369 391 H395 M369 398 H395" stroke="#2C333A" stroke-width="2"/><circle cx="395" cy="408" r="2.5" fill="%s"/>' % (GREY, BLUE)))
    pickets = ''.join('<path d="M%d 416 V358 L%d 350 L%d 358 V416 Z" fill="#E2DFD6"/>' % (x, x + 5, x + 10) for x in range(414, 606, 16))
    parts.append(hs('fence', L('fence'), '<rect x="410" y="346" width="200" height="70" fill="transparent"/><rect x="410" y="368" width="200" height="6" fill="#C9C5BA"/><rect x="410" y="396" width="200" height="6" fill="#C9C5BA"/>' + pickets))
    bricks = ''.join('<path d="M500 %d H532" stroke="#6E3E2F" stroke-width="2"/>' % y for y in range(414, 462, 10))
    parts.append(hs('mason', L('mason'),
        '<rect x="500" y="404" width="32" height="58" fill="#9C5A44"/>%s<rect x="494" y="386" width="44" height="20" rx="4" fill="%s"/>' % (bricks, DARK)))
    label = ('A house in the Downstreet logo style. Point at or tap a part of it to see which trade we send that job to.'
             if lang == 'en' else
             'Una casa con el estilo del logo de Downstreet. Señale o toque una parte para ver a qué oficio le enviamos ese trabajo.')
    return ('<svg class="house" viewBox="0 0 640 520" style="width: 100%%; height: auto; display: block" role="group" aria-label="%s">'
            '<rect width="640" height="520" fill="#171B1F"/><g transform="translate(0 70) scale(0.88)">%s</g></svg>' % (label, ''.join(parts)))

CARD = '''<div class="hm-card" aria-live="polite" style="position: absolute; top: 16px; right: 16px; width: 272px; box-sizing: border-box; background: #0D1012; border: 1px solid #3A4148; border-radius: 18px; padding: 16px; color: #F5F3EE; display: flex; flex-direction: column; gap: 9px">
<div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; font-family: Overpass, Inter, sans-serif; font-weight: 800; font-size: 11px; letter-spacing: 0.14em"><span style="display: inline-flex; align-items: center; gap: 8px"><span class="blink" style="width: 8px; height: 8px; border-radius: 50%; background: #3B8CFF"></span>{{houseCard.eyebrow}}</span><span style="color: #A39F94">{{houseCard.group}}</span></div>
<div style="font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 20px; line-height: 1.12; letter-spacing: -0.01em">{{houseCard.title}}</div>
<div style="font-size: 13.5px; line-height: 1.45; color: #A39F94">{{houseCard.body}}</div>
<sc-if value="{{houseCard.picked}}" hint-placeholder-val="{{ false }}">
<div style="height: 1px; background: #2E353B"></div>
<button type="button" onClick="{{houseCard.claim}}" style="display: inline-flex; align-self: flex-start; align-items: center; gap: 8px; background: #3B8CFF; color: #1E2226; border: none; border-radius: 999px; padding: 8px 14px; min-height: 40px; font: inherit; font-weight: 700; font-size: 14px; cursor: pointer">{{houseCard.cta}}<span aria-hidden="true">&#8594;</span></button>
</sc-if>
</div>
<div class="hm-label" style="position: absolute; left: 16px; top: 18px; font-family: Overpass, Inter, sans-serif; font-weight: 800; font-size: 10.5px; letter-spacing: 0.14em; color: #8C887D">{{houseCard.hint}}</div>
'''

CSS = ('.ds .house .hs{cursor:pointer;outline:none;transition:filter .15s ease}'
       '.ds .house .hs:hover,.ds .house .hs:focus-visible,.ds .house .hs.on{filter:drop-shadow(0 0 3px #3B8CFF) drop-shadow(0 0 10px rgba(59,140,255,.75))}\n')

def js(lang):
    en = lang == 'en'
    rows = ',\n'.join("  %s: {t: %r, b: %r}" % (k, v[0 if en else 1], v[2 if en else 3]) for k, v in TRADES.items())
    return 'var HOUSE = {\n%s\n};\n' % rows

def vals(lang):
    en = lang == 'en'
    s = dict(
        eye0='POINT AT THE HOUSE' if en else 'SEÑALE LA CASA',
        title0='Find your trade' if en else 'Encuentre su oficio',
        body0=('Hover or tap the roof, the fence, the driveway or anything else to see the jobs we send for it.' if en else
               'Pase el cursor o toque el techo, la cerca, la entrada o cualquier otra parte para ver qué trabajos enviamos.'),
        eye='YOUR TRADE' if en else 'SU OFICIO',
        cta='Get these jobs' if en else 'Quiero estos trabajos',
        hint='INTERACTIVE' if en else 'INTERACTIVO')
    return '''
      hs: Object.keys(HOUSE).reduce(function (o, k) { o[k] = st.house === k ? 'hs on' : 'hs'; return o; }, {}),
      housePick: function (e) {
        var k = e && e.currentTarget && e.currentTarget.getAttribute('data-k');
        if (k && HOUSE[k] && self.state.house !== k) { self.setState({house: k}); }
      },
      houseCard: (function () {
        var h = HOUSE[st.house];
        var grp = h ? GROUPS.filter(function (g) { return g.items.indexOf(h.t) >= 0; })[0] : null;
        return h ? {picked: true, eyebrow: %(eye)r, group: grp ? grp.name : '', title: h.t, body: h.b, cta: %(cta)r,
                    claim: function () { self.claim(h.t); }, hint: %(hint)r}
                 : {picked: false, eyebrow: %(eye0)r, group: '', title: %(title0)r, body: %(body0)r, cta: '', claim: null, hint: %(hint)r};
      })(),''' % s

for path, lang in (('src/pro.dc.html', 'en'), ('src/pro.es.dc.html', 'es')):
    t = io.open(path, encoding='utf-8').read()
    start = t.index('<div class="hm" ')
    svg_start = t.index('<svg', start)
    end_label = t.index('<div class="hm-label"', start)
    end = t.index('</div>', end_label) + len('</div>\n')
    t = t[:svg_start] + svg(lang) + '\n' + CARD + t[end:]
    anchor = '.ds .hm-truck{'
    t = t.replace(anchor, CSS + anchor, 1)
    g = t.index('var GROUPS = [')
    t = t[:g] + js(lang) + t[g:]
    t = t.replace("trade: '', zip: '', open: 0,", "trade: '', zip: '', open: 0, house: '',", 1)
    r = t.index("      showSeason: st.season,")
    t = t[:r] + vals(lang).lstrip('\n') + '\n' + t[r:]
    io.open(path, 'w', encoding='utf-8').write(t)
    print('ok', path)
