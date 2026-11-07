/**
 * admin-ansiklopedi-form · ekran sürücüsü — kabuk bu dosyayı ROTA ADINDAN bulur
 * (`yonetim.ansiklopedi-form` → `/f5/yonetim-ansiklopedi-form.js`) ve kitten ÖNCE koşar (`defer`).
 *
 * 1 · KAYIT BİLDİRİMİ (panel form standardı): sunucunun sonucu formun `data-bildirim`inde gelir ("Madde
 *     kaydedildi." ya da "Değişiklik yoktu; kayıt aynı kaldı.") ve kitin bildirimiyle söylenir. Bu sürücü
 *     yokken sonuç hiç görünmüyordu. Çağrı koşulsuz `DOMContentLoaded`a bağlı: sürücü koşarken `DM_TOAST`
 *     henüz yok (kurallar dosyası, "Kayıt bildirimi"). Tür `data-bildirim-tur`da ("Değişiklik yoktu" `bilgi`).
 *
 * 2 · BÖLÜM METNİNİN ARAÇ ÇUBUĞU (S4, panel revize G6): bölüm metni kanonun 480 px `icerik` editörüdür, ama
 *     kayıtta silinen araçlar çubukta durmaz. Kanon `admin-editor.js` değişmez: `tinymce.init` sarılır ve YALNIZ
 *     `[data-mf-bolum-metni]` alanlarının ayarı değişir (püf formunun Giriş editörüyle aynı kalıp,
 *     `/f5/yonetim-puf-noktalari-form.js` §7). Kalan araçlar ölçüldü (`MaddeFormu` → `GuvenliZenginMetin::govde`):
 *     Paragraf · Başlık 2 · Başlık 3 · kalın · eğik · madde ve sıra listesi · bağlantı · alıntı. Silinenler çubukta
 *     yok: Başlık 4, yazı tipi ve boyutu, altı/üstü çizili, iki renk, alt/üst simge, hizalama, liste biçimi
 *     (advlist), tablo ve editöre görsel. Kayıt kuralı değişmez; yalnız çubuk ve eklenti listesi.
 *     Bu betik `<head>`de `defer`, kitin `admin-editor.js`inden önce koşar; TinyMCE gövdenin sonunda eşzamanlı
 *     yüklendiği için burada tanımlıdır. Taşınan öğenin editörünü tekrarlı grup kitin klon ucuyla yeniden kurar;
 *     o da `tinymce.init`ten geçer, ayar aynı kalır.
 *
 * 3 · ÖĞE BAŞLIĞINDA BÖLÜMÜN ADI: tekrarlı grubun sürücüsü öğe başlığını "Bölüm 3" diye yazar (ortak bileşen,
 *     değişmez). Bu ekran ona bölümün başlığını ekler: "Bölüm 3 · Nasıl Saklanır?"; başlık boşsa "Bölüm 3".
 *     Başlık yazıldıkça, ve sürücü öğeleri yeniden numaraladıkça (`tekrarli-grup:degisti` · `:eklendi`)
 *     güncellenir. Numara sürücünün yazdığı metinden okunur, burada hesaplanmaz. Dar ekranda sığmayan ad "…" ile
     kısalır (tam adı rozetin `title`ı taşır).
 *
 * 4 · GÖNDERİMDE SON DEĞER (panel çeviri P2-C): bölüm metni ve SSS cevabı dil rayındaki TinyMCE alanlarıdır. Kitin
 *     depo tazelemesi `input` olayıyla çalışır ve editörün iframe'inden olay gelmez; İngilizce sekmede yazılıp sekme
 *     değiştirilmeden Kaydet'e basılırsa yazılan depoya geçmeden giderdi. Gönderimde her görünen alanın değeri,
 *     panosunun o anki dilinin deposuna yazılır (püf formunun kalıbı, `/f5/yonetim-puf-noktalari-form.js` §2).
 */
