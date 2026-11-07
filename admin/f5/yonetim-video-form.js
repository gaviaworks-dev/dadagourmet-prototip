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

  var kaynakGozlemcisi;
  function kaynakSiniri() {
    var girdi = document.getElementById('pfVideo');
    var kap = girdi && girdi.closest('.video-girdi');
    if (!kap) return;
    var dosyaSekmesi = kap.querySelector('[data-video-sekme="dosya"]');
    var dosya = kap.querySelector('input[type="file"]');
    if (dosyaSekmesi) {
      dosyaSekmesi.disabled = true;
      dosyaSekmesi.title = 'Doğrudan video dosyası yükleme henüz kullanılamıyor';
    }
    if (dosya) dosya.disabled = true;
    if (kaynakGozlemcisi) kaynakGozlemcisi.disconnect();
  }
  function kaynakBagla() {
    var form = document.getElementById('pfForm');
    if (!form) return;
    kaynakGozlemcisi = new MutationObserver(kaynakSiniri);
    kaynakGozlemcisi.observe(form, { childList: true, subtree: true });
    kaynakSiniri();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kaynakBagla);
  else kaynakBagla();
})();

/* VİDEO KAPAĞI (KN2c-1b) — seri kapağının kalıbı (`yonetim-video-seri-form.js`). Seçim ve kırpma ortak görsel
   alanının; bu betik yalnız yüklemeyi yapar. Kaydet'e basılınca girdide yeni dosya varsa önce video kapağı yükleme
   ucuna gider, dönen `medya:{id}` gizli `kapak` alanına yazılır, girdi boşalır ve form AYNI düğmeyle yeniden
   gönderilir. Yükleme hata verirse form gönderilmez, gizli alan değişmez, sebep görselin altında yazar. Çarpı yeni
   seçimi bırakınca gizli alan açılıştaki değerine döner. Sunucu son sözü söyler. */
(function () {
  'use strict';

  var form = document.getElementById('pfForm');
  var girdi = document.getElementById('pfKapak');
  var gizli = document.getElementById('pfKapakAlan');
  var kutu = girdi && girdi.closest('[data-gorsel-alani]');
  var yukleme = gizli && gizli.getAttribute('data-yukleme');
  if (!form || !girdi || !gizli || !kutu || !yukleme) return;

  var BASVURU = /^medya:[1-9][0-9]*$/;
  var ilkDeger = gizli.value;
  var yukleniyor = false;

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

  /* Bu betik ortak alanınkinden ÖNCE yüklenir: kırpma perdesi açıkken gönderimi ortak alanın dinleyicisi durdurur. */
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

    fetch(yukleme, {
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
          bildir(mesaj + ' Video kaydedilmedi.', true);

          return false;
        }
        gizli.value = c.veri.deger;
        girdi.value = '';
        bildir('Kapak yüklendi; video kaydediliyor…', false);

        return true;
      }, function () {
        bildir('Kapak yüklenemedi (ağ hatası). Video kaydedilmedi.', true);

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

/* KİLİTLİ GÖVDE (KN2c-1b) — TinyMCE 7.3 textarea'nın `disabled`ını tanımıyor (ölçüldü: gövde yazılabiliyordu ve
   yazılan, gönderilmeyen alanda sessizce kayboluyordu). Hedefi `disabled` olan editör salt okunur açılır. */
(function () {
  'use strict';
  function kilitle(editor) {
    var hedef = editor.getElement && editor.getElement();
    if (hedef && hedef.disabled) editor.mode.set('readonly');
  }
  function bagla() {
    if (!window.tinymce) return;
    window.tinymce.get().forEach(function (editor) {
      if (editor.initialized) kilitle(editor);
      else editor.on('init', function () { kilitle(editor); });
    });
    window.tinymce.on('AddEditor', function (olay) {
      olay.editor.on('init', function () { kilitle(olay.editor); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bagla);
  else bagla();
}());

/* KAYIT BİLDİRİMİ — panel form standardı: sunucunun sonucu formun `data-bildirim`inde gelir
   ve kitin toast'ında gösterilir (`yonetim-ansiklopedi-kategori-form.js` ile aynı kalıp). */
(function () {
  'use strict';
  function bildir() {
    var form = document.getElementById('pfForm');
    var bildirim = form && form.getAttribute('data-bildirim');
    if (bildirim && typeof window.DM_TOAST === 'function') window.DM_TOAST(bildirim, form.getAttribute('data-bildirim-tur') || 'basarili'); // "Değişiklik yoktu" `bilgi`
  }
  /* Sürücü kitten önce koşar (`interactive`); `DM_TOAST` DOMContentLoaded'da hazırdır. */
  document.addEventListener('DOMContentLoaded', bildir);
}());
