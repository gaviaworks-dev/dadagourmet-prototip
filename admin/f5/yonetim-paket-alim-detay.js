/**
 * A4 · log — kabuk bu adı ROTA ADINDAN türetiyor (`yonetim.paket-alim-detay` →
 * `yonetim-paket-alim-detay.js`). Ortak sürücü tek dosyada durur; burası yalnız onu çağırır.
 */
(function () {
  if (window.__A4_SURUCU__ || document.querySelector('script[data-a4-surucu]')) return;
  var s = document.createElement('script');
  s.src = '/f5/a4-liste.js';
  s.defer = true;
  s.setAttribute('data-a4-surucu', '');
  document.head.appendChild(s);
})();
