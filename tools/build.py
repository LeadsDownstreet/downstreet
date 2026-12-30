#!/usr/bin/env python3
"""Build the Downstreet website into docs/ (what GitHub Pages serves).

    python3 tools/build.py                       # address: https://downstreetleads.com/
    python3 tools/build.py --site-url https://example.com      # to build for another address

Each page in src/*.dc.html is the same file as its board on the design canvas.
The build turns each one into real pages (one web address per tab), writes the
text of every page into its HTML so it loads instantly and shows up in search,
then the runtime takes over for the interactive parts.

Needs Python 3 and Playwright (pip install playwright && playwright install chromium).
"""
import argparse
import hashlib
import html
import http.server
import json
import os
import re
import shutil
import socketserver
import sys
import tempfile
import threading
from datetime import date
from html.parser import HTMLParser
from urllib.parse import urlparse, quote_plus

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
OUT = os.path.join(ROOT, 'docs')

# ---- speed: fonts come from our own site (no wait on Google's servers), with a size-matched stand-in
# font while they load so text doesn't jump. See src/fonts/README.md.
FONT_FILES = ('epilogue.woff2', 'overpass-800.woff2')
EP_RANGE = ('U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2010-2014,U+2018-201E,'
            'U+2022,U+2026,U+2032-2033,U+2039-203A,U+20AC,U+2122,U+2190-2193,U+2212')
GOOGLE_FONTS = re.compile(r'<link rel="(?:stylesheet|preconnect)" href="https://fonts\.(?:googleapis|gstatic)\.com[^"]*"(?: crossorigin)?>\n?')


def font_tags(base):
    v = {n: vhash(os.path.join(SRC, 'fonts', n)) for n in FONT_FILES}
    ep = f'{base}assets/fonts/epilogue.woff2?v={v["epilogue.woff2"]}'
    ov = f'{base}assets/fonts/overpass-800.woff2?v={v["overpass-800.woff2"]}'
    return (f'<link rel="preload" href="{ep}" as="font" type="font/woff2" crossorigin>\n'
            '<style>'
            f"@font-face{{font-family:'Epilogue';font-style:normal;font-weight:400 800;font-display:swap;src:url({ep}) format('woff2');unicode-range:{EP_RANGE}}}"
            f"@font-face{{font-family:'Overpass';font-style:normal;font-weight:700 800;font-display:swap;src:url({ov}) format('woff2')}}"
            "@font-face{font-family:'Epilogue Fallback';src:local('Arial'),local('ArialMT'),local('Helvetica Neue'),local('Helvetica'),local('Roboto'),local('Liberation Sans');"
            'size-adjust:110%;ascent-override:72%;descent-override:21%;line-gap-override:0%}'
            '</style>\n')


FALLBACK = re.compile(r"(Epilogue(?:\\?')?,)(\s?)(?!\s*Epilogue Fallback)")


def fast_fonts(text, base='/'):
    """Swap Google Fonts links for our own fonts, and add the stand-in font after Epilogue in every font list."""
    if GOOGLE_FONTS.search(text):
        first = GOOGLE_FONTS.search(text).start()
        text = GOOGLE_FONTS.sub('', text)
        if 'assets/fonts/epilogue.woff2' not in text:
            text = text[:first] + font_tags(base) + text[first:]
    return FALLBACK.sub(lambda m: m.group(1) + m.group(2) + 'Epilogue Fallback,' + (m.group(2) or ''), text)


TERSER = os.environ.get('TERSER') or shutil.which('terser')


def minify_js(code):
    """Shrink JavaScript with terser when it's installed (npm install -g terser). Without it, the code is kept as is."""
    if not TERSER:
        return code
    import subprocess
    try:
        out = subprocess.run([TERSER, '--compress', 'passes=2', '--mangle', '--comments', '/^!|Built by/'],
                             input=code, capture_output=True, text=True, timeout=120, check=True).stdout
        return out if out.strip() else code
    except Exception as err:   # never let shrinking break a build
        print('terser skipped:', err)
        return code

SITES = [
    {
        'id': 'home',
        'lang': 'en',
        'pair': 'home-es',
        'source': 'home.dc.html',
        'path': '',                       # served at the site root
        'favicon': 'assets/icon-home.svg',
        'og_image': 'assets/og-home.png',
        'theme_color': '#F5F3EE',
        'pages': [
            ('home', '', 'Downstreet · Find a local home pro in Fort Worth, TX',
             'Tell us what needs fixing around the house. Downstreet finds a local pro near you in Fort Worth and nearby cities. Free for homeowners.'),
            ('how', 'how-it-works/', 'How Downstreet works · Free local pros in Fort Worth',
             'Tell us the job, we find a local pro who does that work, and they call you. Free for homeowners, no obligation to hire.'),
            ('services', 'services/', 'Home services around Fort Worth, TX · Downstreet',
             'Home jobs from Christmas lights and handyman work to roofing and remodels, with a local pro around Fort Worth. Free for homeowners.'),
            ('faq', 'faq/', 'Questions about Downstreet · Fort Worth home pros',
             'Is Downstreet free? Who are the pros? Who gets your number? Answers to common questions.'),
        ],
    },
    {
        'id': 'pro',
        'lang': 'en',
        'pair': 'pro-es',
        'source': 'pro.dc.html',
        'path': 'pro/',
        'favicon': 'assets/icon-pro.svg',
        'og_image': 'assets/og-pro.png',
        'theme_color': '#111417',
        'pages': [
            ('home', '', 'Downstreet Pro · Screened jobs from Downstreet',
             'Homeowners near you ask Downstreet for help. We contact them first and send the job to you alone. Pay 20% of the first $10,000 and 10% above, only after you get paid.'),
            ('how', 'how-it-works/', 'How Downstreet Pro works · Contractor jobs in Fort Worth',
             'We find homeowners, contact them first and send you the job. You call them, do the work and report how it went.'),
            ('pricing', 'pricing/', 'Contractor pricing: no fee until you get paid · Downstreet Pro',
             'No sign-up fee, no monthly fee, no per-lead fee. 20% of the first $10,000 you collect on a job and 10% of anything above. Try the fee calculator.'),
            ('trades', 'trades/', 'Trades we send jobs for · Downstreet Pro',
             'Over 30 trades, one pro per job. See how yours works around Fort Worth.'),
            ('areas', 'areas/', 'Service area: Fort Worth and nearby cities · Downstreet Pro',
             'Jobs in Fort Worth, Arlington, Bedford, Euless, Grapevine, Hurst, Keller, Mansfield, North Richland Hills, Southlake and nearby cities. Check your ZIP code.'),
            ('rules', 'rules-of-the-road/', 'Rules of the road · Downstreet Pro',
             'The plain rules every Downstreet Pro works by, and answers to common questions.'),
            ('apply', 'get-leads/', 'Get contractor leads in Fort Worth · Downstreet Pro',
             'Get screened homeowner jobs in your trade around Fort Worth. No sign-up fee and no monthly fee. Four quick steps.'),
            ('report', 'report-a-job/', 'Report a job · Downstreet Pro',
             'Tell us how a lead went: booked, quoted, won, lost or a bad lead.'),
            ('portal', 'portal/', 'Pro portal · Downstreet Pro',
             'Your leads, where each one stands, and the fees due on jobs you have been paid for.'),
        ],
        'noindex': {'report', 'portal'},
    },
    {
        'id': 'home-es',
        'lang': 'es',
        'pair': 'home',
        'source': 'home.es.dc.html',
        'path': 'es/',
        'favicon': 'assets/icon-home.svg',
        'og_image': 'assets/og-home-es.png',
        'theme_color': '#F5F3EE',
        'pages': [
            ('home', '', 'Downstreet · Profesionales para su casa en Fort Worth, TX',
             'Díganos qué necesita arreglar en su casa. Downstreet le consigue un profesional local en Fort Worth y ciudades cercanas. Gratis para dueños de casa.'),
            ('how', 'como-funciona/', 'Cómo funciona Downstreet · Profesionales locales gratis en Fort Worth',
             'Cuéntenos el trabajo, buscamos un profesional local que haga ese trabajo y él le llama. Gratis para dueños de casa, sin obligación de contratar.'),
            ('services', 'servicios/', 'Servicios para el hogar en Fort Worth, TX · Downstreet',
             'Trabajos para el hogar, desde luces de Navidad y reparaciones generales hasta techos y remodelaciones, con un profesional local en Fort Worth y alrededores. Gratis para dueños de casa.'),
            ('faq', 'preguntas/', 'Preguntas sobre Downstreet · Profesionales en Fort Worth',
             '¿Downstreet es gratis? ¿Quiénes son los profesionales? ¿Quién recibe su número? Respuestas a preguntas comunes.'),
        ],
    },
    {
        'id': 'pro-es',
        'lang': 'es',
        'pair': 'pro',
        'source': 'pro.es.dc.html',
        'path': 'es/pro/',
        'favicon': 'assets/icon-pro.svg',
        'og_image': 'assets/og-pro-es.png',
        'theme_color': '#111417',
        'pages': [
            ('home', '', 'Downstreet Pro · Trabajos verificados a la vuelta de la esquina',
             'Dueños de casa cerca de usted le piden ayuda a Downstreet. Nos comunicamos con ellos primero y le mandamos el trabajo solo a usted. Pague el 20% de los primeros $10,000 y el 10% de lo que pase, solo después de que le pagan.'),
            ('how', 'como-funciona/', 'Cómo funciona Downstreet Pro · Trabajos en Fort Worth',
             'Buscamos dueños de casa, nos comunicamos con ellos primero y le mandamos el trabajo. Usted les llama, hace el trabajo y nos dice cómo le fue.'),
            ('pricing', 'precios/', 'Precios para contratistas: sin cobro hasta que le pagan · Downstreet Pro',
             'Sin cuota de inscripción, sin mensualidad, sin cobro por cliente. 20% de los primeros $10,000 que cobra en un trabajo y 10% de lo que pase. Pruebe la calculadora.'),
            ('trades', 'oficios/', 'Oficios para los que mandamos trabajos · Downstreet Pro',
             'Más de 30 oficios, un pro por trabajo. Vea cómo funciona el suyo en Fort Worth y alrededores.'),
            ('areas', 'zonas/', 'Zona de servicio: Fort Worth y ciudades cercanas · Downstreet Pro',
             'Trabajos en Fort Worth, Arlington, Bedford, Euless, Grapevine, Hurst, Keller, Mansfield, North Richland Hills, Southlake y ciudades cercanas. Revise su código postal.'),
            ('rules', 'reglas-del-camino/', 'Reglas del camino · Downstreet Pro',
             'Las reglas claras con las que trabaja cada pro de Downstreet, y respuestas a preguntas comunes.'),
            ('apply', 'recibir-clientes/', 'Reciba clientes en Fort Worth · Downstreet Pro',
             'Reciba trabajos verificados de dueños de casa en su oficio, en Fort Worth y alrededores. Sin cuota de inscripción y sin mensualidad. Cuatro pasos rápidos.'),
            ('report', 'reportar-trabajo/', 'Reportar un trabajo · Downstreet Pro',
             'Díganos cómo le fue con un cliente: agendado, cotizado, ganado, perdido o cliente malo.'),
            ('portal', 'portal/', 'Portal de pros · Downstreet Pro',
             'Sus clientes, cómo va cada uno y las comisiones de los trabajos que ya le pagaron.'),
        ],
        'noindex': {'report', 'portal'},
    },
]
SITE_BY_ID = {s['id']: s for s in SITES}

