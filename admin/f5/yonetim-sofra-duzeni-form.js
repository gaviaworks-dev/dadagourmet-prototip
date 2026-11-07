/* A3 · KÖPRÜ — kabuk betiği ROTA ADINDAN türetiyor
   (`KabukKimligi::ekranBetigi()`), yani her form ekranının kendi dosyası
   olmak zorunda. Davranışın kendisi tek yerde: `form-hata-kurtarma.js`.

   🔴 ÖNCEKİ DURUM: bu dokuz dosyanın dokuzu da 31 satırlık sürücüyü BİREBİR
   KOPYALIYORDU (ölçüldü: md5 dokuzunda da a588813a…) ve asıl kaynak
   `a3-form.js`i hiçbir şey yüklemiyordu — kabuk yalnız `<rota-adi>.js`
   enjekte ediyor. Düzeltilen bir kusur sekiz kopyada yaşamaya devam ederdi.
   `yonetim-video-kurgu.js` bu dokuza DAHİL DEĞİL: onun kendi sürücüsü var
   (sıra kaydetme) ve o ekranda `.alan-hata` kutusu yok. */
(function () {
  var s = document.createElement('script');
  s.src = '/f5/form-hata-kurtarma.js';
  s.async = false;
  document.head.appendChild(s);
})();

/* KAYIT BİLDİRİMİ — panel form standardı (Hakkımızda'nın kalıbı,
   `yonetim-sayfa-form.js` §4): sunucunun sonucu formun `data-bildirim`inde
   gelir ve kitin toast'ında gösterilir. "Sofra düzeni kaydedildi." oturuma
   yazılıyor ama hiçbir yerde basılmıyordu. Hata yolu ayrı: formun üstündeki
   `.alan-ozet` kutusu. */
document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('chForm');
  var bildirim = form && form.getAttribute('data-bildirim');
  if (bildirim && typeof window.DM_TOAST === 'function') window.DM_TOAST(bildirim, form.getAttribute('data-bildirim-tur') || 'basarili'); // "Değişiklik yoktu" `bilgi`
});
