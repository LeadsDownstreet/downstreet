"""Pro home hero: the before/after slider house (all 30 trades).

python3 tools/house3d/hero.py   rewrites the hero block, its data and its logic in
src/pro.dc.html and src/pro.es.dc.html. Run tools/build.py after.

engine.py draws the house in perspective; scene.py says where every trade sits.
"""
import io, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from engine import Cam, W, H, fmt  # noqa: E402
import scene  # noqa: E402

SRC = os.path.join(HERE, '..', '..', 'src')
CAM = Cam((15.5, 4.2, -25), (13.5, 11, 10), fov=66, shift=(26, -70))

ES_JOBS = {
    'lights': 'Luces en el techo, se ponen en noviembre y se quitan en enero.',
    'handy': 'Arreglos pequeños, trabajos sueltos y listas de pendientes.',
    'paint': 'Pintura interior y exterior, molduras y retoques.',
    'drywall': 'Colocar, encintar, resanar y texturizar.',
    'gutter': 'Limpieza, protectores y canaletas nuevas sin uniones.',
    'pressure': 'Banquetas, entradas, paredes exteriores y cercas.',
    'appliance': 'Lavadoras, secadoras, refrigeradores y estufas.',
    'floor': 'Madera, loseta, vinil y alfombra.',
    'epoxy': 'Pisos de cochera y taller que brillan.',
    'cabinets': 'Gabinetes nuevos, cambio de frentes, cuarzo y granito.',
    'doors': 'Ventanas con corrientes de aire, puertas de entrada y de patio.',
    'fence': 'Reparaciones por tormenta y cercas nuevas de cedro o hierro.',
    'deck': 'Terrazas nuevas, reconstrucción y sellador.',
    'insul': 'Aislamiento de ático y paredes que baja el recibo.',
    'land': 'Pasto, jardineras, árboles y limpieza de temporada.',
    'chim': 'Limpieza, tapas, coronas agrietadas e insertos de gas.',
    'gen': 'Instalación y servicio de generadores para toda la casa.',
    'water': 'Suavizadores, filtros y sistemas para toda la casa.',
    'smart': 'Cámaras, timbres con video y cerraduras inteligentes.',
    'kitchen': 'Remodelaciones completas de cocina, del diseño al azulejo.',
    'bath': 'Cambio de tina a regadera, azulejo y baños completos.',
    'basement': 'Acabado de sótanos, ventanas de escape y reparaciones.',
    'addition': 'Cuartos nuevos, segundos pisos y remodelaciones grandes.',
    'roof': 'Goteras, daños por tormenta o granizo y techos nuevos.',
    'siding': 'Abolladuras por granizo, madera podrida y revestimiento nuevo.',
    'found': 'Grietas, hundimientos, drenaje y pilotes.',
    'concrete': 'Entradas agrietadas, banquetas y patios nuevos.',
    'mason': 'Ladrillo, piedra, escalones y reparación de estuco.',
    'solar': 'Instalación de paneles, baterías de respaldo y reparaciones.',
    'septic': 'Líneas de drenaje, registros y servicio de fosas sépticas.',
}

TEXT = {
    'en': dict(svg='A house in the Downstreet logo style, open on the right. Point at or tap any part to see its trade, drag the blue handle to open more or less of it, and zoom in to look around.',
               eye='POINT AT THE HOUSE', count='30 TRADES', title='Find your trade', jobs='Hover or tap any part, or step through all 30.',
               cta='Get these jobs', prev='Previous trade', next='Next trade', out='OUTSIDE', inn='INSIDE', full='Full screen', exit='Exit full screen', zin='Zoom in', zout='Zoom out', reset='Reset view'),
    'es': dict(svg='Una casa con el estilo del logo de Downstreet, abierta a la derecha. Señale o toque cualquier parte para ver su oficio, arrastre la manija azul para abrir más o menos y acerque la vista para recorrerla.',
               eye='SEÑALE LA CASA', count='30 OFICIOS', title='Encuentre su oficio', jobs='Pase el cursor o toque cualquier parte, o recorra los 30.',
               cta='Quiero estos trabajos', prev='Oficio anterior', next='Oficio siguiente', out='AFUERA', inn='ADENTRO', full='Pantalla completa', exit='Salir de pantalla completa', zin='Acercar', zout='Alejar', reset='Restablecer vista'),
}

