/* Aere Browser, live on the page. A working copy of the app's window: Spaces that slide, the Command Bar, Split View by
   dragging a tab, Fold (⇧-click a link), a sidebar that hides and floats back, and a Sketchbook you can draw on.
   The pages are the same invented sites the app's README recordings use (ReadmeMediaE2ETests.swift).
   Plus: a guided tour, "Show me" automation, the real recordings, and the intro. Vanilla JS, no network. */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  var stage = $('[data-demo]');
  if (!stage) return;

  /* ------------------------------------------------------------------ the invented sites */
  var SITES = {
    'field-notes': { name: 'Field Notes', tag: 'A journal about making things', kicker: 'Essay', h: 14, host: 'fieldnotes.blog',
      head: 'Why the best tools feel like paper', body: ['Paper never asks you to log in. It forgives a crooked line, keeps a margin for second thoughts and folds into a pocket.', 'Software can borrow those manners: fewer buttons, quiet surfaces, and the work in front of everything else.', 'This week: sketchbooks, sticky notes, and the tidy desk that never stays tidy.'] },
    tidewater: { name: 'Tidewater', tag: 'Slow travel along the coast', kicker: 'Guide', h: 200, host: 'tidewater.travel',
      head: 'Three days of ferries, lighthouses and chowder', body: ['Catch the first boat at 7:10 and the harbour is still yours. By noon the island café has fresh bread.', 'Day two follows the cliff path to the old light. Day three is for the tide pools.', 'Bring a jumper. The wind always wins.'] },
    'kettle-and-crumb': { name: 'Kettle & Crumb', tag: 'Recipes for slow weekends', kicker: 'Recipe', h: 32, host: 'kettleandcrumb.com',
      head: 'Brown butter shortbread with sea salt', body: ['Brown the butter until it smells like toffee, then let it cool until it sets again.', 'Rub it into flour and sugar, press into a tin and bake low until pale gold.', "Salt the top while it's warm. Hide a few pieces for later."] },
    'orbit-weekly': { name: 'Orbit Weekly', tag: 'Space, science and small wonders', kicker: 'This week', h: 255, host: 'orbitweekly.news',
      head: 'A comet will pass close enough to see without a telescope', body: ['Look west just after sunset from Thursday. The tail points away from the Sun.', 'Binoculars help, a dark field helps more, and patience helps most.', "Also: a new map of the Moon's south pole."] },
    paperworks: { name: 'Paperworks', tag: 'A gallery of printed things', kicker: 'Gallery', h: 340, host: 'paperworks.gallery',
      head: 'Posters from a riso studio', body: ['Two inks, slightly out of register, on cream stock.', 'Every print is a little different; the studio keeps the misprints too.', 'Opening Friday at six.'] },
    trailhead: { name: 'Trailhead', tag: 'Walks worth the early start', kicker: 'Route', h: 135, host: 'trailhead.guide',
      head: 'The ridge loop: 11 km, one big view', body: ['Park by the old mill and follow the stream until the trees open.', 'The ridge is short but steep; the view of both valleys is worth every step.', 'Back down through the beech wood.'] }
  };
  var ORDER = Object.keys(SITES);
  function linksFor(slug) { var i = ORDER.indexOf(slug); return [1, 2, 3].map(function (k) { return ORDER[(i + k) % ORDER.length]; }); }

  function pageHTML(slug) {
    var s = SITES[slug];
    return '<div class="fx" style="--h:' + s.h + '"><header><div class="brand"><span class="dot"></span>' + esc(s.name) + '</div><nav><a>Latest</a><a>Archive</a><a>About</a></nav></header>' +
      '<main><div><span class="kicker">' + esc(s.kicker) + '</span><h1>' + esc(s.head) + '</h1>' + s.body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div><div class="art"></div></main>' +
      '<div class="more">' + linksFor(slug).map(function (l) { return '<a data-go="' + l + '">' + esc(SITES[l].name) + ' →</a>'; }).join('') + '</div>' +
      '<section class="cards"><div class="card"><i></i><b>Notes from the week</b><span>Small things worth keeping.</span></div><div class="card"><i></i><b>From the archive</b><span>An old favourite, revisited.</span></div><div class="card"><i></i><b>Letters</b><span>Readers write back.</span></div></section></div>';
  }

  /* ------------------------------------------------------------------ icons (stroked like the app's Scribble icons) */
  var IC = {
    side: '<rect x="2.5" y="3.5" width="13" height="11" rx="2"/><path d="M7 3.5v11"/>',
    back: '<path d="M11 4 6 9l5 5"/>', fwd: '<path d="m7 4 5 5-5 5"/>',
    reload: '<path d="M14.5 8.5a5.5 5.5 0 1 1-2-4.3"/><path d="M13 2.5v2.8h-2.8"/>',
    lock: '<rect x="3.5" y="7" width="8" height="6" rx="1.5"/><path d="M5.5 7V5.5a2 2 0 0 1 4 0V7"/>',
    tune: '<path d="M3 5h7M13 5h2M3 13h2M8 13h7"/><circle cx="11.5" cy="5" r="1.6"/><circle cx="6.5" cy="13" r="1.6"/>',
    folder: '<path d="M2.5 5.5a1.5 1.5 0 0 1 1.5-1.5h3l1.5 1.8H14a1.5 1.5 0 0 1 1.5 1.5v5.7a1.5 1.5 0 0 1-1.5 1.5H4a1.5 1.5 0 0 1-1.5-1.5z"/>',
    broom: '<path d="M11.5 3 7.8 9.4"/><path d="M5.2 8.6 9.6 11l-1.7 4.5c-2.3-.6-4.6-2-5.6-4z"/>',
    easel: '<path d="M4 3.5h10v7H4z"/><path d="M6 10.5 4.5 15M12 10.5l1.5 4.5M9 10.5V14"/>',
    x: '<path d="m4 4 10 10M14 4 4 14"/>', chev: '<path d="m4 7 5 5 5-5"/>', dl: '<path d="M9 3v8M5.5 8 9 11.5 12.5 8M4 14.5h10"/>',
    box: '<rect x="3" y="4" width="12" height="3" rx="1"/><path d="M4 7v6.5a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V7M7.5 10h3"/>',
    search: '<circle cx="8" cy="8" r="4.5"/><path d="m11.5 11.5 3.5 3.5"/>', tab: '<rect x="3" y="4" width="12" height="10" rx="2"/><path d="M3 7.5h12"/>',
    cmd: '<path d="M6 6h6v6H6z"/><path d="M6 6a2 2 0 1 1 0-.1M12 6a2 2 0 1 0 0-.1M6 12a2 2 0 1 0 0 .1M12 12a2 2 0 1 1 0 .1"/>',
    split: '<rect x="2.5" y="3.5" width="13" height="11" rx="2"/><path d="M9 3.5v11"/>', expand: '<path d="M10.5 3.5h4v4M7.5 14.5h-4v-4M14.5 3.5l-5 5M3.5 14.5l5-5"/>',
    space: '<circle cx="9" cy="9" r="5.5"/><path d="M9 6.5v5M6.5 9h5"/>'
  };
  function ic(name, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 18 18" aria-hidden="true">' + IC[name] + '</svg>'; }

  /* ------------------------------------------------------------------ state */
  var COLORS = { studio: '#EB9073', travel: '#60AEE6', kitchen: '#7EE87B', extra: '#F4D58D' };
  var nextId = 1, S;
  function tab(site, extra) { var t = { id: 't' + (nextId++), site: site, hist: [site], hi: 0 }; for (var k in extra) t[k] = extra[k]; return t; }
  function fresh() {
    nextId = 1;
    var orbit = tab('orbit-weekly'), paper = tab('paperworks'), mood = tab('easel', { title: 'Moodboard' }), notes = tab('field-notes');
    var tide = tab('tidewater'), trail = tab('trailhead'), kettle = tab('kettle-and-crumb');
    return {
      cur: 0, hidden: false,
      spaces: [
        { name: 'Studio', color: COLORS.studio, favs: [orbit], pinned: [{ folder: 'Inspiration', open: true, tabs: [paper] }], today: [mood, notes], sel: notes.id, split: null },
        { name: 'Travel', color: COLORS.travel, favs: [], pinned: [tide], today: [trail], sel: trail.id, split: null },
        { name: 'Kitchen', color: COLORS.kitchen, favs: [], pinned: [], today: [kettle], sel: kettle.id, split: null }
      ],
      strokes: []
    };
  }
  S = fresh();

  function allTabs(sp) {
    var out = sp.favs.slice();
    sp.pinned.forEach(function (p) { if (p.folder) out = out.concat(p.tabs); else out.push(p); });
    return out.concat(sp.today);
  }
  function find(id) {
    for (var i = 0; i < S.spaces.length; i++) { var t = allTabs(S.spaces[i]).filter(function (x) { return x.id === id; })[0]; if (t) return { tab: t, space: i }; }
    return null;
  }
  function space() { return S.spaces[S.cur]; }
  function selTab() { var f = find(space().sel); return f && f.space === S.cur ? f.tab : null; }
  function title(t) {
    if (t.site === 'easel') return t.title || 'Sketchbook';
    if (t.site === 'search') return t.q + ' · Search';
    var s = SITES[t.site]; return s.name + ' · ' + s.tag;
  }
  function host(t) { return !t ? 'Search or enter address' : t.site === 'easel' ? 'Sketchbook' : t.site === 'search' ? 'search · ' + t.q : SITES[t.site].host; }
  function letter(t) { return t.site === 'easel' ? '' : t.site === 'search' ? '?' : SITES[t.site].name[0]; }

  /* ------------------------------------------------------------------ build the window */
  stage.innerHTML = '<div class="aw-scale"><div class="aw-shadow"></div><div class="aw" tabindex="0" role="application" aria-label="Aere Browser, live demo. Click around.">' +
    '<aside class="aw-sb"><div class="aw-top"><span class="aw-lights" aria-hidden="true"><i></i><i></i><i></i></span><button data-a="side" aria-label="Hide sidebar (⌘S)">' + ic('side') + '</button><span class="gap"></span>' +
    '<button data-a="back" aria-label="Back">' + ic('back') + '</button><button data-a="fwd" aria-label="Forward">' + ic('fwd') + '</button><button data-a="reload" aria-label="Reload">' + ic('reload') + '</button></div>' +
    '<button class="aw-url" data-a="url" aria-label="Command Bar"><svg class="ic" viewBox="0 0 18 18">' + IC.tab + '</svg><span class="host"></span>' + ic('lock', 'lock') + ic('tune') + '</button>' +
    '<div class="aw-sbc"></div><div class="aw-bottom"><div class="aw-prof"><span class="pill"><span class="aw-fi">P</span>Personal</span><span class="gap" style="flex:1"></span>' + ic('dl') + ic('box') + '</div>' +
    '<div class="aw-bar"><span class="lib" aria-hidden="true"></span><span class="dots"></span><button class="plus" data-a="newspace" aria-label="New Space">+</button></div></div></aside>' +
    '<div class="aw-edge"></div><div class="aw-main"><div class="aw-pages"></div></div>' +
    '<div class="aw-drop"><i class="l"></i><i class="r"></i><i class="b"></i></div>' +
    '<div class="aw-scrim"></div><div class="aw-fold"><div class="fh"><b></b><button class="dim" aria-label="Back">' + ic('back') + '</button><button class="dim" aria-label="Forward">' + ic('fwd') + '</button><button data-a="unfold" aria-label="Open as a tab">' + ic('expand') + '</button><button data-a="unfoldx" aria-label="Close">' + ic('x') + '</button></div><div class="aw-pc"><div class="aw-scroll"></div></div></div>' +
    '<div class="aw-cmd" role="dialog" aria-label="Command Bar"><div class="q"><input type="text" aria-label="Search tabs, history and commands" spellcheck="false" autocomplete="off"></div><ul role="listbox"></ul><div class="foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>⏎</kbd> open</span><span><kbd>esc</kbd> close</span><span style="margin-left:auto">⌘T in the app</span></div></div>' +
    '<div class="aw-spot"></div><div class="aw-cursor"><svg viewBox="0 0 26 30" width="26" height="30"><path d="M3 2v22l6-5.5 4 9 4-2-4-8.5h8z" fill="#fff" stroke="#151515" stroke-width="2" stroke-linejoin="round"/></svg><span class="k">⇧</span></div>' +
    '</div></div>';
  var scaleBox = $('.aw-scale', stage), win = $('.aw', stage), sbc = $('.aw-sbc', win), pages = $('.aw-pages', win), urlHost = $('.aw-url .host', win);
  var cmd = $('.aw-cmd', win), input = $('input', cmd), list = $('ul', cmd), foldEl = $('.aw-fold', win), cursor = $('.aw-cursor', win), spot = $('.aw-spot', win);

  function fit() { var s = stage.clientWidth / 1432; scaleBox.style.setProperty('--s', s); stage._s = s; }
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(stage); else addEventListener('resize', fit);

  /* ------------------------------------------------------------------ events out (for the tour) */
  var listeners = [];
  function emit(name) { listeners.forEach(function (f) { f(name); }); }

  /* ------------------------------------------------------------------ render */
  function rowHTML(t, sp, k, cls) {
    var on = sp.sel === t.id, inSplit = sp.split && sp.split.indexOf(t.id) >= 0 && sp.split.length > 1;
    var fi = t.site === 'easel' ? ic('easel') : '<span class="aw-fi">' + esc(letter(t)) + '</span>';
    return '<div class="aw-row' + (on ? ' on' : '') + (cls ? ' ' + cls : '') + (inSplit ? ' split-mark' : '') + '" data-tab="' + t.id + '" style="--k:' + k + '">' + fi + '<span class="t">' + esc(title(t)) + '</span><button class="x" data-a="close" aria-label="Close tab">' + ic('x') + '</button></div>';
  }
  function listHTML(sp) {
    var k = 0, h = '<div class="aw-list">';
    if (sp.favs.length) h += '<div class="aw-favs" style="--k:' + (k++) + '">' + sp.favs.map(function (t) { return '<button class="aw-fav' + (sp.sel === t.id ? ' on' : '') + '" data-tab="' + t.id + '" aria-label="' + esc(SITES[t.site].name) + '">' + esc(letter(t)) + '</button>'; }).join('') + '</div>';
    h += '<div class="aw-h" style="--k:' + (k++) + '"><b>Pinned</b><span>' + ic('folder') + '</span></div>';
    if (!sp.pinned.length) h += '<div class="aw-hint">Pin tabs to keep them here.</div>';
    sp.pinned.forEach(function (p, i) {
      if (p.folder) {
        h += '<div class="aw-row' + (p.open ? '' : ' closed') + '" data-folder="' + i + '" style="--k:' + (k++) + '"><svg class="ic aw-chev" viewBox="0 0 18 18">' + IC.chev + '</svg>' + ic('folder') + '<span class="t">' + esc(p.folder) + '</span></div>';
        if (p.open) p.tabs.forEach(function (t) { h += rowHTML(t, sp, k++, 'in'); });
      } else h += rowHTML(p, sp, k++);
    });
    h += '<div class="aw-h" style="--k:' + (k++) + '"><b>Today</b><span><button data-a="tidy" aria-label="Clear Today">' + ic('broom') + '</button><button data-a="neweasel" aria-label="New Sketchbook">' + ic('easel') + '</button></span></div>';
    h += '<div class="aw-row new" data-a="newtab" style="--k:' + (k++) + '"><span style="width:18px;text-align:center;font-size:16px">+</span><span class="t">New Tab</span></div>';
    sp.today.forEach(function (t) { h += rowHTML(t, sp, k++); });
    return h + '</div>';
  }
  function viewHTML(sp) {
    var t = sp.sel && find(sp.sel);
    if (!t || t.space !== S.spaces.indexOf(sp)) return '<div class="aw-view"><div class="aw-pane"><div class="aw-pc">' + startHTML() + '</div></div></div>';
    var ids = sp.split && sp.split.indexOf(sp.sel) >= 0 ? sp.split : [sp.sel];
    var n = ids.length, grid = n === 1 ? '' : n === 2 ? 'grid-template-columns:1fr 1fr' : n === 3 ? 'grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr' : 'grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr';
    return '<div class="aw-view" style="' + grid + '">' + ids.map(function (id, i) {
      var tt = find(id).tab, span = n === 3 && i === 2 ? ' style="grid-column:1 / 3"' : '';
      return '<div class="aw-pane' + (n > 1 && id === sp.sel ? ' focus' : '') + (n > 1 && !(n === 3 && i === 2) ? ' narrow' : '') + '" data-pane="' + id + '"' + span + '>' +
        (n > 1 ? '<div class="aw-ph"><span class="t">' + esc(title(tt)) + '</span><button data-a="unsplit" aria-label="Close pane">' + ic('x') + '</button></div>' : '') +
        '<div class="aw-pc"><div class="aw-scroll">' + contentHTML(tt) + '</div></div></div>';
    }).join('') + '</div>';
  }
  function startHTML() { return '<div class="aw-start"><img src="../assets/browser-mark.svg" alt=""><div>Click the address bar, or press <kbd>/</kbd></div></div>'; }
  function contentHTML(t) {
    if (t.site === 'easel') return easelHTML();
    if (t.site === 'search') {
      var q = t.q.toLowerCase(), hits = ORDER.filter(function (k) { var s = SITES[k]; return (s.name + ' ' + s.tag + ' ' + s.head + ' ' + s.body.join(' ')).toLowerCase().indexOf(q) >= 0; });
      if (!hits.length) hits = ORDER.slice(0, 3);
      return '<div class="aw-search"><p class="sq">“' + esc(t.q) + '”</p>' + hits.map(function (k) { var s = SITES[k]; return '<div class="r"><small>' + s.host + '</small><a data-go="' + k + '">' + esc(s.head) + '</a><p>' + esc(s.body[0]) + '</p></div>'; }).join('') + '</div>';
    }
    return pageHTML(t.site);
  }
  function easelHTML() {
    return '<div class="aw-easel"><div class="clip">' + pageHTML('field-notes') + '</div><div class="sticky">more paper,<br>fewer buttons</div><div class="hint2">draw anywhere →</div><svg viewBox="0 0 1000 700" preserveAspectRatio="none"></svg>' +
      '<div class="tools"><button data-pen="#151515" class="on"><i style="background:#151515"></i>Ink</button><button data-pen="#C92A2A"><i style="background:#C92A2A"></i>Red</button><button data-pen="clear">Clear</button></div></div>';
  }

  function render() {
    var sp = space();
    win.style.setProperty('--sp', sp.color);
    sbc.innerHTML = listHTML(sp);
    pages.innerHTML = viewHTML(sp);
    var t = selTab(); urlHost.textContent = host(t);
    $('.dots', win).innerHTML = S.spaces.map(function (s, i) { return '<button class="aw-dot' + (i === S.cur ? ' on' : '') + '" data-space="' + i + '" style="background:' + s.color + '" aria-label="' + esc(s.name) + ' Space"></button>'; }).join('');
    var b = $('[data-a="back"]', win), f = $('[data-a="fwd"]', win);
    b.classList.toggle('dim', !t || !t.hist || t.hi <= 0); f.classList.toggle('dim', !t || !t.hist || t.hi >= t.hist.length - 1);
    win.classList.toggle('nosb', S.hidden);
    drawStrokes();
  }

  /* ------------------------------------------------------------------ actions */
  function select(id) {
    var f = find(id); if (!f) return;
    if (f.space !== S.cur) { switchSpace(f.space, function () { S.spaces[f.space].sel = id; }); return; }
    space().sel = id; render();
  }
  var sliding = false;
  function switchSpace(i, before) {
    if (i === S.cur || i < 0 || i >= S.spaces.length || sliding) { if (before) { before(); render(); } return; }
    var dir = i > S.cur ? 1 : -1;
    if (reduce) { S.cur = i; if (before) before(); render(); emit('space'); return; }
    sliding = true;
    var oldList = sbc.firstChild, oldView = pages.firstChild;
    S.cur = i; if (before) before();
    var sp = space();
    win.style.setProperty('--sp', sp.color);
    var nl = document.createElement('div'); nl.innerHTML = listHTML(sp); nl = nl.firstChild;
    var nv = document.createElement('div'); nv.innerHTML = viewHTML(sp); nv = nv.firstChild;
    [[oldList, sbc, nl], [oldView, pages, nv]].forEach(function (g) {
      var o = document.createElement('div'); o.className = 'aw-slide'; o.style.setProperty('--a', dir > 0 ? 'outl' : 'outr'); g[1].appendChild(o); o.appendChild(g[0]);
      var n = document.createElement('div'); n.className = 'aw-slide'; n.style.setProperty('--a', dir > 0 ? 'inl' : 'inr'); g[1].appendChild(n); n.appendChild(g[2]);
    });
    urlHost.textContent = host(selTab());
    setTimeout(function () { sliding = false; render(); emit('space'); }, 520);
  }
  function close(id) {
    var sp = space();
    sp.pinned.forEach(function (p) { if (p.folder) p.tabs = p.tabs.filter(function (t) { return t.id !== id; }); });
    var idx = sp.today.map(function (t) { return t.id; }).indexOf(id);
    sp.pinned = sp.pinned.filter(function (p) { return p.folder || p.id !== id; });
    sp.favs = sp.favs.filter(function (t) { return t.id !== id; });
    sp.today = sp.today.filter(function (t) { return t.id !== id; });
    if (sp.split) { sp.split = sp.split.filter(function (x) { return x !== id; }); if (sp.split.length < 2) sp.split = null; }
    if (sp.sel === id) { var n = sp.today[Math.max(0, idx - 1)] || sp.today[0] || allTabs(sp)[0]; sp.sel = n ? n.id : null; }
    render();
  }
  function open(site, extra, keepCmd) {
    var t = tab(site, extra); space().today.push(t); space().sel = t.id; render(); return t;
  }
  function navigate(t, site) {
    t.hist = t.hist.slice(0, t.hi + 1); t.hist.push(site); t.hi = t.hist.length - 1; t.site = site; render();
  }
  function go(delta) {
    var t = selTab(); if (!t || !t.hist) return;
    var n = t.hi + delta; if (n < 0 || n >= t.hist.length) return;
    t.hi = n; t.site = t.hist[n]; render();
  }
  function toggleSidebar(v) { S.hidden = v == null ? !S.hidden : v; win.classList.remove('peek'); render(); emit(S.hidden ? 'sidebar' : 'sidebar-back'); }
  function newSpace() {
    if (S.spaces.length >= 5) return;
    S.spaces.push({ name: 'Space ' + (S.spaces.length + 1), color: ['#F4D58D', '#C9A7EB'][S.spaces.length - 3] || '#F4D58D', favs: [], pinned: [], today: [], sel: null, split: null });
    switchSpace(S.spaces.length - 1);
  }
  function tidy() {
    var sp = space(); var rows = $$('.aw-list > .aw-row[data-tab]', sbc).filter(function (r) { return sp.today.some(function (t) { return t.id === r.getAttribute('data-tab'); }); });
    rows.forEach(function (r, i) { r.style.transition = 'transform .35s ' + i * 40 + 'ms, opacity .35s ' + i * 40 + 'ms'; r.style.transform = 'translateX(-110%)'; r.style.opacity = 0; });
    setTimeout(function () { var keep = sp.today.filter(function (t) { return t.site === 'easel'; }); sp.today = keep; if (sp.split) sp.split = null; var a = allTabs(sp); sp.sel = a.length ? a[a.length - 1].id : null; render(); }, 420 + rows.length * 40);
  }
  function addSplit(id, side) {
    var sp = space(), cur = sp.sel; if (!cur || cur === id) return;
    if (sp.split && sp.split.indexOf(cur) >= 0) { if (sp.split.indexOf(id) < 0 && sp.split.length < 4) sp.split.push(id); }
    else sp.split = side === 'l' ? [id, cur] : [cur, id];
    render(); emit('split');
  }

  /* ------------------------------------------------------------------ fold */
  var foldSite = null;
  function fold(site) {
    foldSite = site; $('.fh b', foldEl).textContent = title({ site: site });
    $('.aw-scroll', foldEl).innerHTML = pageHTML(site); $('.aw-scroll', foldEl).scrollTop = 0;
    win.classList.add('fold-on'); emit('fold');
  }
  function unfold(keep) {
    if (!win.classList.contains('fold-on')) return;
    win.classList.remove('fold-on');
    if (keep && foldSite) open(foldSite);
  }

  /* ------------------------------------------------------------------ command bar */
  var COMMANDS = [
    { t: 'New Space', run: newSpace, k: 'new space create' }, { t: 'Split View with next tab', run: function () { var a = allTabs(space()).filter(function (x) { return x.id !== space().sel; }); if (a.length) addSplit(a[a.length - 1].id); }, k: 'split view side by side' },
    { t: 'Hide Sidebar', run: function () { toggleSidebar(true); }, k: 'hide sidebar toggle collapse' }, { t: 'Show Sidebar', run: function () { toggleSidebar(false); }, k: 'show sidebar' },
    { t: 'Clear Today Tabs', run: tidy, k: 'tidy today tabs clear' }, { t: 'New Sketchbook', run: function () { open('easel', { title: 'Sketchbook' }); }, k: 'new sketchbook easel canvas draw' },
    { t: 'Go to Travel', run: function () { switchSpace(1); }, k: 'go to travel space' }, { t: 'Go to Kitchen', run: function () { switchSpace(2); }, k: 'go to kitchen space' }, { t: 'Go to Studio', run: function () { switchSpace(0); }, k: 'go to studio space' }
  ];
  var items = [], hi = 0;
  function score(text, q) {
    text = text.toLowerCase(); if (!q) return 1;
    if (text.indexOf(q) === 0) return 100; var w = text.split(/[^a-z0-9&]+/);
    for (var i = 0; i < w.length; i++) if (w[i].indexOf(q) === 0) return 80 - i;
    return text.indexOf(q) >= 0 ? 40 : 0;
  }
  function mark(text, q) {
    if (!q) return esc(text); var i = text.toLowerCase().indexOf(q); if (i < 0) return esc(text);
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
  }
  function results() {
    var q = input.value.trim().toLowerCase(), out = [];
    S.spaces.forEach(function (sp, si) {
      allTabs(sp).forEach(function (t) {
        var text = title(t), s = score(text, q) || (t.site !== 'easel' && t.site !== 'search' ? score(SITES[t.site].head, q) * 0.6 : 0);
        if (s) out.push({ s: s + (si === S.cur ? 5 : 0), html: ic('tab') + '<span class="t">' + mark(text, q) + '</span><small>' + (si === S.cur ? 'Switch to tab' : (sp.pinned.some(function (p) { return p.id === t.id || (p.tabs || []).some(function (x) { return x.id === t.id; }); }) ? 'Pinned in ' : 'In ') + sp.name) + '</small>', run: function () { hideCmd(); select(t.id); emit('cmd-jump'); } });
      });
    });
    if (q) COMMANDS.forEach(function (c) { var s = Math.max(score(c.t, q), score(c.k, q)); if (s) out.push({ s: s - 10, html: ic('cmd') + '<span class="t">' + mark(c.t, q) + '</span><small>Command</small>', run: function () { hideCmd(); c.run(); emit('cmd-run'); } }); });
    out.sort(function (a, b) { return b.s - a.s; }); out = out.slice(0, 6);
    if (q) {
      var known = ORDER.filter(function (k) { return SITES[k].host.indexOf(q) === 0; })[0];
      if (known) out.splice(1, 0, { html: ic('tab') + '<span class="t">' + mark(SITES[known].host, q) + '</span><small>Open</small>', run: function () { hideCmd(); open(known); emit('cmd-jump'); } });
      out.push({ html: ic('search') + '<span class="t">' + esc(input.value.trim()) + '</span><small>Search the web</small>', run: function () { var v = input.value.trim(); hideCmd(); open('search', { q: v }); emit('cmd-search'); } });
    }
    items = out; hi = 0; drawList();
  }
  function drawList() { list.innerHTML = items.map(function (it, i) { return '<li role="option" class="' + (i === hi ? 'on' : '') + '" data-i="' + i + '">' + it.html + '</li>'; }).join(''); }
  function showCmd(prefill) {
    unfold(false); win.classList.add('cmd-on'); input.value = prefill || ''; results();
    setTimeout(function () { try { input.focus({ preventScroll: true }); if (prefill) input.select(); } catch (e) {} }, 10);
    emit('cmd-open');
  }
  function hideCmd() { win.classList.remove('cmd-on'); try { win.focus({ preventScroll: true }); } catch (e) {} }
  input.addEventListener('input', results);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { hi = Math.min(items.length - 1, hi + 1); drawList(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { hi = Math.max(0, hi - 1); drawList(); e.preventDefault(); }
    else if (e.key === 'Enter') { if (items[hi]) items[hi].run(); e.preventDefault(); }
    else if (e.key === 'Escape') { hideCmd(); e.preventDefault(); }
    e.stopPropagation();
  });
  list.addEventListener('pointermove', function (e) { var li = e.target.closest('li'); if (li && +li.getAttribute('data-i') !== hi) { hi = +li.getAttribute('data-i'); drawList(); } });
  list.addEventListener('click', function (e) { var li = e.target.closest('li'); if (li) items[+li.getAttribute('data-i')].run(); });

  /* ------------------------------------------------------------------ sketchbook drawing */
  var pen = '#151515';
  function drawStrokes() {
    var svg = $('.aw-easel svg', pages); if (!svg) return;
    svg.innerHTML = S.strokes.map(function (s) { return '<path d="' + s.d + '" stroke="' + s.c + '" stroke-width="' + (s.c === '#151515' ? 4 : 5) + '"/>'; }).join('');
    $$('.aw-easel .tools [data-pen]', pages).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-pen') === pen); });
    var h = $('.aw-easel .hint2', pages); if (h) h.style.display = S.strokes.length ? 'none' : '';
  }
  function easelPoint(e, box) { var r = box.getBoundingClientRect(); return [((e.clientX - r.left) / r.width * 1000).toFixed(1), ((e.clientY - r.top) / r.height * 700).toFixed(1)]; }

  /* ------------------------------------------------------------------ pointer: clicks, tab drags, swipes, drawing */
  var drag = null, ghost = null;
  function local(e) { var r = win.getBoundingClientRect(), s = stage._s || 1; return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s }; }
  win.addEventListener('pointerdown', function (e) {
    if (auto && e.isTrusted) stopAuto();
    var easel = e.target.closest('.aw-easel');
    if (easel && !e.target.closest('.tools')) {
      var p = easelPoint(e, easel), st = { c: pen, d: 'M' + p[0] + ' ' + p[1] }; S.strokes.push(st);
      drag = { kind: 'draw', st: st, box: easel, id: e.pointerId }; try { easel.setPointerCapture(e.pointerId); } catch (x) {}
      e.preventDefault(); return;
    }
    var row = e.target.closest('.aw-row[data-tab]');
    if (row && !e.target.closest('[data-a]')) { drag = { kind: 'tab', id: row.getAttribute('data-tab'), x: e.clientX, y: e.clientY, row: row, moved: false, pid: e.pointerId }; return; }
    if (e.target.closest('.aw-sbc') && !e.target.closest('.aw-row,button')) drag = { kind: 'swipe', x: e.clientX, y: e.clientY };
  });
  addEventListener('pointermove', function (e) {
    if (!drag) return;
    if (drag.kind === 'draw') { var p = easelPoint(e, drag.box); drag.st.d += 'L' + p[0] + ' ' + p[1]; drawStrokes(); return; }
    if (drag.kind === 'tab') {
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      if (!drag.moved) {
        drag.moved = true; win.classList.add('dragging');
        ghost = document.createElement('div'); ghost.className = 'aw-ghost'; ghost.innerHTML = drag.row.innerHTML; $('.x', ghost) && $('.x', ghost).remove(); win.appendChild(ghost);
      }
      var l = local(e); ghost.style.left = (l.x - 40) + 'px'; ghost.style.top = (l.y - 15) + 'px';
      drag.zone = zoneAt(l); $$('.aw-drop i', win).forEach(function (z) { z.classList.toggle('on', z.classList.contains(drag.zone || '-')); });
    }
  });
  function zoneAt(l) {
    var m = $('.aw-main', win), r = m.getBoundingClientRect(), wr = win.getBoundingClientRect(), s = stage._s || 1;
    var x0 = (r.left - wr.left) / s, y0 = (r.top - wr.top) / s, w = r.width / s, h = r.height / s;
    var dz = $('.aw-drop', win); dz.style.left = x0 + 'px'; dz.style.top = y0 + 'px'; dz.style.width = w + 'px'; dz.style.height = h + 'px';
    if (l.x < x0 || l.y < y0 || l.x > x0 + w || l.y > y0 + h) return null;
    var sp = space(); if (sp.split && sp.split.indexOf(sp.sel) >= 0) return 'b';
    return l.x < x0 + w / 2 ? 'l' : 'r';
  }
  addEventListener('pointerup', function (e) {
    if (!drag) return;
    var d = drag; drag = null;
    if (d.kind === 'draw') { if (d.st.d.indexOf('L') < 0) S.strokes.pop(); else emit('draw'); drawStrokes(); return; }
    if (d.kind === 'swipe') { var dx = e.clientX - d.x; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - d.y)) switchSpace(S.cur + (dx < 0 ? 1 : -1)); return; }
    if (d.kind === 'tab') {
      win.classList.remove('dragging'); if (ghost) { ghost.remove(); ghost = null; }
      if (d.moved) { if (d.zone) addSplit(d.id, d.zone); return; }
      unfold(false); select(d.id);
    }
  });
  var wheelX = 0, wheelT = 0;
  win.addEventListener('wheel', function (e) {
    if (!e.target.closest('.aw-sb') || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); var now = Date.now(); if (now - wheelT > 400) wheelX = 0; wheelT = now; wheelX += e.deltaX;
    if (Math.abs(wheelX) > 70 && !sliding) { switchSpace(S.cur + (wheelX > 0 ? 1 : -1)); wheelX = 0; wheelT = now + 400; }
  }, { passive: false });

  win.addEventListener('click', function (e) {
    var a = e.target.closest('[data-a]'), dot = e.target.closest('[data-space]'), fav = e.target.closest('.aw-fav'), folder = e.target.closest('[data-folder]'), link = e.target.closest('[data-go]'), pen2 = e.target.closest('[data-pen]');
    if (e.target.closest('.aw-scrim')) { unfold(false); hideCmd(); return; }
    if (pen2) { var v = pen2.getAttribute('data-pen'); if (v === 'clear') S.strokes = []; else pen = v; drawStrokes(); return; }
    if (link) {
      e.preventDefault(); var site = link.getAttribute('data-go');
      if (e.shiftKey || autoShift) fold(site);
      else { var inFold = e.target.closest('.aw-fold'); if (inFold) { fold(site); return; } var pane = e.target.closest('[data-pane]'); var t = pane ? find(pane.getAttribute('data-pane')).tab : selTab(); if (t) { if (pane) space().sel = t.id; navigate(t, site); } }
      return;
    }
    if (dot) { switchSpace(+dot.getAttribute('data-space')); return; }
    if (fav) { select(fav.getAttribute('data-tab')); return; }
    if (folder) { var f = space().pinned[+folder.getAttribute('data-folder')]; f.open = !f.open; render(); return; }
    var pane2 = e.target.closest('[data-pane]');
    if (!a && pane2 && space().split && space().sel !== pane2.getAttribute('data-pane')) { space().sel = pane2.getAttribute('data-pane'); render(); return; }
    if (!a) return;
    var act = a.getAttribute('data-a');
    if (act === 'close') { e.stopPropagation(); close(a.closest('[data-tab]').getAttribute('data-tab')); }
    else if (act === 'url') { var t2 = selTab(); showCmd(t2 && t2.site !== 'easel' ? (t2.site === 'search' ? t2.q : SITES[t2.site].host) : ''); }
    else if (act === 'newtab') showCmd('');
    else if (act === 'side') toggleSidebar();
    else if (act === 'back') go(-1); else if (act === 'fwd') go(1);
    else if (act === 'reload') { var pc = $('.aw-pane .aw-scroll', pages); if (pc) { pc.style.opacity = .3; setTimeout(function () { pc.style.transition = 'opacity .3s'; pc.style.opacity = 1; }, 160); } }
    else if (act === 'newspace') newSpace();
    else if (act === 'tidy') tidy();
    else if (act === 'neweasel') open('easel', { title: 'Sketchbook' });
    else if (act === 'unsplit') { var id = a.closest('[data-pane]').getAttribute('data-pane'), sp = space(); sp.split = sp.split.filter(function (x) { return x !== id; }); if (sp.split.length < 2) sp.split = null; if (sp.sel === id) sp.sel = (sp.split || [allTabs(sp)[0].id])[0]; render(); }
    else if (act === 'unfold') unfold(true); else if (act === 'unfoldx') unfold(false);
  });
  $('.aw-edge', win).addEventListener('pointerenter', function () { if (S.hidden) win.classList.add('peek'); });
  $('.aw-sb', win).addEventListener('pointerleave', function () { win.classList.remove('peek'); });

  /* keyboard: only while the pointer is over the window or it has focus */
  var over = false;
  stage.addEventListener('pointerenter', function () { over = true; }); stage.addEventListener('pointerleave', function () { over = false; });
  addEventListener('keydown', function (e) {
    if (!over && !win.contains(document.activeElement)) return;
    if (e.target === input) return;
    if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) && !win.contains(e.target)) return;
    var m = e.metaKey || e.ctrlKey, k = e.key.toLowerCase();
    if ((m && (k === 'l' || k === 'k' || k === 't')) || (!m && k === '/')) { e.preventDefault(); showCmd(''); }
    else if (m && k === 's') { e.preventDefault(); toggleSidebar(); }
    else if (k === 'escape') { unfold(false); hideCmd(); }
    else if (m && /^[1-5]$/.test(k)) { e.preventDefault(); switchSpace(+k - 1); }
    else if (e.ctrlKey && (k === 'arrowright' || k === 'arrowleft')) { e.preventDefault(); switchSpace(S.cur + (k === 'arrowright' ? 1 : -1)); }
  });

  render();

  /* ------------------------------------------------------------------ "Show me": a cursor that does it for you */
  var auto = false, autoShift = false, token = 0;
  function at(sel, dx, dy) {
    var n = typeof sel === 'string' ? $(sel, win) : sel; if (!n) return { x: 700, y: 400 };
    var r = n.getBoundingClientRect(), w = win.getBoundingClientRect(), s = stage._s || 1;
    return { x: (r.left - w.left + r.width * (dx == null ? .5 : dx)) / s, y: (r.top - w.top + r.height * (dy == null ? .5 : dy)) / s };
  }
  function moveTo(p, ms) { cursor.style.transitionDuration = (ms || 700) + 'ms'; cursor.style.transform = 'translate(' + (p.x - 3) + 'px,' + (p.y - 2) + 'px)'; return wait(ms || 700); }
  function press() { cursor.classList.add('press'); return wait(140).then(function () { cursor.classList.remove('press'); }); }
  function stopAuto() { token++; auto = false; autoShift = false; win.classList.remove('auto'); cursor.classList.remove('shift'); }
  function guard(t) { if (t !== token) throw new Error('stopped'); }
  function startAuto() { stopAuto(); auto = true; win.classList.add('auto'); cursor.style.transitionDuration = '0ms'; cursor.style.transform = 'translate(760px,560px)'; return token; }
  var SHOW = {
    spaces: function (t) {
      return moveTo(at('.aw-dot:nth-child(2)')).then(function () { guard(t); return press(); }).then(function () { switchSpace(1); return wait(1100); })
        .then(function () { guard(t); return moveTo(at('.aw-dot:nth-child(3)'), 500); }).then(press).then(function () { guard(t); switchSpace(2); return wait(1100); })
        .then(function () { guard(t); return moveTo(at('.aw-dot:nth-child(1)'), 500); }).then(press).then(function () { guard(t); switchSpace(0); return wait(900); });
    },
    command: function (t) {
      return moveTo(at('.aw-url')).then(function () { guard(t); return press(); }).then(function () { showCmd(''); return wait(300); })
        .then(function () { var w = 'shortbread', i = 0; return new Promise(function (res) { (function k() { if (t !== token) return res(); if (i > w.length) return res(); input.value = w.slice(0, i++); results(); setTimeout(k, 90); })(); }); })
        .then(function () { guard(t); return wait(700); }).then(function () { guard(t); if (items[0]) items[0].run(); return wait(1000); });
    },
    split: function (t) {
      if (S.cur !== 0) switchSpace(0);
      return wait(S.cur !== 0 ? 600 : 0).then(function () { var row = $$('.aw-row[data-tab]', sbc).filter(function (r) { return !r.classList.contains('on') && $('.aw-fi', r); })[0]; return moveTo(at(row, .4)).then(function () { return row; }); })
        .then(function (row) {
          guard(t); var id = row.getAttribute('data-tab'); win.classList.add('dragging');
          ghost = document.createElement('div'); ghost.className = 'aw-ghost'; ghost.innerHTML = row.innerHTML; win.appendChild(ghost);
          var from = at(row, .4), to = at('.aw-main', .78, .5), t0 = performance.now();
          return new Promise(function (res) {
            (function step(now) {
              var f = Math.max(0, Math.min(1, (now - t0) / 900)), e = f * f * (3 - 2 * f), x = from.x + (to.x - from.x) * e, y = from.y + (to.y - from.y) * e;
              cursor.style.transitionDuration = '0ms'; cursor.style.transform = 'translate(' + (x - 3) + 'px,' + (y - 2) + 'px)';
              ghost.style.left = (x - 40) + 'px'; ghost.style.top = (y - 15) + 'px';
              var z = zoneAt({ x: x, y: y }); $$('.aw-drop i', win).forEach(function (q) { q.classList.toggle('on', q.classList.contains(z || '-')); });
              if (f < 1 && t === token) requestAnimationFrame(step); else res(id);
            })(t0);
          });
        })
        .then(function (id) { win.classList.remove('dragging'); if (ghost) { ghost.remove(); ghost = null; } guard(t); addSplit(id, 'r'); return wait(900); });
    },
    fold: function (t) {
      if (S.cur !== 0) switchSpace(0);
      return wait(S.cur !== 0 ? 600 : 0).then(function () { var sc = $('.aw-pane .aw-scroll', pages); if (sc) sc.scrollTop = 0; return moveTo(at('.aw-pane .more a')); })
        .then(function () { guard(t); cursor.classList.add('shift'); return wait(500); }).then(press)
        .then(function () { guard(t); fold($('.aw-pane .more a', pages).getAttribute('data-go')); cursor.classList.remove('shift'); return wait(1600); })
        .then(function () { guard(t); return moveTo(at('[data-a="unfold"]'), 600); }).then(press).then(function () { guard(t); unfold(true); return wait(800); });
    },
    sidebar: function (t) {
      if (S.hidden) toggleSidebar(false);
      return moveTo(at('[data-a="side"]')).then(press).then(function () { guard(t); toggleSidebar(true); return wait(1100); })
        .then(function () { guard(t); return moveTo({ x: 4, y: 380 }, 700); }).then(function () { guard(t); win.classList.add('peek'); return wait(1400); })
        .then(function () { guard(t); return moveTo(at('[data-a="side"]'), 400); }).then(press).then(function () { guard(t); toggleSidebar(false); return wait(500); });
    },
    easel: function (t) {
      if (S.cur !== 0) switchSpace(0);
      return wait(S.cur !== 0 ? 600 : 0).then(function () { var r = $$('.aw-row[data-tab]', sbc).filter(function (x) { var f = find(x.getAttribute('data-tab')); return f && f.tab.site === 'easel'; })[0]; return moveTo(at(r)).then(function () { return r; }); })
        .then(function (r) { guard(t); return press().then(function () { select(r.getAttribute('data-tab')); return wait(500); }); })
        .then(function () {
          guard(t); pen = '#C92A2A'; drawStrokes();
          var box = $('.aw-easel', pages), b = at(box, 0, 0), e2 = at(box, 1, 1), W = e2.x - b.x, H = e2.y - b.y;
          var pts = []; for (var i = 0; i <= 60; i++) { var a = i / 60 * Math.PI * 2.15 - 1.2; pts.push([0.31 + Math.cos(a) * 0.25, 0.41 + Math.sin(a) * 0.3]); }
          var st = { c: pen, d: '' }; S.strokes.push(st); var t0 = performance.now();
          return new Promise(function (res) {
            (function step(now) {
              var n = Math.max(1, Math.min(pts.length, Math.floor((now - t0) / 22) + 1));
              st.d = pts.slice(0, n).map(function (p, j) { return (j ? 'L' : 'M') + (p[0] * 1000).toFixed(1) + ' ' + (p[1] * 700).toFixed(1); }).join('');
              var lp = pts[n - 1]; cursor.style.transitionDuration = '0ms'; cursor.style.transform = 'translate(' + (b.x + lp[0] * W - 3) + 'px,' + (b.y + lp[1] * H - 2) + 'px)';
              drawStrokes(); if (n < pts.length && t === token) requestAnimationFrame(step); else res();
            })(t0);
          });
        }).then(function () { emit('draw'); return wait(600); });
    }
  };
  function show(name) {
    if (reduce) { /* no cursor theatre: just do it */ }
    unfold(false); hideCmd();
    var t = startAuto();
    return SHOW[name](t).catch(function () {}).then(function () { if (t === token) stopAuto(); });
  }

  /* ------------------------------------------------------------------ the tour */
  var STEPS = [
    { id: 'spaces', ev: 'space', title: 'Switch Spaces', how: 'Click a colored dot at the bottom of the sidebar, or swipe sideways with two fingers on the sidebar.', why: 'Each Space keeps its own tabs, color and profile. The next one slides in live, with no reload.', spot: '.aw-bar .dots', vid: 'spaces', key: '⌃1 ⌃2 ⌃3' },
    { id: 'command', ev: 'cmd-jump', title: 'One bar for everything', how: 'Click the address bar (or press / here, ⌘T in the app) and type “shortbread”, then press return.', why: 'Tabs in every Space, history, commands and search, ranked as you type.', spot: '.aw-url', vid: 'command-bar', key: '⌘T' },
    { id: 'split', ev: 'split', title: 'Split View', how: 'Drag any tab from the sidebar onto the page. Drop it on the left or right half. Drag another to make a grid.', why: 'Two to four live pages in one card, side by side, stacked or 2 × 2.', spot: '.aw-main', vid: 'split-view', key: 'drag' },
    { id: 'fold', ev: 'fold', title: 'Fold a link', how: 'Hold shift and click one of the links on the page (like “Tidewater →”).', why: 'The link opens on a card over the page. Unfold it into a tab without reloading.', spot: '.aw-pane .more', vid: 'peek', key: '⇧-click' },
    { id: 'sidebar', ev: 'sidebar', title: 'Hide the sidebar', how: 'Press ⌘S, or click the sidebar button at the top. Touch the left edge and it floats back in.', why: 'The page gets the whole window, and the sidebar is one nudge away.', spot: '[data-a="side"]', vid: 'sidebar', key: '⌘S' },
    { id: 'easel', ev: 'draw', title: 'Sketchbooks', how: 'Open “Moodboard” in the Studio Space and draw on it.', why: 'A canvas for each project: clip live pages onto it, circle what matters, leave a note.', spot: '.aw-list', vid: 'easel', key: 'draw' }
  ];
  var tour = $('[data-tour]');
  if (tour) {
    var done = {}, cur = 0;
    tour.innerHTML = '<div class="tour-steps" role="list">' + STEPS.map(function (s, i) { return '<button type="button" role="listitem" data-step="' + i + '"><i>' + (i + 1) + '</i>' + s.title + '</button>'; }).join('') + '</div>' +
      '<div class="tour-card sheet"><div><h3></h3><p class="how"></p><p class="whyl"></p><p class="ok">done! on to the next one →</p></div><div class="acts"><button type="button" class="btn" data-show>Show me</button><button type="button" class="btn ghost" data-vid>Watch it in the app</button></div></div>' +
      '<div class="tour-small"><span>Everything here works with mouse, trackpad and touch.</span><button type="button" data-reset>Reset the window</button></div>';
    var card = $('.tour-card', tour);
    function step(i) {
      cur = i; var s = STEPS[i];
      $$('.tour-steps button', tour).forEach(function (b, j) { b.setAttribute('aria-current', j === i ? 'step' : 'false'); b.classList.toggle('done', !!done[STEPS[j].id]); });
      $('h3', card).textContent = s.title; $('.how', card).textContent = s.how; $('.whyl', card).textContent = s.why;
      card.classList.toggle('done', !!done[s.id]);
      placeSpot();
    }
    function placeSpot() {
      var s = STEPS[cur], n = $(s.spot, win);
      if (!n || done[s.id] || !inView) { spot.classList.remove('on'); return; }
      var p = at(n, 0, 0), q = at(n, 1, 1);
      spot.style.left = (p.x - 6) + 'px'; spot.style.top = (p.y - 6) + 'px'; spot.style.width = (q.x - p.x + 12) + 'px'; spot.style.height = (q.y - p.y + 12) + 'px';
      spot.classList.add('on');
    }
    listeners.push(function (ev) {
      setTimeout(placeSpot, 30);
      var i = STEPS.map(function (s) { return s.ev; }).indexOf(ev); if (i < 0 || done[STEPS[i].id]) return;
      done[STEPS[i].id] = true; step(cur);
      if (i === cur && !auto) setTimeout(function () { var n = STEPS.findIndex(function (s) { return !done[s.id]; }); if (n >= 0 && cur === i) step(n); }, 1600);
    });
    var inView = false;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { inView = es[es.length - 1].isIntersecting; placeSpot(); }, { threshold: .4 }).observe(stage);
    $('.tour-steps', tour).addEventListener('click', function (e) { var b = e.target.closest('[data-step]'); if (b) step(+b.getAttribute('data-step')); });
    $('[data-show]', card).addEventListener('click', function () { spot.classList.remove('on'); stage.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); setTimeout(function () { show(STEPS[cur].id).then(placeSpot); }, 350); });
    $('[data-vid]', card).addEventListener('click', function () { video(STEPS[cur].vid, STEPS[cur].title); });
    $('[data-reset]', tour).addEventListener('click', function () { stopAuto(); S = fresh(); unfold(false); hideCmd(); render(); placeSpot(); });
    addEventListener('resize', function () { setTimeout(placeSpot, 50); });
    step(0);
  }

  /* ------------------------------------------------------------------ the real recordings */
  var vbox;
  function video(name, label) {
    if (!vbox) {
      vbox = document.createElement('div'); vbox.className = 'vid'; vbox.setAttribute('role', 'dialog'); vbox.setAttribute('aria-modal', 'true');
      vbox.innerHTML = '<figure><video muted loop playsinline autoplay></video><figcaption><span><b></b> · recorded in Aere Browser itself</span><button type="button">Close</button></figcaption></figure>';
      document.body.appendChild(vbox);
      vbox.addEventListener('click', function (e) { if (e.target === vbox || e.target.closest('button')) closeV(); });
      addEventListener('keydown', function (e) { if (e.key === 'Escape' && vbox.classList.contains('on')) closeV(); });
    }
    var v = $('video', vbox); v.poster = '../assets/browser/' + name + '.jpg'; v.src = '../assets/browser/' + name + '.mp4';
    $('b', vbox).textContent = label; vbox.classList.add('on'); var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
    $('button', vbox).focus();
  }
  function closeV() { vbox.classList.remove('on'); $('video', vbox).pause(); }
  $$('[data-video]').forEach(function (b) { b.addEventListener('click', function () { video(b.getAttribute('data-video'), b.getAttribute('data-label') || ''); }); });

  /* ------------------------------------------------------------------ intro: the mark draws, then opens into the window */
  (function intro() {
    var doc = document.documentElement;
    if (!doc.classList.contains('intro-pending')) { boot(); return; }
    var ov = document.createElement('div'); ov.className = 'bintro';
    ov.innerHTML = '<svg viewBox="81 74 890 890" aria-hidden="true"><defs><pattern id="chk8" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="currentColor"/><rect x="8" y="8" width="8" height="8" fill="currentColor"/></pattern></defs>' +
      '<path class="lsh" pathLength="1" transform="translate(28 28)" style="color:var(--ink)"/><path class="ln" pathLength="1"/><rect class="bsh" x="306" y="513" width="54" height="230" style="color:var(--ink)"/><rect class="bar" x="278" y="485" width="54" height="230"/></svg>' +
      '<div class="word">Aere Browser</div><button type="button">Skip intro</button>';
    var D = 'M130 396L267.1 395.8 272.1 395.1 281.8 392.2 286.4 390.2 295 384.8 298.8 381.5 305.5 373.9 308.3 369.7 312.7 360.6 314.2 355.8 315.9 345.8 315.6 335.7 313.5 325.8 311.8 321 307 312.1 300.6 304.3 292.9 297.7 288.6 295 279.4 290.9 274.5 289.5 264.5 288.1 254.4 288.5 244.6 290.9 235.4 295 227.1 300.8 220 308 214.4 316.5 210.5 325.8 208.4 335.7 208.1 345.8 209.8 355.8 213.3 365.3 218.5 373.9 225.2 381.5 233.2 387.7 242.2 392.2 251.9 395.1 262 396 432 396 442.1 394.9 451.6 391.6 456.1 389.2 464.1 383 467.5 379.2 473 370.8 475.1 366.1 477.6 356.3 478 351.3 477.1 341.2 475.9 336.3 471.8 327 469.1 322.8 462.2 315.3 458.2 312.2 449.3 307.4 444.5 305.7 434.5 304.1 429.5 304.1 419.5 305.7 414.7 307.4 405.8 312.2 401.8 315.3 394.9 322.8 389.9 331.5 386.9 341.2 386.2 346.2 386.4 356.3 388.9 366.1 393.5 375.2 396.5 379.2 403.7 386.3 412.4 391.6 421.9 394.9 432 396 586 396 591.1 395.7 600.8 393 609.6 387.8 613.3 384.4 619.3 376.3 623 366.8 623.8 361.8 623.5 351.7 620.5 342 618 337.6 611.5 329.8 603.1 324.1 598.5 322.1 588.5 320.1 578.4 320.8 573.5 322.1 564.5 326.7 557 333.5 554 337.6 549.7 346.7 548 356.7 548.2 361.8 550.5 371.7 552.7 376.3 558.7 384.4 562.4 387.8 571.2 393 576 394.6 586 396 855.3 396.3 865.6 398.9 870.4 401 879.2 407.1 886.2 415 889 419.6 892.7 429.5 894 440 894 720 893.4 730 890.1 744.7 886.4 754.1 881.5 762.9 875.6 771 868.8 778.3 861 784.7 852.5 790.1 843.4 794.4 833.9 797.5 824 799.4 814 800 205 799.8 195 798.6 180.6 794.4 167.1 787.5 155.2 778.3 145.3 767 137.6 754.1 132.5 739.9 130.2 725 130.2 285 131.4 275 133.9 265.3 137.6 255.9 142.5 247.1 148.4 239 155.2 231.7 163 225.3 171.5 219.9 180.6 215.6 190.1 212.5 200 210.6 210 210 814 210 824 210.6 838.7 213.9 848.1 217.6 856.9 222.5 865 228.4 872.3 235.2 878.7 243 884.1 251.5 888.4 260.6 891.5 270.1 893.4 280 894 290 894 440';
    document.body.appendChild(ov); doc.classList.remove('intro-pending');
    var ln = $('.ln', ov), sh = $('.lsh', ov), bar = $('.bar', ov), bsh = $('.bsh', ov), word = $('.word', ov);
    ln.setAttribute('d', D); sh.setAttribute('d', D);
    stage.classList.add('prebooted');
    var t0 = 0, fin = false;
    function frame(now) {
      if (fin) return; if (!t0) t0 = now;
      var t = (now - t0) / 1000, f = Math.min(1, Math.max(0, (t - .1) / 1.25)), e = 1 - Math.pow(1 - f, 2.2);
      ln.style.strokeDasharray = sh.style.strokeDasharray = e.toFixed(4) + ' 2';
      if (t > 1.3) { bar.classList.add('on'); bsh.classList.add('on'); }
      if (t > 1.55) word.classList.add('on');
      if (t < 2.35) requestAnimationFrame(frame); else fly();
    }
    function fly() {
      if (fin) return; fin = true; off();
      var svg = $('svg', ov), r = svg.getBoundingClientRect(), k = r.width / 890;
      var from = { l: r.left + (130 - 81) * k, t: r.top + (210 - 74) * k, w: (894 - 130) * k, h: (800 - 210) * k };
      var to = stage.getBoundingClientRect();
      var f = document.createElement('div'); f.className = 'bfly';
      f.style.cssText = 'left:' + from.l + 'px;top:' + from.t + 'px;width:' + from.w + 'px;height:' + from.h + 'px;border-width:' + Math.max(3, 50 * k) + 'px;border-radius:' + 70 * k + 'px';
      document.body.appendChild(f); svg.style.opacity = 0; word.style.opacity = 0; ov.classList.add('lift');
      var anim = f.animate ? f.animate([
        { left: from.l + 'px', top: from.t + 'px', width: from.w + 'px', height: from.h + 'px', borderWidth: Math.max(3, 50 * k) + 'px', borderRadius: 70 * k + 'px', background: 'transparent' },
        { left: to.left + 'px', top: to.top + 'px', width: to.width + 'px', height: to.height + 'px', borderWidth: '3px', borderRadius: '16px', background: COLORS.studio }
      ], { duration: 650, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }) : null;
      setTimeout(function () { boot(); setTimeout(function () { f.remove(); ov.remove(); }, 60); }, anim ? 660 : 0);
    }
    function skip() { if (fin) return; fin = true; off(); ov.remove(); boot(); }
    var evs = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    function off() { evs.forEach(function (e) { removeEventListener(e, skip, true); }); }
    evs.forEach(function (e) { addEventListener(e, skip, { capture: true, passive: true }); });
    requestAnimationFrame(frame);
  })();
  function boot() {
    stage.classList.remove('prebooted');
    if (reduce) return;
    stage.classList.add('boot'); setTimeout(function () { stage.classList.remove('boot'); }, 1600);
    document.dispatchEvent(new Event('aere:booted'));
  }
})();
