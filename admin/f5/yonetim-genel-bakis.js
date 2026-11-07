/**
 * admin-genel-bakis — A1 EKRAN SÜRÜCÜSÜ.
 *
 * Kabuk (`KabukKimligi::ekranBetigi`) bu dosyayı ROTA ADINDAN bulur
 * (`yonetim.genel-bakis` → `/f5/yonetim-genel-bakis.js`). Ortak sürücü ayrı dosyada durur ve
 * buradan çağrılır: 11 ekranın aynı davranışı 11 kez kopyalanmaz.
 *
 * Eşzamansız yükleme güvenli — ölçüldü: `admin-kit.js`in click
 * dinleyicilerinin hiçbiri yakalama evresinde değil, bu yüzden ortak
 * sürücünün kayıt ANI tıklama önceliğini değiştirmiyor.
 */
(function () {
  'use strict';
  if (window.__A1_ORTAK_KURULDU || document.querySelector('script[data-a1-ortak]')) return;
  var s = document.createElement('script');
  s.src = '/f5/a1-ortak.js';
  s.setAttribute('data-a1-ortak', '');
  document.head.appendChild(s);
}());

/* Tarih aralığı bir görünüm ayarıdır, liste süzgeci değil (lead kararı 45).
   Kitin adres okuyucusu `?aralik=`i şeritte denetimi olmayan süzgeç sayıp
   sayfadaki ilk tabloyu (Log kayıtları) metinde süzüyor: satırları gizliyor,
   tabloyu kapatıp "Kütükte işlem yok"u açıyor, şeritteki aralık adının yerine
   görünür satır sayısını yazıyor ve "…süzgeciyle açıldı" notunu düşürüyor.
   Kit koştuktan sonra not kalkar; satırlar, boş durumlar, aralık adı, süzgeç
   sayısı ve Temizle sunucunun bastığı gibi kalır (Üyeler'in `sunucuHali`
   kalıbı). Betik ertelenmiş ve kitten önce: DOM burada sunucunun DOM'u. */
(function () {
  'use strict';
  var cubuk = document.querySelector('.suzgec-cubuk');
  if (!cubuk) return;

  var aralikAdi = cubuk.querySelector('.suzgec-sayac b');
  var suzgecSayisi = cubuk.querySelector('[data-rol="suzgec-sayisi"]');
  var temizle = cubuk.querySelector('.suzgec-temizle');
  var ilk = {
    aralikAdi: aralikAdi ? aralikAdi.textContent : null,
    suzgecSayisi: suzgecSayisi ? suzgecSayisi.textContent : null,
    temizle: temizle ? temizle.hidden : null,
    gizli: [],
  };
  [].forEach.call(document.querySelectorAll('main .kart table'), function (tablo) {
    var kart = tablo.closest('.kart');
    [tablo].concat([].slice.call(tablo.querySelectorAll('tbody > tr')), [].slice.call(kart.querySelectorAll('.bos-durum')))
      .forEach(function (el) { ilk.gizli.push([el, el.hidden]); });
  });

  function sunucuHali() {
    document.querySelectorAll('.suzgec-adres-notu, .suzgec-bos-satiri').forEach(function (el) { el.remove(); });
    ilk.gizli.forEach(function (k) { k[0].hidden = k[1]; });
    if (aralikAdi) aralikAdi.textContent = ilk.aralikAdi;
    if (suzgecSayisi) suzgecSayisi.textContent = ilk.suzgecSayisi;
    if (temizle) temizle.hidden = ilk.temizle;
  }

  document.addEventListener('DOMContentLoaded', function () { setTimeout(sunucuHali, 0); });
  window.addEventListener('load', sunucuHali);
}());