# ---- one page per trade on the Pro site (src/trades.json + the trade names in each Pro source)
TRADE_PREFIX = {'en': 'trades/', 'es': 'oficios/'}


def _slug(text):
    import unicodedata
    text = unicodedata.normalize('NFKD', text).encode('ascii', 'ignore').decode()
    text = re.sub(r'\([^)]*\)', '', text.lower()).replace('&', ' ')
    return re.sub(r'[^a-z0-9]+', '-', text).strip('-')


def trade_rows(site):
    src = open(os.path.join(SRC, site['source']), encoding='utf-8').read()
    return json.loads(re.search(r'var HX = (\[.*?\n\]);', src, re.S).group(1))


def trades_for(site):
    data = json.load(open(os.path.join(SRC, 'trades.json'), encoding='utf-8'))
    out = {}
    for key, name, desc in trade_rows(site):
        d = data[key]
        out[key] = {'ic': d['ic'], 'ex': d['ex'], 'asks': d['asks'][site['lang']], 'about': d.get('about', {}).get(site['lang'], ''),
                    'local': local_links(site['lang'], site.get('base', '/'), trade=key),
                    'route': TRADE_PREFIX[site['lang']] + _slug(name) + '/', 'name': name, 'desc': desc}
    return out


def breadcrumb(url, crumbs):
    """BreadcrumbList for a page: crumbs is [(name, url), ...] ending with this page."""
    return {'@type': 'BreadcrumbList', '@id': url + '#breadcrumb',
            'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': u} for i, (n, u) in enumerate(crumbs)]}


def faq_entities(source):
    """Questions and answers from a page file's FAQS list, as schema.org Question items (same text the page shows)."""
    src = open(os.path.join(SRC, source), encoding='utf-8').read()
    start = src.find('var FAQS = [')
    if start < 0:
        return []
    block = src[start:src.index('\n];', start)]
    unq = lambda t: t.replace("\\'", "'").replace('\\"', '"')
    return [{'@type': 'Question', 'name': unq(q), 'acceptedAnswer': {'@type': 'Answer', 'text': fill_contact(unq(a))}}
            for q, a in re.findall(r"\{q:\s*'((?:[^'\\]|\\.)*)',\s*a:\s*'((?:[^'\\]|\\.)*)'\}", block)]


FAQ_PAGES = {('home', 'faq'), ('home-es', 'faq'), ('pro', 'rules'), ('pro-es', 'rules')}
CRUMB_HOME = {'home': 'Downstreet', 'home-es': 'Downstreet', 'pro': 'Downstreet Pro', 'pro-es': 'Downstreet Pro'}


def page_ld(site, pid, url, title, desc, site_url):
    """Structured data for one app page: breadcrumbs, FAQ answers and trade services where they fit."""
    extra, ptype, pextra = [], 'WebPage', {}
    lang = site['lang']
    root = site_url + site['path']
    short = title.split(' · ')[0]
    if pid != 'home':
        crumbs = [(CRUMB_HOME[site['id']], root)]
        if pid.startswith('t-'):
            trades_route = dict((p[0], p[1]) for p in site['pages'])['trades']
            crumbs.append(('Oficios' if lang == 'es' else 'Trades', root + trades_route))
            t = trades_for(site)[pid[2:]]
            short = t['name']
            extra.append({'@type': 'Service', '@id': url + '#service',
                          'name': (f"Clientes de {t['name'].lower()} para contratistas" if lang == 'es' else f"{t['name']} leads for contractors"),
                          'serviceType': 'Referencias de clientes para contratistas' if lang == 'es' else 'Contractor lead referrals',
                          'description': t['about'] or t['desc'], 'provider': {'@id': site_url + '#business'},
                          'audience': {'@type': 'BusinessAudience', 'audienceType': 'Contratistas' if lang == 'es' else 'Contractors'},
                          'areaServed': [{'@type': 'City', 'name': c} for c in CITIES], 'url': url})
        crumbs.append((short, url))
        extra.append(breadcrumb(url, crumbs))
    if (site['id'], pid) in FAQ_PAGES:
        qs = faq_entities(site['source'])
        if qs:
            ptype, pextra = 'FAQPage', {'mainEntity': qs}
    return dict(extra=extra, page_type=ptype, page_extra=pextra)


CITY_KIND = {'en': {'soil': 'Ground', 'water': 'Water', 'weather': 'Weather', 'local': 'Local history'},
             'es': {'soil': 'Suelo', 'water': 'Agua', 'weather': 'Clima', 'local': 'Historia'}}


def local_links(lang, base='/', city=None, trade=None):
    """Local service pages (tools/local.py) for one city or one trade, as [{name, url}]."""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import local
    return [{'name': e[lang]['title'].replace(', TX', ''), 'url': base + e[lang]['route']} for e in local.LOCAL
            if (city is None or e['city'] == city) and (trade is None or e['trade'] == trade)]


def city_facts(lang, base='/'):
    """Sourced facts for each service-area city (src/cities.json), in one language, for the rotating city cards,
    plus links to that city's local service pages."""
    try:
        data = json.load(open(os.path.join(SRC, 'cities.json'), encoding='utf-8'))
    except FileNotFoundError:
        return []
    return [{'city': c['city'], 'links': local_links(lang, base, city=c['city']),
             'facts': [{'kind': CITY_KIND[lang][f['k']], 'text': f[lang], 'src': f['src'], 'url': f['url']}
                       for f in c['facts']]} for c in data]


def add_trade_pages():
    for site in SITES:
        if not site['id'].startswith('pro') or any(p[0].startswith('t-') for p in site['pages']):
            continue
        for key, t in trades_for(site).items():
            if site['lang'] == 'es':
                title = f"Clientes y trabajos de {t['name'][0].lower() + t['name'][1:]} en Fort Worth, TX · Downstreet Pro"
                desc = (f"{t['about'] or t['desc']} Le mandamos cada trabajo a un solo pro, y usted paga solo después de que le pagan.")
            else:
                title = f"{t['name']} leads and jobs in Fort Worth, TX · Downstreet Pro"
                desc = (f"{t['about'] or t['desc']} We send each job to one pro, and you pay only after you get paid.")
            site['pages'].append(('t-' + key, t['route'], title, desc))


OG_ALT = {'home': 'Downstreet: find a local home pro in Fort Worth, Texas',
          'home-es': 'Downstreet: profesionales para su casa en Fort Worth, Texas',
          'pro': 'Downstreet Pro: screened jobs for local contractors in Fort Worth, Texas',
          'pro-es': 'Downstreet Pro: trabajos verificados para contratistas en Fort Worth, Texas'}

