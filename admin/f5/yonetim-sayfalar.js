/**
 * admin-sayfalar — A1 EKRAN SÜRÜCÜSÜ.
 *
 * Kabuk (`KabukKimligi::ekranBetigi`) bu dosyayı ROTA ADINDAN bulur
 * (`yonetim.sayfalar` → `/f5/yonetim-sayfalar.js`). Ortak sürücü ayrı dosyada durur ve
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
