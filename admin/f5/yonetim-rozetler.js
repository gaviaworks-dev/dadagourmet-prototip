/**
 * Rozetler ve Kademeler — kabuk bu adı ROTA ADINDAN türetiyor
 * (`yonetim.rozetler` → `yonetim-rozetler.js`).
 *
 * İki iş: ortak A4 sürücüsünü (`a4-liste.js`) çağırmak ve sunucunun kayıt
 * sonucunu kitin bildirimiyle göstermek. Sonuç `#rzSayfa`nın
 * `data-bildirim`inde gelir (panel form standardının kalıbı); eskiden üç
 * kayıt ucu da sonucu yalnız oturuma yazıyordu ve ekran hiçbir şey demiyordu.
 */
(function () {
  if (window.__A4_SURUCU__ || document.querySelector('script[data-a4-surucu]')) return;
  var s = document.createElement('script');
  s.src = '/f5/a4-liste.js';
  s.defer = true;
  s.setAttribute('data-a4-surucu', '');
  document.head.appendChild(s);
})();

(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    var kap = document.getElementById('rzSayfa');
    var bildirim = kap && kap.getAttribute('data-bildirim');
    if (bildirim && typeof window.DM_TOAST === 'function') window.DM_TOAST(bildirim, kap.getAttribute('data-bildirim-tur') || 'basarili'); // "değişmedi" `bilgi`
  });
}());
