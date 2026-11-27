/* Simplicity Living — A4 Transport, the graphical story
 * ------------------------------------------------------------------------------
 * A plain-language, visual front end for the A4 transport result: a stylised NZ
 * journey map (local suppliers, NZ-wide, and overseas-by-sea-to-port), headline
 * numbers, and what drives them. The detailed Nezo assessment and element workings
 * stay available in the "Go deeper" section below. Figures are the real Waiatarua
 * Building A assessment aggregates (nezo-transport-assessment.json).
 */
(function () {
  'use strict';

  // Real aggregates from the Waiatarua Building A transport assessment.
  var A = {
    a4Total: 28929,       // kgCO2e, all road (sea 0, rail 0 in this assessment)
    perM2: 4.3,           // kgCO2e / m2 GFA (28929 / 6700)
    tonnes: 7143,         // tonnes of material moved
    tkm: 214287,          // tonne-kilometres
    dieselL: 10750,       // diesel-equivalent litres (road carbon / 2.69)
    lines: 117,
    roadPct: 100,
    // carbon by material family (kgCO2e)
    cats: [
      { name: 'Concrete', kg: 26991, t: 6665, col: '#8d6e63' },
      { name: 'Brick & masonry', kg: 1462, t: 361, col: '#c07040' },
      { name: 'Structural steel', kg: 245, t: 60, col: '#6c93c4' },
      { name: 'Insulation & linings', kg: 70, t: 17, col: '#4caf50' },
      { name: 'Glazing & finishes', kg: 29, t: 7, col: '#2196f3' },
      { name: 'Other', kg: 132, t: 33, col: '#9aa3b2' }
    ]
  };

  function kg(n) { return Math.round(n).toLocaleString(); }

  // ── The journey map ─────────────────────────────────────────────────────────
  // Real New Zealand coastline (Natural Earth 50m, mercator-projected into this
  // 480×560 viewBox). Auckland lands upper-right, exactly where Waiatarua is.
  var LAND = [
    // South Island
    'M305,313L308,313L311,311L313,309L316,307L321,303L322,303L325,302L326,301L327,301L326,303L324,304L324,305L325,306L324,308L324,310L322,313L325,312L326,310L325,309L326,307L328,306L327,305L327,304L329,304L330,304L331,303L332,303L333,305L335,304L334,306L333,308L332,309L330,311L328,312L331,312L334,309L336,307L336,310L335,312L333,314L331,315L330,316L329,318L329,319L329,320L331,322L329,326L331,325L333,326L334,328L333,331L333,332L328,337L327,340L324,341L324,344L323,346L317,353L316,354L311,365L308,370L306,371L304,373L300,375L297,377L295,380L293,380L293,381L295,381L296,383L295,384L293,385L291,386L290,387L295,386L296,387L296,388L296,390L297,392L301,393L304,394L305,395L305,398L305,400L304,401L303,401L300,401L298,401L296,399L291,399L290,400L289,399L292,397L290,396L289,396L288,396L287,397L287,399L286,400L285,400L283,399L281,397L278,395L279,396L281,399L282,401L279,403L277,404L275,405L273,406L270,408L269,409L265,409L264,410L263,412L262,414L259,414L260,415L258,423L258,426L257,432L256,437L253,437L253,438L256,439L255,441L252,445L251,448L250,453L248,458L245,464L245,465L246,467L247,468L247,470L247,471L246,471L244,472L238,473L236,475L234,478L232,481L226,487L222,493L221,494L220,495L211,498L205,498L202,497L199,496L197,496L194,497L192,497L189,497L187,497L186,495L186,493L186,492L185,490L184,489L183,488L180,488L175,489L174,489L171,484L170,482L166,481L165,481L163,484L162,484L155,484L149,483L146,482L146,480L151,474L149,475L146,477L144,477L146,474L146,473L146,471L143,474L140,474L140,472L140,469L141,469L149,467L152,466L153,465L148,465L148,463L149,461L153,459L150,459L146,459L147,456L147,454L151,454L150,453L150,451L151,451L154,453L157,454L156,452L156,451L157,451L159,450L158,450L156,449L154,448L154,446L154,444L156,442L158,443L159,443L158,442L157,440L158,439L163,434L165,438L165,437L165,435L164,434L164,433L165,432L167,431L170,427L173,426L174,427L176,428L175,427L175,426L174,422L178,417L183,413L187,408L189,406L194,404L197,405L198,405L203,401L204,400L206,402L207,402L206,399L207,397L211,395L216,392L219,391L222,389L223,389L223,388L223,386L225,386L224,385L228,383L230,380L231,379L232,378L234,376L235,376L236,376L237,377L237,375L235,374L237,373L239,372L241,373L243,374L241,372L241,371L243,370L244,369L246,372L246,370L246,368L249,366L252,361L253,363L253,365L253,367L253,366L254,364L253,360L257,354L258,353L259,353L260,352L260,351L259,350L260,347L261,343L261,340L263,336L265,330L266,329L269,328L271,328L273,325L276,322L278,318L280,310L281,302L284,296L289,291L293,288L295,287L298,287L301,288L296,289L295,291L295,293L296,295L296,296L299,298L302,299L303,302L304,306L304,310L305,313Z',
    // North Island
    'M309,112L309,113L311,113L312,111L313,109L313,112L314,112L320,114L321,116L322,116L322,115L323,115L325,116L330,118L330,119L330,121L330,122L331,123L332,123L334,122L335,122L336,124L337,125L338,127L339,128L341,132L340,133L340,134L342,138L340,138L337,138L339,141L341,145L342,147L347,154L346,157L346,158L346,160L348,164L346,165L346,169L345,169L345,171L347,171L348,172L349,173L350,171L351,171L353,173L358,175L359,175L360,177L361,180L362,182L363,182L366,182L366,181L366,177L364,171L364,170L364,168L364,166L363,164L363,163L362,162L362,160L363,159L364,161L365,163L369,168L371,167L371,170L373,172L374,174L375,182L377,189L380,192L380,194L378,193L378,194L380,196L382,196L383,196L384,197L392,202L396,203L406,207L409,207L410,207L413,206L416,204L418,201L420,198L422,196L424,195L426,194L427,193L433,193L436,195L439,196L440,197L440,199L438,202L437,206L435,213L435,221L433,224L431,227L429,229L426,230L425,234L425,239L425,241L425,242L426,243L424,246L422,243L421,242L418,241L415,241L412,241L409,242L405,245L404,246L403,247L401,251L400,254L400,257L401,258L405,260L401,268L398,276L396,278L394,281L392,285L389,290L387,293L385,296L383,300L380,305L378,308L376,311L373,314L369,317L363,322L362,323L360,324L358,323L357,321L357,319L356,318L353,317L350,318L349,318L349,317L349,313L350,312L349,311L348,311L348,312L348,313L346,314L344,315L343,314L343,313L344,312L344,311L348,306L352,299L356,291L357,287L358,280L357,278L356,275L352,269L347,266L344,266L341,265L339,262L336,259L331,257L326,255L322,252L322,251L321,249L321,247L322,246L322,244L323,243L329,240L335,238L336,238L337,238L339,236L341,234L342,232L343,226L343,220L345,214L347,210L348,208L347,204L348,202L349,201L350,201L348,197L346,191L345,190L346,188L346,186L345,186L344,184L342,179L342,178L344,178L345,182L346,180L347,179L349,178L350,178L347,174L345,174L344,175L342,175L340,175L339,174L338,172L337,168L337,167L332,160L333,160L337,163L338,162L339,160L338,159L337,157L336,156L336,155L337,153L337,152L335,150L334,150L333,151L334,152L333,152L328,148L326,145L325,142L325,143L325,145L327,149L331,154L331,155L331,156L330,157L329,156L327,152L326,150L313,131L314,128L317,126L317,125L318,124L317,124L316,124L315,125L314,126L312,129L310,128L309,127L309,125L309,124L308,124L306,122L305,120L307,118L307,115L305,111L303,108L299,103L295,98L299,97L303,97L301,100L302,102L304,103L307,108L307,110L308,111L309,112Z',
    // Stewart Island
    'M181,507L181,508L179,507L179,509L181,510L182,511L184,511L184,513L184,514L182,515L178,516L175,518L173,518L170,520L167,521L166,521L166,519L169,517L169,515L169,513L171,512L171,510L173,508L172,504L173,501L177,500L181,507Z',
    // Great Barrier Island
    'M366,153L366,155L364,154L363,153L361,152L361,151L360,149L362,148L362,147L363,148L365,150L366,153Z'
  ];

  function renderMap() {
    var host = document.getElementById('transportMap');
    if (!host) return;
    var site = { x: 346, y: 171 };   // Waiatarua / Auckland
    var port = { x: 372, y: 198 };   // Auckland port (Hauraki Gulf side)
    var welly = { x: 346, y: 313 };  // lower North Island — the "elsewhere in NZ" origin
    var sup1 = { x: 312, y: 150 };   // local supplier (batching plant)
    var sup2 = { x: 382, y: 162 };   // local supplier (brickworks)
    var sea = { x: 58, y: 74 };      // off-map overseas origin

    function ctrl(x1, y1, x2, y2, bow) { bow = (bow == null) ? 0.12 : bow; return { mx: (x1 + x2) / 2 + (y2 - y1) * bow, my: (y1 + y2) / 2 - (x2 - x1) * bow }; }
    function dpath(x1, y1, x2, y2, bow) { var c = ctrl(x1, y1, x2, y2, bow); return 'M' + x1 + ',' + y1 + ' Q' + c.mx.toFixed(0) + ',' + c.my.toFixed(0) + ' ' + x2 + ',' + y2; }
    function route(x1, y1, x2, y2, cls, bow) { return '<path class="tm-route ' + cls + '" d="' + dpath(x1, y1, x2, y2, bow) + '"/>'; }
    function pin(x, y, cls, emoji, size) { return '<g class="tm-pin ' + cls + '"><circle cx="' + x + '" cy="' + y + '" r="' + (size || 13) + '"/><text x="' + x + '" y="' + (y + 1) + '" font-size="' + (size ? size + 2 : 14) + '">' + emoji + '</text></g>'; }

    host.innerHTML =
      '<div class="tm-wrap"><svg class="tm-svg" viewBox="0 0 480 560" preserveAspectRatio="xMidYMid meet" aria-label="How materials travel to the Waiatarua site">' +
      '<rect x="0" y="0" width="480" height="560" rx="16" fill="#e6f0f6"/>' +
      '<text class="tm-sea-lbl" x="58" y="46">OVERSEAS</text>' +
      // land
      LAND.map(function (d) { return '<path class="tm-land" d="' + d + '"/>'; }).join('') +
      '<text class="tm-nz" x="196" y="470">New Zealand</text>' +
      // --- overseas sea lane -> Auckland port ---
      route(sea.x, sea.y, port.x, port.y, 'sea', 0.18) +
      '<g class="tm-ship"><animateMotion dur="7.5s" repeatCount="indefinite" path="' + dpath(sea.x, sea.y, port.x, port.y, 0.18) + '"/><text font-size="20">🚢</text></g>' +
      // --- NZ domestic road (lower North Island up to Auckland) ---
      route(welly.x, welly.y, site.x, site.y, 'road', 0.16) +
      '<g class="tm-truck"><animateMotion dur="6s" repeatCount="indefinite" path="' + dpath(welly.x, welly.y, site.x, site.y, 0.16) + '"/><text font-size="16">🚚</text></g>' +
      // --- local Auckland suppliers (short hops) ---
      route(sup1.x, sup1.y, site.x, site.y, 'local', 0.32) +
      route(sup2.x, sup2.y, site.x, site.y, 'local', -0.32) +
      pin(sup1.x, sup1.y, 'local', '🏭', 12) +
      pin(sup2.x, sup2.y, 'local', '🧱', 12) +
      pin(welly.x, welly.y, 'nz', '🏗️', 12) +
      pin(port.x, port.y, 'port', '⚓', 12) +
      // site
      '<g class="tm-site"><circle cx="' + site.x + '" cy="' + site.y + '" r="19"/><circle class="tm-site-dot" cx="' + site.x + '" cy="' + site.y + '" r="12"/><text class="tm-site-mark" x="' + site.x + '" y="' + (site.y + 1) + '">%</text></g>' +
      '<text class="tm-site-lbl" x="' + site.x + '" y="' + (site.y - 26) + '">Waiatarua, Auckland</text>' +
      '</svg>' +
      '<div class="tm-legend">' +
      '<span class="tm-leg"><i class="tm-sw local"></i>Local Auckland suppliers, short truck trips</span>' +
      '<span class="tm-leg"><i class="tm-sw road"></i>Elsewhere in NZ, longer road, rail or coastal</span>' +
      '<span class="tm-leg"><i class="tm-sw sea"></i>Imported by sea to Auckland port, then truck</span>' +
      '</div></div>' +
      '<p class="tm-note">For Waiatarua, almost every material was sourced locally in Auckland, which is why the transport footprint is low. Heavy, bulky concrete makes up most of the weight, but it only travels across town.</p>';
  }

  // ── Headline numbers ────────────────────────────────────────────────────────
  function renderStats() {
    var host = document.getElementById('transportStats');
    if (!host) return;
    var tiles = [
      { ic: '🌍', v: kg(A.a4Total), u: 'kgCO₂e', l: 'total A4 transport carbon for Building A' },
      { ic: '📏', v: A.perM2, u: 'kgCO₂e/m²', l: 'per square metre of floor area, a small share of the build' },
      { ic: '⚖️', v: kg(A.tonnes), u: 'tonnes', l: 'of material delivered to site' },
      { ic: '⛽', v: '~' + kg(A.dieselL), u: 'litres', l: 'of diesel-equivalent to move it all' }
    ];
    host.innerHTML = '<div class="t-stats">' + tiles.map(function (t) {
      return '<div class="t-stat"><div class="t-stat-ic">' + t.ic + '</div><div class="t-stat-v">' + t.v + ' <small>' + t.u + '</small></div><div class="t-stat-l">' + t.l + '</div></div>';
    }).join('') + '</div>';
  }

  // ── What carries the carbon ─────────────────────────────────────────────────
  function renderBreakdown() {
    var host = document.getElementById('transportBreakdown');
    if (!host) return;
    var max = A.cats[0].kg;
    host.innerHTML =
      '<h3 class="t-bd-title">What carries the transport carbon</h3>' +
      '<div class="t-bd">' + A.cats.map(function (c) {
        var pct = Math.round(c.kg / A.a4Total * 100);
        return '<div class="t-bd-row"><span class="t-bd-name">' + c.name + '</span>' +
          '<span class="t-bd-bar"><span style="width:' + Math.max(2, Math.round(c.kg / max * 100)) + '%;background:' + c.col + '"></span></span>' +
          '<span class="t-bd-val">' + kg(c.kg) + ' kg <small>' + pct + '%</small></span></div>';
      }).join('') + '</div>' +
      '<p class="t-bd-note">Concrete is over nine-tenths of it: it is heavy and there is a lot of it. Pouring it in-situ from a local plant keeps those trips short.</p>';
  }

  function run() { renderMap(); renderStats(); renderBreakdown(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
