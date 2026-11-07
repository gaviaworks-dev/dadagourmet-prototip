/* A3 · KÖPRÜ — kabuk betiği ROTA ADINDAN türetiyor
   (`KabukKimligi::ekranBetigi()`), yani her form ekranının kendi dosyası
   olmak zorunda. Form hata kurtarma davranışı tek yerde: `form-hata-kurtarma.js`.

   🔴 ÖNCEKİ DURUM: bu dokuz dosyanın dokuzu da 31 satırlık sürücüyü BİREBİR
   KOPYALIYORDU (ölçüldü: md5 dokuzunda da a588813a…) ve asıl kaynak
   `a3-form.js`i hiçbir şey yüklemiyordu — kabuk yalnız `<rota-adi>.js`
   enjekte ediyor. Düzeltilen bir kusur sekiz kopyada yaşamaya devam ederdi.

   ─────────────────────────────────────────────────────────────────────────
   SERİ KAPAĞI (F6·B24; KN2c'de ortak görsel alanına geçti). Bu ekranın yuvası
   zaten doluydu; kapak davranışı ikinci bir dosyaya konamazdı (`ekranBetigi()`
   rota adından TEK dosya türetir). Bu yüzden aynı dosyada, köprünün ALTINDA.

   Seçim ve kırpma ortak görsel alanının (`parcalar/yonetim/gorsel-alani` ·
   `f5/yonetim-gorsel-alani.js`): tıkla → dosya seç → K21 kırpma; kırpılan dosya
   alanın kendi girdisine (`#sfKapak`) yazılır. Bu betik yalnız yüklemeyi yapar.

   🔴 TAŞIYICI DEĞİŞMEDİ. Sunucu (`VideoSerisiKaydetIstegi`) `kapak` alanında
   yalnız `medya:{id}` kabul eder ve onu `GirisDersiMedyaServisi::kapakCoz()`
   ile işlem içinde yeniden çözer (durum · tür · klasör · uzantı↔MIME ·
   realpath kaçış · getimagesize · kanonik URL). Dosya forma gitmez: Kaydet'e
   basılınca girdide yeni dosya varsa önce seri kapağı yükleme ucuna gider,
   dönen `medya:{id}` gizli `kapak` alanına yazılır, girdi boşalır ve form AYNI
   düğmeyle yeniden gönderilir (gerçek form gönderimi). Yeni dosya yoksa gizli
   alan olduğu gibi gider; sunucu boş değerle eski biçimli kapağı silmez.
   Önce yükleme seçimde yapılıyordu: kaydedilmeyen her seçim kütüphanede bir
   kayıt bırakıyordu.

   🔴 SESSİZ BAŞARISIZLIK YOK. Yükleme hata verirse form GÖNDERİLMEZ ve gizli
   alan DEĞİŞMEZ; sebep görselin altındaki satırda (`role="alert"`) yazar.
   Çarpı yeni seçimi bırakınca gizli alan da açılıştaki değerine döner: yüklenmiş
   ama bırakılmış bir kapak "görsel değişmedi" yazarken kaydedilemez.

   🔴 SUNUCU SON SÖZÜ SÖYLER. Buradaki hiçbir denetim güvenlik denetimi değildir. */
