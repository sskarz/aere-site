/* Aere brand site motion. Vanilla JS, no dependencies, no network.
   - Hand-drawn outlines: .wob boxes get a seeded-noise wobbly outline + checker shadow that "ink on" when seen.
   - The window follows you: the sidebar tab, address bar and Space color track the section being read.
   - Small looping demos: Command Bar typing, Split View reflow, Peek card, the Keyboard untangle.
   Under prefers-reduced-motion everything is put straight into its final state. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  var SPACES = { coral: '#EE9A7E', blue: '#9DBFE8', green: '#A5D6A7', sun: '#F4D58D' };
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function visible(el) { return el.offsetParent !== null; }

  /* ---- wobbly outline ---- */
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function wobRect(w, h, seed, j) {
    var r = rng(seed * 997 + 13), p = [];
    function pt(x, y) { return [x + (r() - .5) * j, y + (r() - .5) * j]; }
    [[0, 0, w, 0], [w, 0, w, h], [w, h, 0, h], [0, h, 0, 0]].forEach(function (e) {
      var n = Math.max(2, Math.round(Math.hypot(e[2] - e[0], e[3] - e[1]) / 36));
      for (var k = 0; k < n; k++) p.push(pt(e[0] + (e[2] - e[0]) * k / n, e[1] + (e[3] - e[1]) * k / n));
    });
    var d = 'M' + p[0][0].toFixed(1) + ' ' + p[0][1].toFixed(1);
    for (var i = 1; i <= p.length; i++) {
      var a = p[i % p.length], b = p[i - 1];
      d += ' Q' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + ' ' + ((a[0] + b[0]) / 2).toFixed(1) + ' ' + ((a[1] + b[1]) / 2).toFixed(1);
    }
    return d + ' L' + p[0][0].toFixed(1) + ' ' + p[0][1].toFixed(1);
  }
  var seedN = 1;
  function buildWob(el) {
    var old = $('svg.ov', el); if (old) old.remove();
    var w = el.offsetWidth + 12, h = el.offsetHeight + 12;
    if (!w || !h) return;
    var again = !!el.__built; el.__built = 1;
    var s = el.__seed || (el.__seed = seedN++), svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'ov'); svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.setAttribute('aria-hidden', 'true');
    var d = wobRect(w, h, s, 3.2);
    svg.innerHTML = '<path class="sh" transform="translate(5 5)" d="' + d + '"/><path class="bg" d="' + d + '"/>' +
      '<path class="dr" pathLength="1" style="' + (again ? 'animation:none;stroke-dashoffset:0' : 'animation-delay:' + (0.1 + (s % 4) * 0.12) + 's') + '" d="' + d + '"/>';
    el.insertBefore(svg, el.firstChild);
  }

  /* ---- demos ---- */
  function cmdDemo(el) {
    var q = $('.q .ty', el), rows = $$('.res div', el), words = (el.getAttribute('data-words') || 'field,new space').split(','), i = 0;
    function hi(n) { rows.forEach(function (r, k) { r.classList.toggle('hi', k === n); }); }
    if (reduce) { q.textContent = words[0]; hi(0); return; }
    (function run() {
      var w = words[i % words.length], c = 0; q.textContent = ''; hi(-1);
      (function t() {
        if (!visible(el)) return setTimeout(t, 800);
        if (c <= w.length) { q.textContent = w.slice(0, c++); setTimeout(t, 75); }
        else { hi(i % rows.length); setTimeout(function () { i++; run(); }, 2100); }
      })();
    })();
  }
  function panesDemo(el) {
    var modes = ['l2', 'l3', ''], m = 0;
    if (reduce) return;
    setInterval(function () { if (!visible(el)) return; m = (m + 1) % 3; el.className = 'panes ' + modes[m]; }, 2300);
  }
  function peekDemo(el) {
    if (reduce) { el.classList.add('open'); return; }
    setInterval(function () { if (visible(el)) el.classList.toggle('open'); }, 2700);
  }
  function untangle(el) {
    var m = $('.m', el), c = $('.c', el), txt = el.getAttribute('data-clean');
    if (reduce) { m.classList.add('s'); c.textContent = txt; return; }
    (function run() {
      m.classList.remove('s'); c.textContent = '';
      setTimeout(function () {
        m.classList.add('s'); var i = 0;
        (function t() {
          if (!visible(el)) return setTimeout(t, 800);
          if (i <= txt.length) { c.textContent = txt.slice(0, i++); setTimeout(t, 45); } else setTimeout(run, 2800);
        })();
      }, 1300);
    })();
  }
  var DEMOS = { '[data-cmd]': cmdDemo, '[data-panes]': panesDemo, '[data-peek]': peekDemo, '[data-untangle]': untangle };

  /* ---- the window ---- */
  function initWin(win) {
    var page = $('.page', win), secs = $$('.sec', page), tabs = $$('.tab[data-sec]', win), dots = $$('.dots button', win);
    var uPath = $('.url b', win), hint = $('.hint', page), cur = -1;
    function secIndex(id) { for (var i = 0; i < secs.length; i++) if (secs[i].id === id) return i; return -1; }
    function go(i) { if (i > -1) page.scrollTo({ top: secs[i].offsetTop, behavior: reduce ? 'auto' : 'smooth' }); }
    function set(i) {
      var s = secs[i];
      tabs.forEach(function (t) { var on = secIndex(t.getAttribute('data-sec')) === i; t.classList.toggle('on', on); if (on) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
      win.style.setProperty('--sp', SPACES[s.getAttribute('data-sp')] || SPACES.coral);
      if (uPath) uPath.textContent = s.getAttribute('data-url') || '';
      dots.forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-sp') === s.getAttribute('data-sp')); });
    }
    function tick() {
      var mid = page.scrollTop + page.clientHeight * .5, best = 0;
      secs.forEach(function (s, i) { if (s.offsetTop <= mid) best = i; });
      if (best !== cur) { cur = best; set(best); }
      if (hint) hint.style.opacity = page.scrollTop > 40 ? 0 : 1;
    }
    page.addEventListener('scroll', tick, { passive: true });
    tabs.forEach(function (t) { t.addEventListener('click', function (e) { var i = secIndex(t.getAttribute('data-sec')); if (i > -1) { e.preventDefault(); go(i); } }); });
    dots.forEach(function (b) { b.addEventListener('click', function () { var sp = b.getAttribute('data-sp'); for (var i = 0; i < secs.length; i++) if (secs[i].getAttribute('data-sp') === sp) return go(i); }); });
    $$('[data-go]', page).forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); go(secIndex(a.getAttribute('data-go'))); }); });

    /* ink-on when a section is read; demos start when first seen */
    var started = {};
    function enter(s) {
      if (s.classList.contains('in')) return;
      s.classList.add('in');
      $$('.wob', s).forEach(buildWob);
      Object.keys(DEMOS).forEach(function (sel) { $$(sel, s).forEach(function (el) { if (!el.__d) { el.__d = 1; DEMOS[sel](el); } }); });
    }
    if (reduce || !('IntersectionObserver' in window)) secs.forEach(enter);
    else {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) enter(e.target); }); }, { root: page, threshold: .3 });
      secs.forEach(function (s) { io.observe(s); });
    }
    if (location.hash) { var hi = secIndex(location.hash.slice(1)); if (hi > -1) { page.scrollTop = secs[hi].offsetTop; } }
    tick(); enter(secs[cur > -1 ? cur : 0]);
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { $$('.sec.in .wob', page).forEach(buildWob); }, 200); });
  }

  /* Download buttons always point at the newest .dmg: ask GitHub for the latest release and use its dmg asset.
     Until that answers (or if it fails, e.g. rate limit or offline) they keep the releases/latest page. */
  function initDownloads() {
    var links = $$('a[data-dmg]');
    if (!links.length) return;
    function apply(url, ver) { links.forEach(function (a) { a.href = url; if (ver) a.setAttribute('title', 'Aere Browser ' + ver); }); }
    try { var c = JSON.parse(sessionStorage.getItem('aere-dmg') || 'null'); if (c && c.url) apply(c.url, c.ver); } catch (e) {}
    if (!window.fetch) return;
    fetch('https://api.github.com/repos/sskarz/aere-browser/releases/latest', { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (rel) {
        var a = (rel.assets || []).filter(function (x) { return /\.dmg$/i.test(x.name); })[0];
        if (!a) return;
        var ver = (rel.tag_name || '').replace(/^v/, '');
        apply(a.browser_download_url, ver);
        try { sessionStorage.setItem('aere-dmg', JSON.stringify({ url: a.browser_download_url, ver: ver })); } catch (e) {}
      })
      .catch(function () {});
  }

  try { sessionStorage.removeItem('aere-wipe'); } catch (e) {} /* a leftover flag from the keyboard site's page wipe */
  $$('.win').forEach(initWin);
  initDownloads();
})();
