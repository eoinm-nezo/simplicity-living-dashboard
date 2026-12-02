/* Project lock — Waiatarua is the one live, substantiated project.
 * Reiputa, Lake Road and Morningside Drive remain visible and selectable, but
 * their figures are placeholders: shown greyed and flagged "example only,
 * pending assessment". Every project toggle in the app defaults to Waiatarua.
 * Shared helpers used by each page's selectors and charts.
 */
(function () {
  'use strict';

  window.SL_LIVE_PROJECT = 'Waiatarua';

  // True only for the live project (matches "Waiatarua" / "Waiatarua Ascot" etc.)
  window.slIsLiveProject = function (nameOrKey) {
    if (!nameOrKey) return false;
    return String(nameOrKey).trim().toLowerCase().indexOf('waiatarua') === 0;
  };

  // The "example only" flag, placed ABOVE a greyed data region (never inside it,
  // so the badge itself stays coloured).
  window.slExampleBannerHTML = function () {
    return '<span class="sl-example-banner">Example data only ' +
      '<span class="lite">&middot; pending assessment</span></span>';
  };

  // A quieter note for comparison charts that always mix all four projects.
  window.slChartNoteHTML = function () {
    return '<span class="sl-chart-note">Only Waiatarua is substantiated. ' +
      'Other projects are example figures, pending assessment.</span>';
  };

  // Grey used for non-live series on comparison charts.
  window.SL_GREY = '#c4c9d0';
  window.SL_GREY_SOFT = '#dfe3e8';
})();
