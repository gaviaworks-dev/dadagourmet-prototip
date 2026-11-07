/**
 * Revize 5 · madde 43 · geri-bildirimler — kabuk bu adı ROTA ADINDAN türetiyor
 * (`yonetim.geri-bildirimler` → `yonetim-geri-bildirimler.js`). Ortak liste
 * sürücüsü (`/f5/a4-liste.js`) tek dosyada durur; burası onu çağırır.
 *
 * Toplu "Sil" geri alınamaz: ortak sürücü toplu eylemde onay sormuyor, bu
 * yüzden `data-gb-onay` taşıyan düğmenin tıklaması pencere evresinde
 * (sürücünün belge evresindeki dinleyicisinden ÖNCE) onaya bağlanır.
 */
(function () {
  window.addEventListener('click', function (e) {
    var dugme = e.target && e.target.closest && e.target.closest('[data-gb-onay]');
    if (!dugme || dugme.disabled) return;
    if (!document.querySelector('input[data-sec]:checked')) return;
    if (!window.confirm(dugme.getAttribute('data-gb-onay'))) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);

  if (window.__A4_SURUCU__ || document.querySelector('script[data-a4-surucu]')) return;
  var s = document.createElement('script');
  s.src = '/f5/a4-liste.js';
  s.defer = true;
  s.setAttribute('data-a4-surucu', '');
  document.head.appendChild(s);
})();

/**
 * Panel revize G5 · Sunucunun sonucu (karşı önlem `yonetim-log.js`teki KN5'in aynısı). Liste sunucuda
 * süzülür (tür, kaynak, tarih, arama, sekme, sayfa). Kitin adres okuyucusu (`admin-kit.js` §22) şeritte
 * `data-suzgec` denetimi olmayan her parametreyi satır METNİNDE arar — `?kaynak=gorus-bildir`,
 * `?tur=oneri` ("Öneri" yazan satırda geçmez), `?tarih=hafta` — sunucunun süzdüğü satırları gizler,
 * sayacı görünür satırla ezer, boş durumu ve tabloyu kendi sayımıyla açıp kapar. Ölçüldü (8972, 1 Eki):
 * Görüş Bildir 9 satır, sayaç 0. Bu betik kitten önce koşar: sunucunun bastığı hâli okur, kitin işinden
 * sonra geri koyar. Beş durum panosunun hepsi okunur; kit belgedeki İLK şeridi ve tabloyu alır.
 */
(function () {
  'use strict';
  var panolar = document.querySelectorAll('[role="tabpanel"][id^="gb-p"]');
  if (!panolar.length) return;

  var yazili = '.suzgec-sayac b, [data-rol="suzgec-sayisi"]';
  var ilk = [];
  [].forEach.call(panolar, function (pano) {
    pano.querySelectorAll(yazili + ', .suzgec-cubuk .suzgec-temizle, .bos-durum, .tablo-kap, table, tbody tr').forEach(function (el) {
      ilk.push({ el: el, hidden: el.hidden, metin: el.matches(yazili) ? el.textContent : null });
    });
  });

  function sunucuHali() {
    document.querySelectorAll('.suzgec-adres-notu, .suzgec-bos-satiri').forEach(function (el) { el.remove(); });
    ilk.forEach(function (k) {
      k.el.hidden = k.hidden;
      if (k.metin !== null) k.el.textContent = k.metin;
    });
  }

  document.addEventListener('DOMContentLoaded', function () { setTimeout(sunucuHali, 0); });
  window.addEventListener('load', sunucuHali);
})();
