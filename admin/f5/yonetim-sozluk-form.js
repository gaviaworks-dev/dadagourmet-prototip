/**
 * admin-sozluk-form · KAYIT BİLDİRİMİ (panel form standardı) — kabuk bu dosyayı ROTA ADINDAN bulur
 * (`yonetim.sozluk-form` → `/f5/yonetim-sozluk-form.js`) ve kitten ÖNCE koşar.
 * Sunucunun sonucu formun `data-bildirim`inde gelir ("Terim kaydedildi." ya da "Değişiklik yoktu; kayıt aynı
 * kaldı.") ve kitin bildirimiyle söylenir. Bu sürücü yokken sonuç hiç görünmüyordu. Çağrı koşulsuz
 * `DOMContentLoaded`a bağlı: sürücü koşarken `DM_TOAST` henüz yok (kurallar dosyası, "Kayıt bildirimi").
 * Tür `data-bildirim-tur`da ("Değişiklik yoktu" `bilgi`; Raporlar'ın kalıbı).
 */
(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('sfForm');
    var metin = form ? form.getAttribute('data-bildirim') : '';
    if (metin && typeof window.DM_TOAST === 'function') window.DM_TOAST(metin, form.getAttribute('data-bildirim-tur') || 'basarili');
  });
})();
