/**
 * admin-taksonomi-form — A1 EKRAN SÜRÜCÜSÜ.
 *
 * Kabuk (`KabukKimligi::ekranBetigi`) bu dosyayı ROTA ADINDAN bulur
 * (`yonetim.taksonomi-form` → `/f5/yonetim-taksonomi-form.js`). Ortak sürücü ayrı dosyada durur ve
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
 * KAYIT BİLDİRİMİ — panel form standardı (Hakkımızda'nın kalıbı,
 * `yonetim-sayfa-form.js` §4): sunucunun sonucu formun `data-bildirim`inde
 * gelir ve kitin toast'ında gösterilir. Önceden "Terim kaydedildi."
 * oturuma yazılıyor ama hiçbir yerde basılmıyordu. Hata yolu ayrı:
 * `.alan-ozet` kutusu. Tür `data-bildirim-tur`da ("Değişiklik yoktu" `bilgi`;
 * Raporlar'ın kalıbı, `yonetim-raporlar.js`).
 */
(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('tfForm');
    var bildirim = form && form.getAttribute('data-bildirim');
    if (bildirim && typeof window.DM_TOAST === 'function') {
      window.DM_TOAST(bildirim, form.getAttribute('data-bildirim-tur') || 'basarili');
    }
  });
}());

/**
 * Y05 · A3b · KATEGORİ FORMUNUN İKİ PANOSU (İçerik · SEO) — Hakkımızda'nın kalıbı
 * (`yonetim-sayfa-form.js` §1–2), yalnız sekmeli formda (`[data-tf-sekme]`).
 *
 * 1 · TEK DİL DURUMU. Kit (K12) her sekme panosuna ayrı bir dil rayı kurar; bir
 *     rayda seçilen dil öteki rayların aynı sekmesine TIKLANARAK yayılır — geçişi
 *     kitin kendi yolu yapar (çıkarken kaydet, girerken yükle).
 * 2 · KAYDETTEN DÖNÜŞ. Açık pano gizli `aktif_sekme` alanına yazılır; sunucu dönüşte
 *     aynı panoyu açar. Geçişi `panel.js` yapar; burada yalnız sonucu okunur.
 */
(function () {
  'use strict';
  var form = document.getElementById('tfForm');
  var sekmeAlani = form && form.querySelector('[data-tf-sekme]');
  if (!sekmeAlani) return;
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

  function sekmeyiYaz() {
    var acik = form.querySelector('[data-form-serit] [role="tab"][aria-selected="true"]');
    if (acik) sekmeAlani.value = acik.getAttribute('data-sekme') || 'icerik';
  }
  form.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-form-serit] [role="tab"]')) setTimeout(sekmeyiYaz, 0);
  });
  form.addEventListener('keyup', function (e) {
    if (e.target.closest && e.target.closest('[data-form-serit]')) setTimeout(sekmeyiYaz, 0);
  });
}());
