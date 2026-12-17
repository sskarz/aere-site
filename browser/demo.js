/* Aere Browser, live on the page: a working copy of the app's window in its current look (December 2026).
   Real pages load live in iframes. Sites that refuse to be shown inside another site get a notice and a link out.
   Spaces slide, the Command Bar searches tabs and the web, tabs drag onto the page for Split View, the sidebar hides
   (⌘S) and floats back from the edge, and Sketchbooks take a pen. Plus the guided tour, "Show me" and the intro.
   Vanilla JS. */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  var stage = $('[data-demo]');
  if (!stage) return;
  var W = 1240, H = 800;

  /* ------------------------------------------------------------------ icons (after the app's ScribbleGlyph set) */
  var IC = {
    side: '<rect x="4.8" y="6.3" width="14.4" height="11.4" rx="2.6"/><path d="M10 6.6v10.8"/>',
    back: '<path d="M14.2 6.2 8.4 12l5.8 5.8"/>',
    fwd: '<path d="M9.8 6.2l5.8 5.8-5.8 5.8"/>',
    reload: '<path d="M17.6 9.4a6.4 6.4 0 1 0 .9 3.4"/><path d="M14.6 9.2l3.3.4.5-3.3"/>',
    page: '<rect x="3" y="5" width="18" height="14" rx="2.6"/><path d="M3 9.4h18"/><circle cx="5.9" cy="7.2" r=".55"/><circle cx="7.9" cy="7.2" r=".55"/><circle cx="9.9" cy="7.2" r=".55"/><rect x="5.4" y="11.6" width="2.2" height="5.4" rx=".6" fill="#C92A2A" stroke="none"/>',
    lock: '<rect x="7.6" y="11" width="8.8" height="6.8" rx="1.6"/><path d="M9.6 11V8.9a2.4 2.4 0 0 1 4.8 0V11"/>',
    folder: '<path d="M4.4 8.2V6.4h5.2l1.3 1.8h7.7a1.5 1.5 0 0 1 1.5 1.5v7.2a1.5 1.5 0 0 1-1.5 1.5H5.9a1.5 1.5 0 0 1-1.5-1.5z"/>',
    broom: '<path d="M18.6 4.2l-6.8 7.6"/><path d="M7.6 9.6l6.6 5.8"/><path d="M7.6 9.6 4 15.6l4.4 3.6 4.4.8 1.4-4.6"/><path d="M10.9 12.5 8.4 19.2"/>',
    easel: '<rect x="6.3" y="4.8" width="11.4" height="8" rx="1.6"/><path d="M9.6 12.8 7.6 19.4M14.4 12.8l2 6.6"/>',
    library: '<path d="M3.8 19.4h16.4"/><rect x="5.4" y="8.2" width="3" height="11.2" rx=".9"/><rect x="9.5" y="6.4" width="3" height="13" rx=".9"/><path d="M15.2 19.2l-1.6-11 2.9-.4 2.2 11"/>',
    plus: '<path d="M12 6.4v11.2M6.4 12h11.2"/>',
    x: '<path d="M7.8 7.8l8.4 8.4M16.2 7.8l-8.4 8.4"/>',
    mag: '<circle cx="10.6" cy="10.6" r="5.2"/><path d="M14.4 14.4 19 19"/>',
    open: '<path d="M9.8 6.2l5.8 5.8-5.8 5.8"/>',
    hist: '<path d="M14.2 6.2 8.4 12l5.8 5.8"/>',
    out: '<path d="M10 6H6.5A1.5 1.5 0 0 0 5 7.5v10A1.5 1.5 0 0 0 6.5 19h10a1.5 1.5 0 0 0 1.5-1.5V14"/><path d="M13 5h6v6M19 5l-8 8"/>',
    clock: '<circle cx="12" cy="12" r="7.2"/><path d="M12 8v4.4l2.8 1.8"/>',
    expand: '<path d="M13.5 5.5h5v5M18.5 5.5 13 11M10.5 18.5h-5v-5M5.5 18.5 11 13"/>',
    down: '<path d="M7.5 10 12 14.5 16.5 10"/>',
    undo: '<path d="M9 8.5 5.5 12 9 15.5"/><path d="M5.8 12h8.2a4.5 4.5 0 0 1 0 9h-2"/>'
  };
  function ic(n, cls) { return '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + '</svg>'; }
  var NIB = '<svg viewBox="0 0 26 12" aria-hidden="true"><circle cx="3.4" cy="6.4" r="2.6" fill="#151515"/><path d="M8 7.4C9.6 3.6 11.6 3.4 13 6.4" fill="none" stroke="#151515" stroke-width="1.7" stroke-linecap="round"/><path d="M13 6.4c1.6 3.4 4.4 3.6 7.6-.8" fill="none" stroke="#C92A2A" stroke-width="2.6" stroke-linecap="round"/></svg>';
  var BIGWIN = '<svg class="big" viewBox="0 0 190 150" aria-hidden="true"><defs><pattern id="awchk" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="1.5" height="1.5" fill="#151515"/><rect x="1.5" y="1.5" width="1.5" height="1.5" fill="#151515"/></pattern></defs>' +
    '<rect x="16" y="16" width="168" height="128" rx="26" fill="url(#awchk)"/><rect x="8" y="8" width="168" height="128" rx="26" fill="#FFFDF8" stroke="#151515" stroke-width="12"/>' +
    '<path d="M10 42h164" stroke="#151515" stroke-width="10"/><circle cx="36" cy="26" r="8" fill="#151515"/><circle cx="60" cy="26" r="8" fill="#151515"/><circle cx="84" cy="26" r="8" fill="#151515"/></svg>';

  /* ------------------------------------------------------------------ what can load live */
  var WIKI = 'https://en.wikipedia.org/wiki/';
  var FRAMES_OK = /(^|\.)(wikipedia\.org|wikimedia\.org|wiktionary\.org|bing\.com|archive\.org|example\.com|example\.org|openstreetmap\.org|wiby\.me|marginalia\.nu)$/;
  var REFUSES = /(^|\.)(google\.[a-z.]+|youtube\.com|github\.com|ycombinator\.com|duckduckgo\.com|mozilla\.org|apple\.com|webkit\.org|x\.com|twitter\.com|facebook\.com|instagram\.com|threads\.net|reddit\.com|linkedin\.com|amazon\.[a-z.]+|netflix\.com|theverge\.com|neal\.fun|wikiwand\.com|chatgpt\.com|openai\.com|claude\.ai|anthropic\.com|notion\.so|figma\.com|arc\.net|stackoverflow\.com|medium\.com|nytimes\.com|spotify\.com|twitch\.tv|tiktok\.com|discord\.com|slack\.com|microsoft\.com|yahoo\.com|bsky\.app|substack\.com|vercel\.com|cloudflare\.com|sanskar\.dev)$/;
  function parseURL(s) { try { return new URL(s); } catch (e) { return null; } }
  function hostOf(u) { var p = parseURL(u); return p ? p.hostname.replace(/^www\./, '') : u; }
  function bing(q) { return 'https://www.bing.com/search?q=' + encodeURIComponent(q); }
  // What the address bar typed becomes: an address, or a search.
  function resolve(input) {
    var s = input.trim();
    if (!s) return null;
    if (/^https?:\/\//i.test(s)) return parseURL(s) ? s : bing(s);
    if (/^[a-z][a-z0-9+.-]*:/i.test(s) && !/^[^\s/]+\.[a-z]{2,}(:\d+)/i.test(s)) return bing(s);
    if (!/\s/.test(s) && /^[^\s/]+\.[a-z]{2,}(:\d+)?(\/.*)?$/i.test(s)) return 'https://' + s;
    return bing(s);
  }
  // YouTube pages refuse to be framed; its player doesn't. Play the video in the player.
  function embeddable(u) {
    var p = parseURL(u); if (!p) return u;
    var h = p.hostname.replace(/^(www\.|m\.)/, '');
    if (h === 'youtube.com' && p.pathname === '/watch' && p.searchParams.get('v')) return 'https://www.youtube.com/embed/' + p.searchParams.get('v');
    if (h === 'youtu.be' && p.pathname.length > 1) return 'https://www.youtube.com/embed' + p.pathname;
    if (p.protocol === 'http:' && FRAMES_OK.test(p.hostname)) { p.protocol = 'https:'; return p.href; }
    return u;
  }
  function verdict(u) {
    var p = parseURL(u); if (!p) return 'refuses';
    if (p.protocol !== 'https:' && p.protocol !== 'http:') return 'refuses';
    if (/(^|\.)youtube(-nocookie)?\.com$/.test(p.hostname) && p.pathname.indexOf('/embed/') === 0) return 'ok';
    if (FRAMES_OK.test(p.hostname)) return 'ok';
    if (REFUSES.test(p.hostname)) return 'refuses';
    if (p.protocol === 'http:') return 'refuses'; // mixed content: an https page can't show it
    return 'maybe';
  }
  function titleFor(u) {
    var p = parseURL(u); if (!p) return u;
    var h = p.hostname.replace(/^www\./, '');
    if (/bing\.com$/.test(h) && p.searchParams.get('q')) return p.searchParams.get('q') + ' – Search';
    if (/wikipedia\.org$/.test(h) && p.pathname.indexOf('/wiki/') === 0) {
      var a = decodeURIComponent(p.pathname.slice(6)).replace(/_/g, ' ');
      return a === 'Main Page' ? 'Wikipedia' : a + ' – Wikipedia';
    }
    if (/youtube/.test(h)) return 'YouTube';
    if (h === 'archive.org') return 'Internet Archive';
    if (/openstreetmap/.test(h)) return 'OpenStreetMap';
    return h;
  }
  function favFor(u) {
    var p = parseURL(u); if (!p || !/^https?:$/.test(p.protocol)) return '';
    var h = p.hostname;
    if (/wikipedia\.org$/.test(h)) return 'https://en.wikipedia.org/static/favicon/wikipedia.ico';
    if (/youtube/.test(h)) return 'https://www.youtube.com/favicon.ico';
    return p.origin + '/favicon.ico';
  }
  function osm(b) { return 'https://www.openstreetmap.org/export/embed.html?bbox=' + b + '&layer=mapnik'; }

  /* ------------------------------------------------------------------ state */
  var nextId = 1;
  function tab(url, title, extra) {
    var t = { id: 't' + (nextId++), kind: 'web', url: url, title: title || titleFor(url), hist: [url], hi: 0, ht: {} };
    t.ht[url] = t.title;
    for (var k in extra) t[k] = extra[k];
    return t;
  }
  function sketch(name) { return { id: 't' + (nextId++), kind: 'sketch', title: name || 'Sketchbook', strokes: [], hist: [], hi: 0 }; }
  function fresh() {
    nextId = 1;
    var wb = tab(WIKI + 'Web_browser');
    var personal = { name: 'Personal', pinned: [tab(WIKI + 'Main_Page'), tab(osm('-122.53,37.69,-122.35,37.83'), 'Map · San Francisco')],
      today: [wb, tab('https://www.youtube.com/embed/aqz-KE-bpKQ', 'Big Buck Bunny – YouTube'), tab(WIKI + 'Paper_plane'), tab('https://archive.org/', 'Internet Archive')], sel: wb.id };
    var wk = tab(WIKI + 'WebKit');
    var work = { name: 'Work', badge: 'W', pinned: [tab(bing('webkit release notes'))],
      today: [wk, tab(WIKI + 'Swift_(programming_language)', 'Swift – Wikipedia'), tab('https://example.com/', 'Example Domain')], sel: wk.id };
    var mb = sketch('Moodboard');
    var reading = { name: 'Reading', pinned: [],
      today: [tab(WIKI + 'Paper'), tab(WIKI + 'Arc_(web_browser)', 'Arc (web browser) – Wikipedia'), mb], sel: null };
    return { spaces: [personal, work, reading], cur: 0, hidden: false, seg: 'tabs', pen: '#151515', seen: [], agent: freshAgents() };
  }
  var S = fresh();

  function space() { return S.spaces[S.cur]; }
  function flat(sp) {
    var out = [];
    sp.pinned.concat(sp.today).forEach(function (t) { if (t.kind === 'folder') out = out.concat(t.items); else out.push(t); });
    return out;
  }
  function find(id) {
    for (var i = 0; i < S.spaces.length; i++) {
      var sp = S.spaces[i], lists = [sp.pinned, sp.today];
      for (var l = 0; l < 2; l++) for (var j = 0; j < lists[l].length; j++) {
        var t = lists[l][j];
        if (t.id === id) return { tab: t, space: i, list: lists[l], idx: j };
        if (t.kind === 'folder') for (var k = 0; k < t.items.length; k++) if (t.items[k].id === id) return { tab: t.items[k], space: i, list: t.items, idx: k, folder: t };
      }
    }
    return null;
  }
  function selTab() { var f = space().sel && find(space().sel); return f && f.space === S.cur ? f.tab : null; }

  /* ------------------------------------------------------------------ the window */
  stage.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="awob" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="2"/></filter></svg>' +
    '<div class="aw-shadow"></div><div class="aw-scale"><div class="aw" tabindex="0" role="application" aria-label="Aere Browser, live">' +
    '<div class="aw-sb">' +
      '<div class="aw-top"><div class="aw-lights" aria-hidden="true"><i></i><i></i><i></i></div>' +
        '<button type="button" class="ib" data-a="side" aria-label="Hide sidebar (⌘S)">' + ic('side') + '</button><span class="grow"></span>' +
        '<button type="button" class="ib" data-a="back" aria-label="Back">' + ic('back') + '</button>' +
        '<button type="button" class="ib" data-a="fwd" aria-label="Forward">' + ic('fwd') + '</button>' +
        '<button type="button" class="ib" data-a="reload" aria-label="Reload">' + ic('reload') + '</button></div>' +
      '<button type="button" class="aw-url ol chk" data-a="cmd" aria-label="Search or enter address">' + ic('page') + '<span class="t"></span></button>' +
      '<div class="aw-seg ol chk" role="group" aria-label="Sidebar"><span class="knob"></span><button type="button" data-seg="tabs" aria-pressed="true">Tabs</button><button type="button" data-seg="agents" aria-pressed="false">Agents</button></div>' +
      '<div class="aw-sbc"></div>' +
      '<div class="aw-foot"><button type="button" class="aw-nib" data-a="agents" aria-label="Agents">' + NIB + '</button><span class="grow"></span><div class="aw-spaces"></div><span class="grow"></span>' +
        '<button type="button" class="ib" data-a="lib" aria-label="Library">' + ic('library') + '</button><button type="button" class="ib" data-a="newspace" aria-label="New Space">' + ic('plus') + '</button></div>' +
    '</div>' +
    '<div class="aw-edge"></div>' +
    '<div class="aw-main"><div class="aw-card"><div class="aw-views"></div><div class="aw-load"></div><div class="aw-hint"></div><div class="ol"></div></div>' +
      '<div class="aw-drop" aria-hidden="true"><i class="l"></i><i class="r"></i><i class="b"></i></div></div>' +
    '<div class="aw-agent ol chk" role="complementary" aria-label="Agent"></div>' +
    '<div class="aw-scrim" data-a="cmdclose"></div>' +
    '<div class="aw-cmd ol chk" role="dialog" aria-label="Command Bar"><div class="in"><i></i><input type="text" spellcheck="false" autocomplete="off" placeholder="Search or enter address" aria-label="Search or enter address"></div><ul role="listbox"></ul>' +
      '<div class="foot"><span><kbd>↑</kbd><kbd>↓</kbd>move</span><span><kbd>return</kbd>open</span><span><kbd>esc</kbd>close</span></div></div>' +
    '<div class="aw-lib ol chk" role="dialog" aria-label="Library"></div>' +
    '<div class="aw-tip"></div><div class="aw-spot"></div>' +
    '<div class="aw-cursor"><svg viewBox="0 0 26 30"><path d="M3 2l18 13-8 1.6 4.6 9.4-3.4 1.6-4.6-9.4L3 24z" fill="#fff" stroke="#151515" stroke-width="2" stroke-linejoin="round"/></svg><span class="k">⇧</span></div>' +
    '<div class="aw-frame"></div></div></div>';

  var win = $('.aw', stage), scaleBox = $('.aw-scale', stage), sbc = $('.aw-sbc', win), views = $('.aw-views', win), urlT = $('.aw-url .t', win);
  var spacesEl = $('.aw-spaces', win), load = $('.aw-load', win), hint = $('.aw-hint', win), tip = $('.aw-tip', win), spot = $('.aw-spot', win), cursor = $('.aw-cursor', win);
  var agentEl = $('.aw-agent', win), cmd = $('.aw-cmd', win), input = $('input', cmd), list = $('ul', cmd), lib = $('.aw-lib', win);

  function fit() { var s = stage.clientWidth / W; scaleBox.style.setProperty('--s', s); stage._s = s; }
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(stage); else addEventListener('resize', fit);

  var listeners = [];
  function emit(name) { listeners.forEach(function (f) { f(name); }); }

  /* ------------------------------------------------------------------ views: one live element per tab, kept alive */
  var V = {};
  function view(t) {
    if (V[t.id]) return V[t.id];
    var el = document.createElement('div'); el.className = 'aw-v'; el.setAttribute('data-v', t.id);
    views.appendChild(el); V[t.id] = el; el._url = null;
    return el;
  }
  function fill(t) {
    var el = view(t);
    if (t.kind === 'sketch') { if (!el._sk) { el._sk = 1; el.innerHTML = easelHTML(); drawStrokes(t); } return el; }
    if (t.kind === 'start') { if (!el._st) { el._st = 1; el.innerHTML = startHTML(); } return el; }
    if (el._url === t.url) return el;
    el._url = t.url;
    var v = verdict(t.url);
    if (v === 'refuses') { el.innerHTML = noticeHTML(t.url); hideLoad(); return el; }
    el.innerHTML = '';
    var f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation');
    f.setAttribute('allow', 'fullscreen; autoplay; encrypted-media; picture-in-picture');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    f.setAttribute('title', t.title);
    f.src = embeddable(t.url);
    var tid = t.id, loads = 0;
    f.addEventListener('load', function () {
      loads++;
      if (selTab() && selTab().id === tid) hideLoad();
      if (loads === 1 && v === 'maybe') showHint(t.url);
    });
    el.appendChild(f);
    if (selTab() && selTab().id === tid) showLoad();
    return el;
  }
  function startHTML() { return '<div class="aw-start">' + BIGWIN + '<h2>Untangle the web.</h2><p>Press <kbd>/</kbd> to open a page or search. <kbd>⌘S</kbd> tucks the sidebar away.</p><button type="button" class="aw-pill chk" data-a="cmd">New Tab</button></div>'; }
  function noticeHTML(u) {
    var h = hostOf(u);
    return '<div class="aw-notice"><h2>' + esc(h) + ' keeps to its own window.</h2>' +
      '<p><span class="host">' + esc(h) + '</span> doesn&rsquo;t let other websites show it, so it can&rsquo;t open inside this page. In Aere Browser it opens like any other site.</p>' +
      '<div class="acts"><a class="aw-pill chk" href="' + esc(u) + '" target="_blank" rel="noopener">Open ' + esc(h) + ' ↗</a><button type="button" class="alt ol chk" data-search="' + esc(h) + '">Search for it</button></div></div>';
  }
  var hintTimer;
  function showHint(u) {
    clearTimeout(hintTimer);
    hint.innerHTML = '<span>Page blank? Some sites won&rsquo;t open inside another site.</span><a href="' + esc(u) + '" target="_blank" rel="noopener">Open ↗</a>';
    hint.classList.add('on', 'ol', 'chk');
    hintTimer = setTimeout(function () { hint.classList.remove('on'); }, 6500);
  }
  function showLoad() { load.classList.remove('done'); void load.offsetWidth; load.classList.add('on'); }
  function hideLoad() { if (load.classList.contains('on')) { load.classList.remove('on'); load.classList.add('done'); } }

  /* ------------------------------------------------------------------ sidebar */
  function fav(t, k) {
    if (t.kind === 'sketch') return '<span class="aw-fi sk">' + ic('easel') + '</span>';
    if (t.kind === 'start') return '<span class="aw-fi n">' + k + '</span>';
    return '<span class="aw-fi"><img src="' + esc(favFor(t.url)) + '" alt="" loading="lazy" referrerpolicy="no-referrer" data-k="' + k + '"></span>';
  }
  function rowHTML(t, k, sp) {
    var split = sp.split && sp.split.indexOf(t.id) >= 0;
    var on = sp.sel === t.id || (split && sp.split.indexOf(sp.sel) >= 0);
    return '<div role="button" tabindex="-1" class="aw-row' + (on ? ' on ol chk' : '') + '' + (S.fresh === t.id ? ' in' : '') + '" data-tab="' + t.id + '" style="--k:' + k + '">' +
      (split ? '<i class="sm"></i>' : '') + fav(t, k) + '<span class="t">' + esc(t.title) + '</span><button type="button" class="x" data-close="' + t.id + '" aria-label="Close tab">' + ic('x') + '</button></div>';
  }
  function listHTML(sp) {
    var k = 0, h = '';
    h += '<div class="aw-h"><b>Pinned</b><span class="grow"></span><button type="button" class="ib" data-a="folder" aria-label="New Folder" data-tip="New Folder">' + ic('folder') + '</button></div>';
    if (!sp.pinned.length) h += '<div class="aw-empty">Pin tabs to keep them here.</div>';
    sp.pinned.forEach(function (t) { h += t.kind === 'folder' ? folderHTML(t, sp) : rowHTML(t, ++k, sp); });
    h += '<div class="aw-h"><b>Today</b><span class="grow"></span><button type="button" class="ib" data-a="tidy" aria-label="Group Today Tabs" data-tip="Group Today Tabs">' + ic('broom') + '</button><button type="button" class="ib" data-a="sketch" aria-label="New Sketchbook" data-tip="New Sketchbook">' + ic('easel') + '</button></div>';
    h += '<button type="button" class="aw-row new" data-a="cmd">' + ic('plus') + '<span class="t">New Tab</span></button>';
    sp.today.forEach(function (t) { h += t.kind === 'folder' ? folderHTML(t, sp) : rowHTML(t, ++k, sp); });
    return h;
  }
  function folderHTML(f, sp) {
    var h = '<div role="button" tabindex="-1" class="aw-row aw-folder" data-folder="' + f.id + '"><span class="aw-fi">' + ic('folder') + '</span><span class="t">' + esc(f.title) + '</span></div>';
    if (f.open !== false) h += '<div style="padding-left:16px">' + f.items.map(function (t, i) { return rowHTML(t, i + 1, sp); }).join('') + '</div>';
    return h;
  }
  /* ------------------------------------------------------------------ agents (beta): the shipped Agents side and pane */
  // After the app's chat header and composer (aere-browser docs/screenshots/chat-header, December 2026). The agents
  // themselves need the app; here a small scripted helper answers, and it really does act on this window's tabs.
  var AGENTS = [
    { n: 'Claude Code', k: 'claude' }, { n: 'Codex', k: 'codex' }, { n: 'Antigravity', k: 'anti' },
    { n: 'GitHub Copilot', k: 'copilot' }, { n: 'OpenCode', k: 'open' }
  ];
  function mark(a) {
    var k = AGENTS[a].k;
    if (k === 'claude') {
      var d = ''; for (var i = 0; i < 8; i++) { var an = i * Math.PI / 4 + .2, r = i % 2 ? 6.2 : 8; d += 'M12 12L' + (12 + Math.cos(an) * r).toFixed(1) + ' ' + (12 + Math.sin(an) * r).toFixed(1); }
      return '<svg class="mk" viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '" stroke="#D97757" stroke-width="2.4" stroke-linecap="round"/></svg>';
    }
    if (k === 'anti') return '<svg class="mk" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 12 5l7 14" fill="none" stroke="#151515" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.6 14.4h6.8" stroke="#C92A2A" stroke-width="2.2" stroke-linecap="round"/></svg>';
    var letter = { codex: 'C', copilot: 'G', open: 'O' }[k];
    return '<svg class="mk" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6" fill="none" stroke="#151515" stroke-width="1.8"/><text x="12" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#151515" font-family="ui-rounded,system-ui">' + letter + '</text></svg>';
  }
  function freshAgents() {
    return { open: false, cur: 'c1', n: 3, chats: [
      { id: 'c1', a: 0, title: 'Summarise my Today tabs', when: 'now', msgs: [{ u: 'Summarise my Today tabs' }, { a: '', tabs: 1 }] },
      { id: 'c2', a: 2, title: 'Pricing page README', when: '2h', proj: 1, msgs: [{ u: 'Write a two-line README.md about a pricing page' }, { a: 'Created README.md: a clean, responsive pricing page that shows plan tiers, key features and billing options.', tools: 2 }] },
      { id: 'c3', a: 1, title: 'Plan a weekend in Lisbon', when: 'Tue', msgs: [{ u: 'Plan a weekend in Lisbon' }, { a: 'Saturday: Alfama in the morning, the tram up to São Jorge, then dinner in Bairro Alto. Sunday: Belém and its custard tarts, and the river walk back at sunset.' }] }
    ] };
  }
  function chatById(id) { return S.agent.chats.filter(function (c) { return c.id === id; })[0]; }
  function agentsHTML() {
    var A = S.agent, h = '<div class="aw-agents">' +
      '<button type="button" class="aw-row" data-a="newchat">' + ic('plus') + '<span class="t">New chat</span><span class="kb">⌘N</span></button>' +
      '<div class="aw-cap"><span>PROJECTS</span><span class="grow"></span><button type="button" class="ib" data-a="newchat" aria-label="New Project" data-tip="New Project">' + ic('plus') + '</button></div>' +
      '<div class="aw-row aw-proj"><span class="aw-fi">' + ic('folder') + '</span><span class="t">aere-site</span></div>';
    A.chats.filter(function (c) { return c.proj; }).forEach(function (c) { h += chatRow(c, true); });
    h += '<div class="aw-cap"><span>CHATS</span></div>';
    A.chats.filter(function (c) { return !c.proj; }).forEach(function (c) { h += chatRow(c); });
    return h + '</div>';
  }
  function chatRow(c, inProj) {
    var on = S.agent.open && S.agent.cur === c.id;
    return '<div role="button" tabindex="-1" class="aw-row aw-chat' + (on ? ' on ol chk' : '') + (inProj ? ' sub' : '') + '" data-chat="' + c.id + '">' + mark(c.a) +
      '<span class="t">' + esc(c.title) + '</span><span class="when">' + (c.busy ? '<i class="spin"></i>' : esc(c.when)) + '</span></div>';
  }
  function tabsSummary() {
    var sp = space(), list = flat(sp).filter(function (t) { return t.kind === 'web'; });
    if (!list.length) return 'There are no pages open in ' + sp.name + ' yet. Ask me to open something.';
    var names = list.slice(0, 5).map(function (t) { return '“' + t.title.replace(/ [–-] Wikipedia$/, '') + '”'; });
    var last = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
    return 'You have ' + list.length + ' page' + (list.length > 1 ? 's' : '') + ' open in ' + sp.name + ': ' + last + (list.length > 5 ? ', and more' : '') +
      '. ' + (list.length > 2 ? 'Want me to group them into folders?' : 'Nothing to tidy yet.');
  }
  function paneHTML() {
    var A = S.agent, c = chatById(A.cur), a = c ? c.a : A.pick || 0, who = AGENTS[a].n;
    var h = '<div class="ap-head">' + mark(a) + '<b class="ttl"><span>' + esc(c ? c.title : 'New chat') + '</span></b><span class="ring' + (c && c.busy ? ' busy' : '') + '"></span>' +
      '<button type="button" class="ib" aria-label="History" data-tip="History">' + ic('clock') + '</button><button type="button" class="ib" aria-label="Open as a tab" data-tip="Open as a tab">' + ic('expand') + '</button>' +
      '<button type="button" class="ib" data-a="newchat" aria-label="New chat" data-tip="New chat">' + ic('plus') + '</button><button type="button" class="ib" data-a="agentclose" aria-label="Close" data-tip="Close">' + ic('x') + '</button></div>' +
      '<div class="ap-sub">' + ic('folder') + '<span>' + (c && c.proj ? 'aere-site' : 'this Space') + '</span><span class="dot">·</span><span class="st">' + (c && c.busy ? 'working' : 'ready') + '</span></div><div class="ap-msgs">';
    if (!c || !c.msgs.length) h += '<div class="ap-empty"><p>Ask ' + esc(who) + ' anything.</p><p class="sm">This one is a stand-in that knows a few tricks. Try:</p>' +
      '<button type="button" class="ap-try" data-ask="Summarise my tabs">Summarise my tabs</button><button type="button" class="ap-try" data-ask="Open paper planes">Open paper planes</button><button type="button" class="ap-try" data-ask="Group my tabs">Group my tabs</button></div>';
    else c.msgs.forEach(function (m) {
      if (m.u != null) h += '<div class="ap-u ol chk">' + esc(m.u) + '</div>';
      else h += '<div class="ap-a">' + (m.tools ? '<div class="ap-tools">› Used ' + m.tools + ' tool' + (m.tools > 1 ? 's' : '') + '</div>' : '') + '<p>' + esc(m.tabs && !m.a ? tabsSummary() : m.a) + '</p></div>';
    });
    h += '</div><div class="ap-comp ol chk"><textarea rows="2" spellcheck="false" placeholder="Ask ' + esc(who) + '…" aria-label="Ask ' + esc(who) + '"></textarea><div class="ap-row">' +
      '<button type="button" class="ap-add" aria-label="Add">' + ic('plus') + '</button>' +
      '<button type="button" class="ap-chip" data-a="agentpick" data-tip="Switch agent">' + mark(a) + esc(who) + ic('down') + '</button>' +
      '<button type="button" class="ap-chip">Default' + ic('down') + '</button><button type="button" class="ap-chip">Auto' + ic('down') + '</button><button type="button" class="ap-chip">Think: default' + ic('down') + '</button>' +
      '<span class="grow"></span><button type="button" class="ap-send" data-a="agentsend" aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 18V6M6.5 11.5 12 6l5.5 5.5" fill="none" stroke="#F7F5EF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div>';
    return h;
  }
  function drawPane(keepInput) {
    var ta = $('textarea', agentEl), val = keepInput && ta ? ta.value : '', foc = keepInput && ta && document.activeElement === ta;
    agentEl.innerHTML = paneHTML();
    var m = $('.ap-msgs', agentEl); m.scrollTop = m.scrollHeight;
    ta = $('textarea', agentEl); ta.value = val; if (foc) ta.focus();
  }
  function openAgent(id) {
    var A = S.agent;
    if (id) A.cur = id;
    A.open = true; S.seg = 'agents'; render(); drawPane(); emit('agent');
  }
  function newChat() { S.agent.cur = null; S.agent.open = true; S.seg = 'agents'; render(); drawPane(); var ta = $('textarea', agentEl); if (ta) ta.focus(); }
  function closeAgent() { S.agent.open = false; render(); }
  function ask(text) {
    text = String(text || '').trim(); if (!text) return;
    var A = S.agent, c = chatById(A.cur);
    if (!c || c.busy) {
      if (c && c.busy) return;
      c = { id: 'c' + (++A.n), a: A.pick || 0, title: (text.charAt(0).toUpperCase() + text.slice(1)).slice(0, 60), when: 'now', msgs: [] };
      A.chats.unshift(c); A.cur = c.id;
    }
    c.msgs.push({ u: text }); c.busy = true; c.when = 'now';
    render(); drawPane();
    var reply, tools = 0, act = null, q, t = text.toLowerCase();
    if (/summar|what.*(tabs|open)|my tabs/.test(t)) { tools = 1; reply = null; }
    else if ((q = text.match(/^\s*(?:please\s+)?(?:open|find|search(?: for)?|look up|show me)\s+(.+)/i))) {
      var what = q[1].replace(/^(the|a|an)\s+(wikipedia\s+)?(page\s+)?(on|about|for)?\s*/i, '').replace(/[.?!]+$/, '');
      tools = 2; reply = 'Opened “' + what + '” in a new tab, in ' + space().name + '.';
      act = function () { var u = resolve(what); if (u && /bing\.com\/search/.test(u)) u = WIKI + 'Special:Search?search=' + encodeURIComponent(what); open(u, what); S.seg = 'agents'; render(); };
    } else if (/group|tidy|folder|organi[sz]e/.test(t)) {
      tools = 1; act = function () { tidy(); S.seg = 'agents'; render(); };
      reply = 'Grouped your Today tabs into folders. Flip the sidebar to Tabs to see them.';
    } else {
      reply = 'On this page I can only do a few things: summarise your tabs, open something (“open paper planes”) or group your tabs. In the app, this is the real ' + AGENTS[c.a].n + ', on your own plan, working in your folders.';
    }
    var tok = c, delay = 900 + Math.random() * 500;
    setTimeout(function () {
      if (act) act();
      var full = reply == null ? tabsSummary() : reply, msg = { a: '', tools: tools }, words = full.split(' '), i = 0;
      tok.msgs.push(msg);
      (function step() {
        msg.a = words.slice(0, ++i).join(' ');
        if (S.agent.open && S.agent.cur === tok.id) {
          var last = $$('.ap-a p', agentEl).pop();
          if (last && i > 1) { last.textContent = msg.a; var m = $('.ap-msgs', agentEl); m.scrollTop = m.scrollHeight; } else drawPane(true);
        }
        if (i < words.length) setTimeout(step, 28); else { tok.busy = false; render(); if (S.agent.open && S.agent.cur === tok.id) drawPane(true); emit('ask'); }
      })();
    }, delay);
  }
  var MAXSP = 4;
  function spacesHTML() {
    return S.spaces.map(function (sp, i) {
      return '<button type="button" class="aw-sp' + (i === S.cur ? ' on' : '') + (sp.fresh ? ' in' : '') + '" data-space="' + i + '" aria-label="' + esc(sp.name) + ' Space" data-tip="' + esc(sp.name) + '"><i></i>' + (sp.badge ? '<b>' + sp.badge + '</b>' : '') + '</button>';
    }).join('');
  }

  /* ------------------------------------------------------------------ render */
  function layout(sp) {
    var ids = sp.split && sp.split.indexOf(sp.sel) >= 0 ? sp.split : null;
    var shown = {};
    var g = 8, w = (S.hidden ? W - 16 : W - 268) - (S.agent.open ? 404 : 0), h = H - 16, boxes = [];
    if (ids) {
      var n = ids.length, cw = (w - g * 3) / 2, ch = (h - g * 3) / 2;
      if (n === 2 && sp.splitDir === 'v') boxes = [[g, g, w - 2 * g, ch], [g, 2 * g + ch, w - 2 * g, ch]];
      else if (n === 2) boxes = [[g, g, cw, h - 2 * g], [2 * g + cw, g, cw, h - 2 * g]];
      else if (n === 3) boxes = [[g, g, cw, h - 2 * g], [2 * g + cw, g, cw, ch], [2 * g + cw, 2 * g + ch, cw, ch]];
      else boxes = [[g, g, cw, ch], [2 * g + cw, g, cw, ch], [g, 2 * g + ch, cw, ch], [2 * g + cw, 2 * g + ch, cw, ch]];
    }
    views.classList.toggle('splitting', !!ids);
    (ids || [sp.sel || '__start']).forEach(function (id, i) {
      var t = id === '__start' ? startTab() : find(id).tab, el = fill(t);
      shown[t.id] = 1;
      el.classList.add('show'); el.classList.toggle('split', !!ids); el.classList.toggle('focus', !!ids && id === sp.sel);
      if (ids) { var b = boxes[i]; el.style.cssText = 'left:' + b[0] + 'px;top:' + b[1] + 'px;width:' + b[2] + 'px;height:' + b[3] + 'px'; }
      else el.style.cssText = 'inset:0';
    });
    return shown;
  }
  var START;
  function startTab() { if (!START) START = { id: '__start', kind: 'start', title: 'New Tab' }; return START; }
  function render(opts) {
    opts = opts || {};
    var sp = space(), t = selTab();
    win.classList.toggle('nosb', S.hidden);
    win.classList.toggle('agent-on', !!S.agent.open);
    $('[data-a="side"]', win).setAttribute('aria-label', S.hidden ? 'Show sidebar (⌘S)' : 'Hide sidebar (⌘S)');
    urlT.textContent = t && t.kind === 'web' ? hostOf(t.url) : t && t.kind === 'sketch' ? t.title : 'Search or enter address';
    urlT.classList.toggle('ph', !t || t.kind !== 'web');
    $('[data-a="back"]', win).disabled = !t || !t.hist || t.hi <= 0;
    $('[data-a="fwd"]', win).disabled = !t || !t.hist || t.hi >= t.hist.length - 1;
    var seg = $('.aw-seg', win); seg.classList.toggle('agents', S.seg === 'agents');
    $$('[data-seg]', seg).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-seg') === S.seg ? 'true' : 'false'); });
    if (!opts.keepList) {
      // Only one list is current. Any list still sliding out from an earlier switch goes now, so quick clicks
      // never leave two lists stacked.
      $$('.aw-list', sbc).forEach(function (l) { if (l !== listEl) { clearTimeout(l._t); l.remove(); } });
      var old = listEl, nl = document.createElement('div'); nl.className = 'aw-list';
      nl.innerHTML = S.seg === 'agents' ? agentsHTML() : listHTML(sp);
      if (old && opts.dir) {
        old.classList.remove('sl-inl', 'sl-inr'); old.classList.add(opts.dir < 0 ? 'sl-outr' : 'sl-outl'); nl.classList.add(opts.dir < 0 ? 'sl-inl' : 'sl-inr');
        old._t = setTimeout(function () { old.remove(); }, 440);
        nl._t = setTimeout(function () { nl.classList.remove('sl-inl', 'sl-inr'); }, 440);
      } else if (old) { nl.scrollTop = old.scrollTop; clearTimeout(old._t); old.remove(); }
      sbc.appendChild(nl); listEl = nl;
      $$('img', nl).forEach(function (im) { im.addEventListener('error', function () { var s = im.parentNode; s.className = 'aw-fi n'; s.textContent = im.getAttribute('data-k'); }); });
    }
    spacesEl.innerHTML = spacesHTML();
    $('[data-a="newspace"]', win).setAttribute('aria-disabled', S.spaces.length >= MAXSP ? 'true' : 'false');
    S.fresh = null; S.spaces.forEach(function (x) { x.fresh = false; });
    var shown = layout(sp); shownNow = shown;
    setTimeout(function () { emit('render'); }, opts.dir ? 460 : 30);
    Object.keys(V).forEach(function (id) {
      var el = V[id];
      clearTimeout(el._t); el.classList.remove('sl-inl', 'sl-inr', 'sl-outl', 'sl-outr');
      if (shown[id]) {
        if (opts.dir) { el.classList.add(opts.dir < 0 ? 'sl-inl' : 'sl-inr'); el._t = setTimeout(function () { el.classList.remove('sl-inl', 'sl-inr'); }, 440); }
        return;
      }
      if (opts.dir && el.classList.contains('show')) {
        el.classList.add(opts.dir < 0 ? 'sl-outr' : 'sl-outl');
        el._t = setTimeout(function () { el.classList.remove('sl-outl', 'sl-outr'); if (!shownNow[id]) el.classList.remove('show'); }, 430);
      } else el.classList.remove('show');
    });
  }
  var listEl = null, shownNow = {};

  /* ------------------------------------------------------------------ actions */
  function select(id) {
    var f = find(id); if (!f) return;
    var sp = S.spaces[f.space];
    if (f.folder) f.folder.open = true;
    sp.sel = id; S.seg = 'tabs';
    if (f.space !== S.cur) switchSpace(f.space); else render();
    var t = f.tab; if (t.kind === 'web' && V[t.id] && V[t.id]._url === t.url) hideLoad();
    emit('select');
  }
  function switchSpace(i) {
    if (i === S.cur || i < 0 || i >= S.spaces.length) return;
    var dir = i > S.cur ? 1 : -1; S.cur = i; hideLoad();
    render({ dir: reduce ? 0 : dir });
    flashTip(S.spaces[i].name, $('.aw-sp.on', win));
    emit('space');
  }
  function close(id) {
    var f = find(id); if (!f) return;
    var sp = S.spaces[f.space], at0 = flat(sp).indexOf(f.tab);
    f.list.splice(f.idx, 1);
    if (f.folder && !f.folder.items.length) { var fl = find(f.folder.id); if (fl) fl.list.splice(fl.idx, 1); }
    var inSplit = sp.split && sp.split.indexOf(id) >= 0;
    if (sp.split) { sp.split = sp.split.filter(function (x) { return x !== id; }); if (sp.split.length < 2) sp.split = null; }
    if (sp.sel === id) { var rest = flat(sp); sp.sel = rest.length ? rest[Math.min(at0, rest.length - 1)].id : null; if (!sp.today.length && !sp.pinned.length) sp.sel = null; if (inSplit && sp.split) sp.sel = sp.split[sp.split.length - 1]; }
    if (V[id]) { V[id].remove(); delete V[id]; }
    render(); emit('close');
  }
  function open(url, title) {
    var t = tab(url, title); var sp = space();
    sp.today.unshift(t); sp.sel = t.id; S.fresh = t.id; S.seg = 'tabs';
    render(); emit('nav');
    return t;
  }
  function navigate(t, url) {
    t.hist = t.hist.slice(0, t.hi + 1); t.hist.push(url); t.hi = t.hist.length - 1;
    t.url = url; t.title = titleFor(url); if (t.ht) t.ht[url] = t.title; render(); emit('nav');
  }
  function go(d) {
    var t = selTab(); if (!t || !t.hist) return;
    var n = t.hi + d; if (n < 0 || n >= t.hist.length) return;
    t.hi = n; t.url = t.hist[n]; t.title = (t.ht && t.ht[t.url]) || titleFor(t.url); render();
  }
  function reload() {
    var t = selTab(); if (!t || t.kind !== 'web') return;
    var el = V[t.id], f = el && $('iframe', el);
    if (f) { showLoad(); f.src = f.src; }
  }
  function toggleSidebar(v) {
    S.hidden = v == null ? !S.hidden : v; win.classList.remove('peek'); render({ keepList: true });
    emit(S.hidden ? 'sidebar' : 'sidebar-back');
  }
  function newSpace() {
    if (S.spaces.length >= MAXSP) return;
    var names = ['Studio', 'Travel', 'Kitchen'];
    S.spaces.push({ name: names[S.spaces.length - 3] || 'Space ' + (S.spaces.length + 1), pinned: [], today: [], sel: null, fresh: true });
    switchSpace(S.spaces.length - 1);
  }
  function newSketch() {
    var sp = space(), t = sketch('Sketchbook ' + (flat(sp).filter(function (x) { return x.kind === 'sketch'; }).length + 1));
    sp.today.unshift(t); sp.sel = t.id; S.fresh = t.id; render();
    return t;
  }
  // Group Today Tabs: the app asks the on-device model. Here, tabs from one site go in a folder named for it.
  function tidy() {
    var sp = space(), by = {}, order = [];
    sp.today.forEach(function (t) {
      var key = t.kind === 'web' ? (/wikipedia/.test(hostOf(t.url)) ? 'Reading' : hostOf(t.url)) : t.kind === 'sketch' ? 'Sketchbooks' : t.title;
      if (t.kind === 'folder') key = '§' + t.id;
      if (!by[key]) { by[key] = []; order.push(key); } by[key].push(t);
    });
    var out = [];
    order.forEach(function (k) {
      var g = by[k];
      if (g.length > 1) out.push({ id: 'f' + (nextId++), kind: 'folder', title: k.charAt(0).toUpperCase() + k.slice(1), items: g });
      else out.push(g[0]);
    });
    sp.today = out; render(); emit('tidy');
    if (!out.some(function (x) { return x.kind === 'folder'; })) flashTip('Nothing to group yet', $('[data-a="tidy"]', win));
  }
  function newFolder() {
    var sp = space(); sp.pinned.push({ id: 'f' + (nextId++), kind: 'folder', title: 'New Folder', items: [] }); render();
  }
  function addSplit(id, zone) {
    var sp = space(), cur = sp.sel;
    if (!cur || cur === id) return;
    var ids = sp.split && sp.split.indexOf(cur) >= 0 ? sp.split.slice() : [cur];
    if (ids.indexOf(id) >= 0 || ids.length >= 4) return;
    if (zone === 'l' && ids.length === 1) ids.unshift(id); else ids.push(id);
    sp.split = ids; sp.splitDir = ids.length === 2 && zone === 'b' ? 'v' : 'h'; sp.sel = id;
    render(); emit('split');
  }
  var tipT;
  function flashTip(text, near) {
    if (!near) return;
    var r = local(near.getBoundingClientRect());
    tip.textContent = text; tip.style.left = Math.max(6, r.x + r.w / 2 - tip.offsetWidth / 2) + 'px'; tip.style.top = (r.y - 34) + 'px';
    tip.classList.add('on'); clearTimeout(tipT); tipT = setTimeout(function () { tip.classList.remove('on'); }, 900);
  }

  /* ------------------------------------------------------------------ Command Bar */
  var items = [], hi = 0, histUrls = [];
  var SUGGEST = [
    { t: 'Arc (web browser) – Wikipedia', u: WIKI + 'Arc_(web_browser)' },
    { t: 'WebKit – Wikipedia', u: WIKI + 'WebKit' },
    { t: 'Big Buck Bunny – YouTube', u: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ' },
    { t: 'Map · Tokyo', u: osm('139.68,35.64,139.82,35.72') },
    { t: 'Internet Archive', u: 'https://archive.org/' },
    { t: 'Wikipedia, the free encyclopedia', u: 'https://www.wikipedia.org/' }
  ];
  function score(text, q) { text = text.toLowerCase(); var i = text.indexOf(q); return i < 0 ? -1 : (i === 0 ? 3 : /\W/.test(text[i - 1]) ? 2 : 1); }
  function results() {
    var q = input.value.trim().toLowerCase(), out = [];
    if (q) {
      var r = resolve(input.value), isSearch = /bing\.com\/search/.test(r);
      out.push(isSearch ? { icon: ic('mag'), m: esc(input.value.trim()), h: 'Search Bing', run: function () { go2(r); } }
        : { icon: ic('open'), m: esc(r), h: 'Open', run: function () { go2(r); } });
    }
    S.spaces.forEach(function (sp, i) {
      flat(sp).forEach(function (t) {
        var s = q ? score(t.title + ' ' + (t.url || ''), q) : (i === S.cur ? 1 : -1);
        if (s < 0 || (t.id === sp.sel && i === S.cur && !q)) return;
        out.push({ s: s, icon: '<span class="aw-fi">' + (t.kind === 'sketch' ? ic('easel') : '<img src="' + esc(favFor(t.url)) + '" alt="" referrerpolicy="no-referrer">') + '</span>', m: esc(t.title), h: 'Switch to Tab' + (i !== S.cur ? ' · ' + esc(sp.name) : ''), run: function () { hideCmd(); select(t.id); emit('cmd-jump'); } });
      });
    });
    histUrls.concat(SUGGEST).forEach(function (x) {
      var s = q ? score(x.t + ' ' + x.u, q) : 0; if (s < 0) return;
      if (out.some(function (o) { return o.u === x.u; })) return;
      out.push({ s: s - .5, u: x.u, icon: ic('hist'), m: esc(x.t), h: esc(hostOf(x.u)), run: function () { go2(x.u, x.t); } });
    });
    var head = q ? out.slice(0, 1) : [], rest = (q ? out.slice(1) : out).sort(function (a, b) { return (b.s || 0) - (a.s || 0); });
    items = head.concat(rest).slice(0, 7); hi = 0; drawList();
  }
  function go2(url, title) {
    hideCmd();
    var t = selTab();
    if (S.cmdMode === 'here' && t && t.kind === 'web') navigate(t, url); else open(url, title);
    if (!histUrls.some(function (h) { return h.u === url; })) histUrls.unshift({ t: title || titleFor(url), u: url });
  }
  function drawList() {
    list.innerHTML = items.map(function (it, i) { return '<li role="option" class="' + (i === hi ? 'on' : '') + '" data-i="' + i + '">' + it.icon + '<span class="m">' + it.m + '</span><span class="h">' + it.h + '</span></li>'; }).join('');
    $$('img', list).forEach(function (im) { im.addEventListener('error', function () { im.style.visibility = 'hidden'; }); });
  }
  function showCmd(prefill, mode) {
    S.cmdMode = mode || 'new';
    win.classList.remove('lib-on');
    win.classList.add('cmd-on'); input.value = prefill || ''; results();
    try { input.focus({ preventScroll: true }); input.select(); } catch (e) {}
    emit('cmd');
  }
  function hideCmd() { win.classList.remove('cmd-on'); try { win.focus({ preventScroll: true }); } catch (e) {} }
  input.addEventListener('input', results);
  input.addEventListener('keydown', function (e) {
    if (auto && e.isTrusted) stopAuto();
    if (e.key === 'ArrowDown') { hi = Math.min(items.length - 1, hi + 1); drawList(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { hi = Math.max(0, hi - 1); drawList(); e.preventDefault(); }
    else if (e.key === 'Enter') { if (items[hi]) items[hi].run(); e.preventDefault(); }
    else if (e.key === 'Escape') { hideCmd(); e.preventDefault(); }
    e.stopPropagation();
  });
  list.addEventListener('click', function (e) { var li = e.target.closest('li'); if (li && items[+li.getAttribute('data-i')]) items[+li.getAttribute('data-i')].run(); });
  list.addEventListener('mousemove', function (e) { var li = e.target.closest('li'); if (li && +li.getAttribute('data-i') !== hi) { hi = +li.getAttribute('data-i'); drawList(); } });

  /* ------------------------------------------------------------------ Library */
  function showLib() {
    var sks = []; S.spaces.forEach(function (sp, i) { flat(sp).forEach(function (t) { if (t.kind === 'sketch') sks.push({ t: t, sp: sp }); }); });
    lib.innerHTML = '<h4>Library</h4><p>Downloads, Sketchbooks, captures and notes, in one drawer.</p>' +
      sks.map(function (x) { return '<button type="button" class="aw-row" data-tab="' + x.t.id + '"><span class="aw-fi sk">' + ic('easel') + '</span><span class="t">' + esc(x.t.title) + '</span><span style="font-size:11.5px;color:var(--ink-2)">' + esc(x.sp.name) + '</span></button>'; }).join('') +
      '<p>No downloads yet.</p>';
    win.classList.toggle('lib-on');
  }

  /* ------------------------------------------------------------------ Sketchbook */
  function easelHTML() {
    return '<div class="aw-easel"><svg class="paint" viewBox="0 0 1000 700" preserveAspectRatio="none"></svg><div class="say">Draw anything.</div>' +
      '<div class="tools"><button type="button" data-pen="#151515" aria-label="Ink pen" aria-pressed="true"><i style="background:#151515"></i></button><button type="button" data-pen="#C92A2A" aria-label="Red pen" aria-pressed="false"><i style="background:#C92A2A"></i></button><button type="button" data-a="undo" aria-label="Undo">' + ic('undo') + '</button></div></div>';
  }
  function drawStrokes(t) {
    var el = V[t.id]; if (!el) return;
    var svg = $('svg.paint', el); if (!svg) return;
    svg.innerHTML = t.strokes.map(function (s) { return '<path d="' + s.d + '" stroke="' + s.c + '"/>'; }).join('');
    $('.aw-easel', el).classList.toggle('used', t.strokes.length > 0);
    $$('[data-pen]', el).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-pen') === S.pen ? 'true' : 'false'); });
  }
  function easelPoint(e, box) { var r = box.getBoundingClientRect(); return [((e.clientX - r.left) / r.width * 1000).toFixed(1), ((e.clientY - r.top) / r.height * 700).toFixed(1)]; }

  /* ------------------------------------------------------------------ pointer */
  function local(r) { var w = win.getBoundingClientRect(), s = stage._s || 1; return { x: (r.left - w.left) / s, y: (r.top - w.top) / s, w: r.width / s, h: r.height / s }; }
  function pt(e) { var w = win.getBoundingClientRect(), s = stage._s || 1; return { x: (e.clientX - w.left) / s, y: (e.clientY - w.top) / s }; }
  function zoneAt(p) {
    var m = local($('.aw-main', win).getBoundingClientRect());
    if (p.x < m.x || p.y < m.y || p.x > m.x + m.w || p.y > m.y + m.h) return null;
    var fx = (p.x - m.x) / m.w, fy = (p.y - m.y) / m.h;
    if (fy > .7 && fx > .25 && fx < .75) return 'b';
    return fx < .5 ? 'l' : 'r';
  }
  var drag = null, ghost = null, drawing = null;
  win.addEventListener('pointerdown', function (e) {
    if (auto) stopAuto();
    var easel = e.target.closest('.aw-easel');
    if (easel && !e.target.closest('.tools')) {
      var t = find(easel.parentNode.getAttribute('data-v')).tab;
      drawing = { t: t, box: easel, st: { c: S.pen, d: 'M' + easelPoint(e, easel).join(' ') } };
      t.strokes.push(drawing.st); win.classList.add('drawing'); drawStrokes(t);
      try { easel.setPointerCapture(e.pointerId); } catch (x) {}
      e.preventDefault(); return;
    }
    var row = e.target.closest('.aw-row[data-tab]');
    if (row && !e.target.closest('[data-close]') && e.button === 0) {
      drag = { id: row.getAttribute('data-tab'), row: row, start: pt(e), moved: false };
      try { win.setPointerCapture(e.pointerId); } catch (x) {}
    }
  });
  win.addEventListener('pointermove', function (e) {
    if (drawing) { drawing.st.d += 'L' + easelPoint(e, drawing.box).join(' '); drawStrokes(drawing.t); return; }
    if (!drag) {
      if (S.hidden) { var p0 = pt(e); if (p0.x < 10 && !win.classList.contains('peek')) win.classList.add('peek'); else if (p0.x > 280 && win.classList.contains('peek')) win.classList.remove('peek'); }
      return;
    }
    var p = pt(e);
    if (!drag.moved && Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 6) {
      drag.moved = true; win.classList.add('dragging');
      ghost = document.createElement('div'); ghost.className = 'aw-ghost ol chk'; ghost.innerHTML = drag.row.innerHTML; win.appendChild(ghost);
    }
    if (drag.moved) {
      ghost.style.left = (p.x - 40) + 'px'; ghost.style.top = (p.y - 15) + 'px';
      var z = zoneAt(p); $$('.aw-drop i', win).forEach(function (q) { q.classList.toggle('on', !!z && q.classList.contains(z)); });
    }
  });
  function endDrag(e, cancel) {
    if (drawing) {
      win.classList.remove('drawing');
      if (drawing.st.d.indexOf('L') > 0) emit('draw'); else { drawing.t.strokes.pop(); drawStrokes(drawing.t); }
      drawing = null; return;
    }
    if (!drag) return;
    var d = drag; drag = null; win.classList.remove('dragging');
    if (ghost) { ghost.remove(); ghost = null; }
    $$('.aw-drop i', win).forEach(function (q) { q.classList.remove('on'); });
    if (cancel) return;
    if (d.moved) { var z = zoneAt(pt(e)); if (z) addSplit(d.id, z); }
    else select(d.id);
  }
  win.addEventListener('pointerup', function (e) { endDrag(e); });
  win.addEventListener('pointercancel', function (e) { endDrag(e, true); });
  win.addEventListener('mouseleave', function () { if (S.hidden) win.classList.remove('peek'); });
  var edge = $('.aw-edge', win), sbEl = $('.aw-sb', win);
  edge.addEventListener('click', function () { if (S.hidden) toggleSidebar(false); });
  edge.addEventListener('mouseenter', function () { if (S.hidden) win.classList.add('peek'); });
  edge.addEventListener('mouseleave', function (e) { if (S.hidden && !(e.relatedTarget && sbEl.contains(e.relatedTarget))) win.classList.remove('peek'); });
  $('.aw-sb', win).addEventListener('mouseleave', function () { if (S.hidden && !win.classList.contains('lib-on') && !win.classList.contains('cmd-on')) win.classList.remove('peek'); });

  win.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-close]'))) { close(b.getAttribute('data-close')); return; }
    if ((b = e.target.closest('[data-space]'))) { switchSpace(+b.getAttribute('data-space')); return; }
    if ((b = e.target.closest('[data-seg]'))) { S.seg = b.getAttribute('data-seg'); if (S.seg === 'agents' && !S.agent.open) openAgent(); else render(); return; }
    if ((b = e.target.closest('[data-chat]'))) { openAgent(b.getAttribute('data-chat')); return; }
    if ((b = e.target.closest('[data-ask]'))) { ask(b.getAttribute('data-ask')); return; }
    var paneEl = e.target.closest('.aw-v'), paneTab = paneEl && find(paneEl.getAttribute('data-v'));
    paneTab = paneTab ? paneTab.tab : selTab();
    if ((b = e.target.closest('[data-pen]'))) { S.pen = b.getAttribute('data-pen'); flat(space()).forEach(function (x) { if (x.kind === 'sketch') drawStrokes(x); }); return; }
    if ((b = e.target.closest('[data-search]'))) { if (paneTab) navigate(paneTab, bing(b.getAttribute('data-search'))); return; }
    if ((b = e.target.closest('[data-folder]'))) { var f = find(b.getAttribute('data-folder')); if (f) { f.tab.open = f.tab.open === false; render(); } return; }
    if ((b = e.target.closest('.aw-lib [data-tab]'))) { win.classList.remove('lib-on'); select(b.getAttribute('data-tab')); return; }
    if (!(b = e.target.closest('[data-a]'))) { if (!e.target.closest('.aw-lib')) win.classList.remove('lib-on'); return; }
    var a = b.getAttribute('data-a');
    if (a !== 'lib') win.classList.remove('lib-on');
    if (a === 'side') toggleSidebar();
    else if (a === 'back') go(-1);
    else if (a === 'fwd') go(1);
    else if (a === 'reload') reload();
    else if (a === 'cmd') { var t2 = selTab(); var fromUrl = b.classList.contains('aw-url'); showCmd(fromUrl && t2 && t2.kind === 'web' ? t2.url : '', fromUrl && t2 && t2.kind === 'web' ? 'here' : 'new'); }
    else if (a === 'cmdclose') hideCmd();
    else if (a === 'newspace') newSpace();
    else if (a === 'sketch') newSketch();
    else if (a === 'tidy') tidy();
    else if (a === 'folder') newFolder();
    else if (a === 'lib') showLib();
    else if (a === 'agents') { if (S.agent.open) closeAgent(); else openAgent(); }
    else if (a === 'newchat') newChat();
    else if (a === 'agentclose') closeAgent();
    else if (a === 'agentsend') { var ta = $('textarea', agentEl); if (ta) { var v = ta.value; ta.value = ''; ask(v); } }
    else if (a === 'agentpick') { var c0 = chatById(S.agent.cur); if (c0 && c0.msgs.length) { S.agent.pick = (c0.a + 1) % AGENTS.length; newChat(); } else { S.agent.pick = ((S.agent.pick || 0) + 1) % AGENTS.length; drawPane(true); } }
    else if (a === 'undo') { if (paneTab && paneTab.strokes) { paneTab.strokes.pop(); drawStrokes(paneTab); } }
  });
  win.addEventListener('mouseover', function (e) {
    var b = e.target.closest('[data-tip]');
    if (b && !b._tipped) { b._tipped = 1; b.addEventListener('mouseleave', function () { tip.classList.remove('on'); }); }
    if (b) { var r = local(b.getBoundingClientRect()); tip.textContent = b.getAttribute('data-tip'); tip.style.left = Math.max(6, r.x + r.w / 2 - tip.offsetWidth / 2) + 'px'; tip.style.top = (r.y - 32) + 'px'; tip.classList.add('on'); }
  });
  // two-finger swipe on the sidebar moves between Spaces
  var swipe = 0, swipeT, swipeLock = false;
  $('.aw-sb', win).addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) < Math.abs(e.deltaY)) return;
    e.preventDefault(); clearTimeout(swipeT); swipeT = setTimeout(function () { swipe = 0; swipeLock = false; }, 220);
    if (swipeLock) return;
    swipe += e.deltaX;
    if (Math.abs(swipe) > 70) { switchSpace(S.cur + (swipe > 0 ? 1 : -1)); swipe = 0; swipeLock = true; }
  }, { passive: false });

  // keys, only while the window is under the pointer or focused (pages inside keep their own keys)
  var hover = false;
  win.addEventListener('mouseenter', function () { hover = true; });
  win.addEventListener('mouseleave', function () { hover = false; });
  document.addEventListener('keydown', function (e) {
    if (!(hover || win.contains(document.activeElement))) return;
    if (auto && !/^(Shift|Meta|Control|Alt)$/.test(e.key)) stopAuto();
    if (e.target && e.target.closest && e.target.closest('.aw-agent textarea')) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); var v = e.target.value; e.target.value = ''; ask(v); }
      else if (e.key === 'Escape') e.target.blur();
      return;
    }
    if (win.classList.contains('cmd-on')) { if (e.key === 'Escape') { hideCmd(); e.preventDefault(); } return; }
    var mod = e.metaKey || e.ctrlKey, k = e.key.toLowerCase();
    if ((k === '/' && !mod) || (mod && (k === 'k' || k === 'l' || k === 't'))) { var t = selTab(); showCmd(k === 'l' && t && t.kind === 'web' ? t.url : '', k === 'l' ? 'here' : 'new'); e.preventDefault(); }
    else if (mod && k === 's') { toggleSidebar(); e.preventDefault(); }
    else if (e.ctrlKey && /^[1-9]$/.test(k)) { switchSpace(+k - 1); e.preventDefault(); }
    else if (mod && k === '[') { go(-1); e.preventDefault(); }
    else if (mod && k === ']') { go(1); e.preventDefault(); }
    else if (k === 'escape') win.classList.remove('lib-on');
  });

  render();
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-try-agents]'); if (!b) return;
    e.preventDefault(); stage.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    setTimeout(function () { if (S.hidden) toggleSidebar(false); openAgent(); }, reduce ? 0 : 500);
  });

  /* ------------------------------------------------------------------ "Show me": a cursor does it for you */
  var auto = false, token = 0;
  function at(sel, fx, fy) {
    var n = typeof sel === 'string' ? $(sel, win) : sel; if (!n) return { x: 600, y: 400 };
    var r = local(n.getBoundingClientRect()); return { x: r.x + r.w * (fx == null ? .5 : fx), y: r.y + r.h * (fy == null ? .5 : fy) };
  }
  function moveTo(p, ms) { cursor.style.transitionDuration = (ms || 700) + 'ms'; cursor.style.transform = 'translate(' + (p.x - 3) + 'px,' + (p.y - 2) + 'px)'; return wait(ms || 700); }
  function press() { cursor.classList.add('press'); return wait(140).then(function () { cursor.classList.remove('press'); }); }
  function stopAuto() { token++; auto = false; win.classList.remove('auto'); }
  function guard(t) { if (t !== token) throw new Error('stopped'); }
  function startAuto() { stopAuto(); auto = true; win.classList.add('auto'); cursor.style.transitionDuration = '0ms'; cursor.style.transform = 'translate(760px,560px)'; return token; }
  function typeInto(t, word) {
    var i = 0;
    return new Promise(function (res) { (function k() { if (t !== token || i > word.length) return res(); input.value = word.slice(0, i++); results(); setTimeout(k, 85); })(); });
  }
  var SHOW = {
    go: function (t) {
      return moveTo(at('.aw-url')).then(function () { guard(t); return press(); }).then(function () { guard(t); showCmd('', 'new'); return wait(350); })
        .then(function () { return typeInto(t, 'wikipedia.org/wiki/Paper_plane'); })
        .then(function () { guard(t); return wait(600); }).then(function () { guard(t); if (items[0]) items[0].run(); return wait(1400); });
    },
    spaces: function (t) {
      return moveTo(at('.aw-sp:nth-child(2)')).then(function () { guard(t); return press(); }).then(function () { guard(t); switchSpace(1); return wait(1200); })
        .then(function () { guard(t); return moveTo(at('.aw-sp:nth-child(3)'), 500); }).then(press).then(function () { guard(t); switchSpace(2); return wait(1200); })
        .then(function () { guard(t); return moveTo(at('.aw-sp:nth-child(1)'), 500); }).then(press).then(function () { guard(t); switchSpace(0); return wait(900); });
    },
    split: function (t) {
      var pre = S.cur !== 0; if (pre) switchSpace(0);
      if (S.hidden) toggleSidebar(false);
      return wait(pre ? 600 : 0).then(function () {
        var row = $$('.aw-list .aw-row[data-tab]', sbc).filter(function (r) { return !r.classList.contains('on'); })[1] || $$('.aw-list .aw-row[data-tab]', sbc)[0];
        return moveTo(at(row, .4)).then(function () { return row; });
      }).then(function (row) {
        guard(t); var id = row.getAttribute('data-tab'); win.classList.add('dragging');
        ghost = document.createElement('div'); ghost.className = 'aw-ghost ol chk'; ghost.innerHTML = row.innerHTML; win.appendChild(ghost);
        var from = at(row, .4), to = at('.aw-main', .78, .5), t0 = performance.now();
        return new Promise(function (res) {
          (function step(now) {
            var f = Math.max(0, Math.min(1, (now - t0) / 900)), e = f * f * (3 - 2 * f), x = from.x + (to.x - from.x) * e, y = from.y + (to.y - from.y) * e;
            cursor.style.transitionDuration = '0ms'; cursor.style.transform = 'translate(' + (x - 3) + 'px,' + (y - 2) + 'px)';
            ghost.style.left = (x - 40) + 'px'; ghost.style.top = (y - 15) + 'px';
            var z = zoneAt({ x: x, y: y }); $$('.aw-drop i', win).forEach(function (q) { q.classList.toggle('on', !!z && q.classList.contains(z)); });
            if (f < 1 && t === token) requestAnimationFrame(step); else res(id);
          })(t0);
        });
      }).then(function (id) { win.classList.remove('dragging'); if (ghost) { ghost.remove(); ghost = null; } $$('.aw-drop i', win).forEach(function (q) { q.classList.remove('on'); }); guard(t); addSplit(id, 'r'); return wait(900); });
    },
    sidebar: function (t) {
      if (S.hidden) toggleSidebar(false);
      return moveTo(at('[data-a="side"]')).then(press).then(function () { guard(t); toggleSidebar(true); return wait(1100); })
        .then(function () { guard(t); return moveTo({ x: 4, y: 380 }, 700); }).then(function () { guard(t); win.classList.add('peek'); return wait(1500); })
        .then(function () { guard(t); return moveTo(at('[data-a="side"]'), 400); }).then(press).then(function () { guard(t); toggleSidebar(false); return wait(500); });
    },
    agents: function (t) {
      if (S.hidden) toggleSidebar(false);
      return moveTo(at('[data-seg="agents"]')).then(press).then(function () { guard(t); openAgent(); return wait(700); })
        .then(function () { guard(t); return moveTo(at('.ap-head [data-a="newchat"]'), 500); }).then(press).then(function () { guard(t); newChat(); return moveTo(at('.ap-comp textarea', .3, .5), 500); })
        .then(function () {
          guard(t); var ta = $('textarea', agentEl), w = 'Open paper planes', i = 0;
          return new Promise(function (res) { (function k() { if (t !== token || i > w.length) return res(); ta.value = w.slice(0, i++); setTimeout(k, 70); })(); });
        }).then(function () { guard(t); return moveTo(at('.ap-send'), 400); }).then(press)
        .then(function () { guard(t); var ta = $('textarea', agentEl), v = ta.value; ta.value = ''; ask(v); return wait(2600); });
    },
    sketch: function (t) {
      if (S.hidden) toggleSidebar(false);
      return moveTo(at('[data-a="sketch"]')).then(function () { guard(t); return press(); }).then(function () { guard(t); newSketch(); return wait(500); })
        .then(function () {
          guard(t); S.pen = '#C92A2A';
          var tb = selTab(), box = $('.aw-easel', V[tb.id]), b = at(box, 0, 0), e2 = at(box, 1, 1), Wd = e2.x - b.x, Hd = e2.y - b.y;
          var pts = []; for (var i = 0; i <= 60; i++) { var a = i / 60 * Math.PI * 2.15 - 1.2; pts.push([0.42 + Math.cos(a) * 0.2, 0.42 + Math.sin(a) * 0.24]); }
          var st = { c: S.pen, d: '' }; tb.strokes.push(st); var t0 = performance.now();
          return new Promise(function (res) {
            (function step(now) {
              var n = Math.max(1, Math.min(pts.length, Math.floor((now - t0) / 22) + 1));
              st.d = pts.slice(0, n).map(function (p, j) { return (j ? 'L' : 'M') + (p[0] * 1000).toFixed(1) + ' ' + (p[1] * 700).toFixed(1); }).join('');
              var lp = pts[n - 1]; cursor.style.transitionDuration = '0ms'; cursor.style.transform = 'translate(' + (b.x + lp[0] * Wd - 3) + 'px,' + (b.y + lp[1] * Hd - 2) + 'px)';
              drawStrokes(tb); if (n < pts.length && t === token) requestAnimationFrame(step); else res();
            })(t0);
          });
        }).then(function () { emit('draw'); return wait(600); });
    }
  };
  function show(name) {
    hideCmd(); win.classList.remove('lib-on');
    var t = startAuto();
    return SHOW[name](t).catch(function () {}).then(function () { if (t === token) stopAuto(); });
  }

  /* ------------------------------------------------------------------ the tour */
  var STEPS = [
    { id: 'go', ev: 'nav', title: 'Go anywhere', how: 'Click the address bar and type a site or a search, then press return. Try wikipedia.org.', why: 'One bar opens pages, searches the web and finds your tabs in every Space.', spot: '.aw-url' },
    { id: 'spaces', ev: 'space', title: 'Switch Spaces', how: 'Click a circle at the bottom of the sidebar, or swipe sideways on the sidebar.', why: 'Each Space keeps its own tabs, and slides in without reloading them.', spot: '.aw-spaces' },
    { id: 'split', ev: 'split', title: 'Split View', how: 'Drag a tab from the sidebar onto the page. Drag another one in for a grid.', why: 'Up to four live pages, side by side, in one window.', spot: '.aw-main' },
    { id: 'sidebar', ev: 'sidebar', title: 'Hide the sidebar', how: 'Press ⌘S, or click the sidebar button at the top. Touch the left edge and it floats back.', why: 'The page gets the whole window.', spot: '[data-a="side"]' },
    { id: 'agents', ev: 'ask', title: 'Agents (beta)', how: 'Flip the sidebar to Agents, then ask: “summarise my tabs” or “open paper planes”.', why: 'Claude Code, Codex and more, in a pane beside your tabs. They can use the browser when you let them.', spot: '.aw-seg' },
    { id: 'sketch', ev: 'draw', title: 'Sketchbooks', how: 'Click the easel next to Today, then draw on the page.', why: 'A canvas for notes and ideas that sits with your tabs.', spot: '[data-a="sketch"]' }
  ];
  var tour = $('[data-tour]');
  if (tour) {
    var done = {}, cur = 0, inView = false;
    tour.innerHTML = '<div class="tour-steps" role="list">' + STEPS.map(function (s, i) { return '<button type="button" role="listitem" data-step="' + i + '"><i>' + (i + 1) + '</i>' + s.title + '</button>'; }).join('') + '</div>' +
      '<div class="tour-card sheet"><div><h3></h3><p class="how"></p><p class="whyl"></p><p class="ok">nice. on to the next one →</p></div><div class="acts"><button type="button" class="btn" data-show>Show me</button></div></div>' +
      '<div class="tour-small"><span>Pages load live from the web. A few sites won&rsquo;t open inside another site; those open in a new tab.</span><button type="button" data-reset>Reset the window</button></div>';
    var card = $('.tour-card', tour);
    var step = function (i) {
      cur = i; var s = STEPS[i];
      $$('.tour-steps button', tour).forEach(function (b, j) { b.setAttribute('aria-current', j === i ? 'step' : 'false'); b.classList.toggle('done', !!done[STEPS[j].id]); });
      $('h3', card).textContent = s.title; $('.how', card).textContent = s.how; $('.whyl', card).textContent = s.why;
      card.classList.toggle('done', !!done[s.id]);
      placeSpot();
    };
    var placeSpot = function () {
      var s = STEPS[cur], n = $(s.spot, win);
      if (!n || done[s.id] || !inView || auto || !n.offsetParent) { spot.classList.remove('on'); return; }
      var r = local(n.getBoundingClientRect());
      spot.style.left = (r.x - 6) + 'px'; spot.style.top = (r.y - 6) + 'px'; spot.style.width = (r.w + 12) + 'px'; spot.style.height = (r.h + 12) + 'px';
      spot.classList.add('on');
    };
    listeners.push(function (ev) {
      setTimeout(placeSpot, 450);
      var i = STEPS.map(function (s) { return s.ev; }).indexOf(ev); if (i < 0 || done[STEPS[i].id]) return;
      done[STEPS[i].id] = true; step(cur);
      if (i === cur && !auto) setTimeout(function () { var n = STEPS.findIndex(function (s) { return !done[s.id]; }); if (n >= 0 && cur === i) step(n); }, 1600);
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { inView = es[es.length - 1].isIntersecting; placeSpot(); }, { threshold: .4 }).observe(stage);
    $('.tour-steps', tour).addEventListener('click', function (e) { var b = e.target.closest('[data-step]'); if (b) step(+b.getAttribute('data-step')); });
    $('[data-show]', card).addEventListener('click', function () { spot.classList.remove('on'); stage.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); setTimeout(function () { show(STEPS[cur].id).then(placeSpot); }, 350); });
    $('[data-reset]', tour).addEventListener('click', function () { stopAuto(); hideCmd(); win.classList.remove('lib-on', 'peek'); Object.keys(V).forEach(function (id) { V[id].remove(); delete V[id]; }); S = fresh(); histUrls = []; render(); placeSpot(); });
    addEventListener('resize', function () { setTimeout(placeSpot, 50); });
    step(0);
    document.addEventListener('aere:booted', function () { setTimeout(placeSpot, 1700); });
  }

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
        { left: to.left + 'px', top: to.top + 'px', width: to.width + 'px', height: to.height + 'px', borderWidth: '2px', borderRadius: '16px', background: '#F7F5EF' }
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