CSS = ('.ds .hx .hs{cursor:pointer;outline:none;transition:filter .18s ease}.ds .hx .deco{transition:filter .18s ease}'
       '.ds .hx.picking .hs:not(.on),.ds .hx.picking .deco{filter:brightness(.42) saturate(.75)}'
       '.ds .hx .hs.on{filter:drop-shadow(0 0 2px #3B8CFF) drop-shadow(0 0 9px rgba(59,140,255,.85))}'
       '.ds .hx-nav:hover{border-color:#3B8CFF !important;color:#3B8CFF !important}'
       '.ds .hx:fullscreen,.ds .hx.hx-max{border-radius:0 !important;border:0 !important;display:flex;flex-direction:column;justify-content:center;width:100vw;height:100vh;box-sizing:border-box}'
       '.ds .hx.hx-max{position:fixed !important;inset:0;z-index:1000}'
       '.ds .hx:fullscreen svg.house,.ds .hx.hx-max svg.house{height:100% !important}'
       '.ds .hx:fullscreen .hx-bar,.ds .hx.hx-max .hx-bar{position:absolute !important;left:12px !important;right:12px !important;bottom:12px !important;margin:0 !important;max-width:900px;margin-inline:auto !important}'
       '@keyframes hxPopA{0%{transform:scale(1);box-shadow:0 0 0 0 rgba(245,196,0,0)}15%{transform:scale(1.12);box-shadow:0 0 0 3px #F5C400,0 0 18px 4px rgba(245,196,0,.55)}60%{transform:scale(1.06);box-shadow:0 0 0 3px #F5C400,0 0 14px 2px rgba(245,196,0,.4)}100%{transform:scale(1);box-shadow:0 0 0 0 rgba(245,196,0,0)}}'
       '@keyframes hxPopB{0%{transform:scale(1);box-shadow:0 0 0 0 rgba(245,196,0,0)}15%{transform:scale(1.12);box-shadow:0 0 0 3px #F5C400,0 0 18px 4px rgba(245,196,0,.55)}60%{transform:scale(1.06);box-shadow:0 0 0 3px #F5C400,0 0 14px 2px rgba(245,196,0,.4)}100%{transform:scale(1);box-shadow:0 0 0 0 rgba(245,196,0,0)}}'
       '.ds .hx-cta.pop-a{animation:hxPopA 1.2s ease-out}.ds .hx-cta.pop-b{animation:hxPopB 1.2s ease-out}'
       '@media (prefers-reduced-motion: reduce){.ds .hx-cta.pop-a,.ds .hx-cta.pop-b{animation:none;box-shadow:0 0 0 3px #F5C400}}'
       '.ds .hx-fs:hover{border-color:#3B8CFF !important;color:#3B8CFF !important}'
       '@media (max-width: 640px){.ds .hx-bar{position:relative !important;left:auto !important;right:auto !important;bottom:auto !important;margin:-11% 8px 8px;flex-wrap:wrap}.ds .hx-txt{order:-1;flex:1 1 100% !important;padding:2px 4px 4px !important}.ds .hx-cta{margin-left:auto}}\n')