(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('mfForm');
    var metin = form ? form.getAttribute('data-bildirim') : '';
    if (metin && typeof window.DM_TOAST === 'function') window.DM_TOAST(metin, form.getAttribute('data-bildirim-tur') || 'basarili');
  });

  /* ── 2 · BÖLÜM METNİNİN ARAÇ ÇUBUĞU ─────────────────────────────── */
  var BOLUM_ARACLARI = 'undo redo | blocks | bold italic | bullist numlist | link blockquote | removeformat code fullscreen';
  var tm = window.tinymce;
  if (tm && typeof tm.init === 'function' && !tm.__mfBolumSarili) {
    var asilInit = tm.init;
    tm.__mfBolumSarili = true;
    tm.init = function (ayar) {
      var hedef = ayar && ayar.target;
      if (hedef && hedef.hasAttribute && hedef.hasAttribute('data-mf-bolum-metni') && hedef.closest('#mfForm')) {
        ayar = Object.assign({}, ayar, {
          toolbar: BOLUM_ARACLARI,
          plugins: 'lists link code fullscreen autolink',
          block_formats: 'Paragraf=p; Başlık 2=h2; Başlık 3=h3',
        });
      }
      return asilInit.call(this, ayar);
    };
  }

  /* ── 3 · ÖĞE BAŞLIĞINDA BÖLÜMÜN ADI ─────────────────────────────── */
  var AYRAC = ' · ';
  /* Dar ekranda uzun ad rozetten taşar ve kanonun `.tur-rozeti`si yazıyı üç noktasız keser (390'da ölçüldü:
     "BÖLÜM 7 · ISPANAK HANGİ TARİFLERLE KU"). Ortak CSS'e dokunulmaz: ad sığdığı yere kadar kısalır ve "…" alır;
     tam ad rozetin `title`ında. Ölçü yalnız rozet görünürken (gizli sekmede genişlik 0) yapılır. */
  function ogeBasligi(oge) {
    var yer = oge.querySelector(':scope > .adim-govde > .tur-rozeti > [data-tekrarli-baslik]');
    var girdi = oge.querySelector('[data-mf-bolum-baslik]');
    if (!yer || !girdi) return;
    var rozet = yer.parentNode;
    var mevcut = yer.textContent;
    var kok = mevcut.indexOf(AYRAC) === -1 ? mevcut : mevcut.slice(0, mevcut.indexOf(AYRAC));
    var ad = girdi.value.replace(/\s+/g, ' ').trim();
    var yaz = function (t) { if (yer.textContent !== t) yer.textContent = t; };
    var tasiyor = function () { return rozet.clientWidth > 0 && rozet.scrollWidth > rozet.clientWidth + 1; };
    if (!ad) {
      yaz(kok);
      rozet.removeAttribute('title');
    } else {
      yaz(kok + AYRAC + ad);
      if (tasiyor()) {
        var alt = 0;
        var ust = ad.length;
        while (alt < ust) {
          var orta = Math.ceil((alt + ust) / 2);
          yaz(kok + AYRAC + ad.slice(0, orta).trim() + '…');
          if (tasiyor()) ust = orta - 1; else alt = orta;
        }
        yaz(kok + AYRAC + ad.slice(0, alt).trim() + '…');
        rozet.setAttribute('title', kok + AYRAC + ad);
      } else {
        rozet.removeAttribute('title');
      }
    }
    /* Kendi yazdıklarımız gözcüye geri dönmesin. */
    if (gozcu) gozcu.takeRecords();
  }
  /* Sürücü başlığı kendi zamanında yeniden yazar (açılışta, ekle · sil · taşı · geri al); hangi sırayla koştuğuna
     güvenilmez: başlığın metni değiştikçe ad yeniden eklenir. Yazım aynıysa dokunulmaz, döngü olmaz. */
  var gozcu = typeof MutationObserver === 'function' ? new MutationObserver(function (kayitlar) {
    kayitlar.forEach(function (k) {
      var yer = k.target.nodeType === 1 ? k.target : k.target.parentNode;
      var oge = yer && yer.closest ? yer.closest('[data-tekrarli-oge]') : null;
      if (oge) ogeBasligi(oge);
    });
  }) : null;
  function hepsi(kap) {
    [].forEach.call((kap || document).querySelectorAll('[data-tekrarli-oge]'), function (oge) {
      if (!oge.querySelector('[data-mf-bolum-baslik]')) return;
      var yer = oge.querySelector(':scope > .adim-govde > .tur-rozeti > [data-tekrarli-baslik]');
      if (gozcu && yer && !yer.__mfGozlu) {
        yer.__mfGozlu = true;
        gozcu.observe(yer, { childList: true, characterData: true, subtree: true });
      }
      ogeBasligi(oge);
    });
  }
  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('mfForm');
    if (!form) return;
    hepsi(form);
    form.addEventListener('input', function (e) {
      var girdi = e.target && e.target.closest ? e.target.closest('[data-mf-bolum-baslik]') : null;
      var oge = girdi ? girdi.closest('[data-tekrarli-oge]') : null;
      if (oge) ogeBasligi(oge);
    });
    ['tekrarli-grup:degisti', 'tekrarli-grup:eklendi'].forEach(function (olay) {
      form.addEventListener(olay, function () { hepsi(form); });
    });
    /* Sekme açılınca ve genişlik değişince kısaltma yeniden ölçülür. */
    var bekleyen = 0;
    var yeniden = function () { cancelAnimationFrame(bekleyen); bekleyen = requestAnimationFrame(function () { hepsi(form); }); };
    form.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('[role="tab"]')) yeniden(); });
    window.addEventListener('resize', yeniden);
  });

  /* ── 4 · GÖNDERİMDE SON DEĞER ───────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('mfForm');
    if (!form) return;
    form.addEventListener('submit', function () {
      try { if (window.tinymce && window.tinymce.triggerSave) window.tinymce.triggerSave(); } catch (h) { /* editör yok */ }
      [].forEach.call(form.querySelectorAll('[data-dil][data-dil-ad]'), function (el) {
        var grup = el.closest('[data-dil-kuruldu="1"]');
        var kod = grup && grup.getAttribute('data-dil-aktif');
        if (!kod) return;
        var kap = el.closest('.alan') || el.parentNode;
        var depo = kap.querySelector('input[type="hidden"][data-dil-depo="' + kod + '"][data-dil-ad="' + el.getAttribute('data-dil-ad') + '"]');
        var ed = window.tinymce && window.tinymce.get && el.id ? window.tinymce.get(el.id) : null;
        if (depo) depo.value = ed ? ed.getContent() : el.value;
      });
    }, true);
  });
})();
