/**
 * Ölçü Birimleri · dönüşüm formu — ekran sürücüsü (KN2 · marka PDF 06).
 *
 * Kabuk dosyayı rota adından bulur (`yonetim.olcu-birimleri-form` → bu dosya). Önceden A2'nin
 * ortak form sürücüsünü (`a2-form.js`) yükleyen bir köprüydü; form artık kendi ucunda ve sade.
 * Üç iş: kanonun düzenleme kipi sunucunun hata kutularını kapattığı için ortak kurtarma betiği
 * (`form-hata-kurtarma.js`), kayıt bildirimi (panel form standardı: `data-bildirim` + kitin
 * toast'ı) ve "Dönüşümü sil"in onayı.
 * ⚠ Herkese açık dosya: yönetim ucu yazılmaz, adresler markup'tan okunur.
 */
(function () {
  var s = document.createElement('script');
  s.src = '/f5/form-hata-kurtarma.js';
  s.async = false;
  document.head.appendChild(s);
})();

document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('tfForm');
  var bildirim = form && form.getAttribute('data-bildirim');
  if (bildirim && typeof window.DM_TOAST === 'function') window.DM_TOAST(bildirim, form.getAttribute('data-bildirim-tur') || 'basarili'); // "Değişiklik yoktu" `bilgi`
  /* Malzeme niteliklerinin hata satırları kendi damgasını taşır (`data-a2-hata-alani`); kanonun düzenleme kipi
     onları da kapatıyor. Kitten sonra (sıfır gecikme) yeniden açılır. */
  setTimeout(function () {
    document.querySelectorAll('[data-a2-hata-alani]').forEach(function (e) {
      e.classList.add('goster');
      e.hidden = false;
    });
  }, 0);
});

/* Dönüşümü kaldırma onayı: düğme formun gönderme düğmesidir (`formaction` kaldırma ucunu taşır);
   onay gelince form o düğmeyle gönderilir. Malzemenin kendisi silinmez. */
document.addEventListener('click', function (e) {
  var d = e.target.closest ? e.target.closest('button[data-olcu-sil]') : null;
  if (!d || !d.form) return;
  e.preventDefault();
  e.stopPropagation();
  var gonder = function () {
    if (typeof d.form.requestSubmit === 'function') d.form.requestSubmit(d);
    else { d.removeAttribute('data-olcu-sil'); d.click(); }
  };
  if (typeof window.DM_ONAY !== 'function') return gonder();
  window.DM_ONAY('Dönüşüm silinsin mi?',
    '“' + d.getAttribute('data-olcu-sil') + '” ölçü tablosundan çıkarılacak: ölçüleri silinir ve sitedeki tabloda görünmez. ' +
    'Malzemenin kendisi ve tariflerdeki kullanımı kalır.', 'Sil', function (evet) {
      if (evet) gonder();
    });
}, true);
