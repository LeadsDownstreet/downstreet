/*
 * The Pro hero house in 3D. Small WebGL viewer, no libraries. The model comes from
 * tools/house3d/export3d.py (tools/build.py puts it in below).
 *
 * World: feet, x right, y up, z away from the street. Screen space is the same 640x520
 * panel the flat drawing uses, so the slider, zoom and pan work the same on both.
 */
(function () {
  'use strict';
  var D = /*DATA*/null;
  var OUT = 1, IN = 2, ROOF = 4, RAD = Math.PI / 180;
  // The front view matches the flat drawing exactly; the camera backs off as it turns.
  var HOME = {az: 3.27 * RAD, el: -10.97 * RAD}, F = 260 / Math.tan(33 * RAD);
  var LIFT = 22 * RAD;           // above this the inside view takes the roof off
  var SMALL = {smart: 1, septic: 1, handy: 1, gen: 1, lights: 1, gutter: 1, water: 1, appliance: 1, paint: 1};

  function wrap(a) { while (a > Math.PI) { a -= 2 * Math.PI; } while (a < -Math.PI) { a += 2 * Math.PI; } return a; }
  function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function norm(a) { var l = Math.sqrt(dot(a, a)); return [a[0] / l, a[1] / l, a[2] / l]; }

  function camera(az, el) {
    var w = smooth(Math.max(Math.abs(wrap(az - HOME.az)) / (50 * RAD), (el - HOME.el) / (50 * RAD)));
    var R = mix(35.72, 52, w), t = [mix(13.5, 5, w), mix(11, 7.5, w), mix(10, 13, w)];
    var p = [t[0] + R * Math.cos(el) * Math.sin(az), Math.max(2.5, t[1] + R * Math.sin(el)), t[2] - R * Math.cos(el) * Math.cos(az)];
    var f = norm(sub(t, p)), r = norm(cross([0, 1, 0], f));
    return {p: p, w: f, r: r, u: cross(f, r), cx: 320 + mix(26, 0, w), cy: 260 + mix(-70, -62, w), high: el > LIFT, roof: 1 - smooth((el - LIFT) / (16 * RAD) + .5)};   // roof fades out over 16° around LIFT
  }
  function project(c, q) {
    var d = sub(q, c.p), z = dot(d, c.w);
    return z < 0.5 ? null : [c.cx + F * dot(d, c.r) / z, c.cy - F * dot(d, c.u) / z, z];
  }

  // ---- model: triangles for drawing and for finding what is under the pointer
  var verts = [], ranges = [], tris = [], discs = [];
  var rgb = D.colors.map(function (h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; });
  // vertex: position, other end (lines), kind/side/size, normal, color+alpha, trade
  function v(p, q, k, a, b, n, c, al, key) { verts.push(p[0], p[1], p[2], q[0], q[1], q[2], k, a, b, n[0], n[1], n[2], c[0], c[1], c[2], al, key); }
  var STRIDE = 17;
  function pts(f) { var o = []; for (var i = 0; i < f.length; i += 3) { o.push([f[i], f[i + 1], f[i + 2]]); } return o; }
  [false, true].forEach(function (glass) {
    D.parts.forEach(function (part) {
      var key = part[0], start = verts.length / STRIDE, Z = [0, 0, 0];
      part[2].forEach(function (g) {
        if ((g[2] < 1) !== glass) { return; }
        var p = pts(g[3]), n = g[1] || Z;
        for (var i = 1; i < p.length - 1; i++) {
          v(p[0], Z, 0, 0, 0, n, rgb[g[0]], g[2], key); v(p[i], Z, 0, 0, 0, n, rgb[g[0]], g[2], key); v(p[i + 1], Z, 0, 0, 0, n, rgb[g[0]], g[2], key);
          tris.push({a: p[0], e: sub(p[i], p[0]), f: sub(p[i + 1], p[0]), n: g[1], key: key, fl: part[1], glass: glass});
        }
      });
      if (!glass) {
        part[3].forEach(function (g) {
          var p = pts(g[3]), n = g[2] || Z, c = rgb[g[0]];
          for (var i = 0; i < p.length - 1; i++) {
            var a = p[i], b = p[i + 1];
            [[a, b, -1], [a, b, 1], [b, a, 1], [b, a, 1], [a, b, 1], [b, a, -1]].forEach(function (q) { v(q[0], q[1], 1, q[2], g[1], n, c, 1, key); });
          }
        });
        part[4].forEach(function (g) {
          for (var i = 0; i < 20; i++) {
            var t = i / 20 * 2 * Math.PI, s = (i + 1) / 20 * 2 * Math.PI, c = rgb[g[0]];
            v(g[2], [g[1], 0, 0], 2, 0, 0, Z, c, 1, key); v(g[2], [g[1], 0, 0], 2, Math.cos(t), Math.sin(t), Z, c, 1, key); v(g[2], [g[1], 0, 0], 2, Math.cos(s), Math.sin(s), Z, c, 1, key);
          }
          discs.push({p: g[2], r: g[1], key: key, fl: part[1]});
        });
      }
      var n = verts.length / STRIDE - start;
      if (n) { ranges.push({s: start, n: n, key: key, fl: part[1], glass: glass}); }
    });
  });
  function shown(fl, mode, high) { return (fl & mode) && !(mode === IN && high && (fl & ROOF)); }

  function hit(c, x, y, mode) {
    var d = [0, 1, 2].map(function (i) { return c.r[i] * (x - c.cx) / F + c.u[i] * (c.cy - y) / F + c.w[i]; });
    var best = 1e9, key = null, ghost = null, gt = 1e9;
    tris.forEach(function (t) {
      if (!shown(t.fl, mode, c.high)) { return; }
      var o = sub(c.p, t.a);
      if (t.n && dot(t.n, o) <= 0) { return; }
      var h = cross(d, t.f), det = dot(t.e, h);
      if (Math.abs(det) < 1e-9) { return; }
      var u = dot(o, h) / det; if (u < 0 || u > 1) { return; }
      var q = cross(o, t.e), w = dot(d, q) / det; if (w < 0 || u + w > 1) { return; }
      var z = dot(t.f, q) / det; if (z < 0.5) { return; }
      if (t.glass) { if (z < gt) { gt = z; ghost = t.key; } } else if (z < best) { best = z; key = t.key; }
    });
    discs.forEach(function (k) {
      if (!shown(k.fl, mode, c.high)) { return; }
      var s = project(c, k.p);
      if (s && s[2] < best + 0.02 && Math.hypot(s[0] - x, s[1] - y) < Math.max(2, F * k.r / s[2])) { best = s[2]; key = k.key; }
    });
    var name = key == null || key < 0 ? null : D.keys[key];
    // the dashed addition is see-through: it only counts where nothing else is behind it
    if (ghost != null && gt < best && (!name || name === 'land' || name === 'siding')) { return D.keys[ghost]; }
    return name;
  }
  function pick(c, x, y, sx, pad) {
    var mode = x >= sx ? IN : OUT, k = hit(c, x, y, mode);
    if (!pad || SMALL[k]) { return k; }
    for (var i = 0; i < 8; i++) {      // small parts get a little room for fingers
      var a = i * Math.PI / 4, n = hit(c, x + pad * Math.cos(a), y + pad * Math.sin(a), mode);
      if (SMALL[n]) { return n; }
    }
    return k;
  }

  var VS = 'attribute vec3 p,q,k,n;attribute vec4 c;attribute float t;uniform vec3 P,R,U,W;uniform vec4 M;uniform vec2 V,O;uniform float K,G,B;varying vec4 C;' +
    'vec4 pr(vec3 v){return vec4(M.x*v.x+M.y*v.z,M.z*v.y+M.w*v.z,1.00134*v.z-2.00134,v.z);}' +
    'vec3 cm(vec3 a){vec3 d=a-P;return vec3(dot(d,R),dot(d,U),dot(d,W));}' +
    'void main(){vec4 o;vec3 a=cm(p);' +
    'if(k.x<.5){o=pr(a);}' +
    'else if(k.x<1.5){vec3 b=cm(q);if(a.z<1.&&b.z<1.){o=vec4(2.,2.,2.,1.);}else{if(a.z<1.)a=mix(a,b,(1.-a.z)/(b.z-a.z));if(b.z<1.)b=mix(b,a,(1.-b.z)/(a.z-b.z));' +
    'o=pr(a);vec4 e=pr(b);vec2 d=(e.xy/e.w-o.xy/o.w)*V;d=length(d)>1e-5?normalize(d):vec2(1.,0.);' +
    'float w=max(.45*K,k.z*.5*K*clamp(34./a.z,.3,1.4));o.xy+=vec2(-d.y,d.x)*k.y*w/V*2.*o.w;o.z-=.0004*o.w;}}' +
    'else{o=pr(a);float r=max(q.x*G/a.z,1.4*K);o.xy+=k.yz*r/V*2.*o.w;}' +
    'if(dot(n,n)>0.&&dot(n,P-p)<=0.){o=vec4(2.,2.,2.,1.);}' +
    'o.xy+=O/V*2.*o.w;gl_Position=o;' +
    'vec3 h=c.rgb;if(B>0.){float y=dot(h,vec3(.3,.59,.11));h=mix(h,mix(vec3(y),h,.75)*.42,T(t)*B);}C=vec4(h,c.a);}';
  VS = VS.replace('void main()', 'uniform float S;float T(float t){return abs(t-S)<.5?0.:1.;}void main()');
  var FS = 'precision mediump float;varying vec4 C;uniform vec4 H;uniform float A;void main(){gl_FragColor=H.a>0.?H:vec4(C.rgb,C.a*A);}';

  function create(canvas, lost) {
    var gl = canvas.getContext('webgl', {antialias: true, alpha: false, powerPreference: 'low-power'});
    if (!gl) { return null; }
    function sh(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { throw new Error(gl.getShaderInfoLog(s) || 'shader'); }
      return s;
    }
    var pg = gl.createProgram();
    gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg);
    if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) { throw new Error('link'); }
    gl.useProgram(pg);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    var off = 0;
    [['p', 3], ['q', 3], ['k', 3], ['n', 3], ['c', 4], ['t', 1]].forEach(function (a) {
      var l = gl.getAttribLocation(pg, a[0]); gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, a[1], gl.FLOAT, false, STRIDE * 4, off * 4); off += a[1];
    });
    var U = {}; ['P', 'R', 'U', 'W', 'M', 'V', 'O', 'K', 'G', 'B', 'S', 'H', 'A'].forEach(function (n) { U[n] = gl.getUniformLocation(pg, n); });
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(23 / 255, 27 / 255, 31 / 255, 1);
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (lost) { lost(); } });

    // o: az, el, px, py, z (view), sx (slider), key, dim 0..1
    function draw(o) {
      var dpr = Math.min(window.innerWidth < 720 ? 1.5 : 2, window.devicePixelRatio || 1);   // phones: fewer pixels, faster
      var cw = Math.round(canvas.clientWidth * dpr), ch = Math.round(canvas.clientHeight * dpr);
      if (!cw || !ch) { return; }
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
      var c = camera(o.az, o.el), vw = 640 / o.z, vh = 520 / o.z, k = Math.min(cw / vw, ch / vh);
      var ox = o.px + vw / 2 - cw / (2 * k), oy = o.py + vh / 2 - ch / (2 * k), key = o.key ? D.keys.indexOf(o.key) : -9;
      gl.viewport(0, 0, cw, ch); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3fv(U.P, c.p); gl.uniform3fv(U.R, c.r); gl.uniform3fv(U.U, c.u); gl.uniform3fv(U.W, c.w);
      gl.uniform4f(U.M, 2 * k * F / cw, 2 * k * (c.cx - ox) / cw - 1, 2 * k * F / ch, 1 - 2 * k * (c.cy - oy) / ch);
      gl.uniform2f(U.V, cw, ch); gl.uniform1f(U.K, k); gl.uniform1f(U.G, k * F);
      gl.uniform1f(U.S, key); gl.uniform1f(U.B, o.key ? o.dim : 0);
      gl.enable(gl.SCISSOR_TEST);
      var cut = Math.max(0, Math.min(cw, Math.round((o.sx - ox) * k)));
      [[OUT, 0, cut], [IN, cut, cw - cut]].forEach(function (m) {
        if (m[2] <= 0) { return; }
        gl.scissor(m[1], 0, m[2], ch);
        // Inside view from above: the roof fades instead of snapping off.
        var fade = m[0] === IN ? c.roof : 1, thin = fade < .995, gone = fade < .005;
        function pass(test) { ranges.forEach(function (r) { if ((r.fl & m[0]) && !(gone && m[0] === IN && (r.fl & ROOF)) && test(r)) { gl.drawArrays(gl.TRIANGLES, r.s, r.n); } }); }
        function solid(r) { return !thin || !(r.fl & ROOF) || m[0] !== IN; }
        gl.uniform4f(U.H, 0, 0, 0, 0); gl.uniform2f(U.O, 0, 0); gl.uniform1f(U.A, 1);
        pass(function (r) { return !r.glass && solid(r); });
        gl.depthMask(false);
        pass(function (r) { return r.glass && solid(r); });
        if (thin && !gone && m[0] === IN) {
          // depth first, so only the nearest roof surface shows, blended once (no flicker or doubled layers)
          gl.depthMask(true); gl.colorMask(false, false, false, false);
          pass(function (r) { return (r.fl & ROOF) && !r.glass; });
          gl.colorMask(true, true, true, true); gl.depthMask(false);
          gl.uniform1f(U.A, fade);
          pass(function (r) { return !!(r.fl & ROOF); });
          gl.uniform1f(U.A, 1);
        }
        if (o.key && o.dim > 0.5) {     // blue outline around the picked part
          var mine = function (r) { return r.key === key && solid(r); };
          gl.uniform4f(U.H, 59 / 255, 140 / 255, 1, 1);
          for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6, w = 2.6 * dpr; gl.uniform2f(U.O, Math.cos(a) * w, Math.sin(a) * w); pass(mine); }
          gl.uniform4f(U.H, 0, 0, 0, 0); gl.uniform2f(U.O, 0, 0); pass(mine);
        }
        gl.depthMask(true);
      });
    }
    return {canvas: canvas, draw: draw, drop: function () { var x = gl.getExtension('WEBGL_lose_context'); if (x) { x.loseContext(); } }};
  }

  // Can this trade be seen from here? Tries the middle of its faces.
  function sees(o, key) {
    var c = camera(o.az, o.el), i = D.keys.indexOf(key), n = 0;
    var spots = [], mix3 = [[.33, .33], [.08, .08], [.84, .08], [.08, .84], [.46, .08], [.08, .46], [.46, .46], [.2, .2], [.6, .2], [.2, .6]];
    var own = tris.filter(function (t) { return t.key === i; });
    own.forEach(function (t) { (own.length > 60 ? mix3.slice(0, 1) : mix3).forEach(function (m) { spots.push([0, 1, 2].map(function (j) { return t.a[j] + t.e[j] * m[0] + t.f[j] * m[1]; })); }); });
    spots = spots
      .concat(discs.filter(function (d) { return d.key === i; }).map(function (d) { return d.p; }));
    var step = Math.max(1, Math.floor(spots.length / 150));
    for (var s = 0; s < spots.length; s += step) {
      var q = project(c, spots[s]);
      if (q && q[0] > o.px + 8 && q[0] < o.px + 640 / o.z - 8 && q[1] > o.py + 8 && q[1] < o.py + 440 / o.z && hit(c, q[0], q[1], q[0] >= o.sx ? IN : OUT) === key) { if (++n > 1 || spots.length < 4) { return true; } }
    }
    return false;
  }
  // The 3D point under a spot on screen, so a zoomed-in view can keep it centered while turning.
  function point(c, x, y, sx) {
    var d = [0, 1, 2].map(function (i) { return c.r[i] * (x - c.cx) / F + c.u[i] * (c.cy - y) / F + c.w[i]; }), best = 1e9, mode = x >= sx ? IN : OUT;
    tris.forEach(function (t) {
      if (t.glass || !shown(t.fl, mode, c.high)) { return; }
      var o = sub(c.p, t.a); if (t.n && dot(t.n, o) <= 0) { return; }
      var h = cross(d, t.f), det = dot(t.e, h); if (Math.abs(det) < 1e-9) { return; }
      var u = dot(o, h) / det, q = cross(o, t.e), w = dot(d, q) / det, z = dot(t.f, q) / det;
      if (u >= 0 && w >= 0 && u + w <= 1 && z > 0.5 && z < best) { best = z; }
    });
    if (best > 90) { best = 45; }
    return [0, 1, 2].map(function (i) { return c.p[i] + d[i] * best; });
  }

  window.DS_HOUSE3D = {create: create, camera: camera, project: project, pick: pick, sees: sees, point: point, HOME: HOME, wrap: wrap, MIN: -10.97 * RAD, MAX: 68 * RAD};
})();
