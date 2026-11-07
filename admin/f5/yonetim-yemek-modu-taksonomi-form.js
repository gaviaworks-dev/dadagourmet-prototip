/**
 * admin-taksonomi-form · YEMEK MODU — A1 EKRAN SÜRÜCÜSÜ (Y05 · A5 · K2).
 *
 * Kabuk (`KabukKimligi::ekranBetigi`) sürücüyü ROTA ADINDAN bulur
 * (`yonetim.yemek-modu-taksonomi-form` → bu dosya). Ekran taksonominin ortak formudur. Üç iş:
 * ortak sürücü, kayıt bildirimi ve iki dil rayının tek dil durumu. Görsel alanını ortak bileşen
 * kendi betiğiyle kurar.
 */
(function () {
  'use strict';
  if (window.__A1_ORTAK_KURULDU || document.querySelector('script[data-a1-ortak]')) return;
  var s = document.createElement('script');
  s.src = '/f5/a1-ortak.js';
  s.setAttribute('data-a1-ortak', '');
  document.head.appendChild(s);
}());

/* KAYIT BİLDİRİMİ — panel form standardı: sunucunun sonucu formun `data-bildirim`inde gelir
   ve kitin toast'ında gösterilir (`yonetim-taksonomi-form.js` ile aynı kalıp). */
(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('tfForm');
    var bildirim = form && form.getAttribute('data-bildirim');
    if (bildirim && typeof window.DM_TOAST === 'function') window.DM_TOAST(bildirim, 'basarili');
  });
}());

/**
 * TEK DİL DURUMU — Hakkımızda'nın kalıbı (`yonetim-sayfa-form.js` §1, kategori formunda
 * `yonetim-taksonomi-form.js`). Kit (K12) sekme panosu olmayan formda her bölüme ayrı bir dil
 * rayı kurar: burada ad "Temel bilgiler"de, açıklama "Açıklama"da, iki ray. Bir rayda seçilen dil
 * öteki rayın aynı sekmesine TIKLANARAK yayılır — geçişi kitin kendi yolu yapar (çıkarken
 * kaydet, girerken yükle); yoksa ad İngilizce, açıklama Türkçe yazılıyor olabilirdi.
 */
(function () {
  'use strict';
  var form = document.getElementById('tfForm');
  if (!form) return;
  var yayiliyor = false;

  form.addEventListener('click', function (e) {
    var dil = e.target.closest ? e.target.closest('[data-dil-sekme]') : null;
    if (!dil || yayiliyor) return;
    var kod = dil.getAttribute('data-dil-sekme');
    yayiliyor = true;
    try {
      [].forEach.call(form.querySelectorAll('.dil-sekmeler'), function (ray) {
        if (ray.contains(dil)) return;
        var es = ray.querySelector('[data-dil-sekme="' + kod + '"]');
        if (es && es.getAttribute('aria-selected') !== 'true') es.click();
      });
    } finally {
      yayiliyor = false;
    }
  });
}());