# Cities Downstreet starts in (same list as the FAQ and the Pro service-area page).
CITIES = ['Fort Worth', 'Arlington', 'Bedford', 'Benbrook', 'Colleyville', 'Euless', 'Grapevine', 'Haltom City', 'Hurst',
          'Keller', 'Mansfield', 'North Richland Hills', 'Saginaw', 'Southlake', 'Watauga', 'White Settlement']
BUSINESS_DESC = ('Downstreet connects homeowners in Fort Worth, Texas, and nearby cities with a local pro for home jobs, '
                 'free for homeowners. Downstreet Pro sends screened jobs to local contractors.')


def structured_data(site_url, url, title, desc, lang, kind, noindex=False, extra=None, page_type='WebPage', page_extra=None):
    """JSON-LD for search engines: the business, the website and this page.
    No phone, email or street address until they are real (site.json)."""
    biz_id, web_id = site_url + '#business', site_url + '#website'
    contact = {k: v for k, v in load_contact().items() if v}
    business = {
        # Organization, not a LocalBusiness type: Downstreet refers jobs to independent pros and has no storefront address.
        '@type': 'Organization', '@id': biz_id, 'name': 'Downstreet', 'url': site_url,
        'logo': site_url + 'assets/touch-home.png', 'image': site_url + 'assets/og-home.png',
        'description': BUSINESS_DESC, 'knowsLanguage': ['en', 'es'],
        'areaServed': [{'@type': 'City', 'name': c, 'containedInPlace': {'@type': 'State', 'name': 'Texas'}} for c in CITIES],
    }
    if contact.get('[PHONE]'):
        business['telephone'] = contact['[PHONE]']
    if contact.get('[EMAIL]'):
        business['email'] = contact['[EMAIL]']
    website = {'@type': 'WebSite', '@id': web_id, 'name': 'Downstreet', 'url': site_url,
               'inLanguage': ['en-US', 'es-US'], 'publisher': {'@id': biz_id}}
    page = {'@type': page_type, '@id': url, 'url': url, 'name': title, 'description': desc,
            'inLanguage': 'es-US' if lang == 'es' else 'en-US', 'isPartOf': {'@id': web_id}, 'about': {'@id': biz_id}}
    page.update(page_extra or {})
    graph = [business, website, page] + list(extra or [])
    if kind == 'home-home' and not noindex:
        graph.append({'@type': 'Service', 'name': 'Servicio para encontrar un profesional local' if lang == 'es' else 'Local home pro matching',
                      'serviceType': 'Home services referral', 'provider': {'@id': biz_id},
                      'areaServed': [{'@type': 'City', 'name': c} for c in CITIES], 'availableLanguage': ['en', 'es'],
                      'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD',
                                 'description': 'Gratis para dueños de casa' if lang == 'es' else 'Free for homeowners'}})
    data = json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False, separators=(',', ':'))
    return '<script type="application/ld+json">' + data.replace('</', '<\\/') + '</script>'

VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
# Python's HTML parser lowercases names; SVG needs these spelled exactly.
SVG_TAGS = {t.lower(): t for t in ['clipPath', 'linearGradient', 'radialGradient', 'foreignObject', 'textPath', 'feGaussianBlur',
                                   'feOffset', 'feBlend', 'feColorMatrix', 'feComposite', 'feFlood', 'feMerge', 'feMergeNode',
                                   'feMorphology', 'feTurbulence', 'feDropShadow', 'animateTransform', 'animateMotion']}
SVG_ATTRS = {a.lower(): a for a in ['viewBox', 'preserveAspectRatio', 'markerWidth', 'markerHeight', 'markerUnits', 'refX', 'refY',
                                    'gradientUnits', 'gradientTransform', 'patternUnits', 'patternContentUnits', 'patternTransform',
                                    'clipPathUnits', 'maskUnits', 'maskContentUnits', 'filterUnits', 'primitiveUnits', 'stdDeviation',
                                    'textLength', 'lengthAdjust', 'pathLength', 'spreadMethod', 'startOffset', 'baseFrequency',
                                    'numOctaves', 'attributeName', 'attributeType', 'repeatCount', 'keyTimes', 'keySplines',
                                    'calcMode', 'tableValues', 'kernelMatrix', 'diffuseConstant', 'specularExponent', 'surfaceScale']}


