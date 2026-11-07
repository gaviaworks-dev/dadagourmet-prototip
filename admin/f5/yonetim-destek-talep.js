/**
 * A4 · destek-talep — kabuk bu adı ROTA ADINDAN türetiyor
 * (`yonetim.destek-talep` → `yonetim-destek-talep.js`), bu yüzden dosya adı kulvar
 * öneki taşıyamaz. Ortak sürücü tek dosyada durur; burası yalnız onu çağırır
 * ve `__A4_SURUCU__` bayrağı ikinci kez kurulmasını engeller.
 */
(function () {
  if (window.__A4_SURUCU__ || document.querySelector('script[data-a4-surucu]')) return;
  var s = document.createElement('script');
  s.src = '/f5/a4-liste.js';
  s.defer = true;
  s.setAttribute('data-a4-surucu', '');
  document.head.appendChild(s);
})();

/**
 * Talep detayı — yanıt, durum ve atama gerçek formlarla gider (`@csrf`, POST,
 * yönlendirme). Betik yalnız iki şey yapar: kaydın sonucunu kitin tostunda
 * gösterir ve durum seçildikçe o kuyruğun açıklamasını seçicinin altına yazar.
 */
(function () {
  'use strict';
  var kap = document.getElementById('dtVeri');
  if (!kap) return;

  var durum = document.getElementById('dtDurum');
  var yardim = document.querySelector('#dtDurumYardim span');
  if (durum && yardim) {
    durum.addEventListener('change', function () {
      var secili = durum.options[durum.selectedIndex];
      yardim.textContent = secili ? (secili.getAttribute('data-aciklama') || '') : '';
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var metin = kap.getAttribute('data-bildirim');
    if (metin && typeof window.DM_TOAST === 'function') window.DM_TOAST(metin, kap.getAttribute('data-bildirim-tur') || 'basarili'); // "değişmedi" `bilgi`
  });
})();
