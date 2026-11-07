/**
 * A4 · log — kabuk bu adı ROTA ADINDAN türetiyor (`yonetim.log` →
 * `yonetim-log.js`). Ortak sürücü tek dosyada durur; burası yalnız onu çağırır.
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
 * KN5 · Sunucunun sonucu. Liste sunucuda süzülür (işlem, kişi, arama, sayfa). Kitin adres
 * okuyucusu (`admin-kit.js` §22) şeritte `data-suzgec` denetimi olmayan her parametreyi satır
 * METNİNDE arar — `?islem=olusturdu` "Oluşturdu" yazan satırda geçmez — sonra "…süzgeciyle
 * açıldı" notunu düşürür, sayacı görünür satırla ezer, ilk boş durumu ve tabloyu kendi sayımıyla
 * açıp kapar. Çip süzgecini (`gastro-ek-d.js`) yüzeylerdeki `data-suzgec-disi` dışarıda bırakır.
 * Bu betik kitten önce koşar: sunucunun bastığı hâli okur, kitin işinden sonra geri koyar.
 */
(function () {
  'use strict';
  var liste = document.getElementById('lgListe');
  if (!liste) return;

  var yazili = '.suzgec-sayac b, [data-rol="suzgec-sayisi"]';
  var ilk = [].map.call(
    liste.querySelectorAll(yazili + ', .suzgec-cubuk .suzgec-temizle, .bos-durum, .tablo-kap, #lgTablo'),
    function (el) { return { el: el, hidden: el.hidden, metin: el.matches(yazili) ? el.textContent : null }; }
  );

  function sunucuHali() {
    document.querySelectorAll('.suzgec-adres-notu, .suzgec-bos-satiri').forEach(function (el) { el.remove(); });
    var govde = document.getElementById('lgGovde');
    if (govde) [].forEach.call(govde.rows, function (tr) { tr.hidden = false; });
    ilk.forEach(function (k) {
      k.el.hidden = k.hidden;
      if (k.metin !== null) k.el.textContent = k.metin;
    });
  }

  document.addEventListener('DOMContentLoaded', function () { setTimeout(sunucuHali, 0); });
  window.addEventListener('load', sunucuHali);
})();
