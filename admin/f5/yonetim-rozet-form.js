/**
 * Rozet formu — kabuk bu adı ROTA ADINDAN türetiyor
 * (`yonetim.rozet-form` → `yonetim-rozet-form.js`).
 *
 * Form düzeni kalıbında (`<x-yonetim.form-duzeni>`) form gerçek POST'tur; Kaydet
 * düğmesi `type=submit`. Üç iş:
 *   · ortak A4 sürücüsü (`a4-liste.js`) — yalnız "Kaydı sil"in Sil düğmesi için
 *     (`data-a4-gonder`, kendi ucu) — ve `form-hata-kurtarma.js`: kit düzenleme
 *     kipinde formun içindeki gerçek alan hatalarını da siliyor, `data-form-hata`
 *     damgalı kutuları o geri açar;
 *   · kayıt sonucu: formun `data-bildirim`i kitin bildirimiyle gösterilir;
 *   · "Üyenin gördüğü" kartı yazılanı izler (ad, cümle, puan, ikon).
 */
(function () {
  if (!(window.__A4_SURUCU__ || document.querySelector('script[data-a4-surucu]'))) {
    var s = document.createElement('script');
    s.src = '/f5/a4-liste.js';
    s.defer = true;
    s.setAttribute('data-a4-surucu', '');
    document.head.appendChild(s);
  }
  var h = document.createElement('script');
  h.src = '/f5/form-hata-kurtarma.js';
  h.async = false;
  document.head.appendChild(h);
})();

(function () {
  'use strict';
  function metin(id, deger, bos) {
    var el = document.getElementById(id);
    if (el) el.textContent = (deger || '').trim() || bos;
  }
  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('rfForm');
    if (!form) return;
    var bildirim = form.getAttribute('data-bildirim');
    if (bildirim && typeof window.DM_TOAST === 'function') window.DM_TOAST(bildirim, form.getAttribute('data-bildirim-tur') || 'basarili'); // "değişmedi" `bilgi`

    form.addEventListener('input', function (e) {
      var t = e.target;
      if (t.id === 'rfAd') metin('rfOnzAd', t.value, 'Yeni rozet');
      if (t.id === 'rfNasil') metin('rfOnzNasil', t.value, 'Nasıl kazanılacağı henüz yazılmadı.');
      if (t.id === 'rfPuan') metin('rfOnzPuan', t.value, '0');
    });
    /* Kit ikon seçicisi değeri `<select>`e yazıp `change` yayıyor; değer
       `fa-star` ya da `fa-solid fa-star` biçiminde gelebilir. */
    form.addEventListener('change', function (e) {
      if (e.target.id !== 'rfIkon') return;
      var v = (e.target.value || '').trim();
      var ico = document.getElementById('rfOnzIco');
      if (!ico || !v) return;
      ico.className = /^fa-(solid|regular|brands)\s/.test(v) ? v : 'fa-solid ' + (v.indexOf('fa-') === 0 ? v : 'fa-' + v);
    });
  });
}());
