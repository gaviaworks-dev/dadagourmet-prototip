/**
 * A4 · log — kabuk bu adı ROTA ADINDAN türetiyor (`yonetim.sss-konu-form` →
 * `yonetim-sss-konu-form.js`). Ortak sürücü tek dosyada durur; burası yalnız onu çağırır.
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
 * Konu formu · sunucunun bildirimi (panel form standardı, form düzeni kalıbı): kayıt sonucu formun
 * `data-bildirim`inde gelir ve kitin bildirimiyle söylenir; önce kartın içindeki `p.alan-ozet`te yazıyordu.
 * Doğrulama hatası kalıbın özetinde ve alanın altında.
 */
(function () {
  'use strict';
  window.addEventListener('load', function () {
    var form = document.getElementById('kfForm');
    var metin = form ? form.getAttribute('data-bildirim') : '';
    if (metin && typeof window.DM_TOAST === 'function') window.DM_TOAST(metin, form.getAttribute('data-bildirim-tur') || 'basarili'); // "Değişiklik yoktu" `bilgi`
  });
})();
