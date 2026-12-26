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
    'clean': 'Limpieza regular, profunda y de mudanza.',
    'pest': 'Insectos, roedores, termitas y fumigación.',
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
    'en': dict(svg='A house in the Downstreet logo style, open on the right. Point at or tap any part to see its trade, drag the blue handle to open more or less of it, turn the house, and zoom in to look around.',
               eye='POINT AT THE HOUSE', count='30 TRADES', title='Find your trade', jobs='Hover or tap any part, or step through all 30.',
               cta='Get these jobs', prev='Previous trade', next='Next trade', out='OUTSIDE', inn='INSIDE', full='Full screen', exit='Exit full screen', zin='Zoom in', zout='Zoom out', reset='Reset view', turn='DRAG TO TURN'),
    'es': dict(svg='Una casa con el estilo del logo de Downstreet, abierta a la derecha. Señale o toque cualquier parte para ver su oficio, arrastre la manija azul para abrir más o menos, gire la casa y acerque la vista para recorrerla.',
               eye='SEÑALE LA CASA', count='30 OFICIOS', title='Encuentre su oficio', jobs='Pase el cursor o toque cualquier parte, o recorra los 30.',
               cta='Quiero estos trabajos', prev='Oficio anterior', next='Oficio siguiente', out='AFUERA', inn='ADENTRO', full='Pantalla completa', exit='Salir de pantalla completa', zin='Acercar', zout='Alejar', reset='Restablecer vista', turn='ARRASTRE PARA GIRAR'),
}

