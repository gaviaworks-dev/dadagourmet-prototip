/**
 * Yayın planı formu — kabuk bu adı ROTA ADINDAN türetiyor
 * (`yonetim.gorev-form` → `yonetim-gorev-form.js`).
 *
 * Form düzeni kalıbında (`<x-yonetim.form-duzeni>`) form gerçek POST'tur; önizleme ve onay
 * sunucuda hesaplanır. Bu betik yalnız kolaylık sağlar, betik olmadan da form çalışır:
 *   · ortak A4 sürücüsü (`a4-liste.js`) — planın "Planı iptal et" düğmesi (`data-a4-gonder`,
 *     kitin onay penceresi);
 *   · süzgeç (`#gfSuzgec`, GET): tür ya da açılır liste değişince liste yeniden süzülür;
 *     tür değişince kategori ve yazar sıfırlanır (öbür türün değerleri burada geçmez);
 *   · "tümünü seç" kutusu ve yan karttaki seçili sayısı.
 */
(function () {
  if (!(window.__A4_SURUCU__ || document.querySelector('script[data-a4-surucu]'))) {
    var s = document.createElement('script');
    s.src = '/f5/a4-liste.js';
    s.defer = true;
    s.setAttribute('data-a4-surucu', '');
    document.head.appendChild(s);
  }
})();

(function () {
  'use strict';

  var suzgec = document.getElementById('gfSuzgec');
  if (suzgec) {
    document.addEventListener('change', function (e) {
      var g = e.target;
      if (!g || !g.hasAttribute || !g.hasAttribute('data-suzgec-gonder')) return;
      if (g.name === 'tur') {
        ['gfKategori', 'gfYazar'].forEach(function (id) {
          var s = document.getElementById(id);
          if (s) s.value = '';
        });
      }
      if (suzgec.requestSubmit) suzgec.requestSubmit(); else suzgec.submit();
    });
  }

  var hepsi = document.getElementById('gfHepsi');
  var sayi = document.getElementById('gfSeciliSayi');
  function kutular() {
    return [].slice.call(document.querySelectorAll('input[data-plan-secim]:not(:disabled)'));
  }
  function say() {
    var k = kutular();
    var secili = k.filter(function (x) { return x.checked; }).length;
    if (sayi) sayi.textContent = String(secili);
    if (hepsi) {
      hepsi.checked = k.length > 0 && secili === k.length;
      hepsi.indeterminate = secili > 0 && secili < k.length;
    }
  }
  if (hepsi) {
    hepsi.addEventListener('change', function () {
      kutular().forEach(function (x) { x.checked = hepsi.checked; });
      say();
    });
  }
  document.addEventListener('change', function (e) {
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-plan-secim')) say();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', say); else say();

  /* İşlem sonucu formun `data-bildirim`inde gelir, türü `data-bildirim-tur`da ("Değişiklik yoktu" bilgi,
     başarı değil; Raporlar'ın kalıbı). f5 sürücüsü kitten önce koşar; `DM_TOAST` o anda yoktur, çağrı
     koşulsuz `DOMContentLoaded`a bağlanır (panel kayıt bildirimi kuralı). */
  document.addEventListener('DOMContentLoaded', function () {
    var f = document.getElementById('gfForm');
    var metin = f && f.getAttribute('data-bildirim');
    if (metin && typeof window.DM_TOAST === 'function') window.DM_TOAST(metin, f.getAttribute('data-bildirim-tur') || 'basarili');
  });
})();
