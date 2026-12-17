/* Aere site v2 motion. Vanilla JS, no dependencies, no network except the optional GitHub release lookup.
   Everything animated steps from wall-clock time (not frame counts), and stops when off screen or when the
   visitor prefers reduced motion. */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (x, a, b) { return Math.max(a == null ? 0 : a, Math.min(b == null ? 1 : b, x)); };
  var smooth = function (x) { x = clamp(x); return x * x * (3 - 2 * x); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var NS = 'http://www.w3.org/2000/svg';

  /* seeded noise so the tangle is the same on every visit */
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  /* Catmull-Rom through points -> cubic bezier path */
  function curve(p) {
    var d = 'M' + p[0][0].toFixed(1) + ' ' + p[0][1].toFixed(1);
    for (var i = 0; i < p.length - 1; i++) {
      var a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
      d += 'C' + (b[0] + (c[0] - a[0]) / 6).toFixed(1) + ' ' + (b[1] + (c[1] - a[1]) / 6).toFixed(1) + ' ' +
        (c[0] - (e[0] - b[0]) / 6).toFixed(1) + ' ' + (c[1] - (e[1] - b[1]) / 6).toFixed(1) + ' ' + c[0].toFixed(1) + ' ' + c[1].toFixed(1);
    }
    return d;
  }

  /* ---------------------------------------------------------------- scenes: add .on when scrolled into view */
  var enter = [];
  function scenes() {
    var list = $$('.scene');
    var hero = $$('.scene.now');
    hero.forEach(function (n) { setTimeout(function () { n.classList.add('on'); fire(n); }, 60); });
    list = list.filter(function (n) { return hero.indexOf(n) < 0; });
    if (reduce || !('IntersectionObserver' in window)) { list.forEach(function (n) { n.classList.add('on'); fire(n); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return; e.target.classList.add('on'); fire(e.target); io.unobserve(e.target); });
    }, { rootMargin: '0px 0px -12% 0px' });
    list.forEach(function (n) { io.observe(n); });
  }
  function fire(n) { enter.forEach(function (h) { if (h[0] === n) h[1](); }); }
  function onEnter(n, fn) { enter.push([n, fn]); }

  /* ---------------------------------------------------------------- THE THREADS
     A knot of coloured threads that you can pull straight. One engine, two uses: the browser hero (tabs) and
     the home hero (two products). Lanes end in chips. Drag across the threads to tangle them; they spring back. */
  function Threads(host) {
    var cfg = host.getAttribute('data-threads');
    var lanes = cfg === 'home' ?
      [{ c: '#EE9A7E', t: 'Aere Browser', s: 'Mac', href: 'browser/' }, { c: '#9DBFE8', t: 'Aere Keyboard', s: 'iPhone', href: 'keyboard/' }] :
      [{ c: '#EE9A7E', t: 'Field Notes', s: 'Work' }, { c: '#9DBFE8', t: 'Inbox', s: 'Work' }, { c: '#A5D6A7', t: 'Recipes', s: 'Home' },
        { c: '#F4D58D', t: 'Flights', s: 'Trips' }, { c: '#151515', t: 'Docs', s: 'Work', ink: 1 }, { c: '#C92A2A', t: 'Reading list', s: 'Home', red: 1 }];
    var W = 620, H = cfg === 'home' ? 300 : 380, N = 9, X0 = 26, X1 = 440, spool = H / 2;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'tg', role: 'img', 'aria-label': cfg === 'home' ? 'Two threads pulled straight, one to Aere Browser and one to Aere Keyboard' : 'A tangle of tabs pulled into tidy rows' });
    host.insertBefore(svg, host.firstChild);
    var defs = el('defs', {}, svg);
    var pat = el('pattern', { id: 'chk-' + cfg, width: 3, height: 3, patternUnits: 'userSpaceOnUse' }, defs);
    el('rect', { width: 1.5, height: 1.5, fill: 'currentColor' }, pat); el('rect', { x: 1.5, y: 1.5, width: 1.5, height: 1.5, fill: 'currentColor' }, pat);
    var gap = (H - 90) / Math.max(1, lanes.length - 1);
    var items = lanes.map(function (l, i) {
      var r = rng(31 + i * 17);
      var tang = [], ph = r() * 6, fq = 0.9 + r() * 1.3, am = 60 + r() * 70;
      for (var k = 0; k < N; k++) tang.push({ ox: (r() - 0.5) * 70, a: am, p: ph + k * fq, off: (r() - 0.5) * 40 });
      var y = lanes.length === 1 ? H / 2 : 45 + i * gap;
      var path = el('path', { class: 'tline', stroke: l.c }, svg);
      if (l.ink) path.setAttribute('stroke', 'var(--ink)');
      if (l.red) path.setAttribute('stroke', 'var(--accent)');
      return { l: l, y: y, tang: tang, path: path };
    });
    /* chips at the end of each lane */
    items.forEach(function (it) {
      var w = cfg === 'home' ? 150 : 128, h = 42, x = X1 + 6;
      var g = el(it.l.href ? 'a' : 'g', { class: 'tchip', tabindex: it.l.href ? 0 : -1 }, svg);
      if (it.l.href) { g.setAttributeNS('http://www.w3.org/1999/xlink', 'href', it.l.href); g.setAttribute('href', it.l.href); g.setAttribute('aria-label', it.l.t + ' for ' + it.l.s); }
      el('rect', { class: 'sh', x: x + 4, y: it.y - h / 2 + 4, width: w, height: h, rx: 9, fill: 'url(#chk-' + cfg + ')', style: 'color:var(--ink)' }, g);
      el('rect', { class: 'f', x: x, y: it.y - h / 2, width: w, height: h, rx: 9 }, g);
      el('circle', { cx: x + 16, cy: it.y, r: 6.5, fill: it.l.c, stroke: 'var(--ink)', 'stroke-width': 1.6 }, g).setAttribute('fill', it.l.ink ? 'var(--ink)' : it.l.red ? 'var(--accent)' : it.l.c);
      var t = el('text', { x: x + 31, y: it.y - 2 }, g); t.textContent = it.l.t;
      var s = el('text', { x: x + 31, y: it.y + 12, class: 'sm' }, g); s.textContent = it.l.s;
      it.chip = g;
    });
    var spoolC = el('circle', { cx: X0 - 8, cy: spool, r: 9, fill: 'var(--accent)', stroke: 'var(--ink)', 'stroke-width': 2 }, svg);

    var p = reduce ? 1 : 0, v = 0, running = false, visible = true, last = 0, born = 0, kick = 0, ptr = null, lastPtr = null;
    function layout(t) {
      var sway = reduce ? 0 : 1;
      items.forEach(function (it, idx) {
        var pts = [];
        for (var k = 0; k < N; k++) {
          var f = k / (N - 1), x = lerp(X0, X1, f);
          var bell = Math.sin(Math.PI * f); /* 0 at both ends: the spool end and the chip end stay pinned */
          var T = it.tang[k];
          var lane = lerp(spool + (idx - (lanes.length - 1) / 2) * 3, it.y, smooth(f * 2.4));
          var wob = Math.sin(t * 0.0012 + idx + k * 0.9) * 1.6 * sway;
          var tangled = spool + T.off * bell * 2 + Math.sin(T.p + t * 0.0009 * sway) * T.a * bell;
          var yy = lerp(tangled, lane + wob, smooth(p));
          var xx = x + T.ox * bell * (1 - smooth(p)) * 2;
          pts.push([xx, yy]);
        }
        /* a pointer pulling the threads sideways */
        if (ptr && kick > 0.01) {
          pts.forEach(function (q) { var dy = q[1] - ptr.y, dx = q[0] - ptr.x, d = Math.hypot(dx, dy); if (d < 90) q[1] += (dy / (d + 1)) * (90 - d) * 0.35 * kick; });
        }
        it.path.setAttribute('d', curve(pts));
        it.chip.style.opacity = String(0.15 + 0.85 * smooth((p - 0.35) / 0.65));
      });
    }
    function frame(now) {
      if (!running) return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      /* spring toward straight */
      var target = born ? 1 : 0;
      if (born && now - born < 0) target = 0;
      v += ((target - p) * 38 - v * 7.5) * dt; p += v * dt; p = clamp(p, -0.15, 1.02);
      kick *= Math.pow(0.02, dt);
      layout(now);
      if (visible || !('IntersectionObserver' in window)) requestAnimationFrame(frame); else running = false;
    }
    function start() { if (running) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
    function untangle(delay) { p = 0; v = 0; born = 0; setTimeout(function () { born = performance.now(); start(); }, delay || 0); }
    layout(0);
    if (reduce) { host.classList.add('still'); }
    else {
      svg.addEventListener('pointermove', function (e) {
        var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
        if (lastPtr) { var sp = Math.hypot(x - lastPtr.x, y - lastPtr.y); kick = clamp(kick + sp / 60, 0, 1.4); v -= sp * 0.9 * (x < X1 ? 1 : 0.3); }
        lastPtr = ptr = { x: x, y: y }; start();
      });
      svg.addEventListener('pointerleave', function () { lastPtr = null; });
      var io = new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; if (visible) start(); }, { threshold: 0.05 });
      io.observe(host);
      onEnter(host, function () { untangle(250); });
      if (host.classList.contains('on')) untangle(250);
    }
    var btn = $('button[data-retangle]', host);
    if (btn) btn.addEventListener('click', function () { if (reduce) return; p = -0.1; v = -3; born = performance.now(); kick = 1; start(); setTimeout(function () { p = 0; v = 0; born = 0; start(); setTimeout(function () { born = performance.now(); }, 450); }, 30); });
  }

  /* ---------------------------------------------------------------- PERFORMANCE STAGE
     Numbers: docs/features/m17-performance.md in sskarz/aere-browser (2026-12-04, M4 Pro, medians of 3 runs). */
  var BR = { aere: 'Aere', safari: 'Safari', chrome: 'Chrome', zen: 'Zen' };
  var DATA = {
    mem: { 10: { aere: 581, chrome: 842, safari: 1156, zen: 2985 }, 30: { aere: 958, chrome: 1343, safari: 2322, zen: 5532 } },
    start: { aere: 460, chrome: 502, zen: 1168, safari: 1261 },
    load: { aere: 12, chrome: 32, zen: 36, safari: 76 },
    energy: { chrome: 4.5, aere: 6.1, safari: 32.5, zen: 82.6 }
  };
  function fmt(n, unit) {
    if (unit === 'MB') return n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + ' GB' : Math.round(n) + ' MB';
    if (unit === 'ms') return n >= 1000 ? (n / 1000).toFixed(2) + ' s' : Math.round(n) + ' ms';
    return (n < 10 ? n.toFixed(1) : Math.round(n)) + ' mW';
  }
  function bars(host, data, unit) {
    if (window.AerePen) return drawnBars(host, data, unit);
    var keys = Object.keys(data).sort(function (a, b) { return data[a] - data[b]; });
    var max = Math.max.apply(null, keys.map(function (k) { return data[k]; }));
    host.innerHTML = '';
    keys.forEach(function (k) {
      var d = document.createElement('div'); d.className = 'bar' + (k === 'aere' ? ' me' : '');
      d.style.setProperty('--w', (data[k] / max * 100 * 0.78).toFixed(1) + '%');
      d.innerHTML = '<span class="nm">' + BR[k] + '</span><div class="tr"><i class="fill"></i><b class="val">' + fmt(data[k], unit) + '</b></div>';
      host.appendChild(d);
    });
  }
  /* The same chart in ink: a hand-drawn box per browser, Aere's filled red, the rest hatched. Redraws each time its
     scene comes on (the .draw/.pop transitions key off .on). */
  function drawnBars(host, data, unit) {
    var P = window.AerePen, keys = Object.keys(data).sort(function (a, b) { return data[a] - data[b]; });
    var max = Math.max.apply(null, keys.map(function (k) { return data[k]; })), narrow = (host.clientWidth || innerWidth) < 520;
    var rowH = 56, W0 = narrow ? 76 : 104, span = narrow ? 196 : 330, VW = narrow ? 360 : 560, fs = narrow ? 18 : 16;
    host.innerHTML = '';
    host.classList.add('drawn');
    var svg = P.el('svg', { viewBox: '0 0 ' + VW + ' ' + (keys.length * rowH + 30), 'class': 'dbars', 'aria-hidden': 'true' }, host);
    keys.forEach(function (k, i) {
      var y = 26 + i * rowH, w = Math.max(14, data[k] / max * span), me = k === 'aere', d = 0.15 + i * 0.14;
      P.text(svg, W0 - 12, y + 20, BR[k], { cls: 'bn' + (me ? ' me' : ''), size: fs, anchor: 'end', d: d });
      P.shape(svg, P.pen.rect(W0 + 4, y + 4, w, 28, 7), 'fill-chk', d + 0.35);
      P.shape(svg, P.pen.rect(W0, y, w, 28, 7), me ? 'fill-red' : 'fill-card', d + 0.35);
      P.ink(svg, P.pen.box(W0, y, w, 28, 7, 11 + i * 7, 0.8), { d: d, t: 0.45 + w / 900, w: me ? 2.6 : 2 });
      P.text(svg, W0 + w + 16, y + 21, fmt(data[k], unit), { cls: 'hand bv' + (me ? ' red' : ''), size: narrow ? 21 : 19, d: d + 0.5 });
    });
    P.text(svg, VW - 4, 12, 'shorter is better', { cls: 'hand dim', size: narrow ? 16 : 14, anchor: 'end', d: 1.1 });
  }
  function ratio(a, b) { var r = a / b; return r >= 10 ? Math.round(r) : r.toFixed(1); }
  function countUp(node, to, dur) {
    if (reduce) { node.textContent = String(to); return; }
    var t0 = performance.now(), dec = String(to).indexOf('.') >= 0; to = +to;
    (function step(now) {
      var f = clamp((now - t0) / dur), v = to * (1 - Math.pow(1 - f, 3));
      node.textContent = dec ? v.toFixed(1) : String(Math.round(v));
      if (f < 1) requestAnimationFrame(step);
    })(t0);
  }

  function perf() {
    var root = $('.perf'); if (!root) return;
    var scenesEl = $$('.pscene', root), tabs = $$('.ptabs button', root), prog = $$('.pprog i', root);
    var flat = reduce || !('IntersectionObserver' in window);
    var mem = 30;
    function fill(i) {
      var s = scenesEl[i], big = $('.bignum .n', s), claim = $('.pclaim', s), note = $('.pnote', s), host = $('.bars', s);
      if (i === 0) {
        var m = DATA.mem[mem]; bars(host, m, 'MB');
        big.setAttribute('data-to', ratio(m.safari, m.aere));
        claim.textContent = 'less memory than Safari with ' + mem + ' tabs open.';
        note.innerHTML = '<strong>' + ratio(m.zen, m.aere) + '×</strong> less than Zen, <strong>' + ratio(m.chrome, m.aere) + '×</strong> less than Chrome. Same WebKit as Safari, without the extra weight.';
      } else if (i === 1) {
        bars(host, DATA.start, 'ms'); big.setAttribute('data-to', ratio(DATA.start.safari, DATA.start.aere));
        claim.textContent = 'faster to first paint than Safari.';
        note.innerHTML = 'Aere is ready in <strong>' + DATA.start.aere + ' ms</strong>. Chrome takes ' + DATA.start.chrome + ' ms, Zen ' + (DATA.start.zen / 1000).toFixed(2) + ' s.';
      } else if (i === 2) {
        bars(host, DATA.load, 'ms'); big.setAttribute('data-to', ratio(DATA.load.safari, DATA.load.aere));
        claim.textContent = 'faster page load than Safari.';
        note.innerHTML = 'A news article loads in <strong>' + DATA.load.aere + ' ms</strong>, against ' + DATA.load.chrome + ' for Chrome and ' + DATA.load.zen + ' for Zen.';
      } else {
        bars(host, DATA.energy, 'mW'); big.setAttribute('data-to', ratio(DATA.energy.safari, DATA.energy.aere));
        claim.textContent = 'less idle energy than Safari, 30 tabs.';
        note.innerHTML = 'Zen burns <strong>' + ratio(DATA.energy.zen, DATA.energy.aere) + '×</strong> more. <strong>Chrome still idles lower</strong> (' + DATA.energy.chrome + ' mW). That is the next thing on the list.';
      }
      big.textContent = flat || scenesEl[i].classList.contains('on') ? big.getAttribute('data-to') : '0';
    }
    scenesEl.forEach(function (s, i) { fill(i); });
    $$('.toggle2 button', root).forEach(function (b) {
      b.addEventListener('click', function () {
        mem = +b.getAttribute('data-tabs');
        $$('.toggle2 button', root).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        var s = scenesEl[0]; s.classList.remove('on'); fill(0); void s.offsetWidth; s.classList.add('on'); countUp($('.bignum .n', s), $('.bignum .n', s).getAttribute('data-to'), 900);
      });
    });
    if (flat) { root.classList.add('flat'); scenesEl.forEach(function (s) { s.classList.add('on'); }); return; }
    var cur = -1;
    function set(i) {
      if (i === cur) return; cur = i;
      scenesEl.forEach(function (s, j) {
        var was = s.classList.contains('on'), now = j === i;
        s.classList.toggle('on', now);
        if (now && !was) { var n = $('.bignum .n', s); countUp(n, n.getAttribute('data-to'), 1000); }
      });
      tabs.forEach(function (t, j) { t.setAttribute('aria-selected', String(j === i)); });
      prog.forEach(function (t, j) { t.classList.toggle('on', j === i); });
    }
    function onScroll() {
      var r = root.getBoundingClientRect(), span = r.height - innerHeight;
      if (cur < 0 && r.top > innerHeight * 0.4) return;
      var f = span > 0 ? clamp(-r.top / span) : 0;
      set(Math.min(scenesEl.length - 1, Math.floor(f * scenesEl.length)));
    }
    var tick = false;
    addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; onScroll(); }); }, { passive: true });
    addEventListener('resize', onScroll);
    tabs.forEach(function (t, j) {
      t.addEventListener('click', function () {
        var r = root.getBoundingClientRect(), span = r.height - innerHeight;
        scrollTo({ top: scrollY + r.top + span * ((j + 0.5) / scenesEl.length), behavior: 'smooth' });
      });
    });
    onScroll();
  }

  /* ---------------------------------------------------------------- typed terminal */
  function terminal() {
    var t = $('.term[data-type]'); if (!t) return;
    var lines = $$('[data-line]', t), full = lines.map(function (l) { return l.innerHTML; });
    if (reduce) return;
    lines.forEach(function (l) { l.style.visibility = 'hidden'; });
    onEnter(t.closest('.scene'), function () {
      var i = 0;
      (function next() {
        if (i >= lines.length) return;
        var l = lines[i], html = full[i], j = 0; l.style.visibility = 'visible'; l.innerHTML = '';
        (function type() {
          /* keep tags whole */
          if (j < html.length) { if (html[j] === '<') j = html.indexOf('>', j) + 1; else j++; l.innerHTML = html.slice(0, j); setTimeout(type, 14); }
          else { i++; setTimeout(next, 260); }
        })();
      })();
    });
  }

  /* ---------------------------------------------------------------- Download button: newest .dmg */
  function downloads() {
    var links = $$('a[data-dmg]'); if (!links.length || !window.fetch) return;
    function apply(url, ver) { links.forEach(function (a) { a.href = url; if (ver) { a.setAttribute('title', 'Aere Browser ' + ver); $$('.ver', a).forEach(function (s) { s.textContent = ' ' + ver; }); } }); }
    try { var c = JSON.parse(sessionStorage.getItem('aere-dmg') || 'null'); if (c && c.url) apply(c.url, c.ver); } catch (e) {}
    fetch('https://api.github.com/repos/sskarz/aere-browser/releases/latest', { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (rel) {
        var a = (rel.assets || []).filter(function (x) { return /\.dmg$/i.test(x.name); })[0]; if (!a) return;
        var ver = (rel.tag_name || '').replace(/^v/, ''); apply(a.browser_download_url, ver);
        try { sessionStorage.setItem('aere-dmg', JSON.stringify({ url: a.browser_download_url, ver: ver })); } catch (e) {}
      }).catch(function () {});
  }

  window.__aere = 1;
  $$('[data-threads]').forEach(Threads);
  scenes();
  perf();
  terminal();
  downloads();
})();