CSS = ('.ds .hx-gl{position:absolute;top:0;left:0;width:100%;aspect-ratio:640/520;display:none;pointer-events:none}.ds .hx.on3d .hx-gl{display:block}.ds .hx svg.house{position:relative}'
       '.ds .hx.on3d .layer-out,.ds .hx.on3d .layer-in{display:none}.ds .hx.on3d .hx-bg{fill:transparent}.ds .hx svg.house:focus{outline:none}.ds .hx svg.house:focus-visible{outline:2px solid #3B8CFF;outline-offset:-3px}'
       '.ds .hx:fullscreen .hx-gl,.ds .hx.hx-max .hx-gl{height:100%;aspect-ratio:auto}'
       '.ds .hx-turn{display:none;transition:opacity .4s}.ds .hx.on3d .hx-turn{display:flex}'
       '.ds .hx .hs{cursor:pointer;outline:none;transition:filter .18s ease}.ds .hx .deco{transition:filter .18s ease}'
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
    return ('<svg class="house" viewBox="{{hx.vb}}" style="width: 100%%%%; height: auto; display: block; touch-action: {{hx.ta}}; cursor: {{hx.cur}}" role="group" tabindex="0" aria-label="%s" onKeyDown="{{hx.keys}}" onContextMenu="{{hx.menu}}" '
            'onWheel="{{hx.wheel}}" onPointerOver="{{hx.over}}" onPointerMove="{{hx.move}}" onPointerLeave="{{hx.leave}}" onPointerDown="{{hx.down}}" onPointerUp="{{hx.up}}" onPointerCancel="{{hx.up}}" onClick="{{hx.click}}">'
            '<defs><clipPath id="hx-clip"><rect class="hx-c" x="{{hx.sx}}" y="0" width="{{hx.sw}}" height="%d"/></clipPath></defs>'
            '<rect class="hx-bg" width="%d" height="%d" fill="#171B1F" pointer-events="all"/>%s%s</svg>') % (TEXT[lang]['svg'], H, W, H, body, handle)


BTN = 'position: absolute; right: 12px; z-index: 3; width: 40px; height: 40px; border-radius: 999px; border: 1px solid #3A4148; background: rgba(13,16,18,0.85); color: #F5F3EE; cursor: pointer; display: grid; place-items: center; padding: 0'


def hero_block(lang):
    t = TEXT[lang]
    pill = 'position: absolute; top: 14px; pointer-events: none; font-family: Overpass, Inter, sans-serif; font-weight: 800; font-size: 10.5px; letter-spacing: 0.14em; color: #F5F3EE; background: rgba(13,16,18,0.85); border-radius: 999px; padding: 6px 10px'
    nav = 'width: 40px; height: 40px; flex: none; border-radius: 999px; border: 1px solid #3A4148; background: transparent; color: #F5F3EE; font: 600 22px/1 Inter, sans-serif; cursor: pointer; padding: 0 0 3px'
    return ('<div class="hm hx {{hx.cls}}" style="position: relative; border-radius: 26px; overflow: hidden; border: 1px solid #2A3036; background: #171B1F; box-shadow: 0 30px 80px -40px rgba(0,0,0,0.6); user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent">\n'
            + '<canvas class="hx-gl" data-keep="1" aria-hidden="true"></canvas>\n' + svg_markup(lang) + '\n'
            + '<div style="%s; left: 14px">%s</div><div style="%s; right: 62px">%s</div>\n' % (pill, t['out'], pill, t['inn'])
            + '<div class="hx-turn" style="position: absolute; top: 48px; left: 14px; pointer-events: none; align-items: center; gap: 6px; opacity: {{hx.hint}}; font-family: Overpass, Inter, sans-serif; font-weight: 800; font-size: 10.5px; letter-spacing: 0.1em; color: #0D1012; background: #F5C400; border-radius: 999px; padding: 6px 10px"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4"/></svg>%s</div>\n' % t['turn']
            + '<button type="button" class="hx-fs" aria-label="{{hx.fsLabel}}" title="{{hx.fsLabel}}" onClick="{{hx.full}}" style="position: absolute; top: 10px; right: 12px; z-index: 3; width: 40px; height: 40px; border-radius: 999px; border: 1px solid #3A4148; background: rgba(13,16,18,0.85); color: #F5F3EE; cursor: pointer; display: grid; place-items: center; padding: 0">'
            + '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{{hx.fsIcon}}"/></svg></button>\n'
            + '<button type="button" class="hx-fs" aria-label="%s" title="%s" onClick="{{hx.zin}}" style="top: 56px; %s"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>\n' % (t['zin'], t['zin'], BTN)
            + '<button type="button" class="hx-fs" aria-label="%s" title="%s" onClick="{{hx.zout}}" style="top: 102px; %s"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button>\n' % (t['zout'], t['zout'], BTN)
            + '<button type="button" class="hx-fs" aria-label="%s" title="%s" onClick="{{hx.reset}}" style="top: 148px; %s; display: {{hx.resetShow}}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/></svg></button>\n' % (t['reset'], t['reset'], BTN)
            + '<div class="hx-bar" aria-live="polite" style="position: absolute; z-index: 2; left: 12px; right: 12px; bottom: 12px; display: flex; align-items: center; gap: 8px; background: #0D1012; border: 1px solid #3A4148; border-radius: 16px; padding: 8px; color: #F5F3EE">\n'
            + '<button type="button" class="hx-nav" aria-label="%s" onClick="{{hx.prev}}" style="%s">&#8249;</button>\n' % (t['prev'], nav)
            + '<div class="hx-txt" style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; padding: 0 4px">'
            + '<div style="display: flex; align-items: center; gap: 7px; font-family: Overpass, Inter, sans-serif; font-weight: 800; font-size: 10px; letter-spacing: 0.14em; white-space: nowrap"><span style="width: 7px; height: 7px; border-radius: 50%; background: #3B8CFF; flex: none"></span><span>{{hx.grp}}</span><span style="color: #8C887D">{{hx.count}}</span></div>'
            + '<div style="display: flex; align-items: baseline; gap: 8px; min-width: 0; white-space: nowrap; overflow: hidden"><span style="font-family: \'Epilogue\', sans-serif; font-weight: 800; font-size: 17px; line-height: 1.15; letter-spacing: -0.01em; flex: none">{{hx.title}}</span><span style="font-size: 13px; color: #A39F94; overflow: hidden; text-overflow: ellipsis; min-width: 0">{{hx.jobs}}</span></div></div>\n'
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
      var zoomed = self.hxZ > 1.01, turned = false;
      if (self.hx3) { var h3 = window.DS_HOUSE3D; turned = Math.abs(h3.wrap(self.hxAz - h3.HOME.az)) > 0.02 || Math.abs(self.hxEl - h3.HOME.el) > 0.02; }
      if (zoomed !== !!self.state.hxZoomed || turned !== !!self.state.hxTurned) { self.setState({hxZoomed: zoomed, hxTurned: turned, hxSeen: self.state.hxSeen || turned}); }
      paint();
    }
    // ---- 3D: the canvas sits behind the slider and buttons. No WebGL? The flat drawing stays.
    function shot() { return {az: self.hxAz, el: self.hxEl, px: self.hxPx, py: self.hxPy, z: self.hxZ, sx: self.hxSx, key: self.hxShow, dim: self.hxDim || 0}; }
    function paint() {
      if (!self.hx3 || self.hxRaf) { return; }
      self.hxRaf = requestAnimationFrame(function () {
        self.hxRaf = 0;
        if (!self.hx3) { return; }
        var on = self.state.hxPick && self.state.hxK, goal = on ? 1 : 0, d = self.hxDim || 0;
        if (on) { self.hxShow = self.state.hxK; }
        self.hxDim = d < goal ? Math.min(goal, d + 0.12) : Math.max(goal, d - 0.12);
        self.hx3.draw(shot());
        if (self.hxDim !== goal) { paint(); }
      });
    }
    function sync() {
      var cv = document.querySelector('canvas.hx-gl'), api = window.DS_HOUSE3D;
      if (!cv || window.DS_NO3D || self.hx3No) { return; }
      if (!api) {
        if (self.hx3Req) { return; }
        self.hx3Req = true;
        var s = document.createElement('script'); s.src = '__HOUSE3D__'; s.async = true;
        s.onload = sync; document.head.appendChild(s); return;
      }
      if (self.hx3 && self.hx3.canvas === cv) { paint(); return; }
      if (self.hx3) { var old = self.hx3; self.hx3 = null; old.drop(); }
      if (self.hxAz == null) { self.hxAz = api.HOME.az; self.hxEl = api.HOME.el; }
      var made = null;
      try { made = api.create(cv, function () { if (self.hx3 && self.hx3.canvas === cv) { self.hx3 = null; self.hx3No = true; self.setState({hx3d: false}); } }); } catch (err) { made = null; }
      if (!made) { self.hx3No = true; if (self.state.hx3d) { self.setState({hx3d: false}); } return; }
      self.hx3 = made;
      if (window.ResizeObserver) { new ResizeObserver(paint).observe(cv); } else { window.addEventListener('resize', paint); }
      if (self.state.hx3d) { paint(); } else { self.setState({hx3d: true}); }
    }
    requestAnimationFrame(sync);
    function house() { return document.querySelector('.hx svg.house'); }
    function turn(svg, az, el, pivot) {
      var h3 = window.DS_HOUSE3D;
      self.hxAz = h3.wrap(az); self.hxEl = Math.max(h3.MIN, Math.min(h3.MAX, el));
      if (pivot && self.hxZ > 1.01) {
        var q = h3.project(h3.camera(self.hxAz, self.hxEl), pivot);
        if (q) { self.hxPx = q[0] - 320 / self.hxZ; self.hxPy = q[1] - 260 / self.hxZ; }
      }
      view(svg);
    }
    function pivotNow() {
      if (self.hxZ <= 1.01) { return null; }
      var h3 = window.DS_HOUSE3D;
      return h3.point(h3.camera(self.hxAz, self.hxEl), self.hxPx + 320 / self.hxZ, self.hxPy + 260 / self.hxZ, self.hxSx);
    }
    function fly(sx, az, el) {      // glide to a view, the front one by default
      var h3 = window.DS_HOUSE3D, a = self.hxAz, e = self.hxEl, z = self.hxZ, px = self.hxPx, py = self.hxPy, x = self.hxSx, t0 = null, id = self.hxFly = (self.hxFly || 0) + 1;
      if (az == null) { az = h3.HOME.az; el = h3.HOME.el; }
      var da = h3.wrap(az - a), quick = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      (function go(now) {
        if (id !== self.hxFly) { return; }
        if (t0 == null && now) { t0 = now; }
        var t = quick ? 1 : now ? Math.min(1, (now - t0) / 650) : 0, k = t * t * (3 - 2 * t), svg = house();
        if (!svg) { return; }
        self.hxAz = t === 1 ? az : a + da * k; self.hxEl = e + (el - e) * k;
        self.hxZ = z + (1 - z) * k; self.hxPx = px * (1 - k); self.hxPy = py * (1 - k); self.hxSx = x + (sx - x) * k;
        view(svg);
        if (t < 1) { requestAnimationFrame(go); }
      })();
    }
    function pick3(svg, e, room) {
      var h3 = window.DS_HOUSE3D, q = toWorld(svg, e.clientX, e.clientY), m = svg.getScreenCTM();
      return h3.pick(h3.camera(self.hxAz, self.hxEl), q.x, q.y, self.hxSx, room / (m ? m.a : 1));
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
      if (self.hx3) {       // stay put if the part is in view, else go to where it is
        var h3 = window.DS_HOUSE3D, now = shot(), front = function (sx, az, el) { return {az: az, el: el, px: 0, py: 0, z: 1, sx: sx}; };
        if (!h3.sees(now, next)) {
          var tries = [now.sx, HX_X[next] ? Math.max(18, HX_X[next][0] - 14) : 320, 320, 18, 622], views = [[h3.HOME.az, h3.HOME.el], [-0.35, 0.3], [0.6, 0.3]], to = null, w;
          for (w = 0; w < views.length && !to; w++) {
            for (i = 0; i < tries.length && !to; i++) { if (h3.sees(front(tries[i], views[w][0], views[w][1]), next)) { to = [tries[i], views[w][0], views[w][1]]; } }
          }
          fly.apply(null, to || [320]);
        }
        self.setState({hxK: next, hxPick: true}); return;
      }
      if (HX_IN.indexOf(next) >= 0 && HX_X[next] && HX_X[next][0] < self.hxSx) { self.hxSx = Math.max(18, HX_X[next][0] - 14); }
      self.setState({hxK: next, hxPick: true});
    }
    return {
      c: c, cls: (st.hxPick ? 'picking' : '') + (st.hx3d ? ' on3d' : '') + (st.hxFull && !document.fullscreenElement ? ' hx-max' : ''),
      pop: st.hxPop || '',
      full: full, fsLabel: st.hxFull ? T.exit : T.full,
      fsIcon: st.hxFull ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
      sx: sx, sw: 640 - sx,
      vb: vals().vb, ky: vals().ky, kr: vals().kr, lw: vals().lw, hitW: vals().hitW, hit: vals().hit, arrows: vals().arrows,
      ta: st.hxZoomed || st.hxFull ? 'none' : 'pan-y', cur: st.hxZoomed || st.hx3d ? 'grab' : 'default', resetShow: st.hxZoomed || st.hxTurned ? 'grid' : 'none',
      hint: st.hxSeen ? 0 : 1,
      menu: function (e) { if (self.hx3 && self.hxPanMoved) { e.preventDefault(); } },
      keys: function (e) {
        var k = {ArrowLeft: [0.15, 0], ArrowRight: [-0.15, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1]}[e.key];
        if (!self.hx3 || !k || e.target !== e.currentTarget) { return; }
        e.preventDefault(); self.hxFly = (self.hxFly || 0) + 1;
        turn(e.currentTarget, self.hxAz + k[0], self.hxEl + k[1], pivotNow());
      },
      zin: function (e) { zoomCenter(e, 1.5); }, zout: function (e) { zoomCenter(e, 1 / 1.5); },
      reset: function (e) { if (self.hx3) { fly(self.hxSx); return; } self.hxZ = 1; self.hxPx = 0; self.hxPy = 0; view(e.currentTarget.closest('.hx').querySelector('svg.house')); },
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
        if (self.hx3 || e.pointerType !== 'mouse' || self.hxDrag || self.hxPanMoved) { return; }
        var key = keyOf(e);
        if (key && (key !== self.state.hxK || !self.state.hxPick)) { self.setState({hxK: key, hxPick: true}); }
      },
      move: function (e) {
        if (self.hxDrag) { slide(e.currentTarget, pt(e).x); return; }
        var P = self.hxPts, svg = e.currentTarget;
        if (!P[e.pointerId]) {
          if (self.hx3 && e.pointerType === 'mouse' && !e.buttons && !(e.target.closest && e.target.closest('.hx-h'))) {
            var over = pick3(svg, e, 5);
            if (over && (over !== self.state.hxK || !self.state.hxPick)) { self.setState({hxK: over, hxPick: true}); }
          }
          return;
        }
        P[e.pointerId] = {x: e.clientX, y: e.clientY};
        var ids = Object.keys(P);
        if (ids.length >= 2 && self.hxPinch) {
          var a = P[ids[0]], b = P[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
          var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, mm = svg.getScreenCTM(), mk = mm ? mm.a : 1;
          if (self.hxMid) { self.hxPx -= (mx - self.hxMid.x) / mk; self.hxPy -= (my - self.hxMid.y) / mk; }
          self.hxMid = {x: mx, y: my};
          zoomAt(svg, mx, my, d / self.hxPinch);
          self.hxPinch = d; self.hxPanMoved = true; return;
        }
        var s = self.hxPan;
        if (!s || (!self.hx3 && self.hxZ <= 1.01)) { return; }
        var dx = e.clientX - s.cx, dy = e.clientY - s.cy;
        if (!self.hxPanMoved && Math.hypot(dx, dy) < 5) { return; }
        self.hxPanMoved = true;
        if (self.hx3 && !s.slide) {
          var rate = Math.PI / Math.max(280, svg.getBoundingClientRect().height * 1.23) / Math.sqrt(self.hxZ);
          turn(svg, s.az - dx * rate, s.el + dy * rate, s.pivot); return;
        }
        var m = svg.getScreenCTM(), k = m ? m.a : 1;
        self.hxPx = s.px - dx / k; self.hxPy = s.py - dy / k;
        view(svg);
      },
      leave: function (e) { if (e.pointerType === 'mouse' && !self.hxDrag && self.state.hxPick) { self.setState({hxPick: false}); } },
      down: function (e) {
        self.hxFly = (self.hxFly || 0) + 1; self.hxKind = e.pointerType;
        if (e.target.closest && e.target.closest('.hx-h')) {
          self.hxDrag = true; self.hxMoved = false;
          try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
          e.preventDefault(); return;
        }
        self.hxPts[e.pointerId] = {x: e.clientX, y: e.clientY};
        var ids = Object.keys(self.hxPts);
        if (ids.length === 2) {
          var a = self.hxPts[ids[0]], b = self.hxPts[ids[1]];
          self.hxPinch = Math.hypot(a.x - b.x, a.y - b.y) || 1; self.hxPan = null; self.hxMid = {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2};
        } else {
          self.hxPan = {cx: e.clientX, cy: e.clientY, px: self.hxPx, py: self.hxPy, az: self.hxAz, el: self.hxEl, slide: e.shiftKey || e.button > 0, pivot: self.hx3 ? pivotNow() : null}; self.hxPanMoved = false;
        }
        if (self.hx3 || self.hxZ > 1.01 || ids.length === 2) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {} }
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
        if (self.hx3 && e.target.closest && e.target.closest('.hx-h')) { return; }
        var key = self.hx3 ? pick3(e.currentTarget, e, self.hxKind === 'mouse' ? 5 : 13) : keyOf(e);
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
    t = re.sub(r'\.ds \.hx-gl\{[^\n]*\n', '', t)
    t = re.sub(r'\.ds \.hx \.hs\{[^\n]*\n', '', t)
    t = t.replace('.ds .hm-truck{', CSS + '.ds .hm-truck{', 1)
    # data: replace the old HOUSE table or an earlier HX table
    names = []
    m = re.search(r"var GROUPS = \[\n(.*?)\n\];", t, re.S)
    items = []
    for line in m.group(1).split('\n'):
        items += re.findall(r"'((?:[^'\\]|\\.)*)'", line.split('items: [', 1)[1])
    order_en = [g for grp in (
        ['Christmas lights', 'Handyman', 'Painting', 'Drywall', 'Gutters & gutter cleaning', 'Pressure washing', 'Appliance repair', 'House cleaning', 'Pest control'],
        ['Flooring', 'Epoxy floor coatings', 'Cabinets & countertops', 'Windows & doors', 'Fencing', 'Decks', 'Insulation', 'Landscaping', 'Chimney & fireplace', 'Generators', 'Water treatment & softeners', 'Smart home & security'],
        ['Kitchen remodeling', 'Bath remodeling', 'Basements', 'Home additions & remodels', 'Roofing', 'Siding', 'Foundation & waterproofing', 'Concrete & driveways', 'Masonry & stucco', 'Solar', 'Septic & sewer']) for g in grp]
    assert len(items) == 32, (path, len(items))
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
    if 'hx3d: false' not in t:
        t = t.replace("hxZoomed: false,", "hxZoomed: false, hx3d: false, hxTurned: false, hxSeen: false,", 1)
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
