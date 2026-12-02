/* Embodied Carbon — Structural Comparison view.
 * Toggles with the Core Element explorer. Lists the five methodology results for
 * Building A (cost / upfront carbon / weight) and drives the shared 3D model
 * viewer (model-viewer.js) once the converted SketchUp models are in place.
 * Figures are from the Ascot structural comparative analysis (to be confirmed).
 */
(function () {
  'use strict';

  // Building A, five structural methodologies. file -> assets/models/struct-*.json
  var METHODS = [
    { key: 'stackcell', name: 'StackCell', sub: 'In-situ StackCell', live: true,
      cost: 7.62, carbon: 2670, weight: 7987, file: 'assets/models/struct-stackcell.json',
      note: 'the most affordable build at the lowest carbon in its feasible class' },
    { key: 'insitu', name: 'In-situ concrete', sub: 'Conventional cast in place',
      cost: 8.22, carbon: 2728, weight: 7987, file: 'assets/models/struct-insitu.json' },
    { key: 'precast', name: 'Precast concrete', sub: 'Factory-cast panels',
      cost: 7.44, carbon: 3237, weight: 8282, file: 'assets/models/struct-precast.json' },
    { key: 'steel', name: 'Structural steel', sub: 'Steel frame',
      cost: 8.33, carbon: 2883, weight: 7118, file: 'assets/models/struct-steel.json' },
    { key: 'clt', name: 'CLT', sub: 'Mass timber (cross-laminated)',
      cost: 9.37, carbon: 2029, weight: 4694, biogenic: -1069, file: 'assets/models/struct-clt.json' }
  ];
  window.STRUCT_METHODS = METHODS;  // model-viewer reads this to build its 'structural' project
  var sel = 0;

  function fmtCost(c) { return '$' + c.toFixed(2) + 'M'; }

  function renderList() {
    var host = document.getElementById('structList');
    if (!host) return;
    host.innerHTML = METHODS.map(function (m, i) {
      return '<button type="button" class="struct-card' + (i === sel ? ' active' : '') + (m.live ? ' is-live' : '') + '" onclick="structSelect(' + i + ')">' +
        '<div class="struct-card-head"><span class="struct-card-name">' + m.name +
        (m.live ? ' <span class="struct-live">Simplicity</span>' : '') + '</span>' +
        '<span class="struct-card-sub">' + m.sub + '</span></div>' +
        '<div class="struct-card-stats">' +
        '<div class="scs"><span>Cost</span><strong>' + fmtCost(m.cost) + '</strong></div>' +
        '<div class="scs"><span>Carbon</span><strong>' + m.carbon.toLocaleString() + ' tCO&#8322;e</strong></div>' +
        '<div class="scs"><span>Weight</span><strong>' + m.weight.toLocaleString() + ' t</strong></div>' +
        '</div></button>';
    }).join('');
  }

  window.structSelect = function (i) {
    sel = i; renderList();
    var m = METHODS[i];
    var cap = document.getElementById('structViewerCap');
    if (cap) cap.textContent = m.name + (m.note ? ' — ' + m.note : '') + '  ·  drag to orbit, scroll to zoom';
    if (window.SimplicityModelViewer && window.SimplicityModelViewer.load) {
      window.SimplicityModelViewer.load('structural', i);
    }
  };

  var structInit = false;
  window.ceShow = function (which) {
    var isCore = which === 'core';
    var core = document.getElementById('coreElementView');
    var struct = document.getElementById('structuralView');
    var tc = document.getElementById('ceTogCore'), ts = document.getElementById('ceTogStruct');
    if (core) core.style.display = isCore ? '' : 'none';
    if (struct) struct.style.display = isCore ? 'none' : '';
    if (tc) { tc.classList.toggle('active', isCore); tc.setAttribute('aria-selected', String(isCore)); }
    if (ts) { ts.classList.toggle('active', !isCore); ts.setAttribute('aria-selected', String(!isCore)); }
    if (!isCore) {
      if (!structInit) { structInit = true; renderList(); window.structSelect(0); }
      if (window.SimplicityModelViewer && window.SimplicityModelViewer.resize) setTimeout(window.SimplicityModelViewer.resize, 60);
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderList);
  else renderList();
})();