def svg_markup(lang):
    out_layer = scene.render(CAM, 'out')
    in_layer = scene.render(CAM, 'in')
    body = '<g class="layer-out">%s</g><g class="layer-in" clip-path="url(#hx-clip)">%s</g>' % (out_layer, in_layer)
    body = re.sub(r'<g class="hs" data-k="([a-z]+)" tabindex="0" role="button" aria-label="[^"]*">', r'<g class="{{hx.c.\1}}" data-k="\1">', body)
    handle = ('<g class="hx-h" style="cursor: ew-resize"><rect class="hx-hit" x="{{hx.hit}}" y="0" width="{{hx.hitW}}" height="448" fill="transparent"/>'
              '<line class="hx-l" x1="{{hx.sx}}" y1="0" x2="{{hx.sx}}" y2="448" stroke="#3B8CFF" stroke-width="{{hx.lw}}"/>'
              '<circle class="hx-k" cx="{{hx.sx}}" cy="{{hx.ky}}" r="{{hx.kr}}" fill="#3B8CFF"/>'
              '<path class="hx-a" transform="{{hx.arrows}}" d="M311 300 l-5 0 m5 -5 l-5 5 l5 5 M329 300 l5 0 m-5 -5 l5 5 l-5 5" stroke="#0D1012" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>')
    return ('<svg class="house" viewBox="{{hx.vb}}" style="width: 100%%%%; height: auto; display: block; touch-action: {{hx.ta}}; cursor: {{hx.cur}}" role="group" aria-label="%s" '
            'onWheel="{{hx.wheel}}" onPointerOver="{{hx.over}}" onPointerMove="{{hx.move}}" onPointerLeave="{{hx.leave}}" onPointerDown="{{hx.down}}" onPointerUp="{{hx.up}}" onPointerCancel="{{hx.up}}" onClick="{{hx.click}}">'
            '<defs><clipPath id="hx-clip"><rect class="hx-c" x="{{hx.sx}}" y="0" width="{{hx.sw}}" height="%d"/></clipPath></defs>'
            '<rect width="%d" height="%d" fill="#171B1F"/>%s%s</svg>') % (TEXT[lang]['svg'], H, W, H, body, handle)


BTN = 'position: absolute; right: 12px; z-index: 3; width: 40px; height: 40px; border-radius: 999px; border: 1px solid #3A4148; background: rgba(13,16,18,0.85); color: #F5F3EE; cursor: pointer; display: grid; place-items: center; padding: 0'


def hero_block(lang):
    t = TEXT[lang]
    pill = 'position: absolute; top: 14px; pointer-events: none; font-family: Overpass, Inter, sans-serif; font-weight: 800; font-size: 10.5px; letter-spacing: 0.14em; color: #F5F3EE; background: rgba(13,16,18,0.85); border-radius: 999px; padding: 6px 10px'
    nav = 'width: 40px; height: 40px; flex: none; border-radius: 999px; border: 1px solid #3A4148; background: transparent; color: #F5F3EE; font: 600 22px/1 Inter, sans-serif; cursor: pointer; padding: 0 0 3px'
    return ('<div class="hm hx {{hx.cls}}" style="position: relative; border-radius: 26px; overflow: hidden; border: 1px solid #2A3036; background: #171B1F; box-shadow: 0 30px 80px -40px rgba(0,0,0,0.6); user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent">\n'
            + svg_markup(lang) + '\n'
            + '<div style="%s; left: 14px">%s</div><div style="%s; right: 62px">%s</div>\n' % (pill, t['out'], pill, t['inn'])
            + '<button type="button" class="hx-fs" aria-label="{{hx.fsLabel}}" title="{{hx.fsLabel}}" onClick="{{hx.full}}" style="position: absolute; top: 10px; right: 12px; z-index: 3; width: 40px; height: 40px; border-radius: 999px; border: 1px solid #3A4148; background: rgba(13,16,18,0.85); color: #F5F3EE; cursor: pointer; display: grid; place-items: center; padding: 0">'
            + '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{{hx.fsIcon}}"/></svg></button>\n'
            + '<button type="button" class="hx-fs" aria-label="%s" title="%s" onClick="{{hx.zin}}" style="top: 56px; %s"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>\n' % (t['zin'], t['zin'], BTN)
            + '<button type="button" class="hx-fs" aria-label="%s" title="%s" onClick="{{hx.zout}}" style="top: 102px; %s"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button>\n' % (t['zout'], t['zout'], BTN)
            + '<button type="button" class="hx-fs" aria-label="%s" title="%s" onClick="{{hx.reset}}" style="top: 148px; display: {{hx.resetShow}}; %s"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/></svg></button>\n' % (t['reset'], t['reset'], BTN)
            + '<div class="hx-bar" aria-live="polite" style="position: absolute; z-index: 2; left: 12px; right: 12px; bottom: 12px; display: flex; align-items: center; gap: 8px; background: #0D1012; border: 1px solid #3A4148; border-radius: 16px; padding: 8px; color: #F5F3EE">\n'
            + '<button type="button" class="hx-nav" aria-label="%s" onClick="{{hx.prev}}" style="%s">&#8249;</button>\n' % (t['prev'], nav)
            + '<div class="hx-txt" style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; padding: 0 4px">'
            + '<div style="display: flex; align-items: center; gap: 7px; font-family: Overpass, Inter, sans-serif; font-weight: 800; font-size: 10px; letter-spacing: 0.14em; white-space: nowrap"><span style="width: 7px; height: 7px; border-radius: 50%; background: #3B8CFF; flex: none"></span><span>{{hx.grp}}</span><span style="color: #8C887D">{{hx.count}}</span></div>'
            + '<div style="display: flex; align-items: baseline; gap: 8px; min-width: 0; white-space: nowrap; overflow: hidden"><span style="font-family: \'Bricolage Grotesque\', sans-serif; font-weight: 800; font-size: 17px; line-height: 1.15; letter-spacing: -0.01em; flex: none">{{hx.title}}</span><span style="font-size: 13px; color: #A39F94; overflow: hidden; text-overflow: ellipsis; min-width: 0">{{hx.jobs}}</span></div></div>\n'
            + '<button type="button" class="hx-nav" aria-label="%s" onClick="{{hx.next}}" style="%s">&#8250;</button>\n' % (t['next'], nav)
            + '<button type="button" class="hx-cta {{hx.pop}}" onClick="{{hx.claim}}" style="flex: none; display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 14px; border: none; border-radius: 999px; background: #3B8CFF; color: #0D1012; font: 700 13.5px/1 Inter, sans-serif; cursor: pointer; white-space: nowrap">%s <span aria-hidden="true">&#8594;</span></button>\n' % t['cta']
            + '</div>\n</div>')


