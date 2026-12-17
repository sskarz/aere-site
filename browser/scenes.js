/* Aere Browser page: drawn scenes. The pen is the same as the keyboard site's (site.js): seeded wobble, so each
   drawing is stable between loads. Scenes draw on when scrolled into view (aere.js adds .on), then move with CSS
   (browser/scenes.css). Must load before aere.js so the paths exist before .on lands. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function hash(n, s) {
    var x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((s + 0x632be5ab) | 0, 0xc2b2ae35);
    x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d);
    x ^= x >>> 12; x = Math.imul(x, 0x297a2d39);
    x ^= x >>> 15;
    return (x >>> 0) / 4294967295 * 2 - 1;
  }
  function noise(x, s) {
    var i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    return hash(i, s) * (1 - u) + hash(i + 1, s) * u;
  }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function smooth(x) { return x * x * (3 - 2 * x); }
  function easeOut(x) { return 1 - (1 - x) * (1 - x); }
  function seg(t, a, d) { return smooth(clamp((t - a) / d)); }
  function lin(t, a, d) { return clamp((t - a) / d); }


  function r1(n) { return Math.round(n * 10) / 10; }
  function poly(p) {
    var d = 'M' + r1(p[0][0]) + ' ' + r1(p[0][1]);
    for (var i = 1; i < p.length; i++) d += 'L' + r1(p[i][0]) + ' ' + r1(p[i][1]);
    return d;
  }
  /* Smooth curve through points (Catmull-Rom as cubic Béziers). */
  function curve(p) {
    if (p.length < 3) return poly(p);
    var d = 'M' + r1(p[0][0]) + ' ' + r1(p[0][1]);
    for (var i = 0; i < p.length - 1; i++) {
      var p0 = p[i - 1] || p[i], a = p[i], b = p[i + 1], p3 = p[i + 2] || b;
      d += 'C' + r1(a[0] + (b[0] - p0[0]) / 6) + ' ' + r1(a[1] + (b[1] - p0[1]) / 6) + ' ' +
        r1(b[0] - (p3[0] - a[0]) / 6) + ' ' + r1(b[1] - (p3[1] - a[1]) / 6) + ' ' + r1(b[0]) + ' ' + r1(b[1]);
    }
    return d;
  }
  /* Resample a polyline every `step` units, keeping arc length in [2]. */
  function along(pts, step) {
    var out = [], s = 0;
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 1e-6) continue;
      var n = Math.max(1, Math.ceil(L / step));
      for (var k = 0; k < n; k++) { var u = k / n; out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, s + L * u]); }
      s += L;
    }
    var z = pts[pts.length - 1];
    out.push([z[0], z[1], s]);
    return out;
  }
  /* Push each point along its normal by two octaves of noise: a slow bend plus a little tremor. */
  function wob(dense, seed, amp, wl) {
    wl = wl || 46;
    return dense.map(function (p, i) {
      var a = dense[Math.max(0, i - 1)], b = dense[Math.min(dense.length - 1, i + 1)];
      var nx = a[1] - b[1], ny = b[0] - a[0], l = Math.hypot(nx, ny) || 1;
      var o = amp * (noise(p[2] / wl, seed) * 0.78 + noise(p[2] / wl * 2.7 + 17.3, seed + 101) * 0.22);
      return [p[0] + nx / l * o, p[1] + ny / l * o];
    });
  }
  function rough(pts, seed, amp, step) { return curve(wob(along(pts, step || 9), seed, amp == null ? 0.9 : amp)); }

  var pen = {
    line: function (x1, y1, x2, y2, seed, amp, bow) {
      var pts = [], n = 6;
      for (var i = 0; i <= n; i++) {
        var u = i / n, b = (bow || 0) * Math.sin(u * Math.PI);
        var nx = -(y2 - y1), ny = x2 - x1, l = Math.hypot(nx, ny) || 1;
        pts.push([x1 + (x2 - x1) * u + nx / l * b, y1 + (y2 - y1) * u + ny / l * b]);
      }
      return rough(pts, seed, amp == null ? 0.7 : amp);
    },
    /* Rounded rectangle drawn in one stroke that overshoots its start, like a marker. */
    box: function (x, y, w, h, r, seed, amp) {
      r = Math.min(r, w / 2, h / 2);
      var p = [[x + r + 3, y + 0.6], [x + w - r, y]];
      function arc(cx, cy, a0) { for (var k = 1; k <= 4; k++) { var a = a0 + k / 4 * Math.PI / 2; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } }
      arc(x + w - r, y + r, -Math.PI / 2); p.push([x + w, y + h - r]);
      arc(x + w - r, y + h - r, 0); p.push([x + r, y + h]);
      arc(x + r, y + h - r, Math.PI / 2); p.push([x, y + r]);
      arc(x + r, y + r, Math.PI); p.push([x + r + Math.min(16, w * 0.3), y - 1.4]);
      return rough(p, seed, amp == null ? 0.9 : amp);
    },
    /* Exact rounded rect (fills, shadows). */
    rect: function (x, y, w, h, r) {
      return 'M' + (x + r) + ' ' + y + 'H' + (x + w - r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w) + ' ' + (y + r) +
        'V' + (y + h - r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w - r) + ' ' + (y + h) + 'H' + (x + r) +
        'A' + r + ' ' + r + ' 0 0 1 ' + x + ' ' + (y + h - r) + 'V' + (y + r) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + r) + ' ' + y + 'Z';
    },
    /* A hand-drawn loop (circling something): a little more than one turn, slightly spiralling. */
    loop: function (cx, cy, rx, ry, seed, turns, start) {
      turns = turns || 1.14; start = start == null ? -2.3 : start;
      var p = [], end = start + turns * Math.PI * 2, tilt = -0.06;
      for (var t = start; t <= end; t += 0.07) {
        var k = 1 + 0.05 * noise(t * 0.9, seed) - 0.05 * (t - start) / (Math.PI * 2);
        var ex = rx * k * Math.cos(t), ey = ry * k * Math.sin(t);
        p.push([cx + ex * Math.cos(tilt) - ey * Math.sin(tilt), cy + ex * Math.sin(tilt) + ey * Math.cos(tilt)]);
      }
      return curve(p);
    },
    /* Cursive squiggle standing in for a handwritten word. */
    word: function (x1, x2, y, h, seed) {
      var n = Math.max(2, Math.round((x2 - x1) / (h * 0.95))), T = n * Math.PI * 2, p = [];
      for (var t = 0; t <= T + 1e-6; t += 0.22) {
        var amp = 0.85 + 0.25 * noise(t * 0.4, seed);
        p.push([x1 + (x2 - x1) * t / T - h * 0.24 * Math.sin(t), y - h * 0.5 * (1 - Math.cos(t)) * amp]);
      }
      return curve(p);
    },
    /* Scribble-out zig-zag. */
    zig: function (x, y, w, h, n, seed) {
      var p = [];
      for (var i = 0; i <= n; i++) {
        var j = hash(i, seed);
        p.push([x + w * i / n + j * w / n * 0.25, (i % 2 ? y + h : y) + j * h * 0.12]);
      }
      return poly(p);
    },
    curve: function (pts, seed, amp) { return rough(pts, seed || 1, amp == null ? 0.5 : amp, 7); },
    head: function (x, y, ang, len) {
      var a1 = ang + Math.PI * 0.82, a2 = ang - Math.PI * 0.82;
      return 'M' + r1(x + len * Math.cos(a1)) + ' ' + r1(y + len * Math.sin(a1)) + 'L' + r1(x) + ' ' + r1(y) +
        'L' + r1(x + len * Math.cos(a2)) + ' ' + r1(y + len * Math.sin(a2));
    },
    cloud: function (cx, cy, rx, ry, seed) {
      var p = [], bumps = 6;
      for (var t = -Math.PI; t <= Math.PI + 0.4; t += 0.05) {
        var bottom = Math.sin(t) > 0.35;
        var k = 1 + (bottom ? 0.03 : 0.2 * Math.abs(Math.sin(t * bumps / 2))) + 0.03 * noise(t * 2, seed);
        p.push([cx + rx * k * Math.cos(t), cy + ry * k * Math.sin(t) * (bottom ? 0.8 : 1)]);
      }
      return curve(p);
    }
  };

  /* ---------------- Pen: SVG output ---------------- */

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  /* A drawable stroke. o: { c: 'red'|'faint'|'thin', w, d (delay s), t (duration s), cls, parent } */
  function ink(svg, d, o) {
    o = o || {};
    var p = el('path', { d: d, 'class': 'ink ' + (o.c || '') + ' ' + (o.cls == null ? 'draw' : o.cls), pathLength: 1 }, o.parent || svg);
    if (o.d != null) p.style.setProperty('--d', o.d.toFixed(2) + 's');
    if (o.t != null) p.style.setProperty('--t', o.t.toFixed(2) + 's');
    if (o.w) p.style.strokeWidth = o.w;
    return p;
  }
  function shape(svg, d, cls, delay, parent) {
    var p = el('path', { d: d, 'class': cls + ' pop' }, parent || svg);
    if (delay != null) p.style.setProperty('--d', delay.toFixed(2) + 's');
    return p;
  }
  function text(svg, x, y, s, o) {
    o = o || {};
    var t = el('text', { x: x, y: y, 'class': (o.cls || '') + ' pop', 'font-size': o.size || 14, 'text-anchor': o.anchor || 'start' }, o.parent || svg);
    t.textContent = s;
    if (o.d != null) t.style.setProperty('--d', o.d.toFixed(2) + 's');
    return t;
  }
  /* Card on paper: checker shadow + fill fade in, then the outline draws on. */
  function card(svg, x, y, w, h, r, seed, d, o) {
    o = o || {};
    var off = o.off == null ? 5 : o.off;
    shape(svg, pen.rect(x + off, y + off, w, h, r), 'fill-chk', d, o.parent);
    shape(svg, pen.rect(x, y, w, h, r), 'fill-card', d, o.parent);
    return ink(svg, pen.box(x, y, w, h, r, seed), { d: d, t: o.t || 0.7, w: o.w, parent: o.parent });
  }

  function g(parent, cls) { return el('g', { 'class': cls }, parent); }
  function dot(cx, cy, r) { return 'M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0'; }
  function claude(s, cx, cy, r, o) {
    var d = ''; for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4 + .2, rr = i % 2 ? r * .78 : r; d += 'M' + cx + ' ' + cy + 'L' + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); }
    return ink(s, d, o);
  }
  function rows(s, x, y, n, gap, len, seed, d0, parent) {
    for (var i = 0; i < n; i++) {
      shape(s, dot(x + 3, y + i * gap - 3, 2.6), 'fill-ink', d0 + i * 0.08, parent);
      ink(s, pen.word(x + 11, x + 11 + len - (i * 7) % 18, y + i * gap, 6, seed + i), { d: d0 + i * 0.08, t: 0.35, w: 1.3, parent: parent });
    }
  }

  var ART = {
    /* Arc's ideas, cut loose from the weight. */
    why: function (s) {
      var lift = g(s, 'why-lift'), bob = g(lift, 'why-bob');
      card(s, 150, 24, 136, 170, 16, 11, 0, { t: 0.8, w: 2.4, parent: bob });
      for (var i = 0; i < 3; i++) ink(s, pen.loop(168 + i * 12, 42, 3.4, 3.4, 3 + i, 1.05), { d: 0.5 + i * 0.05, t: 0.2, w: 1.4, parent: bob });
      ink(s, pen.box(164, 54, 108, 15, 5, 4, 0.3), { d: 0.6, t: 0.3, w: 1.6, parent: bob });
      shape(s, pen.rect(170, 58, 2.5, 7, 1), 'fill-red', 0.9, bob);
      ink(s, pen.box(164, 76, 108, 13, 5, 8, 0.3), { d: 0.7, t: 0.3, w: 1.4, parent: bob });
      shape(s, pen.rect(218, 76, 54, 13, 5), 'fill-ink', 0.95, bob);
      ink(s, pen.word(170, 196, 104, 6, 2), { c: '', d: 0.9, t: 0.3, w: 1.8, parent: bob });
      ink(s, pen.line(168, 108, 196, 107, 6, 0.3), { c: 'red', d: 1.1, t: 0.2, w: 1.8, parent: bob });
      rows(s, 172, 128, 3, 15, 70, 20, 1.0, bob);
      [0, 1, 2].forEach(function (k) { ink(s, pen.loop(196 + k * 22, 180, 5.5, 5.5, 30 + k, 1.08), { c: k ? '' : 'red', d: 1.2 + k * 0.06, t: 0.25, w: k ? 1.5 : 2, parent: bob }); });
      ink(s, pen.line(218, 195, 218, 220, 3, 0.4), { d: 1.0, t: 0.25, w: 1.6, parent: bob });
      var anvil = g(s, 'why-anvil');
      ink(s, pen.line(218, 220, 218, 240, 5, 0.4), { d: 1.15, t: 0.2, w: 1.6, parent: anvil });
      shape(s, 'M174 246H262L254 258L272 278H164L182 258Z', 'fill-chk', 1.2, anvil);
      ink(s, rough([[178, 242], [258, 242], [250, 255], [268, 274], [168, 274], [186, 255], [178, 242]], 9, 0.7), { d: 1.2, t: 0.5, w: 2.6, parent: anvil });
      text(s, 218, 298, 'chromium', { cls: 'hand dim', size: 17, anchor: 'middle', d: 1.5, parent: anvil });
      ink(s, pen.line(206, 224, 230, 236, 12, 0.3), { c: 'red', d: 1.9, t: 0.12, w: 2.6 });
      ink(s, pen.line(230, 224, 206, 236, 13, 0.3), { c: 'red', d: 2.02, t: 0.12, w: 2.6 });
      var note = g(s, 'why-note');
      text(s, 316, 86, 'webkit,', { cls: 'hand red', size: 19, d: 2.7, parent: note });
      text(s, 316, 108, 'already on', { cls: 'hand red', size: 19, d: 2.8, parent: note });
      text(s, 316, 130, 'your Mac', { cls: 'hand red', size: 19, d: 2.9, parent: note });
      ink(s, pen.curve([[312, 100], [302, 104], [294, 110]], 4, 0.3), { c: 'red', d: 3.0, t: 0.25, w: 2, parent: note });
      ink(s, pen.head(294, 110, Math.atan2(6, -8), 7), { c: 'red', d: 3.2, t: 0.1, w: 2, parent: note });
    },

    /* The Agents side and pane, sketched. */
    agents: function (s) {
      card(s, 10, 10, 500, 290, 20, 5, 0, { t: 0.9, w: 2.4 });
      ink(s, pen.line(150, 18, 150, 292, 7, 0.4), { c: 'faint', d: 0.4, t: 0.4, w: 1.4 });
      for (var i = 0; i < 3; i++) ink(s, pen.loop(28 + i * 11, 28, 3, 3, 9 + i, 1.05), { d: 0.35, t: 0.15, w: 1.3 });
      ink(s, pen.box(22, 44, 118, 18, 6, 3, 0.3), { d: 0.45, t: 0.3, w: 1.6 });
      var knob = g(s, 'ag-knob');
      shape(s, pen.rect(22, 44, 59, 18, 6), 'fill-ink', 0.55, knob);
      text(s, 51, 57, 'Tabs', { cls: 'tag k1', size: 10, anchor: 'middle', d: 0.6 });
      text(s, 110, 57, 'Agents', { cls: 'tag k2', size: 10, anchor: 'middle', d: 0.6 });
      var tabsL = g(s, 'ag-tabs'); rows(s, 26, 86, 5, 18, 90, 40, 0.6, tabsL);
      var agL = g(s, 'ag-list');
      text(s, 26, 84, '+  New chat', { cls: 'tag2', size: 10, d: 1.3, parent: agL });
      text(s, 26, 106, 'PROJECTS', { cls: 'caps', size: 7.5, d: 1.35, parent: agL });
      text(s, 26, 124, '▭  aere-site', { cls: 'tag2', size: 10, d: 1.4, parent: agL });
      text(s, 26, 148, 'CHATS', { cls: 'caps', size: 7.5, d: 1.45, parent: agL });
      card(s, 20, 156, 122, 22, 7, 12, 1.5, { t: 0.4, w: 1.6, off: 2.5, parent: agL });
      claude(s, 32, 167, 5.5, { c: 'red', d: 1.6, t: 0.3, w: 1.6, parent: agL });
      ink(s, pen.word(44, 110, 171, 6, 7), { d: 1.65, t: 0.3, w: 1.3, parent: agL });
      ink(s, pen.word(44, 100, 198, 6, 8), { d: 1.75, t: 0.3, w: 1.3, parent: agL });
      shape(s, dot(32, 194, 4), 'fill-faint', 1.75, agL);
      // the page
      ink(s, pen.word(170, 260, 52, 9, 3), { d: 0.7, t: 0.4, w: 2 });
      var para = [[70, 120], [86, 112], [102, 124], [118, 96], [146, 118], [162, 108], [178, 90]];
      para.forEach(function (p, k) { ink(s, pen.line(170, p[0], 170 + p[1], p[0], 50 + k, 0.4), { c: 'faint', d: 0.8 + k * 0.04, t: 0.25, w: 2.2 }); });
      // the pane
      card(s, 304, 20, 196, 270, 14, 21, 1.1, { t: 0.7, w: 2 });
      claude(s, 320, 38, 6.5, { c: 'red', d: 1.5, t: 0.3, w: 1.8 });
      ink(s, pen.word(332, 420, 42, 8, 2), { d: 1.55, t: 0.35, w: 1.6 });
      ink(s, pen.line(330, 48, 422, 47, 4, 0.3), { c: 'red', d: 1.85, t: 0.2, w: 1.8 });
      card(s, 376, 64, 112, 26, 9, 31, 2.0, { t: 0.4, w: 1.6, off: 2.5 });
      ink(s, pen.word(388, 470, 81, 7, 5), { d: 2.2, t: 0.3, w: 1.4 });
      text(s, 318, 110, '› Used 2 tools', { cls: 'tag3', size: 8.5, d: 2.6 });
      [[124, 160], [138, 150], [152, 166], [166, 110]].forEach(function (p, k) { ink(s, pen.word(318, 318 + p[1], p[0], 6, 60 + k), { d: 2.8 + k * 0.22, t: 0.35, w: 1.3 }); });
      card(s, 314, 236, 176, 44, 10, 41, 1.3, { t: 0.5, w: 1.6, off: 2.5 });
      shape(s, dot(476, 266, 8), 'fill-ink', 1.6);
      ink(s, pen.line(476, 270, 476, 262, 3, 0.1), { c: 'paper', d: 1.7, t: 0.1, w: 1.8 });
      // the agent at work in the page: a red loop round what it read
      ink(s, pen.loop(214, 102, 56, 26, 7, 1.12, -2.2), { c: 'red', d: 3.6, t: 0.7, w: 2.4 });
      ink(s, pen.curve([[300, 120], [284, 112], [272, 108]], 3, 0.3), { c: 'red', d: 4.2, t: 0.2, w: 2 });
      ink(s, pen.head(272, 108, Math.PI + 0.3, 7), { c: 'red', d: 4.35, t: 0.1, w: 2 });
    },

    spaces: function (s) {
      var stack = g(s, 'sp-stack');
      card(s, 66, 12, 96, 76, 12, 3, 0.2, { t: 0.5, w: 1.6, parent: stack });
      card(s, 58, 18, 96, 76, 12, 4, 0.1, { t: 0.5, w: 1.6, parent: stack });
      var front = g(s, 'sp-front');
      card(s, 50, 24, 96, 76, 12, 5, 0, { t: 0.6, w: 2, parent: front });
      rows(s, 62, 46, 3, 15, 60, 10, 0.4, front);
      [0, 1, 2].forEach(function (k) { ink(s, pen.loop(82 + k * 22, 116, 6, 6, 20 + k, 1.06), { d: 0.6 + k * 0.08, t: 0.25, w: 1.6 }); });
      var ring = g(s, 'sp-ring'); ink(s, pen.loop(82, 116, 9.5, 9.5, 40, 1.1), { c: 'red', d: 0.9, t: 0.35, w: 2.2, parent: ring });
    },

    split: function (s) {
      card(s, 34, 8, 176, 104, 14, 6, 0, { t: 0.7, w: 2 });
      var left = g(s, 'sl-left');
      [26, 38, 50, 62].forEach(function (y, k) { ink(s, pen.line(48, y, 48 + [70, 120, 96, 110][k], y, 30 + k, 0.3), { c: 'faint', d: 0.4 + k * 0.05, t: 0.2, w: 2, parent: left }); });
      ink(s, pen.line(122, 16, 122, 104, 3, 0.4), { d: 1.6, t: 0.3, w: 1.8 });
      [30, 42, 54].forEach(function (y, k) { ink(s, pen.line(134, y, 134 + [56, 64, 40][k], y, 40 + k, 0.3), { c: 'faint', d: 1.9 + k * 0.06, t: 0.2, w: 2 }); });
      var tab = g(s, 'sl-tab');
      card(s, 4, 96, 70, 20, 8, 9, 0.5, { t: 0.4, w: 1.6, off: 2.5, parent: tab });
      shape(s, dot(15, 106, 3), 'fill-red', 0.6, tab);
      ink(s, pen.word(24, 62, 110, 6, 4), { d: 0.6, t: 0.3, w: 1.3, parent: tab });
    },

    tidy: function (s) {
      var mess = g(s, 'td-mess');
      [[20, 30, -12], [70, 20, 8], [30, 64, 6], [96, 56, -9], [48, 96, 11], [110, 94, -4]].forEach(function (m, k) {
        var gg = el('g', { transform: 'rotate(' + m[2] + ' ' + (m[0] + 30) + ' ' + m[1] + ')' }, mess);
        shape(s, dot(m[0], m[1] - 3, 2.6), 'fill-ink', k * 0.06, gg);
        ink(s, pen.word(m[0] + 8, m[0] + 52, m[1], 6, k + 3), { d: k * 0.06, t: 0.3, w: 1.3, parent: gg });
      });
      ink(s, pen.curve([[14, 116], [60, 124], [118, 112], [146, 90]], 5, 0.6), { c: 'red', d: 0.85, t: 0.35, w: 3, parent: mess });
      var br = g(s, 'td-broom'); br.setAttribute('transform', 'translate(-150 60) scale(1.4)'); ink(s, 'M206 8l-14 16M184 20l12 11M184 20l-7 12 8 7 8 1 3-9M190 26l-5 13', { d: 1.5, t: 0.4, w: 1.4, parent: br });
      var neat = g(s, 'td-neat');
      ink(s, 'M150 30V24h14l3 4h28a3 3 0 0 1 3 3v12', { d: 1.5, t: 0.25, w: 1.8, parent: neat });
      ink(s, pen.box(150, 28, 48, 20, 4, 3, 0.3), { d: 1.6, t: 0.3, w: 1.8, parent: neat });
      text(s, 174, 70, 'Reading', { cls: 'hand', size: 13, anchor: 'middle', d: 1.8, parent: neat });
      rows(s, 152, 88, 3, 13, 44, 30, 1.9, neat);
    },

    plane: function (s) {
      ink(s, pen.curve([[10, 110], [50, 100], [70, 40], [110, 60], [140, 70]], 3, 0.4), { c: 'faint', d: 0.2, t: 0.7, w: 1.6 });
      var w = g(s, 'pl-win');
      card(s, 136, 34, 74, 58, 10, 7, 1.4, { t: 0.4, w: 1.8, off: 3, parent: w });
      ink(s, pen.word(146, 196, 56, 6, 2), { d: 1.7, t: 0.3, w: 1.3, parent: w });
      [66, 76].forEach(function (y, k) { ink(s, pen.line(146, y, 146 + [50, 36][k], y, 4 + k, 0.3), { c: 'faint', d: 1.8, t: 0.2, w: 2, parent: w }); });
      var p = g(s, 'pl-plane');
      ink(s, 'M-10 -6 L12 0 L-10 6 L-5 0 Z M-5 0 L12 0', { c: 'red', d: 0.4, t: 0.3, w: 1.8, parent: p });
    },

    ads: function (s) {
      card(s, 14, 8, 192, 106, 14, 8, 0, { t: 0.7, w: 2 });
      [26, 38].forEach(function (y, k) { ink(s, pen.line(28, y, 28 + [120, 90][k], y, 50 + k, 0.3), { c: 'faint', d: 0.4, t: 0.2, w: 2 }); });
      [[28, 52], [92, 52], [156, 52]].forEach(function (b, k) {
        ink(s, pen.box(b[0], b[1], 40, 40, 6, 10 + k, 0.4), { d: 0.5 + k * 0.08, t: 0.3, w: 1.6 });
        text(s, b[0] + 20, b[1] + 25, 'ad', { cls: 'hand dim', size: 14, anchor: 'middle', d: 0.6 + k * 0.08 });
        ink(s, pen.line(b[0] - 3, b[1] - 3, b[0] + 43, b[1] + 43, 20 + k, 0.5), { c: 'red', d: 1.0 + k * 0.25, t: 0.15, w: 2.6 });
        ink(s, pen.line(b[0] + 43, b[1] - 3, b[0] - 3, b[1] + 43, 30 + k, 0.5), { c: 'red', d: 1.1 + k * 0.25, t: 0.15, w: 2.6 });
      });
    },

    pip: function (s) {
      card(s, 10, 10, 150, 96, 14, 4, 0, { t: 0.7, w: 2 });
      ink(s, rough([[74, 40], [100, 58], [74, 76], [74, 40]], 3, 0.3), { d: 0.5, t: 0.4, w: 2 });
      var pop = g(s, 'pp-pop');
      card(s, 132, 66, 80, 52, 9, 7, 1.0, { t: 0.4, w: 2, off: 3, parent: pop });
      ink(s, rough([[166, 82], [180, 92], [166, 102], [166, 82]], 5, 0.2), { c: 'red', d: 1.3, t: 0.3, w: 1.8, parent: pop });
    },

    profiles: function (s) {
      [[16, 'work'], [128, 'home']].forEach(function (p, k) {
        card(s, p[0], 14, 76, 92, 12, 4 + k, k * 0.15, { t: 0.6, w: 1.8 });
        ink(s, pen.loop(p[0] + 38, 42, 11, 11, 8 + k, 1.05), { d: 0.5 + k * 0.15, t: 0.3, w: 1.8 });
        ink(s, pen.curve([[p[0] + 18, 80], [p[0] + 38, 62], [p[0] + 58, 80]], 9 + k, 0.3), { d: 0.7 + k * 0.15, t: 0.3, w: 1.8 });
        text(s, p[0] + 38, 100, p[1], { cls: 'hand', size: 14, anchor: 'middle', d: 0.9 + k * 0.15 });
      });
      ink(s, pen.line(110, 8, 110, 112, 3, 0.8), { c: 'red', d: 1.3, t: 0.4, w: 2.6 });
    },

    arc: function (s) {
      card(s, 8, 24, 70, 76, 12, 3, 0, { t: 0.6, w: 1.8 });
      text(s, 43, 18, 'arc', { cls: 'hand dim', size: 15, anchor: 'middle', d: 0.3 });
      rows(s, 18, 48, 3, 16, 44, 4, 0.4);
      ink(s, pen.curve([[84, 56], [110, 36], [134, 56]], 6, 0.3), { c: 'red', d: 0.9, t: 0.35, w: 2.4 });
      ink(s, pen.head(134, 56, 0.7, 8), { c: 'red', d: 1.2, t: 0.1, w: 2.4 });
      card(s, 142, 24, 70, 76, 12, 7, 0.6, { t: 0.6, w: 2 });
      text(s, 177, 18, 'aere', { cls: 'hand', size: 15, anchor: 'middle', d: 0.9 });
      rows(s, 152, 48, 3, 16, 44, 4, 1.3);
    }
  };

  window.AerePen = { pen: pen, ink: ink, shape: shape, text: text, el: el, rough: rough };

  var nodes = document.querySelectorAll('[data-bart]');
  for (var n = 0; n < nodes.length; n++) { var fn = ART[nodes[n].getAttribute('data-bart')]; if (fn) fn(nodes[n]); }
})();
