/**
 * A4 · log — kabuk bu adı ROTA ADINDAN türetiyor (`yonetim.sss-form` →
 * `yonetim-sss-form.js`). Ortak sürücü tek dosyada durur; burası yalnız onu çağırır.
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
 * Soru formu gerçek formla gider (`#sfForm`, POST). Cevabın zengin metin
 * editörü (TinyMCE) değeri kendi yüzeyinde tutar; gönderimden önce metin
 * alanına yazılır — `a4-liste.js`in "TinyMCE'nin değeri `textarea.value`da
 * değil" dersinin gerçek form karşılığı.
 */
(function () {
  'use strict';
  var form = document.getElementById('sfForm');
  if (!form) return;
  form.addEventListener('submit', function () {
    try { if (window.tinymce && window.tinymce.triggerSave) window.tinymce.triggerSave(); } catch (e) {}
  });
})();

/**
 * Soru formu · sunucunun bildirimi (panel form standardı, form düzeni kalıbı): kayıt sonucu formun
 * `data-bildirim`inde gelir ("Soru kaydedildi." ya da "Değişiklik yoktu…") ve kitin bildirimiyle söylenir;
 * önce kartın içindeki özet kutusunda yazıyordu. Doğrulama hatası kalıbın özetinde ve alanın altında.
 */
(function () {
  'use strict';
  window.addEventListener('load', function () {
    var form = document.getElementById('sfForm');
    var metin = form ? form.getAttribute('data-bildirim') : '';
    if (metin && typeof window.DM_TOAST === 'function') window.DM_TOAST(metin, form.getAttribute('data-bildirim-tur') || 'basarili'); // "Değişiklik yoktu" `bilgi`
  });
})();
