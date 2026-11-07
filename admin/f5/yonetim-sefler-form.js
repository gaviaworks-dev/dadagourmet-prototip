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

/* Kayıt bildirimi: sunucunun sonucu ("Şef künyesi kaydedildi.") formun `data-bildirim`inde gelir ve kitin
   tostunda gösterilir (`yonetim-yemek-modu-form.js`in kalıbı). */
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('anForm');
    var bildirim = form && form.getAttribute('data-bildirim');
    if (bildirim && typeof window.DM_TOAST === 'function') window.DM_TOAST(bildirim, form.getAttribute('data-bildirim-tur') || 'basarili');
  });
})();

/* G9 · uzmanlık: sunucunun alan hatası kapalı bir sekmedeyse ("Uzmanlık") o sekme açılır. Önceden form yalnız
   "1 alan düzeltilmeli" diyordu; hatalı alan görünmeyen panodaydı ve kullanıcı neyi düzelteceğini bulamıyordu.
   Sekmeyi kanonun kendi düğmesi değiştirir (tıklama); `form-hata-kurtarma.js`ten SONRA koşar. */
(function () {
  function hataliSekmeyiAc() {
    var hata = document.querySelector('#anForm [data-form-panel] .alan-hata[data-form-hata]');
    var pano = hata && hata.closest('[data-form-panel]');
    if (!pano || !pano.hidden) return;
    var sekme = document.querySelector('#anForm .form-sekme[data-panel="' + pano.getAttribute('data-form-panel') + '"]');
    if (sekme) sekme.click();
  }
  document.addEventListener('DOMContentLoaded', function () { setTimeout(hataliSekmeyiAc, 0); });
})();

/* Lead kararı 41.3: salt okunur kipte (düzenleme izni yok, form `data-salt-okunur`) başlık "… — düzenle" değil
   "… — görüntüle" der (karar 1'in "düzenle → görüntüle" kalıbı). Başlığı kitin `formDoldur`u DOMContentLoaded'da
   yazar ve bu betik kitten ÖNCE yüklenir; bu yüzden başlık yazıldığı anda düzeltilir. */
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('anForm');
    var h1 = document.querySelector('.panel-bas h1');
    if (!form || !h1 || !form.hasAttribute('data-salt-okunur')) return;
    var duzelt = function () {
      if (/ — düzenle$/.test(h1.textContent)) h1.textContent = h1.textContent.replace(/ — düzenle$/, ' — görüntüle');
    };
    duzelt();
    new MutationObserver(duzelt).observe(h1, { childList: true, characterData: true, subtree: true });
  });
})();
