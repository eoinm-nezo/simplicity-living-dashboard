/* Simplicity Living — Getting Around / Route Finder
 * ------------------------------------------------------------------------------
 * A real Auckland map (Leaflet + CARTO light tiles, no API key) with real
 * road-following routes fetched live from the free OSRM routing service, drawn in
 * Simplicity orange. Pick a project, a mode and a destination; the route is drawn
 * along the actual roads (straight-line fallback if routing is unavailable).
 *
 * This is the interim map until Google Maps is wired in. To move to Google later,
 * swap the tile layer + the fetchRoute() call; the data and panel stay the same.
 */
(function () {
  'use strict';

  var MODES = [
    { id: 'walk',  label: 'Walk',             emoji: '🚶', colour: '#1f9d55' },
    { id: 'drive', label: 'Drive',            emoji: '🚗', colour: '#ff6600' },
    { id: 'pt',    label: 'Public transport', emoji: '🚌', colour: '#9C27B0' }
  ];
  var CAT = {
    local: '🛒', shopping: '🛍️', city: '🏙️',
    hospital: '🏥', airport: '✈️', park: '🌳',
    transport: '🚉', beach: '🏖️'
  };

  // ll = [lat, lng]. Times in minutes (curated, indicative). Route geometry is
  // fetched live from OSRM so the line follows the real roads.
  var PROJECTS = [
    { key: 'waiatarua', name: 'Waiatarua', place: 'Ascot Avenue, Remuera', ll: [-36.8855, 174.8000],
      dests: [
        { name: 'Remuera village shops', cat: 'local',    ll: [-36.8725, 174.7995], km: 1.3, walk: 16,   drive: 5,  pt: 9 },
        { name: 'Newmarket centre',       cat: 'shopping', ll: [-36.8695, 174.7770], km: 3.2, walk: 40,   drive: 11, pt: 16 },
        { name: 'Auckland City Hospital', cat: 'hospital', ll: [-36.8607, 174.7698], km: 6.0, walk: null, drive: 16, pt: 28 },
        { name: 'City Centre (CBD)',      cat: 'city',     ll: [-36.8445, 174.7675], km: 8.0, walk: null, drive: 20, pt: 34 },
        { name: 'Cornwall Park',          cat: 'park',     ll: [-36.8960, 174.7855], km: 2.5, walk: 30,   drive: 8,  pt: 18 },
        { name: 'Auckland Airport',       cat: 'airport',  ll: [-37.0082, 174.7850], km: 17.0,walk: null, drive: 24, pt: 52 }
      ] },
    { key: 'reiputa', name: 'Reiputa', place: 'Mt Wellington', ll: [-36.9050, 174.8450],
      dests: [
        { name: 'Mt Wellington shops',    cat: 'local',     ll: [-36.9070, 174.8430], km: 1.0, walk: 12,   drive: 4,  pt: 8 },
        { name: 'Sylvia Park & train',    cat: 'shopping',  ll: [-36.9170, 174.8415], km: 2.5, walk: 30,   drive: 7,  pt: 14 },
        { name: 'Panmure transport hub',  cat: 'transport', ll: [-36.8985, 174.8560], km: 2.0, walk: 25,   drive: 6,  pt: 10 },
        { name: 'Auckland City Hospital', cat: 'hospital',  ll: [-36.8607, 174.7698], km: 8.0, walk: null, drive: 18, pt: 35 },
        { name: 'City Centre (CBD)',      cat: 'city',      ll: [-36.8445, 174.7675], km: 10.0,walk: null, drive: 22, pt: 32 },
        { name: 'Auckland Airport',       cat: 'airport',   ll: [-37.0082, 174.7850], km: 12.0,walk: null, drive: 18, pt: 40 }
      ] },
    { key: 'lakeroad', name: 'Lake Road', place: 'Northcote', ll: [-36.8030, 174.7470],
      dests: [
        { name: 'Northcote shops',         cat: 'local',     ll: [-36.8095, 174.7290], km: 1.5, walk: 18,   drive: 5,  pt: 10 },
        { name: 'Akoranga busway',         cat: 'transport', ll: [-36.7960, 174.7640], km: 2.0, walk: 24,   drive: 5,  pt: 8 },
        { name: 'Takapuna beach & centre', cat: 'beach',     ll: [-36.7870, 174.7725], km: 3.5, walk: 42,   drive: 9,  pt: 20 },
        { name: 'North Shore Hospital',    cat: 'hospital',  ll: [-36.7800, 174.7560], km: 4.0, walk: null, drive: 10, pt: 22 },
        { name: 'City Centre (CBD)',       cat: 'city',      ll: [-36.8445, 174.7675], km: 7.0, walk: null, drive: 18, pt: 30 },
        { name: 'Auckland Airport',        cat: 'airport',   ll: [-37.0082, 174.7850], km: 25.0,walk: null, drive: 35, pt: 70 }
      ] },
    { key: 'morningside', name: 'Morningside Drive', place: 'Morningside', ll: [-36.8780, 174.7350],
      dests: [
        { name: 'Morningside station',    cat: 'transport', ll: [-36.8785, 174.7355], km: 0.6, walk: 8,    drive: 3,  pt: 5 },
        { name: 'St Lukes centre',        cat: 'shopping',  ll: [-36.8840, 174.7300], km: 1.2, walk: 15,   drive: 5,  pt: 9 },
        { name: 'Western Springs park',   cat: 'park',      ll: [-36.8665, 174.7230], km: 2.0, walk: 25,   drive: 7,  pt: 16 },
        { name: 'Auckland City Hospital', cat: 'hospital',  ll: [-36.8607, 174.7698], km: 4.0, walk: null, drive: 12, pt: 22 },
        { name: 'City Centre (CBD)',      cat: 'city',      ll: [-36.8445, 174.7675], km: 5.0, walk: null, drive: 14, pt: 18 },
        { name: 'Auckland Airport',       cat: 'airport',   ll: [-37.0082, 174.7850], km: 16.0,walk: null, drive: 22, pt: 48 }
      ] }
  ];

  var state = { proj: 0, mode: 'drive', dest: 0 };
  var map, markerLayer, routeLine, reqToken = 0;

  function fmt(min) { if (min == null) return '—'; if (min < 60) return min + ' min'; var h = Math.floor(min / 60), m = min % 60; return h + 'h' + (m ? ' ' + m : ''); }
  function modeObj(id) { for (var i = 0; i < MODES.length; i++) if (MODES[i].id === id) return MODES[i]; return MODES[0]; }
  function cur() { return PROJECTS[state.proj]; }

  // ── Panels (re-rendered on interaction) ─────────────────────────────────────
  function isExampleProj(p) { return !(window.slIsLiveProject ? window.slIsLiveProject(p.key) : false); }
  function renderProjects() {
    document.getElementById('gaProjects').innerHTML = PROJECTS.map(function (p, i) {
      return '<button type="button" class="ga-proj' + (i === state.proj ? ' active' : '') + (isExampleProj(p) ? ' proj-example' : '') + '" onclick="gaSelectProject(' + i + ')">' +
        p.name + '<small>' + p.place + '</small></button>';
    }).join('');
  }
  function applyGaExample() {
    var ex = isExampleProj(cur());
    var lay = document.getElementById('gaLayout'), ban = document.getElementById('gaExample');
    if (lay) lay.classList.toggle('sl-is-example', ex);
    if (ban) ban.innerHTML = ex && window.slExampleBannerHTML ? window.slExampleBannerHTML() : '';
  }
  function renderPanel() {
    var p = cur(), on = false; // Google search hook (disabled until a key is added)
    var modes = '<div class="ga-modes">' + MODES.map(function (m) {
      return '<button type="button" class="ga-mode' + (m.id === state.mode ? ' active' : '') + '" onclick="gaSelectMode(\'' + m.id + '\')">' +
        '<span class="ga-mode-em">' + m.emoji + '</span>' + m.label + '</button>';
    }).join('') + '</div>';
    var search = '<div class="ga-search"><span class="ga-search-ic">🔍</span>' +
      '<input type="text" class="ga-search-in" placeholder="Search any address (available once a Google Maps key is added)" disabled></div>';
    var dests = '<div class="ga-dests">' + p.dests.map(function (d, i) {
      var times = MODES.map(function (m) { return '<span class="ga-t' + (m.id === state.mode ? ' on' : '') + '">' + m.emoji + ' ' + fmt(d[m.id]) + '</span>'; }).join('');
      return '<button type="button" class="ga-dest' + (i === state.dest ? ' active' : '') + '" onclick="gaSelectDest(' + i + ')">' +
        '<span class="ga-dest-ic">' + (CAT[d.cat] || '📍') + '</span>' +
        '<span class="ga-dest-main"><span class="ga-dest-name">' + d.name + '</span><span class="ga-dest-km">' + d.km + ' km away</span></span>' +
        '<span class="ga-dest-times">' + times + '</span></button>';
    }).join('') + '</div>';
    document.getElementById('gaPanel').innerHTML = modes + search + dests;
  }

  // ── Map ─────────────────────────────────────────────────────────────────────
  function homeIcon() { return L.divIcon({ className: '', html: '<div class="ga-mk ga-mk-home">%</div>', iconSize: [34, 34], iconAnchor: [17, 17] }); }
  function destIcon(d, sel) { return L.divIcon({ className: '', html: '<div class="ga-mk ga-mk-dest' + (sel ? ' sel' : '') + '">' + (CAT[d.cat] || '📍') + '</div>', iconSize: [30, 30], iconAnchor: [15, 15] }); }

  function initMap() {
    if (typeof L === 'undefined') { document.getElementById('gaMap').innerHTML = '<p class="ga-map-fail">The map could not load (needs an internet connection).</p>'; return; }
    map = L.map('gaMap', { scrollWheelZoom: false, zoomControl: true, attributionControl: true }).setView([-36.88, 174.79], 11);
    // Esri Light Gray Canvas — clean, minimal light basemap, keyless (no API key).
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri', maxZoom: 16
    }).addTo(map);
    // Place and road labels on top (kept subtle).
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 16, opacity: 0.9
    }).addTo(map);
    markerLayer = L.layerGroup().addTo(map);
  }

  function drawMarkers() {
    if (!map) return;
    markerLayer.clearLayers();
    var p = cur();
    L.marker(p.ll, { icon: homeIcon(), zIndexOffset: 1000, title: p.name }).addTo(markerLayer);
    p.dests.forEach(function (d, i) {
      var mk = L.marker(d.ll, { icon: destIcon(d, i === state.dest), title: d.name }).addTo(markerLayer);
      mk.on('click', function () { window.gaSelectDest(i); });
    });
  }

  async function fetchRoute(from, to) {
    // OSRM public demo (car profile, keyless). [lat,lng] -> URL wants lng,lat.
    var url = 'https://router.project-osrm.org/route/v1/driving/' + from[1] + ',' + from[0] + ';' + to[1] + ',' + to[0] + '?overview=full&geometries=geojson';
    var r = await fetch(url);
    if (!r.ok) throw new Error('route http ' + r.status);
    var j = await r.json();
    if (!j.routes || !j.routes.length) throw new Error('no route');
    return j.routes[0].geometry.coordinates.map(function (c) { return [c[1], c[0]]; });
  }

  async function drawRoute() {
    if (!map) return;
    var p = cur(), d = p.dests[state.dest], m = modeObj(state.mode);
    var token = ++reqToken;
    if (routeLine) { map.removeLayer(routeLine); routeLine = null; }
    // straight-line placeholder while the real route loads / as a fallback
    var line = L.polyline([p.ll, d.ll], { color: m.colour, weight: 4, opacity: 0.55, dashArray: '6 8' }).addTo(map);
    routeLine = line;
    map.fitBounds(L.latLngBounds([p.ll, d.ll]).pad(0.35), { maxZoom: 15 });
    try {
      var coords = await fetchRoute(p.ll, d.ll);
      if (token !== reqToken) return;        // a newer selection superseded this one
      if (routeLine) map.removeLayer(routeLine);
      routeLine = L.polyline(coords, { color: m.colour, weight: 6, opacity: 0.95, lineJoin: 'round', lineCap: 'round' }).addTo(map);
      map.fitBounds(routeLine.getBounds().pad(0.2), { maxZoom: 15 });
    } catch (e) { /* keep the straight-line fallback */ }
  }

  function updateMap(recenter) {
    drawMarkers();
    drawRoute();
  }

  // ── Shell + interactions ────────────────────────────────────────────────────
  function buildShell() {
    var host = document.getElementById('routeFinder');
    if (!host) return;
    host.className = 'ga-finder';
    host.innerHTML =
      '<div class="ga-projects" id="gaProjects"></div>' +
      '<div id="gaExample" style="margin:0 0 1rem;"></div>' +
      '<div class="ga-layout" id="gaLayout">' +
      '<div class="ga-panel" id="gaPanel"></div>' +
      '<div class="ga-mapwrap"><div id="gaMap" class="ga-map"></div>' +
      '<p class="ga-map-note">Real Auckland map, routes follow the roads. Times are indicative; add a Google Maps key for live, door-to-door routing and address search.</p>' +
      '</div></div>';
  }

  window.gaSelectProject = function (i) { state.proj = i; state.dest = 0; renderProjects(); renderPanel(); applyGaExample(); updateMap(true); };
  window.gaSelectMode = function (id) { state.mode = id; renderPanel(); drawRoute(); };
  window.gaSelectDest = function (i) { state.dest = i; renderPanel(); drawMarkers(); drawRoute(); };

  function run() {
    buildShell();
    renderProjects();
    renderPanel();
    applyGaExample();
    initMap();
    // Leaflet needs a tick to size the container correctly.
    setTimeout(function () { if (map) map.invalidateSize(); updateMap(true); }, 60);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
