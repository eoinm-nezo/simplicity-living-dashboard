/* Simplicity Living — in-app platform tour ("journey")
 * ------------------------------------------------------------------------------
 * An in-app slideshow overlay (not a PDF/PowerPoint hand-off), plus a fresh editable
 * .pptx generated on demand from the SAME slide data (PptxGenJS, lazy-loaded).
 * Each slide carries a concept GRAPHIC (buildVisual) and ACTION-ICON points, so the
 * story is shown, not just listed. Update SLIDES and both the tour and the deck change.
 */
(function () {
  'use strict';

  var ORANGE = 'ff6600', INK = '2a2f37', SLATE = '566171';
  function ico(n) { return (typeof appIcon === 'function') ? appIcon(n, { cls: 'tv-ic' }) : ''; }

  // One source of truth. color = hex (no #) accent; visual = concept-graphic key;
  // points = {icon, text} rows.
  var SLIDES = [
    {
      page: 'Home', color: ORANGE, visual: 'projects',
      title: 'Welcome to the Simplicity Living dashboard',
      lead: 'One page per topic, each an interactive way to explore the analysis behind our four buildings. Use the menu at the top to move between them. This tour follows it in order.',
      points: [
        { icon: 'map', text: 'Four projects: Reiputa, Waiatarua, Lake Road and Morningside Drive.' },
        { icon: 'chart', text: 'Every page is an interactive way to explore the buildings’ analysis.' },
        { icon: 'balance', text: 'Each topic is measured the same way across all four, so they compare fairly.' }
      ]
    },
    {
      page: 'Embodied Carbon', eyebrow: 'life cycle', color: '795548', visual: 'lifecycle',
      title: 'Explore the embodied carbon of each building',
      lead: 'This page runs the interactive Nezo analysis for all four buildings. Open any one to see its detailed embodied carbon, or see how Building A compares against other construction methodologies.',
      points: [
        { icon: 'carbon', text: 'The interactive Nezo tool breaks the embodied carbon down for each of the four buildings.' },
        { icon: 'balance', text: 'Compare Building A against other construction methodologies.' },
        { icon: 'chart', text: 'The full life cycle, modules A to D, is shown through the Green Star LCA results and dashboard.' }
      ],
      link: { href: 'embodied-carbon.html', label: 'Open the Embodied Carbon page' }
    },
    {
      page: 'Energy', color: ORANGE, visual: 'energy',
      title: 'How much energy the buildings use',
      lead: 'This page shows the EnergyPlus energy-model results for each project: a 3D building model, the apartment-by-apartment breakdown, and the thermal analysis of where heat escapes.',
      points: [
        { icon: 'energy', text: 'Every project has a full EnergyPlus whole-building energy model.' },
        { icon: 'thermometer', text: 'Thermal analysis shows where heat escapes at junctions: corners, slab edges and window reveals.' },
        { icon: 'chart', text: 'Compare the projects and open the detailed simulation report.' }
      ],
      link: { href: 'energy.html', label: 'Open the Energy page' }
    },
    {
      page: 'Transport', eyebrow: 'A4 transport', color: '2563eb', visual: 'journey',
      title: 'How the materials get to site',
      lead: 'An interactive way to explore how each material travels to the Simplicity site, and the transport emissions that creates, through our Nezo A4 calculator.',
      points: [
        { icon: 'truck', text: 'Follow each material’s journey from supplier to site.' },
        { icon: 'map', text: 'See the transport emissions this generates.' },
        { icon: 'calculator', text: 'A more interactive take on the standard A4 transport result.' }
      ],
      link: { href: 'a4a5-calculator.html', label: 'Open the Transport page' }
    },
    {
      page: 'Site Activity', eyebrow: 'A5 construction', color: ORANGE, visual: 'duration',
      title: 'What happens on site, and for how long',
      lead: 'This page shows the construction programme and the carbon of running the site. A shorter build means fewer weeks of site-running costs.',
      points: [
        { icon: 'stopwatch', text: 'Waiatarua is built in 57 weeks, where a typical build takes 109, roughly half the time on site.' },
        { icon: 'fuel', text: 'The machines and crew use about the same energy; the saving is the time the site is open.' },
        { icon: 'crane', text: 'Using in-situ StackCell instead of precast panels is what shortens the build.' }
      ],
      link: { href: 'productivity.html', label: 'Open the Site Activity page' }
    },
    {
      page: 'Waste', color: '009688', visual: 'waste',
      title: 'How much construction waste each project makes',
      lead: 'This page measures waste as a stack height: the waste volume spread over the building footprint. Lower is better, and we aim to stay under 100 mm.',
      points: [
        { icon: 'waste', text: 'Every project is measured the same way.' },
        { icon: 'recycle', text: 'Pick a project to load its figures into the calculator and chart.' },
        { icon: 'ruler', text: 'Careful planning, on-site recycling and in-situ methods keep the number low.' }
      ],
      link: { href: 'waste.html', label: 'Open the Waste page' }
    },
    {
      page: 'Scoring', eyebrow: 'pilot v0.2', color: ORANGE, visual: 'modules',
      title: 'The Simplicity Benchmark score',
      lead: 'This page gives each project a score across seven topics, each out of 20, so you can compare the four buildings at a glance.',
      points: [
        { icon: 'target', text: 'Seven topics: Energy, Comfort, Carbon, Materials, Water, Waste and Transport.' },
        { icon: 'chart', text: 'Every project gets its own scorecard, and you can compare them side by side.' },
        { icon: 'shield', text: 'An early pilot score (v0.2), built from the evidence on the other pages.' }
      ],
      link: { href: 'scoring.html', label: 'Open the Scoring page' }
    },
    {
      page: 'Home', color: ORANGE, visual: 'grid',
      title: 'That is the tour, now explore',
      lead: 'Open any page from the menu to dig into the numbers and compare the four buildings.',
      points: [
        { icon: 'map', text: 'Jump into any page from the menu at the top.' },
        { icon: 'balance', text: 'Every number can be traced back to its source.' },
        { icon: 'save', text: 'Download the full platform report as a PDF, or as an editable PowerPoint, for the board whenever you need it.' }
      ]
    }
  ];

  // ── Concept graphics ────────────────────────────────────────────────────────
  function buildVisual(key) {
    switch (key) {
      case 'projects': {
        var b = [['Reiputa', 54], ['Waiatarua', 78], ['Lake Rd', 64], ['Morningside', 90]];
        return '<div class="tv tv-projects">' + b.map(function (x, i) {
          return '<div class="tv-proj"><div class="tv-proj-bar' + (i % 2 ? ' on' : '') + '" style="height:' + x[1] + 'px"></div><span>' + x[0] + '</span></div>';
        }).join('') + '</div>';
      }
      case 'lifecycle': {
        var seg = [[44, '#ff6600', 'A1–A3'], [8, '#ff9a4d', 'A4–A5'], [14, '#ffc79e', 'B–C'], [34, '#c9ced3', 'Operational']];
        return '<div class="tv tv-life"><div class="tv-life-bar">' +
          seg.map(function (s) { return '<i style="flex:' + s[0] + ';background:' + s[1] + '"></i>'; }).join('') + '</div>' +
          '<div class="tv-life-key">' + seg.map(function (s) { return '<span><b style="background:' + s[1] + '"></b>' + s[2] + '</span>'; }).join('') + '</div>' +
          '<span class="tv-cap">full life cycle &middot; modules A to D</span></div>';
      }
      case 'journey':
        return '<div class="tv tv-flow">' +
          '<div class="tv-chip">' + ico('factory') + '<span>Supplier</span></div>' +
          '<div class="tv-arrow">' + ico('truck') + '</div>' +
          '<div class="tv-chip tv-chip-accent">' + ico('map') + '<span>Real route</span></div>' +
          '<div class="tv-arrow">&rarr;</div>' +
          '<div class="tv-chip">' + ico('crane') + '<span>Site</span></div>' +
          '</div>';
      case 'duration':
        return '<div class="tv tv-dur">' +
          '<div class="tv-dur-row"><span class="tv-dur-lbl">Baseline</span><div class="tv-dur-track"><div class="tv-dur-fill base" style="width:100%">109 wks</div></div></div>' +
          '<div class="tv-dur-row"><span class="tv-dur-lbl">Waiatarua</span><div class="tv-dur-track"><div class="tv-dur-fill simp" style="width:52%">57 wks</div></div></div>' +
          '<div class="tv-dur-tag">52 weeks shorter</div></div>';
      case 'energy':
        return '<div class="tv"><svg viewBox="0 0 300 150" class="tv-svg" preserveAspectRatio="xMidYMid meet">' +
          '<line x1="35" y1="132" x2="265" y2="132" stroke="#e5e8ec" stroke-width="2"/>' +
          '<path d="M65 132 V62 L150 26 L235 62 V132 Z" fill="#f6f7f9" stroke="#cfd6df" stroke-width="2"/>' +
          '<rect x="122" y="90" width="30" height="42" fill="#cce8f4" stroke="#2563eb" stroke-width="1.5"/>' +
          '<circle cx="65" cy="62" r="8" fill="#ff6600"/><circle cx="235" cy="62" r="8" fill="#ff6600"/><circle cx="150" cy="130" r="8" fill="#ff6600"/><circle cx="152" cy="90" r="7" fill="#ff6600"/>' +
          '<text x="150" y="147" text-anchor="middle" class="tv-cap">corners &middot; slab edge &middot; window reveals</text></svg></div>';
      case 'waste':
        return '<div class="tv"><svg viewBox="0 0 300 150" class="tv-svg" preserveAspectRatio="xMidYMid meet">' +
          '<rect x="96" y="22" width="108" height="108" rx="3" fill="#f6f7f9" stroke="#cfd6df" stroke-width="2"/>' +
          '<rect x="96" y="112" width="108" height="18" rx="2" fill="#ff6600"/>' +
          '<line x1="80" y1="98" x2="236" y2="98" stroke="#aab2bd" stroke-width="1.5" stroke-dasharray="5 4"/>' +
          '<text x="150" y="147" text-anchor="middle" class="tv-cap">under the 100&nbsp;mm target &middot; lower is better</text></svg></div>';
      case 'modules': {
        var m = [['#ff6600', 54], ['#E0A800', 70], ['#795548', 58], ['#4CAF50', 46], ['#2196F3', 64], ['#009688', 72], ['#9C27B0', 86]];
        return '<div class="tv tv-mods"><div class="tv-mods-row">' + m.map(function (x) {
          return '<div class="tv-mod" style="height:' + x[1] + 'px;background:' + x[0] + '"></div>';
        }).join('') + '</div><span class="tv-cap">7 modules &middot; each scored out of 20</span></div>';
      }
      case 'grid': {
        var g = [['carbon', 'Carbon'], ['transport', 'Transport'], ['stopwatch', 'Activity'], ['energy', 'Energy'], ['recycle', 'Waste'], ['target', 'Score']];
        return '<div class="tv tv-grid">' + g.map(function (x) {
          return '<div class="tv-gcell">' + ico(x[0]) + '<span>' + x[1] + '</span></div>';
        }).join('') + '</div>';
      }
    }
    return '';
  }

  var idx = 0;
  function $(id) { return document.getElementById(id); }

  function renderSlide() {
    var s = SLIDES[idx], stage = $('tourStage');
    if (!stage) return;
    stage.style.setProperty('--accent', '#' + s.color);
    stage.scrollTop = 0;
    stage.innerHTML =
      '<div class="tour-slide">' +
      (s.visual ? '<div class="tour-visual">' + buildVisual(s.visual) + '</div>' : '') +
      (s.eyebrow ? '<span class="tour-eyebrow">' + s.eyebrow + '</span>' : '') +
      '<h2 class="tour-title">' + s.title + '</h2>' +
      '<p class="tour-lead">' + s.lead + '</p>' +
      '<ul class="tour-points">' + s.points.map(function (p) {
        return '<li><span class="tour-pt-ic">' + ico(p.icon) + '</span><span class="tour-pt-tx">' + p.text + '</span></li>';
      }).join('') + '</ul>' +
      (s.link ? '<a class="tour-explore" href="' + s.link.href + '">' + s.link.label + ' &rarr;</a>' : '') +
      '</div>';
    // Highlight the app-nav tab this slide is about, and keep it in view.
    var nav = $('tourAppnav');
    if (nav) {
      var active = null;
      Array.prototype.forEach.call(nav.querySelectorAll('[data-page]'), function (a) {
        var on = a.getAttribute('data-page') === s.page;
        a.classList.toggle('active', on);
        if (on) active = a;
      });
      if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
    var dots = $('tourDots');
    if (dots) Array.prototype.forEach.call(dots.children, function (d, i) { d.classList.toggle('active', i === idx); });
    var c = $('tourCount'); if (c) c.textContent = (idx + 1) + ' / ' + SLIDES.length;
    var prev = $('tourPrevBtn'), next = $('tourNextBtn');
    if (prev) prev.disabled = idx === 0;
    if (next) next.innerHTML = idx === SLIDES.length - 1 ? 'Done' : 'Next &rsaquo;';
  }

  function go(n) { idx = Math.max(0, Math.min(SLIDES.length - 1, n)); renderSlide(); }

  window.tourOpen = function () {
    var ov = $('tourOverlay'); if (!ov) return;
    var dots = $('tourDots');
    if (dots && !dots.children.length) {
      dots.innerHTML = SLIDES.map(function (_, i) { return '<button type="button" class="tour-dot" aria-label="Go to slide ' + (i + 1) + '" onclick="tourGo(' + i + ')"></button>'; }).join('');
    }
    idx = 0; renderSlide();
    ov.style.display = 'flex'; document.body.style.overflow = 'hidden';
  };
  window.tourClose = function () { var ov = $('tourOverlay'); if (ov) ov.style.display = 'none'; document.body.style.overflow = ''; };
  window.tourNext = function () { if (idx === SLIDES.length - 1) window.tourClose(); else go(idx + 1); };
  window.tourPrev = function () { go(idx - 1); };
  window.tourGo = function (i) { go(i); };

  document.addEventListener('keydown', function (e) {
    var ov = $('tourOverlay'); if (!ov || ov.style.display !== 'flex') return;
    if (e.key === 'Escape') window.tourClose();
    else if (e.key === 'ArrowRight') window.tourNext();
    else if (e.key === 'ArrowLeft') window.tourPrev();
  });

  // ── Download as an editable PowerPoint (PptxGenJS, lazy-loaded) ──────────────
  function loadPptx() {
    return new Promise(function (res, rej) {
      if (window.PptxGenJS) return res();
      var sc = document.createElement('script');
      sc.src = 'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js';
      sc.onload = res; sc.onerror = rej; document.head.appendChild(sc);
    });
  }

  // ── Report deck ─────────────────────────────────────────────────────────────
  // A slide version of the "Simplicity Performance Platform" report: a cover, the
  // nine report sections (with the same charts, findings and the whole-of-life
  // ledger), and a closing slide. Editable, generated fresh on download.
  var GREEN = '2E7D32', GREEN_BG = 'F1F8F2', TRACK = 'F0F0F0', BENCH = 'C9C9C9', FAINT = '9AA3B2';

  function pxBars(sl, pptx, o) {
    // o: {x, y, w, max, rows:[{label, val, bench}]}
    var rowH = 0.32, gap = 0.1, labW = 2.2, valW = 0.75;
    var trackX = o.x + labW, trackW = o.w - labW - valW;
    o.rows.forEach(function (r, i) {
      var y = o.y + i * (rowH + gap);
      sl.addText(r.label, { x: o.x, y: y, w: labW, h: rowH, fontSize: 11, color: '444444', valign: 'middle' });
      sl.addShape(pptx.ShapeType.roundRect, { x: trackX, y: y + 0.05, w: trackW, h: 0.2, fill: { color: TRACK }, line: { type: 'none' }, rectRadius: 0.03 });
      var fw = Math.max(0.06, trackW * (r.val / o.max));
      sl.addShape(pptx.ShapeType.roundRect, { x: trackX, y: y + 0.05, w: fw, h: 0.2, fill: { color: r.bench ? BENCH : ORANGE }, line: { type: 'none' }, rectRadius: 0.03 });
      sl.addText(String(r.val), { x: trackX + trackW + 0.05, y: y, w: valW, h: rowH, fontSize: 11, bold: true, color: '333333', valign: 'middle' });
    });
  }

  function findingBox(sl, pptx, o) {
    // o: {x, y, w, h, title, text, accent, bg}
    var accent = o.accent || GREEN, bg = o.bg || GREEN_BG;
    sl.addShape(pptx.ShapeType.roundRect, { x: o.x, y: o.y, w: o.w, h: o.h, fill: { color: bg }, line: { color: accent, width: 1 }, rectRadius: 0.05 });
    sl.addShape(pptx.ShapeType.rect, { x: o.x, y: o.y, w: 0.07, h: o.h, fill: { color: accent }, line: { type: 'none' } });
    sl.addText(o.title, { x: o.x + 0.22, y: o.y + 0.12, w: o.w - 0.44, h: 0.3, fontSize: 12, bold: true, color: accent });
    sl.addText(o.text, { x: o.x + 0.22, y: o.y + 0.46, w: o.w - 0.44, h: o.h - 0.56, fontSize: 11.5, color: '333333', valign: 'top' });
  }

  function section(pptx, tag, title, lead) {
    var sl = pptx.addSlide();
    sl.background = { color: 'FFFFFF' };
    sl.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 0.26, fill: { color: ORANGE }, line: { type: 'none' } });
    sl.addText(tag.toUpperCase(), { x: 0.6, y: 0.5, w: 12.1, h: 0.32, fontSize: 11, bold: true, color: ORANGE, charSpacing: 2 });
    sl.addText(title, { x: 0.6, y: 0.82, w: 12.1, h: 0.7, fontSize: 25, bold: true, color: INK });
    if (lead) sl.addText(lead, { x: 0.6, y: 1.55, w: 12.1, h: 0.75, fontSize: 13.5, italic: true, color: SLATE });
    sl.addText('The Simplicity Performance Platform  ·  Prepared by Nezo', { x: 0.6, y: 7.05, w: 12.1, h: 0.3, fontSize: 9, color: 'B9BDC4' });
    return sl;
  }

  function bullets(list) {
    return list.map(function (t) { return { text: t, options: { bullet: { characterCode: '2192', indent: 20 }, color: '333333', fontSize: 13, paraSpaceAfter: 9 } }; });
  }

  function buildReportDeck(pptx) {
    pptx.layout = 'LAYOUT_WIDE';
    pptx.author = 'Nezo for Simplicity Living';
    pptx.title = 'The Simplicity Performance Platform';

    // ── Cover ──
    var c = pptx.addSlide();
    c.background = { color: ORANGE };
    c.addText('Simplicity Living', { x: 0.7, y: 0.55, w: 8, h: 0.5, fontSize: 18, bold: true, color: 'FFFFFF' });
    c.addText('BUILDING PERFORMANCE PLATFORM', { x: 0.7, y: 1.9, w: 11.9, h: 0.35, fontSize: 12, bold: true, color: 'FFE7D6', charSpacing: 3 });
    c.addText('Building Better,\nProven by Data.', { x: 0.7, y: 2.25, w: 11.9, h: 1.5, fontSize: 44, bold: true, color: 'FFFFFF' });
    c.addText('How Simplicity Living measures the whole-of-life carbon, energy, productivity and durability of its build-to-rent communities, and why a concrete-led methodology stands on par with, or ahead of, the industry benchmark.', { x: 0.7, y: 3.85, w: 10.8, h: 1, fontSize: 14, color: 'FFFFFF' });
    [['−19–37%', 'Lower whole-of-life carbon than the code-minimum benchmark, across all four projects'],
     ['4', 'Auckland communities modelled end-to-end, from A1 manufacturing to 50-year operation'],
     ['7', 'Integrated tools spanning embodied carbon, energy, logistics, waste, maintenance & scoring']
    ].forEach(function (s, i) {
      var x = 0.7 + i * 4.0;
      c.addText(s[0], { x: x, y: 5.15, w: 3.8, h: 0.6, fontSize: 28, bold: true, color: 'FFFFFF' });
      c.addText(s[1], { x: x, y: 5.78, w: 3.75, h: 1, fontSize: 10.5, color: 'FFE7D6' });
    });
    c.addText('Platform & analysis by Nezo for Simplicity Living     ·     simplicityliving.nezo-app.com', { x: 0.7, y: 6.95, w: 11.9, h: 0.3, fontSize: 10, color: 'FFE7D6' });

    // ── 01 Introduction ──
    var s1 = section(pptx, '01 · Introduction', 'The counter-intuitive case for concrete',
      'Judged only at the factory gate, a concrete building looks carbon-heavy. Judged across its whole 50-year life, it is a net advantage.');
    s1.addShape(pptx.ShapeType.roundRect, { x: 0.6, y: 2.35, w: 12.1, h: 0.95, fill: { color: 'FFF8F2' }, line: { color: ORANGE, width: 1 }, rectRadius: 0.05 });
    s1.addShape(pptx.ShapeType.rect, { x: 0.6, y: 2.35, w: 0.07, h: 0.95, fill: { color: ORANGE }, line: { type: 'none' } });
    s1.addText('When the full 50-year picture is modelled, Simplicity’s concrete-led methodology lands on par with, or better than, the benchmark, between 19% and 37% lower in total life-cycle carbon across the four projects.', { x: 0.85, y: 2.45, w: 11.7, h: 0.75, fontSize: 13, italic: true, color: '444444', valign: 'middle' });
    s1.addText('The argument runs in four moves:', { x: 0.6, y: 3.45, w: 12, h: 0.3, fontSize: 13, bold: true, color: INK });
    s1.addText(bullets([
      'A1–A3 is material-heavy, and we measure it honestly with Nezo, benchmarked against industry norms and emerging methods like CLT.',
      'A4–A5 is lower than you’d expect, the same methodology is far quicker to assemble on site, clawing a meaningful percentage of carbon back.',
      'B–C is lower because the materials last, durable choices like brick over timber mean fewer replacements over the building’s life.',
      'Operational emissions, the biggest slice of all, are materially lower, because concrete’s thermal mass cuts heating and cooling every year for 50 years.'
    ]), { x: 0.6, y: 3.85, w: 12.1, h: 3 });

    // ── 02 What the platform is ──
    var s2 = section(pptx, '02 · The platform', 'What the platform is',
      'A single, public-facing dashboard bringing every dimension of building performance into one place, backed by real data from four live projects.');
    var projRows = [[
      { text: 'Project', options: { bold: true, color: '666666', fontSize: 10, fill: { color: 'F5F5F5' } } },
      { text: 'Location', options: { bold: true, color: '666666', fontSize: 10, fill: { color: 'F5F5F5' } } },
      { text: 'Homes', options: { bold: true, color: '666666', fontSize: 10, fill: { color: 'F5F5F5' }, align: 'right' } },
      { text: 'Status', options: { bold: true, color: '666666', fontSize: 10, fill: { color: 'F5F5F5' } } }
    ]].concat([
      ['Reiputa', 'Mt Wellington', '297', 'Completed, NZ’s largest BTR'],
      ['Waiatarua', 'Remuera', '330', 'Under construction'],
      ['Lake Road', 'Northcote', '93', 'Planned'],
      ['Morningside Dr', 'Morningside', '264', 'Under construction']
    ].map(function (r) {
      return [
        { text: r[0], options: { bold: true, fontSize: 11 } },
        { text: r[1], options: { fontSize: 11, color: '444444' } },
        { text: r[2], options: { fontSize: 11, align: 'right' } },
        { text: r[3], options: { fontSize: 10, color: '666666' } }
      ];
    }));
    s2.addTable(projRows, { x: 0.6, y: 2.35, w: 6.4, colW: [1.5, 1.6, 0.8, 2.5], border: { type: 'solid', color: 'E6E6E6', pt: 0.5 }, rowH: 0.34, valign: 'middle' });
    s2.addText('The seven tools', { x: 7.3, y: 2.25, w: 5.4, h: 0.3, fontSize: 13, bold: true, color: ORANGE });
    s2.addText(bullets([
      'Embodied Carbon & full life-cycle assessment',
      'Energy modelling on EnergyPlus / OpenStudio',
      'A4–A5 Carbon Productivity Calculator (free & public)',
      'Waste benchmarking as a “waste depth”',
      'Maintenance & life-cycle cost',
      'The Simplicity Benchmark scoring system',
      'Getting Around, a real-map route finder'
    ]), { x: 7.3, y: 2.6, w: 5.4, h: 4 });

    // ── 03 Embodied carbon ──
    var s3 = section(pptx, '03 · Embodied carbon', 'Embodied carbon & full life-cycle assessment',
      'We measure the material carbon honestly, then set our own benchmark against the methodologies we are judged against.');
    s3.addText('Material carbon, A1–A3 (kgCO₂e/m² GFA)', { x: 0.6, y: 2.4, w: 12, h: 0.3, fontSize: 12, bold: true, color: INK });
    pxBars(s3, pptx, { x: 0.6, y: 2.8, w: 7.6, max: 450, rows: [
      { label: 'Industry benchmark', val: 450, bench: true }, { label: 'Reiputa', val: 380 }, { label: 'Waiatarua', val: 350 }, { label: 'Lake Road', val: 320 }, { label: 'Morningside Dr', val: 290 }
    ] });
    findingBox(s3, pptx, { x: 8.5, y: 2.8, w: 4.2, h: 2.1, title: 'Finding', text: 'Even on the material-only measure, each successive project comes in below the benchmark, with the trend falling as the designs and concrete mixes are refined from one project to the next.' });
    s3.addText('A1–A3 from EPD-based Nezo models. B–C and operational stages combine into the whole-of-life ledger. All values per m² GFA.', { x: 0.6, y: 5.3, w: 12, h: 0.6, fontSize: 10, italic: true, color: FAINT });

    // ── 04 Energy ──
    var s4 = section(pptx, '04 · Energy', 'Energy & operational emissions',
      'The largest carbon slice over 50 years is the electricity used to live in the building, so we measure it in detail first, to see where that energy really goes.');
    s4.addText('Modelled energy use intensity (kWh/m²/yr)', { x: 0.6, y: 2.4, w: 12, h: 0.3, fontSize: 12, bold: true, color: INK });
    pxBars(s4, pptx, { x: 0.6, y: 2.8, w: 7.6, max: 150, rows: [
      { label: 'Benchmark', val: 150, bench: true }, { label: 'Reiputa', val: 120 }, { label: 'Waiatarua', val: 115 }, { label: 'Lake Road', val: 105 }, { label: 'Morningside Dr', val: 95 }
    ] });
    findingBox(s4, pptx, { x: 8.5, y: 2.8, w: 4.2, h: 2.5, title: 'Finding', text: 'Measuring first shows where the savings come from. Modelled operational energy runs ~20–37% below benchmark, driven by the fabric, services and design together, with thermal mass a modest extra. As the biggest 50-year slice, it is the largest whole-of-life contributor.' });

    // ── 05 A4–A5 ──
    var s5 = section(pptx, '05 · Logistics', 'Construction logistics (A4–A5) & productivity',
      'The methodology is carbon-heavy in its materials, but fast to assemble. That productivity is a carbon lever, and the calculator that proves it is free and public in Nezo.');
    s5.addText('Construction logistics carbon, A4–A5 (kgCO₂e/m² GFA)', { x: 0.6, y: 2.4, w: 12, h: 0.3, fontSize: 12, bold: true, color: INK });
    pxBars(s5, pptx, { x: 0.6, y: 2.8, w: 7.6, max: 40, rows: [
      { label: 'Benchmark', val: 40, bench: true }, { label: 'Reiputa', val: 32 }, { label: 'Waiatarua', val: 29 }, { label: 'Lake Road', val: 27 }, { label: 'Morningside Dr', val: 25 }
    ] });
    findingBox(s5, pptx, { x: 8.5, y: 2.8, w: 4.2, h: 2.3, title: 'Finding', text: 'Faster on-site assembly delivers an A4–A5 footprint 20–38% below benchmark, partially offsetting the embodied premium. The underlying calculator is free and public in Nezo.' });

    // ── 06 Waste ──
    var s6 = section(pptx, '06 · Waste', 'Construction waste',
      'Simplicity measures waste as a depth, how high it would stack if tipped across the building’s own footprint. Lower is unambiguously better.');
    var bands = [['< 50 mm', 'Exceptional', '2E7D32'], ['50–100 mm', 'Excellent (Simplicity target)', '7CB342'], ['100–150 mm', 'Acceptable, room to improve', 'C9A227'], ['150–250 mm', 'Waste-reduction strategies required', 'EF9A3D'], ['250–400 mm', 'Significant waste-management issues', 'D84315']];
    bands.forEach(function (b, i) {
      var y = 2.5 + i * 0.6;
      s6.addShape(pptx.ShapeType.roundRect, { x: 0.6, y: y, w: 2.1, h: 0.42, fill: { color: b[2] }, line: { type: 'none' }, rectRadius: 0.04 });
      s6.addText(b[0], { x: 0.6, y: y, w: 2.1, h: 0.42, fontSize: 11, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' });
      s6.addText(b[1], { x: 2.9, y: y, w: 9.8, h: 0.42, fontSize: 12, color: '333333', valign: 'middle' });
    });
    findingBox(s6, pptx, { x: 0.6, y: 5.7, w: 12.1, h: 1.0, title: 'Why it matters', text: 'A target expressed as a depth on your own footprint is far harder to ignore than an abstract tonnage, and it gives every project a shared, honest yardstick to drive reduction against.' });

    // ── 07 Maintenance ──
    var s7 = section(pptx, '07 · Maintenance', 'Maintenance & durability',
      'Told in dollars rather than carbon, but it makes the same point: durable materials chosen up front cost far less to own over a building’s life.');
    var mHead = ['Methodology', 'Initial cost', 'Maintenance', 'Durability'].map(function (t) { return { text: t, options: { bold: true, color: '666666', fontSize: 10, fill: { color: 'F5F5F5' } } }; });
    var mBody = [['In-situ concrete (Simplicity)', 'Moderate', 'Lowest', 'Exceptional', true], ['Precast', 'Moderate', 'Low', 'High', false], ['CLT (timber)', 'Higher', 'Higher', 'Good', false]].map(function (r) {
      var fill = r[4] ? { color: GREEN_BG } : null;
      return [
        { text: r[0], options: { bold: true, fontSize: 11, fill: fill, color: r[4] ? GREEN : '333333' } },
        { text: r[1], options: { fontSize: 11, fill: fill } },
        { text: r[2], options: { fontSize: 11, fill: fill } },
        { text: r[3], options: { fontSize: 11, fill: fill } }
      ];
    });
    s7.addTable([mHead].concat(mBody), { x: 0.6, y: 2.4, w: 9.5, colW: [3.5, 2, 2, 2], border: { type: 'solid', color: 'E6E6E6', pt: 0.5 }, rowH: 0.42, valign: 'middle' });
    findingBox(s7, pptx, { x: 0.6, y: 4.6, w: 12.1, h: 1.1, title: 'Finding', text: 'Across the modelled comparison, the in-situ concrete methodology delivers the lowest total cost of ownership over the building’s life, and the durability that keeps replacement carbon and spend down. Fewer replacements also mean lower B–C carbon.' });

    // ── 08 Scoring ──
    var s8 = section(pptx, '08 · Scoring', 'The Simplicity Benchmark',
      'A scoring system of Simplicity’s own, built for a developer repeating one building type and designed to drive continual improvement from one project to the next.');
    s8.addText('Seven modules, each scored out of 20', { x: 0.6, y: 2.35, w: 7, h: 0.3, fontSize: 13, bold: true, color: ORANGE });
    [['Energy to Live', 'FF6600'], ['Comfort at Home', 'E0A800'], ['Carbon to Build', '795548'], ['Materials that Matter', '4CAF50'], ['Water to Live', '2196F3'], ['Waste on Site', '009688'], ['Getting Around', '9C27B0']].forEach(function (m, i) {
      var y = 2.72 + i * 0.4;
      s8.addShape(pptx.ShapeType.roundRect, { x: 0.6, y: y, w: 0.14, h: 0.3, fill: { color: m[1] }, line: { type: 'none' }, rectRadius: 0.03 });
      s8.addText(m[0], { x: 0.86, y: y, w: 4.5, h: 0.3, fontSize: 12, bold: true, color: '2B2B2B', valign: 'middle' });
      s8.addText('/20', { x: 5.1, y: y, w: 0.9, h: 0.3, fontSize: 10, bold: true, color: '9AA3B2', align: 'right', valign: 'middle' });
    });
    s8.addText('What makes the score trustworthy', { x: 7.0, y: 2.35, w: 5.7, h: 0.3, fontSize: 13, bold: true, color: ORANGE });
    s8.addText(bullets([
      'Calculated upward from evidence, never a total split down.',
      '“Not evidenced” is shown as unknown, never scored as zero.',
      'Three separate views: design forecast, completed, in use.',
      'Neutral progress language, no single headline star.'
    ]), { x: 7.0, y: 2.7, w: 5.7, h: 3 });
    findingBox(s8, pptx, { x: 0.6, y: 5.55, w: 12.1, h: 1.3, title: 'Why Simplicity built its own', text: 'It is not a competitor to existing ratings, which capture the whole sector and do that well. Simplicity’s case is unusual, one developer repeating one building type (build-to-rent apartments). A purpose-built, evolving benchmark lets it measure what actually varies between near-identical projects and improve from one to the next.', accent: ORANGE, bg: 'FFF8F2' });

    // ── 09 Conclusion ledger ──
    var s9 = section(pptx, '09 · Conclusion', 'The whole-of-life ledger',
      'Total life-cycle carbon per m² of gross floor area, over 50 years. The material premium at A1–A3 is repaid several times over.');
    var H = function (t, align) { return { text: t, options: { bold: true, color: '666666', fontSize: 10, fill: { color: 'F5F5F5' }, align: align || 'left' } }; };
    var ledHead = [H('Life-cycle stage'), H('Benchmark', 'right'), H('Reiputa', 'right'), H('Waiatarua', 'right'), H('Lake Rd', 'right'), H('M’side', 'right')];
    var ledRows = [
      ['Materials (A1–A3)', '450', '380', '350', '320', '290'],
      ['Logistics (A4–A5)', '40', '32', '29', '27', '25'],
      ['In-use & end-of-life (B–C)', '60', '40', '38', '36', '34'],
      ['Operational energy (50-yr)', '735', '588', '564', '515', '466']
    ].map(function (r) {
      return r.map(function (cell, ci) { return { text: cell, options: { fontSize: 11, align: ci === 0 ? 'left' : 'right', color: ci === 1 ? FAINT : '333333' } }; });
    });
    var totRow = ['Total (kgCO₂e/m²)', '1,285', '1,040', '981', '898', '815'].map(function (cell, ci) { return { text: cell, options: { fontSize: 11.5, bold: true, align: ci === 0 ? 'left' : 'right', fill: { color: 'FAFAFA' }, color: ci === 1 ? FAINT : '1F1F1F' } }; });
    var vsRow = ['vs benchmark', 'baseline', '−19%', '−24%', '−30%', '−37%'].map(function (cell, ci) { return { text: cell, options: { fontSize: 11, bold: ci > 1, align: ci === 0 ? 'left' : 'right', color: ci > 1 ? GREEN : FAINT } }; });
    s9.addTable([ledHead].concat(ledRows).concat([totRow, vsRow]), { x: 0.6, y: 2.45, w: 12.1, colW: [3.6, 1.7, 1.7, 1.7, 1.7, 1.7], border: { type: 'solid', color: 'E6E6E6', pt: 0.5 }, rowH: 0.4, valign: 'middle' });
    s9.addText('Measured rigorously, a whole-of-life view changes the verdict entirely, and Simplicity now has the platform to demonstrate it, project by project.', { x: 0.6, y: 5.6, w: 12.1, h: 0.9, fontSize: 14, bold: true, italic: true, color: ORANGE });

    // ── Closing ──
    var cl = pptx.addSlide();
    cl.background = { color: '1A1A1A' };
    cl.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 0.26, fill: { color: ORANGE }, line: { type: 'none' } });
    cl.addText('What comes next', { x: 0.8, y: 1.0, w: 11.7, h: 0.6, fontSize: 26, bold: true, color: 'FFFFFF' });
    cl.addText([
      { text: 'Therm thermal-bridge analysis, sharpening the operational numbers.', options: { bullet: { characterCode: '2192', indent: 20 }, color: 'E8E8E8', fontSize: 14, paraSpaceAfter: 10 } },
      { text: 'More confirmed project inputs as the communities progress, replacing estimates with measured results.', options: { bullet: { characterCode: '2192', indent: 20 }, color: 'E8E8E8', fontSize: 14, paraSpaceAfter: 10 } },
      { text: 'Continued public release of the interactive tools, so the methodology is proven and shared.', options: { bullet: { characterCode: '2192', indent: 20 }, color: 'E8E8E8', fontSize: 14, paraSpaceAfter: 10 } }
    ], { x: 0.8, y: 1.9, w: 11.7, h: 2.4 });
    cl.addShape(pptx.ShapeType.roundRect, { x: 0.8, y: 4.4, w: 11.7, h: 1.5, fill: { color: '262626' }, line: { color: ORANGE, width: 1 }, rectRadius: 0.06 });
    cl.addText('In short', { x: 1.05, y: 4.55, w: 11.2, h: 0.35, fontSize: 13, bold: true, color: ORANGE });
    cl.addText('Simplicity Living has developed a working, evidence-led platform that measures building performance across its entire life, and the early findings make a clear, defensible case that its methodology is on par with, or ahead of, the industry benchmark.', { x: 1.05, y: 4.95, w: 11.2, h: 0.9, fontSize: 13, color: 'E8E8E8' });
    cl.addText('Platform & analysis by Nezo for Simplicity Living     ·     simplicityliving.nezo-app.com', { x: 0.8, y: 6.7, w: 11.7, h: 0.3, fontSize: 10, color: '9A9A9A' });
  }

  window.tourDownloadPptx = async function (btn) {
    var orig = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Building deck…'; }
    try {
      await loadPptx();
      var pptx = new PptxGenJS();
      buildReportDeck(pptx);
      await pptx.writeFile({ fileName: 'Simplicity-Performance-Platform.pptx' });
    } catch (e) {
      alert('Sorry, the PowerPoint could not be generated (an internet connection is needed the first time). ' + (e && e.message ? e.message : ''));
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = orig; }
    }
  };
})();