(function () {
  'use strict';

  var s = document.createElement('script');
  s.src = '/f5/form-hata-kurtarma.js';
  s.async = false;
  document.head.appendChild(s);

  var form = document.getElementById('sfForm');
  var girdi = document.getElementById('sfKapak');
  var gizli = document.getElementById('sfKapakAlan');
  var depo = document.getElementById('seri-kapak-verisi');
  var kutu = girdi && girdi.closest('[data-gorsel-alani]');
  if (!form || !girdi || !gizli || !depo || !kutu) return;

  var veri;
  try { veri = JSON.parse(depo.textContent); } catch (e) { veri = null; }
  if (!veri || typeof veri !== 'object' || typeof veri.yukleme !== 'string') return;

  var BASVURU = /^medya:[1-9][0-9]*$/;
  var ilkDeger = gizli.value;
  var yukleniyor = false;

  /* Görselin altındaki satır (ortak alanın `[data-gorsel-durum]`u); hata kitin hata rengiyle. */
  function bildir(metin, hataMi) {
    var p = kutu.querySelector('[data-gorsel-durum]');
    if (!p) return;
    p.textContent = metin || '';
    p.hidden = !metin;
    p.classList.toggle('hata', !!hataMi);
    p.setAttribute('role', hataMi ? 'alert' : 'status');
  }

  function jeton() {
    var m = document.querySelector('meta[name="csrf-token"]');
    if (m && m.getAttribute('content')) return m.getAttribute('content');
    var t = form.querySelector('input[name="_token"]');

    return t ? t.value : '';
  }

  /* Çarpı: ortak alan tıklamayı belgenin yakalama evresinde durdurur; pencere evresi ondan önce koşar. */
  window.addEventListener('click', function (olay) {
    var t = olay.target instanceof Element ? olay.target : null;
    if (t && kutu.contains(t) && t.closest('[data-gorsel-sil]')) gizli.value = ilkDeger;
  }, true);

  /* Belgenin yakalama evresi; kitin gönderim dinleyicileri dosya yüklendikten sonraki ikinci gönderimde koşar.
     Bu betik ortak alanınkinden ÖNCE yüklenir (kabuk rota betiğini başa koyuyor): kırpma perdesi açıkken hiçbir
     şey yapmaz, gönderimi ortak alanın dinleyicisi durdurur. */
  document.addEventListener('submit', function (olay) {
    if (olay.target !== form || document.querySelector('.kirpma-perde')) return;
    var dosya = girdi.files && girdi.files[0];
    if (!dosya && !yukleniyor) return;
    olay.preventDefault();
    olay.stopImmediatePropagation();
    if (yukleniyor) return;
    yukleniyor = true;
    var dugme = olay.submitter && olay.submitter.form === form ? olay.submitter : null;
    var govde = new FormData();
    govde.append('dosya', dosya);
    kutu.setAttribute('aria-busy', 'true');
    bildir('Kapak yükleniyor…', false);

    fetch(veri.yukleme, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'X-CSRF-TOKEN': jeton(), Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      body: govde,
    })
      .then(function (y) {
        return y.json().then(function (j) { return { ok: y.ok, kod: y.status, veri: j }; },
          function () { return { ok: false, kod: y.status, veri: null }; });
      })
      .then(function (c) {
        if (!c.ok || !c.veri || !BASVURU.test(String(c.veri.deger || ''))) {
          var mesaj = c.veri && c.veri.message ? c.veri.message : 'Kapak yüklenemedi.';
          if (c.kod === 429) mesaj = 'Çok sık denendi; biraz bekleyip yeniden dene.';
          bildir(mesaj + ' Seri kaydedilmedi.', true);

          return false;
        }
        gizli.value = c.veri.deger;
        girdi.value = '';
        bildir('Kapak yüklendi; seri kaydediliyor…', false);

        return true;
      }, function () {
        bildir('Kapak yüklenemedi (ağ hatası). Seri kaydedilmedi.', true);

        return false;
      })
      .then(function (tamam) {
        yukleniyor = false;
        kutu.setAttribute('aria-busy', 'false');
        if (!tamam) return;
        if (typeof form.requestSubmit === 'function') form.requestSubmit(dugme || undefined);
        else form.submit();
      });
  }, true);
})();

/* KAYIT BİLDİRİMİ — panel form standardı: sunucunun sonucu formun `data-bildirim`inde gelir
   ve kitin toast'ında gösterilir (`yonetim-ansiklopedi-kategori-form.js` ile aynı kalıp). */
(function () {
  'use strict';
  function bildir() {
    var form = document.getElementById('sfForm');
    var bildirim = form && form.getAttribute('data-bildirim');
    if (bildirim && typeof window.DM_TOAST === 'function') window.DM_TOAST(bildirim, form.getAttribute('data-bildirim-tur') || 'basarili'); // "Değişiklik yoktu" `bilgi`
  }
  /* Sürücü kitten önce koşar (`interactive`); `DM_TOAST` DOMContentLoaded'da hazırdır. */
  document.addEventListener('DOMContentLoaded', bildir);
}());