def boxes():
    """Each trade's box on screen in the open (inside) layer, for the tour to slide the handle."""
    out = {}
    for p in scene.layer('in', CAM.pos[0]):
        if not p.key:
            continue
        pts = []
        for kind, data, st in p.items:
            if kind == 'poly':
                pts += [CAM.proj(q) for q in data[0]]
            elif kind == 'line':
                pts += [CAM.proj(q) for q in data]
            elif kind == 'dot':
                pts.append(CAM.proj(data[0]))
        if pts:
            xs = [max(-50, min(690, x)) for x, y in pts]
            b = out.get(p.key, [9e9, 9e9, -9e9, -9e9])
            out[p.key] = [min(b[0], min(xs)), 0, max(b[2], max(xs)), 0]
    return {k: [round(v[0]), round(v[2])] for k, v in out.items()}


def data_js(lang, groups_names):
    rows = []
    for (k, t, g, j), name in zip(scene.TRADES, groups_names):
        rows.append('  [%s, %s, %s]' % (json.dumps(k), json.dumps(name, ensure_ascii=False), json.dumps(j if lang == 'en' else ES_JOBS[k], ensure_ascii=False)))
    return ('// Hero house: [key, trade, jobs] in tour order, the inside-only trades, and each trade\'s left/right edge\n'
            '// in the open layer (so the tour can slide the handle). Made by tools/house3d/hero.py.\n'
            'var HX = [\n%s\n];\nvar HX_IN = %s;\nvar HX_X = %s;\n') % (',\n'.join(rows), json.dumps(sorted(scene.IN_ONLY)), json.dumps(boxes()))


