(function () {
  var m = document.querySelector('meta[name="dada-panel-dilleri"]');
  if (!m) return;
  try {
    var d = JSON.parse(m.getAttribute('content'));
    if (Array.isArray(d) && d.length) window.DM_DILLER = d;
  } catch (e) {}
})();
