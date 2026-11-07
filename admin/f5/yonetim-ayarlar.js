/**
 * admin-ayarlar — ekran sürücüsü. Kabuk (`KabukKimligi::ekranBetigi`) bu dosyayı ROTA ADINDAN
 * bulur (`yonetim.ayarlar` → `/f5/yonetim-ayarlar.js`).
 *
 * Form düzeni kalıbında (`<x-yonetim.form-duzeni>`) form gerçek POST'tur; Kaydet `type=submit`.
 * Eski sekiz kartlı ekranın `data-a1-gonder` düğmeleri kalktığı için ortak A1 sürücüsü
 * (`a1-ortak.js`) artık yüklenmiyor. İki iş:
 *   · kayıt sonucu formun `data-bildirim`inde gelir ve kitin bildirimiyle gösterilir; türü
 *     `data-bildirim-tur`da ("Değişiklik yoktu" `bilgi`, başarı değil; Taksonomi formunun kalıbı);
 *   · gönderimde açık sekme gizli `aktif_sekme` alanına yazılır, kayıttan sonra aynı sekme açılır
 *     (sekme tıklamayla da ok tuşlarıyla da değişir; seçili olan gönderim anında okunur).
 */
(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('ayForm');
    if (!form) return;
    var bildirim = form.getAttribute('data-bildirim');
    if (bildirim && typeof window.DM_TOAST === 'function') window.DM_TOAST(bildirim, form.getAttribute('data-bildirim-tur') || 'basarili');

    form.addEventListener('submit', function () {
      var acik = form.querySelector('[data-form-serit] [role="tab"][aria-selected="true"]');
      var alan = form.querySelector('[data-ay-aktif-sekme]');
      if (acik && alan) alan.value = acik.getAttribute('data-ay-sekme') || '';
    });
  });
}());