METHODS = '''  hxVals() {
    var self = this, st = this.state, k = st.hxK, row = null, i, T = %s;
    for (i = 0; i < HX.length; i++) { if (HX[i][0] === k) { row = HX[i]; } }
    if (this.hxSx == null) { this.hxSx = 320; this.hxZ = 1; this.hxPx = 0; this.hxPy = 0; this.hxPts = {}; }
    var sx = this.hxSx, c = {};
    function vals() {
      var z = self.hxZ, vw = 640 / z, vh = 520 / z;
      self.hxPx = Math.max(0, Math.min(640 - vw, self.hxPx)); self.hxPy = Math.max(0, Math.min(520 - vh, self.hxPy));
      var x = self.hxSx, ky = Math.min(430, self.hxPy + vh * 0.58);
      return {vb: self.hxPx + ' ' + self.hxPy + ' ' + vw + ' ' + vh, ky: ky, kr: 19 / z, lw: 3 / z, hitW: 36 / z, hit: x - 18 / z,
              arrows: 'translate(' + x + ' ' + ky + ') scale(' + (1 / z) + ') translate(-320 -300)'};
    }
    function view(svg) {
      var v = vals(), q = function (s) { return svg.querySelector(s); }, x = self.hxSx;
      svg.setAttribute('viewBox', v.vb);
      q('.hx-c').setAttribute('x', x); q('.hx-c').setAttribute('width', 640 - x);
      q('.hx-l').setAttribute('x1', x); q('.hx-l').setAttribute('x2', x); q('.hx-l').setAttribute('stroke-width', v.lw);
      q('.hx-k').setAttribute('cx', x); q('.hx-k').setAttribute('cy', v.ky); q('.hx-k').setAttribute('r', v.kr);
      q('.hx-hit').setAttribute('x', v.hit); q('.hx-hit').setAttribute('width', v.hitW);
      q('.hx-a').setAttribute('transform', v.arrows);
      var zoomed = self.hxZ > 1.01;
      if (zoomed !== !!self.state.hxZoomed) { self.setState({hxZoomed: zoomed}); }
    }
    function toWorld(svg, cx, cy) {
      var m = svg.getScreenCTM(), p = svg.createSVGPoint(); p.x = cx; p.y = cy;
      return m ? p.matrixTransform(m.inverse()) : {x: 320, y: 260};
    }
    function zoomAt(svg, cx, cy, f) {
      var before = toWorld(svg, cx, cy);
      self.hxZ = Math.max(1, Math.min(4, self.hxZ * f));
      svg.setAttribute('viewBox', vals().vb);
      var after = toWorld(svg, cx, cy);
      self.hxPx += before.x - after.x; self.hxPy += before.y - after.y;
      view(svg);
    }
    function zoomCenter(e, f) {
      var svg = e.currentTarget.closest('.hx').querySelector('svg.house'), r = svg.getBoundingClientRect();
      zoomAt(svg, r.left + r.width / 2, r.top + r.height / 2, f);
    }
    HX.forEach(function (r) { c[r[0]] = st.hxPick && r[0] === k ? 'hs on' : 'hs'; });
    var grp = row ? GROUPS.filter(function (g) { return g.items.indexOf(row[1]) >= 0; })[0] : null;
    function keyOf(e) { var g = e.target && e.target.closest ? e.target.closest('[data-k]') : null; return g ? g.getAttribute('data-k') : null; }
    function pt(e) {
      var svg = e.currentTarget, m = svg.getScreenCTM(), p = svg.createSVGPoint();
      p.x = e.clientX; p.y = e.clientY;
      return m ? p.matrixTransform(m.inverse()) : {x: 320, y: 0};
    }
    function full(e) {
      var box = e.currentTarget.closest('.hx');
      if (!self.hxFsWired) {
        self.hxFsWired = true;
        document.addEventListener('fullscreenchange', function () { self.setState({hxFull: !!document.fullscreenElement}); });
        document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && self.state.hxFull && !document.fullscreenElement) { self.setState({hxFull: false}); } });
      }
      if (document.fullscreenElement) { document.exitFullscreen(); return; }
      if (self.state.hxFull) { self.setState({hxFull: false}); return; }
      if (box.requestFullscreen) { box.requestFullscreen().catch(function () { self.setState({hxFull: true}); }); }
      else { self.setState({hxFull: true}); }
    }
    function slide(svg, x) { self.hxSx = Math.max(18, Math.min(622, x)); view(svg); }
    function step(d) {
      var n = HX.length, at = -1;
      for (i = 0; i < n; i++) { if (HX[i][0] === self.state.hxK) { at = i; } }
      var next = HX[(at < 0 ? (d > 0 ? 0 : n - 1) : (at + d + n) %% n)][0];
      if (HX_IN.indexOf(next) >= 0 && HX_X[next] && HX_X[next][0] < self.hxSx) { self.hxSx = Math.max(18, HX_X[next][0] - 14); }
      self.setState({hxK: next, hxPick: true});
    }
    return {
      c: c, cls: (st.hxPick ? 'picking' : '') + (st.hxFull && !document.fullscreenElement ? ' hx-max' : ''),
      pop: st.hxPop || '',
      full: full, fsLabel: st.hxFull ? T.exit : T.full,
      fsIcon: st.hxFull ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
      sx: sx, sw: 640 - sx,
      vb: vals().vb, ky: vals().ky, kr: vals().kr, lw: vals().lw, hitW: vals().hitW, hit: vals().hit, arrows: vals().arrows,
      ta: st.hxZoomed ? 'none' : 'pan-y', cur: st.hxZoomed ? 'grab' : 'default', resetShow: st.hxZoomed ? 'grid' : 'none',
      zin: function (e) { zoomCenter(e, 1.5); }, zout: function (e) { zoomCenter(e, 1 / 1.5); },
      reset: function (e) { self.hxZ = 1; self.hxPx = 0; self.hxPy = 0; view(e.currentTarget.closest('.hx').querySelector('svg.house')); },
      wheel: function (e) {
        if (!(e.ctrlKey || e.metaKey || document.fullscreenElement || self.state.hxFull)) { return; }
        e.preventDefault();
        zoomAt(e.currentTarget, e.clientX, e.clientY, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0025)));
      },
      grp: grp ? grp.name : T.eye, count: row ? (HX.indexOf(row) + 1) + ' / 30' : T.count,
      title: row ? row[1] : T.title, jobs: row ? row[2] : T.jobs,
      prev: function () { step(-1); }, next: function () { step(1); },
      claim: function () { if (row) { self.claim(row[1]); } else { self.go('apply'); } },
      over: function (e) {
        if (e.pointerType !== 'mouse' || self.hxDrag || self.hxPanMoved) { return; }
        var key = keyOf(e);
        if (key && (key !== self.state.hxK || !self.state.hxPick)) { self.setState({hxK: key, hxPick: true}); }
      },
      move: function (e) {
        if (self.hxDrag) { slide(e.currentTarget, pt(e).x); return; }
        var P = self.hxPts, svg = e.currentTarget;
        if (!P[e.pointerId]) { return; }
        P[e.pointerId] = {x: e.clientX, y: e.clientY};
        var ids = Object.keys(P);
        if (ids.length >= 2 && self.hxPinch) {
          var a = P[ids[0]], b = P[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
          zoomAt(svg, (a.x + b.x) / 2, (a.y + b.y) / 2, d / self.hxPinch);
          self.hxPinch = d; self.hxPanMoved = true; return;
        }
        var s = self.hxPan;
        if (!s || self.hxZ <= 1.01) { return; }
        var dx = e.clientX - s.cx, dy = e.clientY - s.cy;
        if (!self.hxPanMoved && Math.hypot(dx, dy) < 5) { return; }
        self.hxPanMoved = true;
        var m = svg.getScreenCTM(), k = m ? m.a : 1;
        self.hxPx = s.px - dx / k; self.hxPy = s.py - dy / k;
        view(svg);
      },
      leave: function (e) { if (e.pointerType === 'mouse' && !self.hxDrag && self.state.hxPick) { self.setState({hxPick: false}); } },
      down: function (e) {
        if (e.target.closest && e.target.closest('.hx-h')) {
          self.hxDrag = true; self.hxMoved = false;
          try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
          e.preventDefault(); return;
        }
        self.hxPts[e.pointerId] = {x: e.clientX, y: e.clientY};
        var ids = Object.keys(self.hxPts);
        if (ids.length === 2) {
          var a = self.hxPts[ids[0]], b = self.hxPts[ids[1]];
          self.hxPinch = Math.hypot(a.x - b.x, a.y - b.y) || 1; self.hxPan = null;
        } else {
          self.hxPan = {cx: e.clientX, cy: e.clientY, px: self.hxPx, py: self.hxPy}; self.hxPanMoved = false;
        }
        if (self.hxZ > 1.01 || ids.length === 2) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {} }
      },
      up: function (e) {
        if (self.hxDrag) { self.hxDrag = false; self.hxMoved = true; }
        if (e && self.hxPts) { delete self.hxPts[e.pointerId]; }
        if (!self.hxPts || Object.keys(self.hxPts).length < 2) { self.hxPinch = null; }
        if (!self.hxPts || !Object.keys(self.hxPts).length) { self.hxPan = null; }
      },
      click: function (e) {
        if (self.hxMoved) { self.hxMoved = false; return; }
        if (self.hxPanMoved) { self.hxPanMoved = false; return; }
        var key = keyOf(e);
        if (key) {
          var pop = self.state.hxPop === 'pop-a' ? 'pop-b' : 'pop-a';
          self.setState({hxK: key, hxPick: true, hxPop: pop});
          clearTimeout(self.hxPopT);
          self.hxPopT = setTimeout(function () { self.setState({hxPop: ''}); }, 1250);
        } else if (self.state.hxPick) { self.setState({hxPick: false}); }
      }
    };
  }
'''


