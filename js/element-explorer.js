/* Core Element Carbon Summary — interactive 3-panel explorer
 * ------------------------------------------------------------------------------
 * Pick a project (only Waiatarua is live) and a building (1–4, same data for now),
 * then choose a construction element from the left index. The middle panel shows the
 * element's A1–A3 card; the right panel shows where that element sits on the building.
 * Per-building / per-project figures are placeholders until the data is updated.
 */
(function () {
  'use strict';

  var ICON = {
    foundation:
      '<svg viewBox="0 0 48 44" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="18" y="2" width="12" height="14" fill="#e0e0e0" stroke="#555" stroke-width="1.5"/>' +
      '<polygon points="18,16 30,16 36,20 12,20" fill="#d8d8d8" stroke="#555" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<rect x="6" y="20" width="36" height="10" rx="1" fill="#d0d0d0" stroke="#555" stroke-width="1.5"/>' +
      '<line x1="6" y1="24" x2="42" y2="24" stroke="#ff6600" stroke-width="1.5" stroke-dasharray="3,2"/>' +
      '<line x1="0" y1="32" x2="48" y2="32" stroke="#555" stroke-width="2"/>' +
      '<line x1="4" y1="33" x2="8" y2="38" stroke="#999" stroke-width="1"/>' +
      '<line x1="12" y1="33" x2="16" y2="38" stroke="#999" stroke-width="1"/>' +
      '<line x1="21" y1="33" x2="25" y2="38" stroke="#999" stroke-width="1"/>' +
      '<line x1="30" y1="33" x2="34" y2="38" stroke="#999" stroke-width="1"/>' +
      '<line x1="38" y1="33" x2="42" y2="38" stroke="#999" stroke-width="1"/></svg>',
    walls:
      '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="6" y="6" width="36" height="36" rx="1" fill="#e0e0e0" stroke="#555" stroke-width="1.5"/>' +
      '<line x1="6" y1="18" x2="18" y2="6" stroke="#bbb" stroke-width="1"/>' +
      '<line x1="6" y1="30" x2="30" y2="6" stroke="#bbb" stroke-width="1"/>' +
      '<line x1="6" y1="42" x2="42" y2="6" stroke="#bbb" stroke-width="1"/>' +
      '<line x1="18" y1="42" x2="42" y2="18" stroke="#bbb" stroke-width="1"/>' +
      '<line x1="30" y1="42" x2="42" y2="30" stroke="#bbb" stroke-width="1"/>' +
      '<circle cx="13" cy="13" r="3" fill="#ff6600"/><circle cx="24" cy="13" r="3" fill="#ff6600"/><circle cx="35" cy="13" r="3" fill="#ff6600"/>' +
      '<circle cx="13" cy="35" r="3" fill="#ff6600"/><circle cx="24" cy="35" r="3" fill="#ff6600"/><circle cx="35" cy="35" r="3" fill="#ff6600"/>' +
      '<rect x="6" y="6" width="36" height="36" rx="1" fill="none" stroke="#555" stroke-width="1.5"/></svg>',
    floors:
      '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="4" y="4" width="10" height="14" fill="#d8d8d8" stroke="#555" stroke-width="1.5"/>' +
      '<rect x="34" y="4" width="10" height="14" fill="#d8d8d8" stroke="#555" stroke-width="1.5"/>' +
      '<rect x="4" y="18" width="40" height="12" rx="1" fill="#e0e0e0" stroke="#555" stroke-width="1.5"/>' +
      '<line x1="6" y1="22" x2="42" y2="22" stroke="#ff6600" stroke-width="1.5" stroke-dasharray="4,2"/>' +
      '<line x1="6" y1="26" x2="42" y2="26" stroke="#ff6600" stroke-width="1.5" stroke-dasharray="4,2"/>' +
      '<rect x="4" y="30" width="10" height="14" fill="#d8d8d8" stroke="#555" stroke-width="1.5"/>' +
      '<rect x="34" y="30" width="10" height="14" fill="#d8d8d8" stroke="#555" stroke-width="1.5"/></svg>',
    roof:
      '<svg viewBox="0 0 48 46" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<polygon points="24,3 45,27 3,27" fill="#e0e0e0" stroke="#555" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<line x1="13" y1="20" x2="35" y2="20" stroke="#555" stroke-width="1.5"/>' +
      '<circle cx="13" cy="20" r="2.5" fill="#ff6600"/><circle cx="35" cy="20" r="2.5" fill="#ff6600"/><circle cx="24" cy="3" r="2.5" fill="#555"/>' +
      '<rect x="3" y="27" width="9" height="13" fill="#d8d8d8" stroke="#555" stroke-width="1.5"/>' +
      '<rect x="36" y="27" width="9" height="13" fill="#d8d8d8" stroke="#555" stroke-width="1.5"/></svg>',
    windows:
      '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="4" y="5" width="40" height="4" rx="1" fill="#c8c8c8" stroke="#555" stroke-width="1.5"/>' +
      '<rect x="6" y="9" width="36" height="30" rx="1" fill="#cce8f4" stroke="#444" stroke-width="2"/>' +
      '<line x1="24" y1="9" x2="24" y2="39" stroke="#444" stroke-width="2"/>' +
      '<line x1="6" y1="24" x2="42" y2="24" stroke="#444" stroke-width="2"/>' +
      '<line x1="9" y1="12" x2="13" y2="12" stroke="#8fd0ef" stroke-width="1.5"/>' +
      '<line x1="9" y1="15" x2="15" y2="15" stroke="#8fd0ef" stroke-width="1.5"/>' +
      '<line x1="27" y1="12" x2="31" y2="12" stroke="#8fd0ef" stroke-width="1.5"/>' +
      '<line x1="27" y1="15" x2="33" y2="15" stroke="#8fd0ef" stroke-width="1.5"/>' +
      '<rect x="4" y="39" width="40" height="4" rx="1" fill="#c8c8c8" stroke="#555" stroke-width="1.5"/></svg>',
    cladding:
      '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="4" y="4" width="40" height="40" rx="1" fill="#c8a882"/>' +
      '<rect x="4" y="4" width="16" height="7" rx="0.5" fill="#c07040" stroke="#c8a882" stroke-width="1.5"/>' +
      '<rect x="20" y="4" width="16" height="7" rx="0.5" fill="#b86030" stroke="#c8a882" stroke-width="1.5"/>' +
      '<rect x="36" y="4" width="8" height="7" rx="0.5" fill="#c07040" stroke="#c8a882" stroke-width="1.5"/>' +
      '<rect x="4" y="11" width="8" height="7" rx="0.5" fill="#b86030" stroke="#c8a882" stroke-width="1.5"/>' +
      '<rect x="12" y="11" width="16" height="7" rx="0.5" fill="#c07040" stroke="#c8a882" stroke-width="1.5"/>' +
      '<rect x="28" y="11" width="16" height="7" rx="0.5" fill="#b86030" stroke="#c8a882" stroke-width="1.5"/>' +
      '<rect x="4" y="18" width="16" height="7" rx="0.5" fill="#c07040" stroke="#c8a882" stroke-width="1.5"/>' +
      '<rect x="20" y="18" width="16" height="7" rx="0.5" fill="#b86030" stroke="#c8a882" stroke-width="1.5"/>' +
      '<rect x="36" y="18" width="8" height="7" rx="0.5" fill="#c07040" stroke="#c8a882" stroke-width="1.5"/>' +
      '<rect x="4" y="25" width="8" height="7" rx="0.5" fill="#b86030" stroke="#c8a882" stroke-width="1.5"/>' +
      '<rect x="12" y="25" width="16" height="7" rx="0.5" fill="#c07040" stroke="#c8a882" stroke-width="1.5"/>' +
      '<rect x="28" y="25" width="16" height="7" rx="0.5" fill="#b86030" stroke="#c8a882" stroke-width="1.5"/>' +
      '<rect x="4" y="32" width="16" height="7" rx="0.5" fill="#c07040" stroke="#c8a882" stroke-width="1.5"/>' +
      '<rect x="20" y="32" width="16" height="7" rx="0.5" fill="#b86030" stroke="#c8a882" stroke-width="1.5"/>' +
      '<rect x="36" y="32" width="8" height="7" rx="0.5" fill="#c07040" stroke="#c8a882" stroke-width="1.5"/>' +
      '<rect x="4" y="39" width="8" height="5" rx="0.5" fill="#b86030" stroke="#c8a882" stroke-width="1.5"/>' +
      '<rect x="12" y="39" width="16" height="5" rx="0.5" fill="#c07040" stroke="#c8a882" stroke-width="1.5"/>' +
      '<rect x="28" y="39" width="16" height="5" rx="0.5" fill="#b86030" stroke="#c8a882" stroke-width="1.5"/>' +
      '<rect x="4" y="4" width="40" height="40" rx="1" fill="none" stroke="#888" stroke-width="1"/></svg>'
  };

  var ELEMENTS = [
    { key: 'foundation', name: 'Foundation', icon: ICON.foundation, a13: 85, basis: 'per m² GFA', intensity: '~12 kgCO2e / apartment', img: 'assets/images/elements/foundation.png' },
    { key: 'walls', name: 'Concrete Structural Walls', icon: ICON.walls, a13: 140, basis: 'per m² GFA', intensity: '~20 kgCO2e / apartment', img: 'assets/images/elements/structural-walls.png' },
    { key: 'floors', name: 'Suspended Concrete Floors', icon: ICON.floors, a13: 120, basis: 'per m² GFA · 7 levels', intensity: '~18 kgCO2e / floor / apartment', img: 'assets/images/elements/structural-floors.png' },
    { key: 'roof', name: 'Roof (Concrete + Timber + Steel)', icon: ICON.roof, a13: 95, basis: 'per m² GFA', intensity: '~14 kgCO2e / apartment', img: 'assets/images/elements/roof.png' },
    { key: 'windows', name: 'Windows & Glazing', icon: ICON.windows, a13: 55, basis: 'per m² ext. wall area', intensity: '~35% of external wall', img: 'assets/images/elements/windows.png' },
    { key: 'cladding', name: 'External Cladding', icon: ICON.cladding, a13: 45, basis: 'per m² ext. wall area', intensity: '~65% of external wall', img: 'assets/images/elements/cladding.png' }
  ];

  var PROJECTS = [
    { key: 'waiatarua', name: 'Waiatarua', live: true },
    { key: 'reiputa', name: 'Reiputa', live: false },
    { key: 'lakeroad', name: 'Lake Road', live: false },
    { key: 'morningside', name: 'Morningside Dr', live: false }
  ];

  var state = { el: 0, building: 1, project: 'waiatarua' };
  function $(id) { return document.getElementById(id); }

  function renderProjects() {
    $('eeProjects').innerHTML = PROJECTS.map(function (p) {
      var cls = 'ee-pill' + (p.key === state.project ? ' active' : '') + (p.live ? '' : ' proj-example');
      return '<button type="button" class="' + cls + '"' +
        (p.live ? '' : ' title="Example only, pending assessment"') +
        ' onclick="eeSelectProject(\'' + p.key + '\')">' + p.name + '</button>';
    }).join('');
  }
  function isExampleProject() {
    var p = PROJECTS.filter(function (x) { return x.key === state.project; })[0];
    return !p || !p.live;
  }
  function applyExampleState() {
    var ex = isExampleProject();
    var card = $('eeCard'), img = $('eeImage'), banner = $('eeExampleBanner');
    if (card) card.classList.toggle('sl-is-example', ex);
    if (img) img.classList.toggle('sl-is-example', ex);
    if (banner) banner.innerHTML = ex ? (window.slExampleBannerHTML ? window.slExampleBannerHTML() : '') : '';
  }
  function renderBuildings() {
    var h = '';
    for (var i = 1; i <= 4; i++) {
      h += '<button type="button" class="ee-pill' + (i === state.building ? ' active' : '') + '" onclick="eeSelectBuilding(' + i + ')">Building ' + i + '</button>';
    }
    $('eeBuildings').innerHTML = h;
  }
  function renderIndex() {
    $('eeIndex').innerHTML = ELEMENTS.map(function (e, i) {
      return '<button type="button" class="ee-index-item' + (i === state.el ? ' active' : '') + '" onclick="eeSelectEl(' + i + ')">' +
        '<span class="ee-index-ic">' + e.icon + '</span><span class="ee-index-name">' + e.name + '</span></button>';
    }).join('');
  }
  function renderCard() {
    var e = ELEMENTS[state.el];
    $('eeCard').innerHTML =
      '<div class="element-card ee-card">' +
      '<div class="element-icon">' + e.icon + '</div>' +
      '<h3>' + e.name + '</h3>' +
      '<div class="carbon-values"><div class="carbon-item"><span>A1-A3:</span><strong>' + e.a13 + ' kgCO2e/m²</strong></div></div>' +
      '<div class="element-basis">' + e.basis + '</div>' +
      '<div class="element-intensity">' + e.intensity + '</div>' +
      '</div>';
  }
  function renderImage() {
    var e = ELEMENTS[state.el];
    $('eeImage').innerHTML = '<img src="' + e.img + '" alt="' + e.name + ' shown in context on the building">';
    $('eeImageCap').textContent = e.name + ' — highlighted on the building model (same reference model for all buildings for now).';
  }
  function renderAll() { renderIndex(); renderCard(); renderImage(); applyExampleState(); }

  window.eeSelectEl = function (i) { state.el = i; renderAll(); };
  window.eeSelectBuilding = function (n) { state.building = n; renderBuildings(); /* figures identical across buildings until data is updated */ };
  window.eeSelectProject = function (k) {
    var p = PROJECTS.filter(function (x) { return x.key === k; })[0];
    if (!p) return;                 // Waiatarua live; others selectable but greyed + flagged
    state.project = k; renderProjects(); applyExampleState();
  };

  function run() {
    if (!$('eeIndex')) return;
    renderProjects(); renderBuildings(); renderAll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