class TemplateParser(HTMLParser):
    """Turns the page template into [tag, attrs, children] lists without any
    browser clean-up (a browser would drop <sc-for> inside <select>)."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = ['#root', {}, []]
        self.stack = [self.root]
        self.svg_depth = 0

    def _open(self, tag, attrs, self_closing):
        in_svg = self.svg_depth > 0 or tag == 'svg'
        if in_svg:
            tag = SVG_TAGS.get(tag, tag)
            attrs = [(SVG_ATTRS.get(k, k), v) for k, v in attrs]
        node = [tag, {k: ('' if v is None else v) for k, v in attrs}, []]
        self.stack[-1][2].append(node)
        if self_closing or (not in_svg and tag in VOID):
            return
        if tag == 'svg':
            self.svg_depth += 1
        self.stack.append(node)

    def handle_starttag(self, tag, attrs):
        self._open(tag, attrs, False)

    def handle_startendtag(self, tag, attrs):
        self._open(tag, attrs, True)

    def handle_endtag(self, tag):
        name = SVG_TAGS.get(tag, tag) if self.svg_depth else tag
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i][0] == name:
                if name == 'svg':
                    self.svg_depth -= 1
                del self.stack[i:]
                return

    def handle_data(self, data):
        kids = self.stack[-1][2]
        if kids and isinstance(kids[-1], str):
            kids[-1] += data
        else:
            kids.append(data)


def squeeze(nodes, pre=False):
    """Shrink runs of whitespace that hold a line break to one line break (the page looks the same)."""
    out = []
    for n in nodes:
        if isinstance(n, str):
            if not pre:
                n = re.sub(r'\s*\n\s*', '\n', n)
            out.append(n)
        else:
            out.append([n[0], n[1], squeeze(n[2], pre or n[0] in ('pre', 'textarea', 'style', 'script'))])
    return out


def load_contact():
    try:
        c = json.load(open(os.path.join(ROOT, 'site.json'), encoding='utf-8'))
    except FileNotFoundError:
        c = {}
    return {'[PHONE]': (c.get('phone') or '').strip(), '[EMAIL]': (c.get('email') or '').strip()}


def fill_contact(text):
    for token, value in load_contact().items():
        if value:
            text = text.replace(token, html.escape(value))
    return text


def read_source(path, links):
    src = fill_contact(open(path, encoding='utf-8').read())
    for old, new in links.items():
        src = src.replace(f'href="{old}"', f'href="{new}"')
    m = re.search(r'<x-dc>(.*)</x-dc>', src, re.S)
    body = m.group(1)
    hm = re.search(r'<helmet>(.*?)</helmet>', body, re.S)
    helmet = hm.group(1).strip() if hm else ''
    body = body[:hm.start()] + body[hm.end():] if hm else body
    sm = re.search(r'<script type="text/x-dc" data-dc-script[^>]*>(.*?)</script>', src, re.S)
    p = TemplateParser()
    p.feed(body)
    p.close()
    return helmet, squeeze(p.root[2]), sm.group(1)


PAGE = '''<!doctype html>
<html lang="{lang}" data-site-base="{site_base}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
{robots}<link rel="canonical" href="{canonical}">
{alternates}
<link rel="icon" href="{base}{favicon}" type="image/svg+xml">
<link rel="icon" href="{base}{favicon_png}" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="{base}{touch_icon}">
<meta name="theme-color" content="{theme_color}">
<meta property="og:type" content="website">
<meta property="og:locale" content="{og_locale}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{site_url}{og_image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{og_alt}">
<meta property="og:site_name" content="{og_site}">
<meta property="og:locale:alternate" content="{og_locale_alt}">
<meta name="twitter:card" content="summary_large_image">
{ld}
{helmet}
<style>#app:empty{{min-height:100vh}}</style>
</head>
<body>
<div id="app">{prerendered}</div>
<noscript><p style="font-family:system-ui,sans-serif;padding:16px">{noscript}</p></noscript>
<script src="{base}assets/config.js?v={v_config}"></script>
<script src="{base}assets/morphdom.min.js?v={v_morph}"></script>
<script src="{base}assets/runtime.js?v={v_runtime}"></script>
<script src="{base}assets/{site_id}.js?v={v_site}"></script>
</body>
</html>
'''

ICON_HOME = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<style>.m{fill:#1E2226;stroke:#1E2226}@media (prefers-color-scheme: dark){.m{fill:#F5F3EE;stroke:#F5F3EE}}</style>
<path class="m" d="M50 6 L89 36 V72 H11 V36 Z" stroke-width="6" stroke-linejoin="round"/>
<path d="M40 42 H60 V72 H40 Z" fill="#F5C400"/>
<path d="M42 79 H58 L68 98 H32 Z" fill="#F5C400"/>
</svg>
'''
ICON_PRO = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<style>.m{fill:#1E2226;stroke:#1E2226}@media (prefers-color-scheme: dark){.m{fill:#F5F3EE;stroke:#F5F3EE}}</style>
<path class="m" d="M50 6 L89 36 V72 H11 V36 Z" stroke-width="6" stroke-linejoin="round"/>
<path d="M40 42 H60 V72 H40 Z" fill="#3B8CFF"/>
<path d="M42 79 H58 L68 98 H32 Z" fill="#3B8CFF"/>
</svg>
'''

NOT_FOUND = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found · Downstreet</title>
<meta name="robots" content="noindex">
<link rel="icon" href="{base}assets/icon-home.svg" type="image/svg+xml">
<link rel="icon" href="{base}assets/icon-home-48.png" sizes="48x48" type="image/png">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Epilogue:wght@400;500;600;700;800&amp;display=swap">
<style>
body{{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#F5F3EE;color:#1E2226;font-family:Epilogue,system-ui,sans-serif;padding:24px;box-sizing:border-box}}
main{{max-width:520px;display:flex;flex-direction:column;gap:18px}}
h1{{margin:0;font-family:'Epilogue',sans-serif;font-weight:800;font-size:clamp(40px,8vw,64px);line-height:1;letter-spacing:-0.03em}}
p{{margin:0;font-size:18px;line-height:1.5;color:#45484C}}
nav{{display:flex;flex-wrap:wrap;gap:12px}}
a{{display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border-radius:999px;font-weight:700;text-decoration:none}}
.a1{{background:#1E2226;color:#F5C400}}.a2{{border:1.5px solid #1E2226;color:#1E2226}}
</style>
</head>
<body>
<main>
<img src="{base}assets/icon-home.svg" width="56" height="56" alt="Downstreet logo">
<h1>Wrong turn.</h1>
<p>That page isn’t here. It may have moved, or the link has a typo.</p>
<nav><a class="a1" href="{base}">Downstreet home</a><a class="a2" href="{base}pro/">For contractors</a><a class="a2" href="{base}es/" lang="es">En español</a></nav>
</main>
</body>
</html>
'''


LEGAL_PAGE = '''<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{canonical}">
<link rel="alternate" hreflang="en" href="{en_url}">
<link rel="alternate" hreflang="es" href="{es_url}">
<link rel="alternate" hreflang="x-default" href="{en_url}">
<link rel="icon" href="{base}assets/icon-home.svg" type="image/svg+xml">
<link rel="icon" href="{base}assets/icon-home-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="{base}assets/touch-home.png">
<meta name="theme-color" content="#F5F3EE">
<meta property="og:type" content="website">
<meta property="og:locale" content="{og_locale}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{canonical}">
<meta property="og:site_name" content="Downstreet">
<meta property="og:image" content="{site_url}assets/{og_image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
{ld}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Epilogue:wght@400;500;600;700;800&amp;display=swap">
<style>
:root{{--ink:#1E2226;--ground:#F5F3EE;--body:#3B3F44;--muted:#6A6E73;--line:#DDD9D0;--y:#F5C400}}
@media (prefers-color-scheme: dark){{:root{{--ink:#F5F3EE;--ground:#15191C;--body:#D3D0C8;--muted:#9A9C9F;--line:#2C3237}}}}
*{{box-sizing:border-box}}
body{{margin:0;background:var(--ground);color:var(--ink);font-family:Epilogue,system-ui,sans-serif;font-size:17px;line-height:1.65;-webkit-text-size-adjust:100%}}
.skip{{position:absolute;left:-9999px}}.skip:focus{{left:16px;top:12px;background:var(--y);color:#1E2226;padding:8px 12px;border-radius:8px;z-index:9}}
header{{position:sticky;top:0;z-index:5;background:var(--ground);border-bottom:1px solid var(--line)}}
.bar{{max-width:760px;margin:0 auto;padding:14px 22px;display:flex;align-items:center;gap:14px}}
.brand{{display:inline-flex;align-items:center;gap:10px;color:var(--ink);text-decoration:none;font-family:'Epilogue',sans-serif;font-weight:800;font-size:22px;letter-spacing:-0.025em}}
.lang{{margin-left:auto;display:inline-flex;align-items:center;min-height:40px;padding:0 12px;border:1px solid var(--line);border-radius:8px;color:var(--ink);text-decoration:none;font-weight:600;font-size:14px}}
main{{max-width:760px;margin:0 auto;padding:40px 22px 64px}}
.eyebrow{{font-size:13px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:var(--muted)}}
h1{{margin:6px 0 10px;font-family:'Epilogue',sans-serif;font-weight:800;font-size:clamp(36px,6vw,52px);line-height:1.05;letter-spacing:-0.03em}}
h2{{margin:36px 0 8px;font-family:'Epilogue',sans-serif;font-weight:800;font-size:24px;line-height:1.2;letter-spacing:-0.015em}}
h3{{margin:18px 0 4px;font-size:17px}}
p,li{{color:var(--body)}}p{{margin:0 0 12px}}ul{{margin:0 0 12px;padding-left:22px}}li{{margin:4px 0}}
.lede{{font-size:19px;color:var(--ink)}}
a{{color:inherit;text-decoration-thickness:1.5px;text-underline-offset:3px}}
strong{{color:var(--ink)}}
footer{{border-top:1px solid var(--line)}}
.foot{{max-width:760px;margin:0 auto;padding:22px;display:flex;flex-wrap:wrap;gap:8px 20px;font-size:14px;color:var(--muted)}}
.foot a{{color:var(--muted)}}
.cta{{margin:36px 0 8px;padding:22px;border-radius:14px;background:var(--y);color:#1E2226}}.cta p{{color:#1E2226;margin:0 0 14px}}
.cta a{{display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border-radius:8px;background:#1E2226;color:#F5C400;font-weight:700;text-decoration:none}}
.srcs{{font-size:14px}}.srcs li{{color:var(--muted)}}.cite{{font-size:13px;color:var(--muted);white-space:nowrap}}
.note{{font-size:14px;color:var(--muted)}}
.checks{{list-style:none;counter-reset:c;padding:0;margin:26px 0 12px;border-top:1px solid var(--line)}}.checks li{{counter-increment:c;position:relative;margin:0;padding:18px 0 18px 58px;border-bottom:1px solid var(--line)}}
.checks li::before{{content:counter(c);position:absolute;left:0;top:18px;width:38px;height:38px;border-radius:50%;background:var(--y);color:#1E2226;font-weight:800;display:flex;align-items:center;justify-content:center}}
.checks h2{{margin:0 0 4px;font-size:21px}}.checks p{{margin:0}}
.glist{{list-style:none;padding:0;display:grid;gap:14px}}.glist li{{margin:0;padding:18px 20px;border:1px solid var(--line);border-radius:12px}}
.glist a{{font-weight:700;font-size:19px;color:var(--ink)}}.glist p{{margin:6px 0 0}}
</style>
</head>
<body>
<a class="skip" href="#content">{skip}</a>
<header><div class="bar">
<a class="brand" href="{home}"><img src="{base}assets/icon-home.svg" width="32" height="32" alt="">Downstreet</a>
<a class="lang" href="{other_url}" hreflang="{other_code}" lang="{other_code}">{other_lang}</a>
</div></header>
<main id="content">
<div class="eyebrow">{updated_label}: {updated}</div>
<h1>{heading}</h1>
{body}
</main>
<footer><div class="foot">
<span>© 2026 {operator} · Fort Worth, TX</span>
<a href="{home}">{home_label}</a>
<a href="{pro}">{pro_label}</a>
<a href="{privacy}">{privacy_label}</a>
<a href="{terms}">{terms_label}</a>
<a href="{guides}">{guides_label}</a>
<a href="{diy}">{diy_label}</a>
</div></footer>
</body>
</html>
'''


def write_legal_pages(base, site_url):
    """Privacy policy and terms of use, English and Spanish. Returns their URLs for the sitemap."""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import legal
    urls = []   # (url, en_url, es_url)
    for (lang, kind), (path, title, desc, heading, body) in legal.PAGES.items():
        other = 'es' if lang == 'en' else 'en'
        lab = legal.LABELS[lang]
        root = '' if lang == 'en' else 'es/'
        href = lambda k, l=lang: base + legal.PAGES[(l, k)][0]
        page = LEGAL_PAGE.format(
            lang=lang, title=html.escape(title), desc=html.escape(desc), base=base, site_url=site_url,
            og_locale='es_US' if lang == 'es' else 'en_US', og_image='og-home-es.png' if lang == 'es' else 'og-home.png',
            ld=structured_data(site_url, site_url + path, title, desc, lang, 'legal'),
            canonical=site_url + path, en_url=site_url + legal.PAGES[('en', kind)][0], es_url=site_url + legal.PAGES[('es', kind)][0],
            skip=lab['skip'], home=base + root, pro=base + root + 'pro/', other_url=base + legal.PAGES[(other, kind)][0],
            other_code=other, other_lang=lab['other_lang'], updated_label=lab['updated'], updated=legal.UPDATED[lang],
            heading=html.escape(heading), body=fill_contact(body.format(op=legal.OPERATOR, privacy=href('privacy'))),
            operator=legal.OPERATOR, home_label=lab['home'], pro_label=lab['pro'],
            privacy=href('privacy'), terms=href('terms'), privacy_label=lab['privacy'], terms_label=lab['terms'],
            guides=base + ('guides/' if lang == 'en' else 'es/guias/'), guides_label='Home guides' if lang == 'en' else 'Guías para la casa',
            diy=base + ('how-to/' if lang == 'en' else 'es/como-hacer/'), diy_label='DIY fixes' if lang == 'en' else 'Arréglelo usted mismo')
        folder = os.path.join(OUT, path)
        os.makedirs(folder, exist_ok=True)
        open(os.path.join(folder, 'index.html'), 'w', encoding='utf-8').write(page)
        urls.append((site_url + path, site_url + legal.PAGES[('en', kind)][0], site_url + legal.PAGES[('es', kind)][0]))
    return urls


def write_guide_pages(base, site_url):
    """Seasonal home guides (tools/guides.py), English and Spanish, plus an index page per language.
    Static pages in the legal-page style. Returns (url, en_url, es_url) for the sitemap."""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import checks, guides, legal, local, services
    esc = html.escape
    urls = []

    def page(lang, route, title, desc, heading, eyebrow, body, ld, en_route, es_route):
        other = 'es' if lang == 'en' else 'en'
        lab = legal.LABELS[lang]
        root = '' if lang == 'en' else 'es/'
        lp = lambda k, l=lang: base + legal.PAGES[(l, k)][0]
        doc = LEGAL_PAGE.format(
            lang=lang, title=esc(title), desc=esc(desc), base=base, site_url=site_url, canonical=site_url + route,
            en_url=site_url + en_route, es_url=site_url + es_route,
            og_locale='es_US' if lang == 'es' else 'en_US', og_image='og-home-es.png' if lang == 'es' else 'og-home.png', ld=ld,
            skip=lab['skip'], home=base + root, pro=base + root + 'pro/', other_url=base + (es_route if lang == 'en' else en_route),
            other_code=other, other_lang=lab['other_lang'], updated_label=eyebrow[0], updated=eyebrow[1],
            heading=esc(heading), body=body, operator=legal.OPERATOR, home_label=lab['home'], pro_label=lab['pro'],
            privacy=lp('privacy'), terms=lp('terms'), privacy_label=lab['privacy'], terms_label=lab['terms'],
            guides=base + guides.INDEX[lang]['route'], guides_label=guides.LABELS[lang]['guides'],
            diy=base + guides.HOWTO_INDEX[lang]['route'], diy_label=guides.HOWTO_LABELS[lang]['howto'])
        folder = os.path.join(OUT, route)
        os.makedirs(folder, exist_ok=True)
        open(os.path.join(folder, 'index.html'), 'w', encoding='utf-8').write(doc)
        urls.append((site_url + route, site_url + en_route, site_url + es_route))

    for lang in ('en', 'es'):
        L = guides.LABELS[lang]
        idx = guides.INDEX[lang]
        home_url = site_url + ('' if lang == 'en' else 'es/')
        for g in guides.GUIDES:
            G = g[lang]
            url = site_url + G['route']
            used = []
            def cite(key):
                if key not in used:
                    used.append(key)
                return f' <a class="cite" href="#src-{used.index(key) + 1}">[{used.index(key) + 1}]</a>'
            body = [f'<p class="lede">{esc(G["lede"])}{cite(g["lede_src"]) if g.get("lede_src") else ""}</p>']
            for h2, items in G['sections']:
                body.append(f'<h2>{esc(h2)}</h2>\n<ul>' + ''.join(f'<li>{esc(t)}{cite(k)}</li>' for t, k in items) + '</ul>')
            if g.get('see'):
                body.append(f'<p><a href="{base}{g["see"][lang][0]}">{esc(g["see"][lang][1])}</a></p>')
            for v in services.SERVICES:
                if v['job'] == g['job']:
                    body.append(f'<p><a href="{base}{v[lang]["route"]}">{esc(v[lang]["title"])} →</a></p>')
            body.append(f'<h2>{esc(L["faq"])}</h2>' + ''.join(f'<h3>{esc(q)}</h3>\n<p>{esc(a)}</p>' for q, a in G['faq']))
            body.append(f'<div class="cta"><p>{esc(G["cta"])}</p><a href="{base}{"" if lang == "en" else "es/"}?job={g["job"]}">{esc(G["cta_btn"])}</a></div>')
            body.append(f'<h2>{esc(L["sources"])}</h2>\n<ol class="srcs">' + ''.join(
                f'<li id="src-{i + 1}"><a href="{esc(guides.SOURCES[k][1])}" rel="noopener nofollow">{esc(guides.SOURCES[k][0])}</a></li>' for i, k in enumerate(used)) + '</ol>')
            body.append(f'<p class="note">{esc(L["note"])}</p>')
            org = {'@id': site_url + '#business'}
            ld = structured_data(site_url, url, G['title'], G['desc'], lang, 'guide', extra=[
                {'@type': 'Article', '@id': url + '#article', 'headline': G['title'], 'description': G['desc'],
                 'inLanguage': 'es-US' if lang == 'es' else 'en-US', 'datePublished': guides.PUBLISHED, 'dateModified': guides.PUBLISHED,
                 'author': org, 'publisher': org, 'mainEntityOfPage': {'@id': url}, 'image': site_url + ('assets/og-home-es.png' if lang == 'es' else 'assets/og-home.png'),
                 'about': g['season']['en'] + ' home maintenance in Dallas-Fort Worth',
                 'citation': [guides.SOURCES[k][1] for k in used]},
                breadcrumb(url, [('Downstreet', home_url), (L['guides'], site_url + idx['route']), (G['title'], url)])],
                page_type='FAQPage', page_extra={'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in G['faq']]})
            page(lang, G['route'], G['title'] + ' · Downstreet', G['desc'], G['title'], (L['season'], g['season'][lang] + ' · ' + L['updated'] + ' ' + guides.UPDATED[lang]),
                 '\n'.join(body), ld, g['en']['route'], g['es']['route'])
        items = ''.join(f'<li><span class="cite">{esc(g["season"][lang])}</span><br><a href="{base}{g[lang]["route"]}">{esc(g[lang]["title"])}</a><p>{esc(g[lang]["desc"])}</p></li>' for g in guides.GUIDES)
        iurl = site_url + idx['route']
        ld = structured_data(site_url, iurl, idx['title'], idx['desc'], lang, 'guides', page_type='CollectionPage', extra=[
            breadcrumb(iurl, [('Downstreet', home_url), (L['guides'], iurl)]),
            {'@type': 'ItemList', '@id': iurl + '#list', 'itemListElement': [
                {'@type': 'ListItem', 'position': i + 1, 'url': site_url + g[lang]['route'], 'name': g[lang]['title']} for i, g in enumerate(guides.GUIDES)]}])
        page(lang, idx['route'], idx['title'], idx['desc'], idx['heading'], (L['updated'], guides.UPDATED[lang]),
             f'<p class="lede">{esc(idx["lede"])}</p>\n<ul class="glist">{items}</ul>\n<p><a href="{base}{guides.HOWTO_INDEX[lang]["route"]}">{esc(guides.HOWTO_LABELS[lang]["howto"])} →</a> · <a href="{base}{local.INDEX[lang]["route"]}">{esc(local.LABELS[lang]["local"])} →</a></p>',
             ld, guides.INDEX['en']['route'], guides.INDEX['es']['route'])

        # DIY how-tos
        HL = guides.HOWTO_LABELS[lang]
        hidx = guides.HOWTO_INDEX[lang]
        aff = guides.AFFILIATE
        store, tag = aff['store'], (aff.get('tag') or '').strip()
        rel = 'sponsored nofollow noopener' if tag else 'nofollow noopener'

        def store_url(q):
            u = guides.STORE_SEARCH[store].format(q=quote_plus(q))
            return u + ('&tag=' + quote_plus(tag) if tag and store == 'amazon' else '')

        for h in guides.HOWTOS:
            H = h[lang]
            url = site_url + H['route']
            used = []
            def cite(key):
                if key not in used:
                    used.append(key)
                return f' <a class="cite" href="#src-{used.index(key) + 1}">[{used.index(key) + 1}]</a>'
            body = [f'<p class="lede">{esc(H["lede"])}{cite(H["lede_src"]) if H.get("lede_src") else ""}</p>']
            disc = guides.DISCLOSURE.get(store, {}).get(lang, '') if tag else ''
            body.append(f'<h2>{esc(HL["need"])}</h2>' + (f'\n<p class="note">{esc(disc)}</p>' if disc else '') + '\n<ul>' + ''.join(
                f'<li><a href="{esc(store_url(q))}" rel="{rel}" target="_blank">{esc(label)}</a></li>' for label, q in H['need']) + '</ul>')
            steps = []
            for h2, kind, items in H['sections']:
                tagname = 'ol' if kind == 'ol' else 'ul'
                body.append(f'<h2>{esc(h2)}</h2>\n<{tagname}>' + ''.join(f'<li>{esc(t)}{cite(k)}</li>' for t, k in items) + f'</{tagname}>')
                if kind == 'ol':
                    steps.append({'@type': 'HowToSection', 'name': h2, 'itemListElement': [
                        {'@type': 'HowToStep', 'position': i + 1, 'text': t} for i, (t, k) in enumerate(items)]})
            pro = ([guides.PLUMB_NOTE[lang]] if h.get('plumbing') else []) + ([guides.ELEC_NOTE[lang]] if h.get('electrical') else []) + list(H['pro'])
            body.append(f'<h2>{esc(HL["pro"])}</h2>\n<ul>' + ''.join(f'<li>{esc(t)}{cite(k)}</li>' for t, k in pro) + '</ul>')
            if h.get('see'):
                body.append(f'<p><a href="{base}{h["see"][lang][0]}">{esc(h["see"][lang][1])}</a></p>')
            for v in services.SERVICES:
                if h['job'] and v['job'] == h['job']:
                    body.append(f'<p><a href="{base}{v[lang]["route"]}">{esc(v[lang]["title"])} →</a></p>')
            body.append(f'<h2>{esc(L["faq"])}</h2>' + ''.join(f'<h3>{esc(q)}</h3>\n<p>{esc(a)}</p>' for q, a in H['faq']))
            job = ('?job=' + h['job']) if h['job'] else ''
            body.append(f'<div class="cta"><p>{esc(H["cta"])}</p><a href="{base}{"" if lang == "en" else "es/"}{job}">{esc(H["cta_btn"])}</a></div>')
            body.append(f'<h2>{esc(L["sources"])}</h2>\n<ol class="srcs">' + ''.join(
                f'<li id="src-{i + 1}"><a href="{esc(guides.SOURCES[k][1])}" rel="noopener nofollow">{esc(guides.SOURCES[k][0])}</a></li>' for i, k in enumerate(used)) + '</ol>')
            body.append(f'<p class="note">{esc(L["note"])}</p>')
            org = {'@id': site_url + '#business'}
            ld = structured_data(site_url, url, H['title'], H['desc'], lang, 'howto', extra=[
                {'@type': 'HowTo', '@id': url + '#howto', 'name': H['title'], 'description': H['desc'],
                 'inLanguage': 'es-US' if lang == 'es' else 'en-US', 'datePublished': guides.PUBLISHED,
                 'author': org, 'publisher': org, 'mainEntityOfPage': {'@id': url},
                 'image': site_url + ('assets/og-home-es.png' if lang == 'es' else 'assets/og-home.png'),
                 'supply': [{'@type': 'HowToSupply', 'name': label} for label, q in H['need']],
                 'step': steps, 'citation': [guides.SOURCES[k][1] for k in used]},
                breadcrumb(url, [('Downstreet', home_url), (HL['howto'], site_url + hidx['route']), (H['title'], url)])],
                page_type='FAQPage', page_extra={'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in H['faq']]})
            page(lang, H['route'], H['title'] + ' · Downstreet', H['desc'], H['title'], (L['updated'], guides.UPDATED[lang]),
                 '\n'.join(body), ld, h['en']['route'], h['es']['route'])
        hitems = ''.join(f'<li><a href="{base}{h[lang]["route"]}">{esc(h[lang]["title"])}</a><p>{esc(h[lang]["desc"])}</p></li>' for h in guides.HOWTOS)
        hurl = site_url + hidx['route']
        ld = structured_data(site_url, hurl, hidx['title'], hidx['desc'], lang, 'howtos', page_type='CollectionPage', extra=[
            breadcrumb(hurl, [('Downstreet', home_url), (HL['howto'], hurl)]),
            {'@type': 'ItemList', '@id': hurl + '#list', 'itemListElement': [
                {'@type': 'ListItem', 'position': i + 1, 'url': site_url + h[lang]['route'], 'name': h[lang]['title']} for i, h in enumerate(guides.HOWTOS)]}])
        page(lang, hidx['route'], hidx['title'], hidx['desc'], hidx['heading'], (L['updated'], guides.UPDATED[lang]),
             f'<p class="lede">{esc(hidx["lede"])}</p>\n<ul class="glist">{hitems}</ul>\n<p><a href="{base}{idx["route"]}">{esc(L["guides"])} →</a> · <a href="{base}{local.INDEX[lang]["route"]}">{esc(local.LABELS[lang]["local"])} →</a></p>',
             ld, guides.HOWTO_INDEX['en']['route'], guides.HOWTO_INDEX['es']['route'])

        # How we check pros (tools/checks.py)
        C = checks.PAGE[lang]
        url = site_url + C['route']
        used = []
        def cite(key):
            if key not in used:
                used.append(key)
            return f' <a class="cite" href="#src-{used.index(key) + 1}">[{used.index(key) + 1}]</a>'
        body = [f'<p class="lede">{esc(C["lede"])}</p>',
                '<ol class="checks">' + ''.join(f'<li><h2>{esc(h)}</h2><p>{esc(t)}</p></li>' for h, t in C['steps']) + '</ol>']
        for h2, items in C['sections']:
            body.append(f'<h2>{esc(h2)}</h2>\n<ul>' + ''.join(f'<li>{esc(t)}{cite(k) if k else ""}</li>' for t, k in items) + '</ul>')
        body.append(f'<div class="cta"><p>{esc(C["cta"])}</p><a href="{base}{"" if lang == "en" else "es/"}">{esc(C["cta_btn"])}</a></div>')
        body.append(f'<h2>{esc(L["sources"])}</h2>\n<ol class="srcs">' + ''.join(
            f'<li id="src-{i + 1}"><a href="{esc(checks.SOURCES[k][1])}" rel="noopener nofollow">{esc(checks.SOURCES[k][0])}</a></li>' for i, k in enumerate(used)) + '</ol>')
        ld = structured_data(site_url, url, C['title'], C['desc'], lang, 'checks', extra=[
            breadcrumb(url, [('Downstreet', home_url), (C['heading'], url)])])
        page(lang, C['route'], C['title'], C['desc'], C['heading'], (L['updated'], checks.UPDATED[lang]),
             '\n'.join(body), ld, checks.PAGE['en']['route'], checks.PAGE['es']['route'])

        # Local service pages: one trade in one city (tools/local.py)
        LL = local.LABELS[lang]
        lidx = local.INDEX[lang]
        S = {**guides.SOURCES, **local.SOURCES}
        cities_ld = {}
        for e in local.LOCAL:
            E = e[lang]
            url = site_url + E['route']
            used = []
            def cite(key):
                if key not in used:
                    used.append(key)
                return f' <a class="cite" href="#src-{used.index(key) + 1}">[{used.index(key) + 1}]</a>'
            body = [f'<p class="lede">{esc(E["lede"])}{cite(e["lede_src"])}</p>']
            cost = local.COSTS.get(e['trade'], {}).get(lang)
            for h2, items in ([cost] if cost else []) + E['sections']:
                body.append(f'<h2>{esc(h2)}</h2>\n<ul>' + ''.join(f'<li>{esc(t)}{cite(k) if k else ""}</li>' for t, k in items) + '</ul>')
            others = [o for o in local.LOCAL if o is not e and (o['city'] == e['city'] or o['trade'] == e['trade'])]
            links = [(s_[lang]['route'], s_[lang]['title']) for s_ in services.SERVICES if s_['key'] == e['trade']] + [(o[lang]['route'], o[lang]['title']) for o in others]
            if links:
                body.append(f'<h2>{esc(LL["links"])}</h2>\n<ul>' + ''.join(f'<li><a href="{base}{r}">{esc(t)}</a></li>' for r, t in links) + '</ul>')
            body.append(f'<h2>{esc(L["faq"])}</h2>' + ''.join(f'<h3>{esc(q)}</h3>\n<p>{esc(a)}</p>' for q, a in E['faq']))
            body.append(f'<div class="cta"><p>{esc(E["cta"])}</p><a href="{base}{"" if lang == "en" else "es/"}?job={e["job"]}">{esc(E["cta_btn"])}</a></div>')
            body.append(f'<h2>{esc(L["sources"])}</h2>\n<ol class="srcs">' + ''.join(
                f'<li id="src-{i + 1}"><a href="{esc(S[k][1])}" rel="noopener nofollow">{esc(S[k][0])}</a></li>' for i, k in enumerate(used)) + '</ol>')
            body.append(f'<p class="note">{esc(L["note"])}</p>')
            org = {'@id': site_url + '#business'}
            ld = structured_data(site_url, url, E['title'], E['desc'], lang, 'local', extra=[
                {'@type': 'Service', '@id': url + '#service', 'name': E['title'], 'description': E['desc'],
                 'serviceType': e['job'].replace('-', ' '), 'provider': org,
                 'areaServed': {'@type': 'City', 'name': e['city'] + ', TX'}, 'url': url},
                breadcrumb(url, [('Downstreet', home_url), (LL['local'], site_url + lidx['route']), (E['title'], url)])],
                page_type='FAQPage', page_extra={'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in E['faq']],
                                                 'citation': [S[k][1] for k in used]})
            page(lang, E['route'], E['title'] + ' · Downstreet', E['desc'], E['title'], (LL['city'], e['city'] + ' · ' + L['updated'] + ' ' + (local.UPDATED if cost else guides.UPDATED)[lang]),
                 '\n'.join(body), ld, e['en']['route'], e['es']['route'])
        litems = ''.join(f'<li><span class="cite">{esc(e["city"])}</span><br><a href="{base}{e[lang]["route"]}">{esc(e[lang]["title"])}</a><p>{esc(e[lang]["desc"])}</p></li>' for e in local.LOCAL)
        lurl = site_url + lidx['route']
        ld = structured_data(site_url, lurl, lidx['title'], lidx['desc'], lang, 'locals', page_type='CollectionPage', extra=[
            breadcrumb(lurl, [('Downstreet', home_url), (LL['local'], lurl)]),
            {'@type': 'ItemList', '@id': lurl + '#list', 'itemListElement': [
                {'@type': 'ListItem', 'position': i + 1, 'url': site_url + e[lang]['route'], 'name': e[lang]['title']} for i, e in enumerate(local.LOCAL)]}])
        page(lang, lidx['route'], lidx['title'], lidx['desc'], lidx['heading'], (L['updated'], guides.UPDATED[lang]),
             f'<p class="lede">{esc(lidx["lede"])}</p>\n<ul class="glist">{litems}</ul>\n<h2>{esc(services.COMMON[lang]["index"])}</h2>\n<ul class="glist">' + ''.join(f'<li><a href="{base}{v[lang]["route"]}">{esc(v[lang]["title"])}</a><p>{esc(v[lang]["desc"])}</p></li>' for v in services.SERVICES) + f'</ul>\n<p><a href="{base}{idx["route"]}">{esc(L["guides"])} →</a> · <a href="{base}{hidx["route"]}">{esc(HL["howto"])} →</a></p>',
             ld, local.INDEX['en']['route'], local.INDEX['es']['route'])

        # Homeowner service pages: one per trade (tools/services.py)
        SC = services.COMMON[lang]
        tdata = json.load(open(os.path.join(SRC, 'trades.json'), encoding='utf-8'))
        cdata = json.load(open(os.path.join(SRC, 'cities.json'), encoding='utf-8'))
        svc_index = site_url + ('services/' if lang == 'en' else 'es/servicios/')
        for v in services.SERVICES:
            V = v[lang]
            url = site_url + V['route']
            used = []
            def cite(key):
                if key not in used:
                    used.append(key)
                return f' <a class="cite" href="#src-{used.index(key) + 1}">[{used.index(key) + 1}]</a>'
            body = [f'<p class="lede">{esc(V["lede"])}</p>']
            body.append(f'<h2>{esc(SC["asks"])}</h2>\n<ul>' + ''.join(f'<li>{esc(a)}</li>' for a in tdata[v['key']]['asks'][lang]) + '</ul>')
            body.append(f'<h2>{esc(SC["how"])}</h2>\n<ol>' + ''.join(f'<li>{esc(t)}</li>' for t in SC['steps']) + '</ol>'
                        f'\n<p>{esc(SC["new"])} <a href="{base}{checks.PAGE[lang]["route"]}">{esc(SC["checks"])}</a>.</p>')
            body.append(f'<h2>{esc(SC["before"])}</h2>\n<ul>' + ''.join(f'<li>{esc(t)}{cite(k)}</li>' for t, k in V['before']) + '</ul>')
            cost = local.COSTS.get(v['key'], {}).get(lang)
            if cost:
                body.append(f'<h2>{esc(cost[0])}</h2>\n<ul>' + ''.join(f'<li>{esc(t)}{cite(k) if k else ""}</li>' for t, k in cost[1]) + '</ul>')
            lp = {e['city']: e for e in local.LOCAL if e['trade'] == v['key']}
            body.append(f'<h2>{esc(SC["cities"])}</h2>\n<p class="clist">' + ', '.join(
                (f'<a href="{base}{lp[c["city"]][lang]["route"]}">{esc(c["city"])}</a>' if c['city'] in lp else esc(c['city'])) for c in cdata) + '</p>')
            more = [(g[lang]['route'], g[lang]['title']) for g in guides.GUIDES if g['job'] == v['job']]
            more += [(h[lang]['route'], h[lang]['title']) for h in guides.HOWTOS if h['job'] == v['job']]
            more += [(e[lang]['route'], e[lang]['title']) for e in lp.values()]
            for en_r, es_r in v.get('extra', []):
                r = en_r if lang == 'en' else es_r
                t = next((g[lang]['title'] for g in guides.GUIDES if g[lang]['route'] == r), None)
                if t and (r, t) not in more:
                    more.append((r, t))
            if more:
                body.append(f'<h2>{esc(SC["more"])}</h2>\n<ul>' + ''.join(f'<li><a href="{base}{r}">{esc(t)}</a></li>' for r, t in more) + '</ul>')
            faq = list(V['faq']) + [SC['faq_how']]
            body.append(f'<h2>{esc(L["faq"])}</h2>' + ''.join(f'<h3>{esc(q)}</h3>\n<p>{esc(a)}</p>' for q, a in faq))
            body.append(f'<div class="cta"><p>{esc(SC["cta"])}</p><a href="{base}{"" if lang == "en" else "es/"}?job={v["job"]}">{esc(SC["cta_btn"])}</a></div>')
            body.append(f'<h2>{esc(L["sources"])}</h2>\n<ol class="srcs">' + ''.join(
                f'<li id="src-{i + 1}"><a href="{esc(S[k][1])}" rel="noopener nofollow">{esc(S[k][0])}</a></li>' for i, k in enumerate(used)) + '</ol>')
            body.append(f'<p class="note">{esc(L["note"])}</p>')
            org = {'@id': site_url + '#business'}
            ld = structured_data(site_url, url, V['title'], V['desc'], lang, 'service', extra=[
                {'@type': 'Service', '@id': url + '#service', 'name': V['title'], 'description': V['desc'],
                 'serviceType': v['job'].replace('-', ' '), 'provider': org, 'url': url,
                 'areaServed': [{'@type': 'City', 'name': c['city'] + ', TX'} for c in cdata]},
                breadcrumb(url, [('Downstreet', home_url), (SC['index'], svc_index), (V['title'], url)])],
                page_type='FAQPage', page_extra={'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq]})
            page(lang, V['route'], V['title'] + ' · Downstreet', V['desc'], V['title'], (L['updated'], services.UPDATED[lang]),
                 '\n'.join(body), ld, v['en']['route'], v['es']['route'])
    return urls


def vhash(path):
    return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:10]


def serve(directory):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k):
            super().__init__(*a, directory=directory, **k)

        def log_message(self, *a):
            pass
    srv = socketserver.TCPServer(('127.0.0.1', 0), Quiet)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def speed_pass(base):
    """Every page in docs/: our own fonts instead of Google Fonts, plus the stand-in font."""
    for folder, _, files in os.walk(OUT):
        for n in files:
            if n.endswith('.html'):
                fp = os.path.join(folder, n)
                old = open(fp, encoding='utf-8').read()
                new = fast_fonts(old, base)
                if new != old:
                    open(fp, 'w', encoding='utf-8').write(new)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site-url', default='https://downstreetleads.com',
                    help='the address the site will live at, without a trailing slash')
    ap.add_argument('--no-prerender', action='store_true')
    ap.add_argument('--heads-only', action='store_true',
                    help='rewrite only the <head> of pages already in docs/ (plus sitemap, robots and legal pages); '
                         'keeps the saved page text and the site bundles, so it works without Playwright')
    args = ap.parse_args()
    if args.heads_only:
        args.no_prerender = True

    add_trade_pages()
    site_url = args.site_url.rstrip('/') + '/'
    base = urlparse(site_url).path or '/'
    if not base.endswith('/'):
        base += '/'

    os.makedirs(os.path.join(OUT, 'assets'), exist_ok=True)
    if not args.heads_only:
        open(os.path.join(OUT, 'assets', 'runtime.js'), 'w', encoding='utf-8').write(minify_js(open(os.path.join(SRC, 'runtime.js'), encoding='utf-8').read()))
        sys.path.insert(0, os.path.join(ROOT, 'tools', 'house3d'))
        import export3d
        h3 = os.path.join(OUT, 'assets', 'house3d.js')
        export3d.write(h3)
        small = minify_js(open(h3, encoding='utf-8').read())
        open(h3, 'w', encoding='utf-8').write(small)
    os.makedirs(os.path.join(OUT, 'assets', 'fonts'), exist_ok=True)
    for n in FONT_FILES:
        shutil.copy(os.path.join(SRC, 'fonts', n), os.path.join(OUT, 'assets', 'fonts', n))
    config_path = os.path.join(OUT, 'assets', 'config.js')
    if not os.path.exists(config_path):
        open(config_path, 'w').write(
            '// Paste the web app URL of the Google Apps Script (see apps-script/README.md) between the quotes.\n'
            '// Until then, the forms work on the page but submissions are not saved anywhere.\n'
            "window.DS_CONFIG = { submitUrl: '', metaPixelId: '', ga4Id: '' };\n")
    open(os.path.join(OUT, 'assets', 'icon-home.svg'), 'w').write(ICON_HOME)
    open(os.path.join(OUT, 'assets', 'icon-pro.svg'), 'w').write(ICON_PRO)
    open(os.path.join(OUT, '.nojekyll'), 'w').write('')
    open(os.path.join(OUT, '404.html'), 'w').write(NOT_FOUND.format(base=base))

    written = []   # (site, page_id, file path, url)
    for site in SITES:
        lang_root = '' if site['lang'] == 'en' else site['lang'] + '/'
        links = {'DownstreetIsoWebsite.dc.html': base + lang_root, 'DownstreetProSite.dc.html': base + lang_root + 'pro/',
                 'privacy.html': base + ('privacy/' if site['lang'] == 'en' else 'es/privacidad/'),
                 'terms.html': base + ('terms/' if site['lang'] == 'en' else 'es/terminos/')}
        helmet, template, code = read_source(os.path.join(SRC, site['source']), links)
        site_base = base + site['path']
        routes = {pid: route for pid, route, _, _ in site['pages']}
        titles = {pid: title for pid, _, title, _ in site['pages']}
        pair = SITE_BY_ID[site['pair']]
        alt = {'base': base + pair['path'], 'routes': {pid: route for pid, route, _, _ in pair['pages']}}
        bundle = ('/* Built by tools/build.py from src/%s. Edit the source, then rebuild. */\n'
                  '(function () {\n'
                  'var TEMPLATE = %s;\n'
                  '%s\n'
                  'DC.mount({ template: TEMPLATE, factory: factory, routes: %s, titles: %s, alt: %s });\n'
                  '})();\n') % (site['source'], json.dumps(template, ensure_ascii=False, separators=(',', ':')),
                                minify_js('var factory = function (DCLogic) {\n' + code.strip().replace('__TRADES__', json.dumps({k: {x: v[x] for x in ('ic', 'ex', 'asks', 'route', 'about', 'local')} for k, v in trades_for(site).items()}, ensure_ascii=False) if site['id'].startswith('pro') else '{}').replace('__CITIES__', json.dumps(city_facts(site['lang'], base), ensure_ascii=False)).replace('__HOUSE3D__', base + 'assets/house3d.js?v=' + vhash(os.path.join(OUT, 'assets', 'house3d.js'))) + '\nreturn Component;\n};'), json.dumps(routes), json.dumps(titles, ensure_ascii=False), json.dumps(alt))
        bundle_path = os.path.join(OUT, 'assets', site['id'] + '.js')
        if args.heads_only:
            # keep the saved bundle, but give it this build's page titles (the runtime sets document.title from them)
            saved = open(bundle_path, encoding='utf-8').read()
            m = re.search(r'(DC\.mount\(\{ template: TEMPLATE, factory: factory, routes: .*?, titles: )(\{.*?\})(, alt: )', saved)
            bundle = saved[:m.start(2)] + json.dumps(titles, ensure_ascii=False) + saved[m.end(2):]
        open(bundle_path, 'w', encoding='utf-8').write(fast_fonts(bundle, base))
        for pid, route, title, desc in site['pages']:
            url = site_url + site['path'] + route
            robots = '<meta name="robots" content="noindex">\n' if pid in site.get('noindex', ()) else ''
            alt_url = site_url + pair['path'] + alt['routes'].get(pid, '')
            en_url, es_url = (url, alt_url) if site['lang'] == 'en' else (alt_url, url)
            alternates = (f'<link rel="alternate" hreflang="en" href="{en_url}">\n'
                          f'<link rel="alternate" hreflang="es" href="{es_url}">\n'
                          f'<link rel="alternate" hreflang="x-default" href="{en_url}">')
            asset = lambda n: vhash(os.path.join(OUT, 'assets', n))
            page = PAGE.format(v_config=asset('config.js'), v_morph=asset('morphdom.min.js'), v_runtime=asset('runtime.js'), v_site=asset(site['id'] + '.js'), noscript=('Active JavaScript para usar los formularios y las calculadoras de este sitio.' if site['lang'] == 'es' else 'Turn on JavaScript to use the forms and calculators on this site.'), lang=site['lang'], alternates=alternates, og_locale='es_US' if site['lang'] == 'es' else 'en_US', site_base=site_base, base=base, title=html.escape(title), desc=html.escape(desc),
                               robots=robots, canonical=url, favicon=site['favicon'], favicon_png=site['favicon'].replace('.svg', '-48.png'), touch_icon='assets/touch-' + site['id'] + '.png',
                               theme_color=site['theme_color'], site_url=site_url, og_image=site['og_image'],
                               helmet=helmet, prerendered='', site_id=site['id'],
                               og_alt=html.escape(OG_ALT[site['id']]), og_site='Downstreet Pro' if site['id'].startswith('pro') else 'Downstreet',
                               og_locale_alt='en_US' if site['lang'] == 'es' else 'es_US',
                               ld=structured_data(site_url, url, title, desc, site['lang'], site['id'].split('-')[0] + '-' + pid,
                                                  pid in site.get('noindex', ()), **page_ld(site, pid, url, title, desc, site_url)))
            folder = os.path.join(OUT, site['path'], route)
            os.makedirs(folder, exist_ok=True)
            fp = os.path.join(folder, 'index.html')
            if args.heads_only:
                old = open(fp, encoding='utf-8').read()
                new_head = page[page.index('<head>'):page.index('</head>')]
                tail = re.sub(r'assets/%s\.js\?v=[0-9a-f]+' % re.escape(site['id']), 'assets/%s.js?v=%s' % (site['id'], asset(site['id'] + '.js')),
                              old[old.index('</head>'):])
                page = old[:old.index('<head>')] + new_head + tail
            open(fp, 'w', encoding='utf-8').write(page)
            written.append((site, pid, fp, url, en_url, es_url))

    today = date.today().isoformat()
    urls = [(u, en, es) for s, pid, fp, u, en, es in written if pid not in s.get('noindex', ())]
    urls += write_legal_pages(base, site_url)
    urls += write_guide_pages(base, site_url)
    alt = lambda en, es: (f'<xhtml:link rel="alternate" hreflang="en" href="{en}"/>'
                          f'<xhtml:link rel="alternate" hreflang="es" href="{es}"/>'
                          f'<xhtml:link rel="alternate" hreflang="x-default" href="{en}"/>')
    open(os.path.join(OUT, 'sitemap.xml'), 'w').write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
        'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
        + ''.join(f'<url><loc>{u}</loc><lastmod>{today}</lastmod>{alt(en, es)}</url>\n' for u, en, es in urls) + '</urlset>\n')
    open(os.path.join(OUT, 'robots.txt'), 'w').write(f'User-agent: *\nAllow: /\nSitemap: {site_url}sitemap.xml\n')

    speed_pass(base)
    if args.no_prerender:
        print('built without prerendering')
        return

    from playwright.sync_api import sync_playwright
    # Serve docs/ at the same path it will have online, so every link resolves.
    tmp = tempfile.mkdtemp()
    target = os.path.join(tmp, base.strip('/')) if base != '/' else tmp
    if base != '/':
        os.makedirs(os.path.dirname(target), exist_ok=True)
        os.symlink(OUT, target)
    srv = serve(tmp if base != '/' else OUT)
    local = f'http://127.0.0.1:{srv.server_address[1]}'
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        ctx = browser.new_context(viewport={'width': 1440, 'height': 900}, color_scheme='light', reduced_motion='no-preference')
        ctx.add_init_script('window.DS_NO3D = true')   # saved pages keep the flat drawing until the 3D one loads
        page = ctx.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        for site, pid, fp, url, *_ in written:
            page.goto(local + base + site['path'] + dict((p[0], p[1]) for p in site['pages'])[pid])
            page.wait_for_function("document.documentElement.getAttribute('data-ready') === '1'", timeout=15000)
            inner = page.evaluate("document.getElementById('app').innerHTML")
            doc = open(fp, encoding='utf-8').read().replace('<div id="app"></div>', '<div id="app">' + inner + '</div>', 1)
            open(fp, 'w', encoding='utf-8').write(doc)
            print(f'  {site["path"] + dict((p[0], p[1]) for p in site["pages"])[pid] or "/":<28} {len(doc) // 1024} KB')
        # share images and home-screen icons
        for site in SITES:
            shot = ctx.new_page()
            shot.set_viewport_size({'width': 1200, 'height': 630})
            shot.goto(local + base + site['path'])
            shot.wait_for_function("document.documentElement.getAttribute('data-ready') === '1'")
            shot.wait_for_timeout(800)
            shot.screenshot(path=os.path.join(OUT, site['og_image']))
            icon = ctx.new_page()
            icon.set_viewport_size({'width': 180, 'height': 180})
            svg = open(os.path.join(OUT, site['favicon'])).read().replace('@media (prefers-color-scheme: dark)', '@media not all')
            icon.set_content('<body style="margin:0;background:%s;display:flex;align-items:center;justify-content:center;height:180px">'
                             '<div style="width:124px;height:124px">%s</div></body>' % ('#3B8CFF' if site['id'].startswith('pro') else '#F5C400', svg.replace('<svg ', '<svg width="124" height="124" ')))
            icon.screenshot(path=os.path.join(OUT, 'assets', 'touch-' + site['id'] + '.png'))
        browser.close()
    srv.shutdown()
    speed_pass(base)
    if errors:
        print('PAGE ERRORS:', *errors, sep='\n  ')
        sys.exit(1)
    print(f'done: {len(written)} pages in docs/, for {site_url}')


if __name__ == '__main__':
    main()
