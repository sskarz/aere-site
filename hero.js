/* The top of the home page. The mark's own scribble is drawn, runs on as one line, and what Aere makes stands on it. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MARK = 'M252 298L245.8 299.5 239.1 303.3 232.7 309 226.5 316.8 220.7 326.4 215.9 336.7 211.1 349.6 207.3 362.6 203.7 378.3 201 393.5 198.8 411.3 197.5 428.2 196.8 447.5 196.8 465.4 199 501.7 203.7 535.9 210.7 568.9 215.3 585.6 220 599.9 225.7 615.1 231.3 627.9 238.1 641.3 244.5 652.2 252.1 663.3 259.2 672.1 266.5 679.8 274.1 686.4 281.8 691.8 290.7 696.5 299.7 699.6 308.7 701.2 317.8 701.3 326.8 699.8 335.7 696.8 344.4 692.4 352.9 686.5 361.2 679.2 369.1 670.6 376.6 660.9 383.7 650 391.1 636.7 397.2 623.7 403.4 608.4 408.4 593.9 413.2 577.2 417.7 558.2 421.3 538.9 424 519.5 426 498.4 426.8 479.5 426.7 459.6 425.7 440.6 423.8 423 420.8 405.5 416.9 390.1 412.3 377 406.6 365.6 400.9 357.8 394.5 352.4 391.2 350.9 387.9 350.2 384.6 350.3 381.3 351.2 377.2 353.5 372.8 357.6 368.6 363.1 365.1 369.4 361.6 377.6 358.8 386 354.2 405.6 351.4 428.2 350.4 452.9 351.4 479 354.3 504.1 358.9 528.8 364.8 551.1 372.2 571.8 380.8 590.6 390.6 606.8 401.2 620.3 412.6 630.6 418.5 634.6 424.5 637.6 429.8 639.6 435.9 641.1 442 641.8 448.1 641.5 454.1 640.5 460 638.6 465.8 635.9 471.5 632.5 482.4 623.4 493.1 611 502.6 596 510.9 579.1 519 557.6 525.3 533.9 529.6 509.3 531.8 485.1 531.5 460.2 530.4 449.4 528.7 439.7 526.3 431.6 523.6 426 520.5 422.9 517.5 422.6 514.6 425.3 512.3 430.4 510.7 437.7 509.9 446.8 509.9 456.6 510.8 467.3 512.4 477.8 514.8 488.4 521.1 506.6 524.9 514.5 529.1 521.7 533.7 528 538.7 533.2 543.9 537.2 548.9 539.8 554.3 541.3 559.7 541.5 565 540.2 570 537.3 574.4 533.2 578.1 527.7 580.4 521.8 581.7 515.3';
  const markPts = MARK.slice(1).replace('L', ' ').trim().split(/\s+/).map(Number).reduce((a, n, i) => (i % 2 ? a[a.length - 1].push(n) : a.push([n]), a), []);

  /* ---- ink ---- */
  const r1 = n => Math.round(n * 10) / 10;
  const noise = (x, s) => { const h = n => { const v = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; }, i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return h(i) + (h(i + 1) - h(i)) * u; };
  function smooth(p) {
    let d = 'M' + r1(p[0][0]) + ' ' + r1(p[0][1]);
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
      d += 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(r1).join(' ');
    }
    return d;
  }
  function wob(pts, seed, amp, step) {
    const out = []; step = step || 12; let L = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(len / step));
      for (let k = 0; k < n; k++) { const t = k / n; out.push([x0 + (x1 - x0) * t + noise((L + len * t) / 38, seed) * amp, y0 + (y1 - y0) * t + noise((L + len * t) / 38, seed + 9) * amp]); }
      L += len;
    }
    out.push(pts[pts.length - 1]); return out;
  }
  const line = (pts, seed = 1, amp = 1) => smooth(wob(pts, seed, amp));
  /* A box from the ground up. It starts and ends at the bottom corner the line comes from. */
  function box(x, y, w, h, r, seed, amp = 1.1, fromRight) {
    const p = [], arc = (cx, cy, a) => { for (let k = 0; k <= 4; k++) { const t = (a + k / 4 * 90) * Math.PI / 180; p.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } };
    p.push([x + r, y + h]); arc(x + w - r, y + h - r, 90 - 90 + 0); p.length = 1;
    for (let k = 4; k >= 0; k--) { const t = (k / 4 * 90) * Math.PI / 180; p.push([x + w - r + r * Math.cos(t), y + h - r + r * Math.sin(t)]); }
    for (let k = 0; k <= 4; k++) { const t = (-k / 4 * 90) * Math.PI / 180; p.push([x + w - r + r * Math.cos(t), y + r + r * Math.sin(t)]); }
    for (let k = 0; k <= 4; k++) { const t = (-90 - k / 4 * 90) * Math.PI / 180; p.push([x + r + r * Math.cos(t), y + r + r * Math.sin(t)]); }
    for (let k = 0; k <= 4; k++) { const t = (180 - k / 4 * 90) * Math.PI / 180; p.push([x + r + r * Math.cos(t), y + h - r + r * Math.sin(t)]); }
    if (fromRight) return line(p.map(q => [2 * x + w - q[0], q[1]]), seed, amp);
    return line(p, seed, amp);
  }
  const round = (cx, cy, r, seed) => { const p = []; for (let i = 0; i <= 26; i++) { const a = i / 24 * Math.PI * 2 - 2, q = r + noise(i / 5, seed) * r * .022; p.push([cx + q * Math.cos(a), cy + q * Math.sin(a)]); } return smooth(p); };
  const scal = (x, y, n, w = 14, h = 5) => 'M' + x + ' ' + y + ('q' + w / 2 + ' ' + h * 2 + ' ' + w + ' 0').repeat(n);

  /* ---- the four pages, each 430 by 330 ---- */
  const pages = [
    ['--peach', `<g class="sun"><circle class="f" cx="262" cy="150" r="66" fill="var(--accent)"/><path class="i thin" d="${round(262, 150, 66, 4)}"/></g>
      <path class="f" fill="var(--c)" fill-opacity=".45" d="M0 214C60 176 118 172 172 206 226 172 320 150 430 204V330H0Z"/><path class="i" d="M0 214C60 176 118 172 172 206 226 172 320 150 430 204"/>
      <path class="f" fill="var(--c)" d="M0 262C84 214 176 222 246 262 300 238 370 232 430 250V330H0Z"/><path class="i" d="M0 262C84 214 176 222 246 262 300 238 370 232 430 250"/>
      <path class="f" fill="var(--card)" d="M0 306C110 268 250 276 430 308V330H0Z"/><path class="i" d="M0 306C110 268 250 276 430 308"/>
      <path class="i thin" d="M70 92q9 -10 17 0q8 -10 17 0M118 68q7 -8 13 0q6 -8 13 0"/>`],
    ['--blue', `<circle class="f" cx="92" cy="84" r="34" fill="var(--sand)"/><path class="i thin" d="${round(92, 84, 34, 7)}"/>
      <path class="f" fill="var(--c)" d="M0 212H430V330H0Z"/>
      <g class="boat"><path class="card i" d="M206 190L206 78 282 190Z" style="fill:var(--card)"/><path class="i" d="M196 190L196 100 152 190Z" style="fill:var(--accent)"/><path class="i" d="M138 200H298C290 226 272 236 250 236H184C162 236 146 222 138 200Z" style="fill:var(--card)"/><path class="i" d="M201 200V70"/></g>
      <g class="waves"><path class="f" fill="var(--c)" d="${scal(-28, 226, 18, 28, 5)}V330H-28Z"/><path class="i" d="${scal(-28, 226, 18, 28, 5)}"/><path class="i thin" d="${scal(-10, 258, 5, 28, 4)}M210 262q14 8 28 0t28 0 28 0M330 292q14 8 28 0t28 0M40 296q14 8 28 0t28 0"/></g>`],
    ['--green', `<path class="f" fill="var(--c)" d="M0 262C110 214 300 210 430 256V330H0Z"/><path class="i" d="M0 262C110 214 300 210 430 256"/>
      <g class="sway"><path class="i" style="stroke-width:7" d="M216 232C214 196 218 168 214 140"/><path class="i" d="M215 178C232 168 240 160 246 148"/><path class="i" style="fill:var(--c)" d="M214 150C170 160 138 136 148 106 130 78 156 48 188 56 204 28 250 30 260 58 294 56 308 92 288 112 292 146 246 160 214 150Z"/>
      <path class="i thin" d="M176 92q8 -10 18 -4M214 72q10 -8 18 0M240 112q8 -8 18 -2M190 122q10 -7 18 0"/><circle cx="236" cy="96" r="7" class="redink"/><circle cx="200" cy="106" r="7" class="redink"/><circle cx="262" cy="88" r="7" class="redink"/></g>
      <path class="i thin" d="M80 262l-5 -14M88 260l0 -16M96 260l6 -13M330 252l-5 -14M338 251l1 -15M346 253l7 -12"/>`],
    ['--sand', `<path class="f" fill="var(--c)" d="M-10 330L110 148 166 226 262 96 440 330Z"/><path class="i" d="${line([[-10, 330], [110, 148], [166, 226], [262, 96], [440, 330]], 12, 1.2)}"/>
      <path class="i" style="fill:var(--card)" d="M262 96L296 140 278 134 264 150 250 134 232 137Z"/><path class="i" style="fill:var(--card)" d="M110 148L130 176 114 170 100 180 90 178Z"/>
      <path class="i thin" d="M300 190l28 40M316 188l40 56M150 240l-20 34M138 236l-26 42"/>
      <path class="i thin r" stroke-dasharray="7 9" d="M30 96C70 40 110 110 72 116 40 118 60 60 146 62 176 62 200 56 220 44"/><path class="i" style="fill:var(--card)" d="M224 48L278 18 254 66 244 52ZM244 52L278 18"/>`],
  ];
  const el = (h, parent) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = h; const n = g.firstElementChild; parent.append(n); return n; };

  /* ---- one drawing, two layouts ---- */
  function build(svg, L) {
    const { win: W, cue: C, ph: P, bar: B } = L, id = svg.id;
    const segs = [];
    svg.innerHTML = `<defs><clipPath id="${id}w"><rect x="${W.x}" y="${W.y}" width="${W.w}" height="${W.h}" rx="${W.r}"/></clipPath><clipPath id="${id}p"><rect x="${W.px}" y="${W.py}" width="${W.pw}" height="${W.ph}" rx="${W.pr}"/></clipPath><clipPath id="${id}f"><rect x="0" y="-200" width="430" height="530"/></clipPath></defs>`;
    const under = (x1, x2, y) => `<path class="i r under" pathLength="1" d="${line([[x1, y], [x2, y - 2]], 3, 1.2)}"/>`;
    const link = (href, label) => { const a = document.createElementNS(NS, 'a'); a.setAttribute('href', href); a.setAttribute('aria-label', label); svg.append(a); return a; };
    const main = d => { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', 'i main'); p.setAttribute('d', d); svg.append(p); return p; };

    // the ground, under everything
    const m = markPts.map(([x, y]) => [L.mk.x + (x - 196.8) * L.mk.s, L.mk.y + (y - 512) * L.mk.s]);
    const grounds = L.ground(m).map((d, i) => main(d));

    // Aere Browser
    const a1 = link('browser/', 'Aere Browser for Mac');
    el(`<g class="lift"><g class="in"><rect class="sh" x="${W.x + 9}" y="${W.y + 9}" width="${W.w}" height="${W.h - 9}" rx="${W.r}"/><rect class="card" x="${W.x}" y="${W.y}" width="${W.w}" height="${W.h}" rx="${W.r}"/>
      <g clip-path="url(#${id}w)"><rect class="flood space" x="${W.x}" y="${W.y}" width="${W.w}" height="${W.h}" fill="var(--peach)"/></g>
      <rect class="card" x="${W.px}" y="${W.py}" width="${W.pw}" height="${W.ph}" rx="${W.pr}"/>
      <g clip-path="url(#${id}p)"><g class="pages">${pages.map(([c, d], i) => `<g style="--c:var(${c})" clip-path="url(#${id}f)" transform="translate(${W.px + i * W.pw} ${W.py + W.ph - 330 * W.pw / 430}) scale(${W.pw / 430})">${d}</g>`).join('')}<g style="--c:var(--peach)" clip-path="url(#${id}f)" transform="translate(${W.px + 4 * W.pw} ${W.py + W.ph - 330 * W.pw / 430}) scale(${W.pw / 430})">${pages[0][1]}</g></g></g>
      <path class="i k" style="stroke:var(--ink)" d="${box(W.px, W.py, W.pw, W.ph, W.pr, 21, .9)}"/>${side(W)}</g></g>`, a1);
    const wo = el(`<path class="i main" d="${box(W.x, W.y, W.w, W.h, W.r, 5, 1.4, W.back)}"/>`, a1.firstElementChild);
    el(`<g class="in nm"><text class="name" x="${W.lx}" y="${W.ly}">Browser</text>${under(W.lx, W.lx + 108, W.ly + 11)}</g>`, a1);

    // Aere Agents: Cue
    const a2 = link('#iphone', 'Aere Agents, in beta');
    el(`<g class="lift"><g class="cueat" transform="translate(${C.x} ${C.y - 96 * C.s - 2}) scale(${C.s})"><g class="tilt"></g></g></g>`, a2);
    const tilt = a2.querySelector('.tilt'), CARD = [-39.5, 0, 79, 96, 11];
    el(`<g class="in"><rect class="sh" x="-33" y="6" width="78" height="87" rx="11"/><rect class="card" x="-39.5" y="0" width="79" height="96" rx="11"/><path class="i r" style="stroke-width:6" d="M-37 19L37 18"/>
      <path class="i" style="stroke-width:3.2;stroke-opacity:.6" d="M-26 69q6.500 -6 13 0t13 0 13 0 13 0M-26 82q6.500 -6 13 0t13 0 13 0"/>
      <g class="eyes"><g class="eye"><ellipse rx="9.800" ry="12.600" fill="var(--ink)"/><circle class="gl" r="4.800" fill="var(--card)"/></g><g class="eye"><ellipse rx="9.800" ry="12.600" fill="var(--ink)"/><circle class="gl" r="4.800" fill="var(--card)"/></g></g></g>`, tilt);
    const co = el(`<path class="i main" style="stroke-width:${5.5 / C.s}" d="${box(...CARD, 31, .7)}"/>`, tilt);
    el(`<g class="in nm"><text class="name" text-anchor="middle" x="${C.x}" y="${C.ly}">Agents</text>${under(C.x - 46, C.x + 46, C.ly + 11)}<g class="stampb" transform="translate(${C.x + (C.sx || 0)} ${C.ly + (C.sy || 34)}) rotate(-4)"><rect x="-37" y="-13" width="74" height="24" rx="6"/><text text-anchor="middle" y="4">IN BETA</text></g></g>`, a2);

    // Aere Keyboard
    const a3 = link('keyboard/', 'Aere Keyboard for iPhone');
    const k = P.w / 190, kw = 15.2, rows = [10, 9, 7];
    let keys = '';
    rows.forEach((n, r) => { for (let i = 0; i < n; i++) keys += `<rect class="key" x="${95 - n * 17 / 2 + i * 17 + .9}" y="${262 + r * 25}" width="${kw}" height="20" rx="4"/>`; });
    [[10.9, 312, 21.6], [157.5, 312, 21.6], [10.9, 337, 34], [48.9, 337, 92]].forEach(([x, y, w]) => keys += `<rect class="key" x="${x}" y="${y}" width="${w}" height="20" rx="4.500"/>`);
    keys += `<rect class="key" x="144.900" y="337" width="34.200" height="20" rx="4.500" style="fill:var(--ink)"/><path class="i glyph" d="M21.700 317L16.800 322.300H19.500V326.500H23.900V322.300H26.600ZM162.300 322L166 318H174.500V326H166ZM168.500 320.500L171.500 323.500M171.500 320.500L168.500 323.500"/>`;
    el(`<g class="lift"><g transform="translate(${P.x} ${P.y - 384 * k}) scale(${k})"><g class="in"><rect class="sh" x="9" y="9" width="190" height="375" rx="32"/><rect class="card" x="0" y="0" width="190" height="384" rx="32"/>
      <rect x="66" y="14" width="58" height="15" rx="7.500" fill="var(--ink)"/>
      <text class="said" x="20" y="92"><tspan class="um"></tspan></text><path class="i r strike" pathLength="1" d=""/>
      <g class="bubble"><rect x="66" y="128" width="108" height="38" rx="15" fill="var(--green)"/><path class="i thin" d="${box(66, 128, 108, 38, 15, 41, .6)}"/><text class="sent" text-anchor="middle" x="120" y="152">Meet at six?</text></g>
      <path class="i thin" d="${line([[3, 214], [187, 214]], 8, .8)}"/><g class="mic"><circle class="ring" cx="95" cy="237" r="13"/><circle class="ring" cx="95" cy="237" r="13"/><rect x="90.500" y="226" width="9" height="15" rx="4.500" fill="var(--accent)"/><path class="i thin" d="M86 236C86 248 104 248 104 236M95 245V250"/></g>${keys}</g></g></g>`, a3);
    const po = el(`<path class="i main" d="${box(P.x, P.y - 384 * k, P.w, 384 * k, 32 * k, 17, 1.2)}"/>`, a3.firstElementChild);
    el(`<g class="in nm"><text class="name" text-anchor="middle" x="${P.x + P.w / 2 + (P.dx || 0)}" y="${P.ly}">Keyboard</text>${under(P.x + P.w / 2 - 64 + (P.dx || 0), P.x + P.w / 2 + 64 + (P.dx || 0), P.ly + 11)}</g>`, a3);

    // the red caret: it draws the line, then stands at its end
    const bar = el(`<g class="tip"><rect class="redink" x="${-B.w / 2}" y="${-B.h / 2}" width="${B.w}" height="${B.h}" rx="1.5"/></g>`, svg);
    const order = [[grounds[0]], [wo, a1], [grounds[1]], [co, a2, tilt], [grounds[2]], [po, a3], [grounds[3]]];
    // Cue as he stands before he wakes up
    tilt.setAttribute('transform', 'rotate(-5 0 96)');
    tilt.querySelectorAll('.eye').forEach((e, i) => e.setAttribute('transform', `translate(${i ? 15 : -15} 44)`));
    tilt.querySelectorAll('.gl').forEach(g => g.setAttribute('transform', 'translate(2.6 -4)'));
    return { svg, a1, a2, a3, bar, B, W, order, tilt };
  }
  function side(W) {
    const x = W.x + W.sp, w = W.px - W.x - W.sp * 2; let s = '';
    [0, 1, 2].forEach(i => s += `<circle class="i thin k" cx="${x + 5 + i * 15}" cy="${W.y + W.sp + 7}" r="4.600"/>`);
    s += `<rect x="${x}" y="${W.y + W.sp + 26}" width="${w}" height="${W.rh}" rx="8" fill="#FFFDF8"/><path class="i thin k" d="${box(x, W.y + W.sp + 26, w, W.rh, 8, 51, .6)}"/>`;
    for (let i = 0; i < W.rows; i++) {
      const y = W.y + W.sp + 26 + W.rh + 26 + i * W.gap;
      if (i === W.sel) s += `<rect x="${x}" y="${y - 13}" width="${w}" height="26" rx="8" fill="#FFFDF8"/><path class="i thin k" d="${box(x, y - 13, w, 26, 8, 61, .6)}"/>`;
      s += `<circle class="i thin k" cx="${x + 14}" cy="${y}" r="5.500" ${i % 3 === 1 ? 'style="fill:#C92A2A"' : i % 3 === 2 ? 'style="fill:#151515"' : ''}/><path class="i thin k" d="${scal(x + 28, y - 1, Math.max(3, Math.round((w - 44) / 11) - [0, 3, 1, 4, 2][i % 5]), 11, 2.2)}"/>`;
    }
    const c = ['peach', 'blue', 'green', 'sand'];
    s += `<g class="dotsp">${c.map((n, i) => `<circle cx="${x + w / 2 + (i - 1.5) * W.dg}" cy="${W.y + W.h - W.sp - 9}" r="5.500" fill="var(--${n})"/>`).join('')}</g>`;
    return s;
  }

  const wide = build(document.getElementById('wide'), {
    mk: { x: 52, y: 552, s: .5 },
    win: { x: 318, y: 92, w: 600, h: 460, r: 22, px: 478, py: 104, pw: 428, ph: 436, pr: 14, sp: 16, rh: 28, rows: 6, sel: 2, gap: 37, dg: 24, lx: 322, ly: 602 },
    cue: { x: 1022, y: 552, s: 1.5, ly: 602 }, ph: { x: 1128, y: 552, w: 212, ly: 602 }, bar: { x: 1398, y: 552, w: 17, h: 84 },
    ground: m => { const Y = 552, x0 = m[m.length - 1]; return [smooth(m) + line([x0, [268, Y + 1], [340, Y]], 3, 1).replace('M', 'L').replace(/^L[^C]+/, ''), line([[340, Y], [964, Y]], 6, 1.2), line([[964, Y], [1160, Y]], 8, 1.2), line([[1160, Y], [1392, Y]], 9, 1.2)]; },
  });
  const narrow = build(document.getElementById('narrow'), {
    mk: { x: 20, y: 62, s: .17 },
    win: { x: 26, y: 104, w: 326, h: 216, r: 16, px: 116, py: 113, pw: 227, ph: 198, pr: 10, sp: 10, rh: 18, rows: 3, sel: 1, gap: 29, dg: 17, lx: 30, ly: 360, back: true },
    cue: { x: 82, y: 640, s: 1.12, ly: 684, sy: 32 }, ph: { x: 178, y: 640, w: 136, ly: 684 }, bar: { x: 362, y: 640, w: 11, h: 50 },
    ground: m => { const e = m[m.length - 1]; return [
      smooth(m.concat([[160, 63], [240, 61], [330, 62], [362, 69], [376, 92], [378, 150], [378, 250], [374, 300], [362, 316], [336, 320]])),
      smooth(wob([[336, 320], [60, 320]], 4, 1).concat([[34, 324], [16, 340], [10, 372], [10, 560], [14, 612], [26, 632], [48, 640]])),
      line([[48, 640], [200, 640]], 6, 1), line([[200, 640], [357, 640]], 7, 1)]; },
  });

  /* ---- life ---- */
  function play(S) {
    const all = S.order.map(([p, ...g]) => ({ p, g, len: p.getTotalLength(), k: p.closest('[transform*="scale"]') }));
    const show = g => g && g.querySelectorAll && g.querySelectorAll('.in').forEach(n => n.classList.add('on'));
    const at = (x, y) => S.bar.setAttribute('transform', `translate(${x} ${y})`);
    const home = () => { at(S.B.x, S.B.y); S.bar.firstElementChild.classList.add('blinks'); };
    const start = () => { live(S); };
    if (calm) { all.forEach(s => s.g.forEach(show)); home(); start(); return; }
    all.forEach(s => { s.p.style.strokeDasharray = s.len + ' ' + (s.len + 20); s.p.style.strokeDashoffset = s.len + 1; s.p.style.visibility = 'hidden'; });
    // time for each stretch: the pen is quick on long straight lines
    const T = all.map(s => Math.pow(s.len, .62) * 13), sum = T.reduce((a, b) => a + b), f = 3700 / sum; let t0 = null, i = 0, acc = 0;
    const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
    function frame(now) {
      if (t0 === null) t0 = now + 250;
      const t = Math.max(0, now - t0);
      while (i < all.length && t >= (acc + T[i]) * f) { const s = all[i]; s.p.style.visibility = ''; s.p.style.strokeDasharray = ''; s.p.style.strokeDashoffset = ''; s.g.forEach(show); acc += T[i++]; }
      if (i >= all.length) { const from = S.bar.getAttribute('transform').match(/-?[\d.]+/g).map(Number), t1 = now; (function land(n) { const q = Math.min(1, (n - t1) / 260), e = 1 - Math.pow(1 - q, 3); at(from[0] + (S.B.x - from[0]) * e, from[1] + (S.B.y - from[1]) * e); q < 1 ? requestAnimationFrame(land) : home(); })(now); start(); return; }
      const s = all[i], q = i === 0 ? ease(t / f / T[0]) * .999 : (t / f - acc) / T[i]; s.p.style.visibility = ''; s.p.style.strokeDashoffset = s.len * (1 - q);
      const pt = s.p.getPointAtLength(s.len * q), M = S.svg.getScreenCTM().inverse().multiply(s.p.getScreenCTM()), z = pt.matrixTransform(M); at(z.x, z.y);
      requestAnimationFrame(frame);
    }
    at(-60, -60); requestAnimationFrame(frame);
  }

  function live(S) {
    const { svg, W } = S, pagesG = svg.querySelector('.pages'), space = svg.querySelector('.space'), dots = [...svg.querySelectorAll('.dotsp circle')], C = ['--peach', '--blue', '--green', '--sand'];
    const mark = i => { space.setAttribute('fill', `var(${C[i]})`); space.style.fill = `var(${C[i]})`; dots.forEach((d, k) => { d.setAttribute('r', k === i ? 8 : 5.5); d.style.r = k === i ? '8px' : '5.5px'; }); };
    let n = 0; mark(0);
    let seen = true, wake = () => {};
    if (!calm && 'IntersectionObserver' in window) new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; svg.classList.toggle('rest', !seen); if (seen) wake(); }).observe(svg);
    const shown = () => seen && !document.hidden;
    if (!calm) setInterval(() => {
      if (!shown()) return;
      n++; pagesG.style.transform = `translateX(${-n * W.pw}px)`; mark(n % 4);
      if (n === 4) setTimeout(() => { pagesG.style.transition = 'none'; pagesG.style.transform = 'none'; n = 0; pagesG.getBoundingClientRect(); pagesG.style.transition = ''; }, 1000);
    }, 4200);

    // Cue looks where the pointer is, blinks, and hops when he is pointed at
    const eyes = [...svg.querySelectorAll('.eye')], gl = [...svg.querySelectorAll('.gl')], tilt = S.tilt;
    let lx = 0, ly = 0, tx = -.6, ty = .1, lid = 1, rot = -5, rs = 0, rt = -5, hop = 0, hs = 0, idle = 0;
    const put = () => { eyes.forEach((e, i) => e.setAttribute('transform', `translate(${(i ? 15 : -15) + lx * 6} ${44 + ly * 5}) scale(1 ${lid})`)); gl.forEach(g => g.setAttribute('transform', `translate(${lx * 3.4 + 2.6} ${ly * 4 - 4})`)); tilt.setAttribute('transform', `translate(0 ${-hop}) rotate(${rot} 0 96)`); };
    put(); if (!calm) {
      addEventListener('pointermove', e => { const r = tilt.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .45), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160); tx = dx / d * k; ty = dy / d * k; idle = performance.now() + 2600; }, { passive: true });
      S.a2.addEventListener('pointerenter', () => { hs = 210; rt = 5; }); S.a2.addEventListener('pointerleave', () => { rt = -5; });
      let last = performance.now(), blink = last + 1500, look = last + 1200;
      const tick = now => {
        const dt = Math.min(.04, (now - last) / 1000); last = now;
        if (now > look && now > idle) { const p = [[-1, .1], [-.7, -.4], [.9, .1], [.2, .5], [0, 0], [1, -.2]]; [tx, ty] = p[Math.random() * p.length | 0]; look = now + 1400 + Math.random() * 1800; }
        lx += (tx - lx) * Math.min(1, dt * 14); ly += (ty - ly) * Math.min(1, dt * 14);
        const b = now - blink; lid = b < 0 ? 1 : b < 170 ? Math.max(.08, Math.abs(b - 85) / 85) : (blink = now + 1800 + Math.random() * 3200, 1);
        rs += (170 * (rt - rot) - 13 * rs) * dt; rot += rs * dt;
        if (hs || hop > 0) { hop += hs * dt; hs -= 1100 * dt; if (hop <= 0) { hop = 0; hs = 0; } }
        put();
        if (seen) requestAnimationFrame(tick); else going = false;
      };
      let going = true;
      wake = () => { if (!going) { going = true; last = performance.now(); requestAnimationFrame(tick); } };
      requestAnimationFrame(tick);
    }

    // the keyboard hears, strikes the fillers and sends it clean
    const um = svg.querySelector('.um'), strike = svg.querySelector('.strike'), bub = svg.querySelector('.bubble'), mic = svg.querySelector('.mic'), SAY = 'um so, meet at six', wait = ms => new Promise(r => setTimeout(r, ms));
    const cross = () => { if (!um.parentNode.getNumberOfChars()) return; const n = um.parentNode.getSubStringLength(0, 6); strike.setAttribute('d', line([[18, 87], [20 + n + 2, 85]], 5, 1.2)); };
    if (calm) { um.textContent = SAY; cross(); strike.classList.add('on'); bub.classList.add('on'); return; }
    (async () => { for (;;) {
      if (!shown()) { await wait(500); continue; }
      strike.classList.remove('on'); bub.classList.remove('on'); um.textContent = ''; await wait(450);
      mic.classList.add('hears'); for (let i = 1; i <= SAY.length; i++) { um.textContent = SAY.slice(0, i); await wait(SAY[i - 1] === ' ' ? 130 : 62); } await wait(350); mic.classList.remove('hears');
      cross(); strike.classList.add('on'); await wait(650); bub.classList.add('on'); await wait(3600);
    } })();
  }

  const go = () => { const n = innerWidth <= 720; play(n ? narrow : wide); let done = false; addEventListener('resize', () => { if (!done && (innerWidth <= 720) !== n) { done = true; play(n ? wide : narrow); } }); };
  document.fonts && document.fonts.ready ? document.fonts.ready.then(go) : go();
})();
