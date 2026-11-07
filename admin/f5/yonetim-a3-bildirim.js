/* A3 listelerinin işlem bildirimi (`parcalar.yonetim.a3-bildirim`): sonucu ya da hatayı kitin tostunda
   gösterir. Kalıp `yonetim-bilgi-liste.js` §8. Betik kitten önce koşar; `DM_TOAST` DOMContentLoaded'da hazırdır. */
(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    var m = document.querySelector('meta[name="a3-bildirim"]');
    if (!m || typeof window.DM_TOAST !== 'function') return;
    var b;
    try { b = JSON.parse(m.getAttribute('content') || '{}'); } catch (h) { return; }
    if (b.hata) window.DM_TOAST(b.hata, 'hata');
    if (b.basari) window.DM_TOAST(b.basari, b.tur || 'basarili');
  });
}());