def patch(path, lang):
    t = io.open(path, encoding='utf-8').read()
    # hero block: from <div class="hm ... up to the end of the hero grid
    a = t.index('<div class="hm')
    b = t.index('\n</div>\n</section>', a)
    t = t[:a] + hero_block(lang) + t[b:]
    # styles: drop the old house rules, add ours once
    t = re.sub(r'\.ds \.house \.hs\{[^\n]*\n', '', t)
    t = re.sub(r'\.ds \.hx \.hs\{[^\n]*\n', '', t)
    t = t.replace('.ds .hm-truck{', CSS + '.ds .hm-truck{', 1)
    # data: replace the old HOUSE table or an earlier HX table
    names = []
    m = re.search(r"var GROUPS = \[\n(.*?)\n\];", t, re.S)
    items = []
    for line in m.group(1).split('\n'):
        items += re.findall(r"'((?:[^'\\]|\\.)*)'", line.split('items: [', 1)[1])
    order_en = [g for grp in (
        ['Christmas lights', 'Handyman', 'Painting', 'Drywall', 'Gutters & gutter cleaning', 'Pressure washing', 'Appliance repair'],
        ['Flooring', 'Epoxy floor coatings', 'Cabinets & countertops', 'Windows & doors', 'Fencing', 'Decks', 'Insulation', 'Landscaping', 'Chimney & fireplace', 'Generators', 'Water treatment & softeners', 'Smart home & security'],
        ['Kitchen remodeling', 'Bath remodeling', 'Basements', 'Home additions & remodels', 'Roofing', 'Siding', 'Foundation & waterproofing', 'Concrete & driveways', 'Masonry & stucco', 'Solar', 'Septic & sewer']) for g in grp]
    assert len(items) == 30, (path, len(items))
    local = dict(zip(order_en, items))
    names = [local[tn] for k, tn, g, j in scene.TRADES]
    t = re.sub(r"var HOUSE = \{\n.*?\n\};\n", '', t, flags=re.S)
    t = re.sub(r"// Hero house: .*?\nvar HX_X = [^\n]*\n", '', t, flags=re.S)
    g = t.index('var GROUPS = [')
    t = t[:g] + data_js(lang, names) + t[g:]
    # state
    t = t.replace("open: 0, house: '',", "open: 0, hxK: '', hxPick: false,")
    if 'hxFull: false,' not in t.split('this.state = {', 1)[1][:600]:
        t = t.replace("open: 0, hxK: '', hxPick: false,", "open: 0, hxK: '', hxPick: false, hxFull: false,", 1)
    if 'hxZoomed: false' not in t:
        t = t.replace("hxPick: false, hxFull: false,", "hxPick: false, hxFull: false, hxZoomed: false,", 1)
    # methods: remove an earlier hxVals, add the new one before renderVals
    t = re.sub(r"  hxVals\(\) \{\n.*?\n  \}\n(?=  renderVals\(\) \{)", '', t, flags=re.S)
    t = t.replace('  renderVals() {', METHODS % json.dumps(TEXT[lang], ensure_ascii=False) + '  renderVals() {', 1)
    # render values: replace the old house hooks or an earlier hx hook
    t = re.sub(r"      hs: Object\.keys\(HOUSE\).*?\n      \}\)\(\),\n", "      hx: this.hxVals(),\n", t, flags=re.S)
    assert t.count('hx: this.hxVals(),') == 1, path
    io.open(path, 'w', encoding='utf-8').write(t)
    print('ok', path)


if __name__ == '__main__':
    patch(os.path.join(SRC, 'pro.dc.html'), 'en')
    patch(os.path.join(SRC, 'pro.es.dc.html'), 'es')
