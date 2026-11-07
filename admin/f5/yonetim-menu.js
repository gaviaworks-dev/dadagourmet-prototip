/**
 * admin-menu — A1 EKRAN SÜRÜCÜSÜ.
 *
 * Kabuk (`KabukKimligi::ekranBetigi`) bu dosyayı ROTA ADINDAN bulur
 * (`yonetim.menu` → `/f5/yonetim-menu.js`). Ortak sürücü ayrı dosyada durur ve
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

/**
 * SIRA — tutamaktan sürükle-bırak, kanon kitinin L10 kalıbıyla (Taksonomi'nin kalıbı).
 *
 * Kit L10'u yalnız bir `satir-ekle` düğmesinin bildirdiği listeye kendiliğinden bağlar; bu
 * ekranda öğe eklenmez, `satir-ekle` yok. Her liste (üst menü ve her açılır menü) kitin kendi
 * kurulum yüzeyiyle (`DM_TEKRAR_KUR`) bağlanır: kart `.tekrar-satiri` olur, tutamak sürüklenir,
 * ↑/↓ ve tıklama taşır. Kit kart yalnız kendi listesinde yer değiştirir. Kit sunucuya yazmaz;
 * kalıcı kayıt "Menüyü kaydet" formundadır (kartların `sira[]` girdileri DOM sırasıyla gider).
 * `DOMContentLoaded` bütün ertelenmiş betiklerden, yani kitten sonra gelir.
 */
(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    if (typeof window.DM_TEKRAR_KUR !== 'function') return;
    document.querySelectorAll('[data-mn-liste]').forEach(function (liste) { window.DM_TEKRAR_KUR(liste); });
  });
}());
