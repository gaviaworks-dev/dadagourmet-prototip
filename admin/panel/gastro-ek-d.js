/* GASTRO MARKA EKİ · kulvar d — kit'e (kanon/admin-kit.js) TAŞINACAK.
   ŞERH: Bu dosya Gastro'ya özel davranış içindir. Kit SALT OKUMA olduğu için
   burada yaşıyor; her kural kit öneri belgesinde "KÖ-D<n>"
   olarak kayıtlıdır. Kit'e taşındığında bu dosyadaki karşılığı SİLİNİR.
   Yükleme sırası: kanon/admin-kit.js'ten SONRA. */

/* ═══════════════════════════════════════════════════════════════════
   A3 LİSTELERİ SUNUCUDA SÜZÜLÜR — kitin adres notu kalkar (lead, 29 Eyl)
   ───────────────────────────────────────────────────────────────────
   Video, Mutfağa Giriş, sofra, onur listesi ve şefler süzgeçlerini
   `form#a3f` (GET) ile sunucuya gönderir; seçim kutuları süzgecin hâlini
   zaten gösterir. Kitin adres okuyucusu (`admin-kit.js` §22) şeritteki
   gizli işaretlerden (sunucu süzgeç işaretleri)
   parametrenin denetimini bulur, satırları süzmez; ama ham parametreyi
   yazan bir not düşürür ("erisim: herkese_acik süzgeciyle açıldı"). Not
   kalkar. 🔴 İşaretler markup'ta durmalı: kit sayfa ayrıştırıldıktan
   hemen sonra, bu dosyadan ÖNCE koşuyor (lead izledi: satırları gizleyen
   `ilkKurulum` → `adrestenSuzgec` çağrısı `interactive` hâlde). */
(function () {
  'use strict';
  if (!document.getElementById('a3f')) return;
  function notuKaldir() {
    document.querySelectorAll('.suzgec-adres-notu, .suzgec-bos-satiri').forEach(function (el) { el.remove(); });
  }
  notuKaldir();
  document.addEventListener('DOMContentLoaded', function () { setTimeout(notuKaldir, 0); });
  window.addEventListener('load', notuKaldir);
})();

/* ═══════════════════════════════════════════════════════════════════
   SUNUCU İŞARETLİ ŞERİTLER — adres notu kullanıcının dilini konuşur (karar 29, 30 Eyl)
   ───────────────────────────────────────────────────────────────────
   Rozetler ve Kolonlar'lı altı liste (Sayfalar, Yasal, Entegrasyonlar,
   Kuponlar, Paketler, Duyurular) süzgeci adresle sunucuya gönderir; şeridin
   gizli sunucu işaretleri kitin satırları süzmesini önler. Kitin notu
   (`admin-kit.js` §22 `adrestenSuzgec`) ise gerçek tıkla ölçüldü:
     · ham parametre yazıyordu ("aile: uretim", "kolon: 1,3,4,5");
     · grup satırını da sayıyordu (Üretim 35 rozet; not ve şerit sayacı 36);
     · "Süzgeci kaldır" ölüydü: kitin eylemi düğmenin `.suzgec-cubuk` içinde
       olmasını bekliyor, not şeridin DIŞINDA duruyor; istek 0;
     · sütun seçimini (`kolon`) süzgeç sanıyordu.
   Not kalır: çipin adını ("Aile: Üretim") ve yalnız veri satırlarını yazar;
   düğme süzgeçsiz adrese gider (sütun seçimi ve sıralama kalır, sayfa
   sıfırlanır). Yalnız sütun seçimi varsa not çıkmaz. Değerler metin olarak
   yazılır, HTML olarak değil. */
(function () {
  'use strict';
  if (document.getElementById('a3f')) return;
  var cubuk = document.querySelector('.suzgec-cubuk');
  if (!cubuk || !cubuk.querySelector(':scope > [hidden][data-suzgec]')) return;
  /* Kitin süzgeç saymadığı parametreler (`admin-kit.js` SUZGEC_DISI) ve sütun seçimi. */
  var DISI = ['id', 'kas', 'c', 'slug', 'h', 'test', 'kod', 'kayit', 'sekme', 'sirala', 'yon', 'sayfa', 'dil', 'kolon'];
  var sade = function (s) { return (s || '').replace(/\s+/g, ' ').trim(); };
  var adresi = function (el) {
    try {
      return new URL(el.getAttribute('data-a5-git') || el.getAttribute('data-a1-adres') ||
        el.getAttribute('data-a4-adres') || el.getAttribute('href') || '', location.href);
    } catch (e) { return null; }
  };

  /* "Eksen: Değer" — eksen yüzeyin adı, değer çipin metni; çip yoksa değer olduğu gibi. */
  function etiket(alan, deger) {
    var girdi = cubuk.querySelector('input[name="' + alan + '"]');
    if (girdi && (girdi.type === 'search' || girdi.classList.contains('panel-arama-girdi'))) return 'Arama: “' + deger + '”';
    var yuzey = null;
    var metin = [];
    var eksen = cubuk.querySelector('[data-a4-eksen="' + alan + '"]');
    if (eksen) {
      yuzey = eksen.querySelector('.acilir-yuzey');
      deger.split(',').forEach(function (v) {
        var c = eksen.querySelector('[data-a4-deger="' + v + '"]');
        metin.push(c ? sade(c.textContent) : v);
      });
    } else {
      /* A5 · A1: çip gideceği adresi taşır. Öbür yüzeylerin çipleri şimdiki
         değeri aynen taşır; parametrenin yüzeyi, çip adresi bu parametrede
         şimdiki adresten AYRILAN yüzeydir (arayuz-23, gerçek tık: ilk yazım
         öbür yüzeyin çipini okuyordu, not "Durum: Yayında" ya da "Tür: Tümü"
         diyordu). A1 çipi değeri tek seçer (adresi şimdiki değere eşit çip);
         A5 çipi çoklu seçer, basılı değeri çıkarır (`ListeAdresleri::cip`):
         değerin çipi, adresi yalnız o değerde ayrılan çiptir; varsayılan
         çip de ("Kayıt: Yayında") parametreyi kaldırır, basılı olan seçilir. */
      var simdi = deger.split(',').filter(Boolean);
      var liste = function (u) { return (u.searchParams.get(alan) || '').split(',').filter(Boolean); };
      var fark = function (u) {
        var o = liste(u);
        return simdi.filter(function (v) { return o.indexOf(v) === -1; })
          .concat(o.filter(function (v) { return simdi.indexOf(v) === -1; }));
      };
      var cipler = [].slice.call(cubuk.querySelectorAll('.acilir-yuzey .cip'));
      cipler.some(function (c) {
        var u = adresi(c);
        if (u && fark(u).length) yuzey = c.closest('.acilir-yuzey');
        return !!yuzey;
      });
      var kendi = cipler.filter(function (c) {
        return yuzey && c.closest('.acilir-yuzey') === yuzey && adresi(c) &&
          c.getAttribute('data-deger') !== 'hepsi' && !/^tümü$/i.test(sade(c.textContent));
      });
      var tam = kendi.filter(function (c) { return adresi(c).searchParams.get(alan) === deger; })[0];
      if (tam) metin.push(sade(tam.textContent));
      else if (yuzey) {
        simdi.forEach(function (v) {
          var aday = kendi.filter(function (x) { var f = fark(adresi(x)); return f.length === 1 && f[0] === v; });
          var c = aday.filter(function (x) { return x.classList.contains('aktif') || x.getAttribute('aria-pressed') === 'true'; })[0] || aday[0];
          metin.push(c ? sade(c.textContent) : v);
        });
      }
    }
    var ad = yuzey && sade(yuzey.getAttribute('aria-label'));
    return (ad ? ad + ': ' : '') + (metin.length ? metin.join(', ') : deger);
  }

  function duzelt() {
    var not = document.querySelector('.suzgec-adres-notu');
    if (!not) return;
    var adlar = [];
    var parca = [];
    new URLSearchParams(location.search).forEach(function (deger, alan) {
      if (!deger || DISI.indexOf(alan) !== -1 || adlar.indexOf(alan) !== -1) return;
      adlar.push(alan);
      parca.push(etiket(alan, deger));
    });
    /* Kit şeridin kayıt sayısını görünür bütün satırlarla eziyor (grup satırı dahil). */
    var govde = document.querySelector('.tablo tbody, table tbody');
    var satir = govde ? [].filter.call(govde.rows, function (r) { return !r.hidden && !r.classList.contains('suzgec-bos-satiri'); }) : [];
    var veri = satir.filter(function (r) { return !r.classList.contains('grup-satiri'); }).length;
    var kayit = cubuk.querySelector('.suzgec-sayac b');
    if (kayit && kayit.textContent === String(satir.length) && veri !== satir.length) kayit.textContent = veri.toLocaleString('tr-TR');
    if (!parca.length) {
      /* Yalnız sütun seçimi: süzgeç yok. Kit sayaca "Süzgeç yok" yazıyor; sunucu sıfırda boş bırakır. */
      var sayi = cubuk.querySelector('[data-rol="suzgec-sayisi"]');
      if (sayi && sayi.textContent === 'Süzgeç yok') sayi.textContent = '';
      not.remove();
      return;
    }
    var dugme = not.querySelector('[data-eylem="suzgec-temizle"]');
    var ikon = not.querySelector('i');
    var b = document.createElement('b');
    b.textContent = parca.join(' · ');
    not.textContent = '';
    if (ikon) not.append(ikon, ' ');
    not.append('Bu liste ', b, ' süzgeciyle açıldı');
    if (!govde) not.append('. ');
    else if (veri === 0) {
      var yok = document.createElement('b');
      yok.textContent = 'eşleşen kayıt yok.';
      not.append(' — ', yok, ' ');
    } else not.append(' · ' + veri.toLocaleString('tr-TR') + ' kayıt. ');
    if (!dugme) return;
    not.append(dugme);
    if (dugme.hasAttribute('data-panel-adres')) return;
    var u = new URL(location.href);
    adlar.concat('sayfa').forEach(function (a) { u.searchParams.delete(a); });
    dugme.setAttribute('data-panel-adres', u.pathname + u.search + u.hash);
    dugme.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
      location.assign(dugme.getAttribute('data-panel-adres'));
    });
  }
  duzelt();
  document.addEventListener('DOMContentLoaded', function () { setTimeout(duzelt, 0); });
  window.addEventListener('load', duzelt);
})();

/* ═══════════════════════════════════════════════════════════════════
   İŞARETSİZ ŞERİTLER — süzgecin adı sayfanın kendi etiketi (karar 138.4, 1 Eki · KÖ-2)
   ───────────────────────────────────────────────────────────────────
   Şeridinde sunucu işareti olmayan listelerde (Sistem Durumu, Reklam) kitin
   notu adresteki parametrenin HAM adını basıyordu: "Bu liste s[durum]:
   Sorunlu süzgeciyle açıldı". Ad, o parametreyi değiştiren süzgeç
   yüzeyinin `aria-label`ından okunur ("Durum: Sorunlu"); öyle bir yüzey
   yoksa ad olduğu gibi kalır. Yalnız kalın ad kısmı değişir; değer, sayı
   ve düğme kitin. Not kitin biçiminde değilse ("ad: değer · …") dokunulmaz.
   Dil listesi yok: etiket sayfadan gelir. */
(function () {
  'use strict';
  if (document.getElementById('a3f')) return;
  var cubuk = document.querySelector('.suzgec-cubuk');
  if (!cubuk || cubuk.querySelector(':scope > [hidden][data-suzgec]')) return;
  /* Kitin süzgeç saymadığı parametreler (`admin-kit.js` SUZGEC_DISI); kit `kolon`u not'a yazar. */
  var DISI = ['id', 'kas', 'c', 'slug', 'h', 'test', 'kod', 'kayit', 'sekme', 'sirala', 'yon', 'sayfa', 'dil'];
  var simdi = new URLSearchParams(location.search);
  var adresi = function (el) {
    try {
      return new URL(el.getAttribute('data-a5-git') || el.getAttribute('data-a1-adres') ||
        el.getAttribute('data-a4-adres') || el.getAttribute('href') || '', location.href);
    } catch (e) { return null; }
  };

  /* Parametrenin yüzeyi: denetimi adresi bu parametrede şimdiki adresten ayrılan en yakın yüzey ("Daha fazla süzgeç" kabı değil). */
  function etiket(alan) {
    var et = null;
    [].some.call(document.querySelectorAll('.acilir-yuzey [data-a5-git], .acilir-yuzey [data-a1-adres], .acilir-yuzey [data-a4-adres], .acilir-yuzey a[href]'), function (c) {
      var u = adresi(c);
      if (!u || u.pathname !== location.pathname || (u.searchParams.get(alan) || '') === (simdi.get(alan) || '')) return false;
      var y = c.closest('.acilir-yuzey:not(.suzgec-tasma-yuzey)');
      et = y && (y.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
      return !!et;
    });
    return et;
  }

  function duzelt() {
    var not = document.querySelector('.suzgec-adres-notu');
    var b = not && not.querySelector('b');
    if (!b) return;
    var cift = [];
    simdi.forEach(function (deger, alan) { if (deger && DISI.indexOf(alan) === -1) cift.push([alan, deger]); });
    var ham = cift.map(function (c) { return c[0] + ': ' + c[1]; }).join(' · ');
    if (!cift.length || b.textContent !== ham) return;
    var yeni = cift.map(function (c) { return (etiket(c[0]) || c[0]) + ': ' + c[1]; }).join(' · ');
    if (yeni !== ham) b.textContent = yeni;
  }
  duzelt();
  document.addEventListener('DOMContentLoaded', function () { setTimeout(duzelt, 0); });
  window.addEventListener('load', duzelt);
})();

(function () {
  'use strict';

  var toast = function (m, tur) { if (window.DM_TOAST) window.DM_TOAST(m, tur); };
  var $$ = function (s, k) { return [].slice.call((k || document).querySelectorAll(s)); };

  /* ═══════════════════════════════════════════════════════════════════
     KÖ-D1 · L7 HESAPLANAN ALAN CANLI OLMALI — KAYNAĞINI SAYAR
     ───────────────────────────────────────────────────────────────────
     Kit L7'yi YARIM uyguluyor (`kanon/admin-kit.js` · `hesaplananKur`):
     alanı `readonly` yapıyor, kaynağı yardım rayına yazıyor — ama DEĞERİ
     hiç hesaplamıyor. Ölçüldü: `data-hesaplanan` taşıyan alana markup ne
     yazdıysa o kalıyor, kaynak listeye satır eklense de değişmiyor.

     🔴 HESAPLANMAYAN "HESAPLANAN ALAN", ELLE YAZILAN SAYIDAN KÖTÜDÜR:
        yardım rayı "Sistemden hesaplanır" diye söz veriyor, alan o sözü
        tutmuyor. §9-7'nin kökü tam buydu — admin satırındaki ipucu sayısı
        ile public'teki liste uzunluğu AYRI İKİ GERÇEK olmuştu (7/11
        kategoride tutmuyordu, ikisi de 61'e toplanıyordu).

     Bildirim markup'ta:
         <input data-hesaplanan="İpuçları listesindeki dolu satır"
                data-hesaplanan-kaynak="#chIpuclari"
                data-hesaplanan-birim="ipucu">

     ⚠ SAYILAN ŞEY "DOLU" SATIRDIR, satır değil. Boş bir satır hiçbir şey
       yayımlamaz; onu saymak sayıyı yine yalancı yapardı. Doluluk ölçütü
       kitin KENDİ ölçütüdür (`DM_TEKRAR_KORUMA.dolu`) — ikinci bir tanım
       doğmaz (`<select>`in varsayılan seçimi veri sayılmaz).
     ⚠ Boş satır varsa yardım rayı bunu YAZAR; sessiz fark, kullanıcının
       "neden artmadı" sorusunu cevapsız bırakırdı.
     ═══════════════════════════════════════════════════════════════ */
  function hesapKaynagi(g) {
    var s = g.getAttribute('data-hesaplanan-kaynak');
    return s ? document.querySelector(s) : null;
  }

  function doluMu(satir) {
    if (window.DM_TEKRAR_KORUMA && window.DM_TEKRAR_KORUMA.dolu) return window.DM_TEKRAR_KORUMA.dolu(satir);
    return !!satir.querySelector('input[type="text"], textarea');
  }

  function hesapla(g) {
    var liste = hesapKaynagi(g);
    if (!liste) return;
    var satirlar = [].filter.call(liste.children, function (c) { return c.nodeType === 1; });
    var dolu = satirlar.filter(doluMu).length;
    var bos = satirlar.length - dolu;
    var birim = g.getAttribute('data-hesaplanan-birim') || '';
    var yeni = String(dolu);
    if (g.value !== yeni) {
      g.value = yeni;
      g.dispatchEvent(new Event('input', { bubbles: true }));
    }
    /* Sayının kaynağı ve BOŞ SATIR farkı yardım rayında yazılı kalır. */
    var alan = g.closest('.alan');
    var not = alan && alan.querySelector('[data-rol="hesaplanan-not"]');
    if (not) {
      var s = not.querySelector('[data-rol="hesaplanan-fark"]');
      if (!s) {
        s = document.createElement('span');
        s.setAttribute('data-rol', 'hesaplanan-fark');
        not.appendChild(s);
      }
      s.textContent = bos
        ? ' · şu an ' + dolu + ' ' + birim + ', ' + bos + ' boş satır sayılmadı'
        : ' · şu an ' + dolu + ' ' + birim;
    }
  }

  function tumHesaplar() { $$('[data-hesaplanan][data-hesaplanan-kaynak]').forEach(hesapla); }

  /* ═══════════════════════════════════════════════════════════════════
     KÖ-D2 · BIRAKMA ALANI GERÇEKTEN DOSYA SEÇİCİYİ AÇAR
     ───────────────────────────────────────────────────────────────────
     Kit §10 `.birak-alani`yı markup sözleşmesine yazıyor ama HİÇBİR YERDE
     dinlemiyor — ölçüldü: `kanon/admin-kit.js` içinde "birak" geçen tek
     satır `data-radyo-birak` (L5). Sonuç: `role="button"` taşıyan, imleci
     değişen, "seçmek için tıkla" yazan bir yüzey TIKLANINCA HİÇBİR ŞEY
     YAPMIYOR. §11'in ölü butonunun ta kendisi — ve düğme gibi görünmediği
     için ölü buton kapısının nüfusuna da girmiyor (kapı `<button>` ve
     `<a>` sayıyor). *Ölü yüzey, ölü butondan daha sessiz kaybolur.*

     ⚠ Yükleme YOK — panel bir makettir; toast bunu YAZAR (§10).
     ⚠ Klavye: `role="button"` Enter ve Space vaat eder; ikisi de bağlanır.
     ⚠ Sürükle-bırak da bağlanır, çünkü yüzeyin adı "birak-alani" ve metni
       "Görseli sürükle" diyor. Vaat eden yüzey vaadi tutar.
     ═══════════════════════════════════════════════════════════════ */
  function birakKap(el) { return el.closest('.form-gorsel, .alan, .form-bolum') || el.parentElement; }
  function dosyaGirdisi(el) {
    var k = birakKap(el);
    return k ? k.querySelector('input[type="file"]') : null;
  }
  function gorselBildir(kap, dosya) {
    var cipler = kap.querySelector('.cipler');
    if (cipler) {
      cipler.innerHTML = '';
      var cip = document.createElement('span');
      cip.className = 'cip aktif';
      cip.setAttribute('data-deger', dosya.name);
      cip.textContent = dosya.name;
      cipler.appendChild(cip);
    }
    var gizli = kap.querySelector('input[type="hidden"][name]');
    if (gizli) gizli.value = dosya.name;
    toast('“' + dosya.name + '” seçildi — bu bir makettir, sunucuya hiçbir şey gönderilmedi.', 'bilgi');
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('.birak-alani');
    if (!b) return;
    var g = dosyaGirdisi(b);
    if (!g) { toast('Bu bırakma alanına bağlı bir dosya girdisi yok — markup eksik.', 'hata'); return; }
    e.preventDefault();
    g.click();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var b = e.target.closest && e.target.closest('.birak-alani');
    if (!b) return;
    e.preventDefault();
    var g = dosyaGirdisi(b); if (g) g.click();
  });
  ['dragenter', 'dragover'].forEach(function (t) {
    document.addEventListener(t, function (e) {
      var b = e.target.closest && e.target.closest('.birak-alani');
      if (!b) return;
      e.preventDefault(); b.classList.add('birak-uzerinde');
    });
  });
  document.addEventListener('dragleave', function (e) {
    var b = e.target.closest && e.target.closest('.birak-alani');
    if (b) b.classList.remove('birak-uzerinde');
  });
  document.addEventListener('drop', function (e) {
    var b = e.target.closest && e.target.closest('.birak-alani');
    if (!b) return;
    e.preventDefault(); b.classList.remove('birak-uzerinde');
    var d = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (d) gorselBildir(birakKap(b), d);
  });
  document.addEventListener('change', function (e) {
    var g = e.target;
    if (!g.matches || !g.matches('input[type="file"]')) return;
    if (!g.files || !g.files[0]) return;
    var kap = g.closest('.form-gorsel, .alan, .form-bolum');
    if (kap && kap.querySelector('.birak-alani')) gorselBildir(kap, g.files[0]);
  });

  /* ═══════════════════════════════════════════════════════════════════
     KÖ-D3 · EŞLEŞME MOTORU — KATEGORİ SEÇİMİ SAYIYI DARALTIR
     ───────────────────────────────────────────────────────────────────
     Donörden ÇIKARILDI (donörün "bugün ne pişirsem" sayfası +
     `varliklar/reference/bugun-ne-pisirsem/bugun-ne-pisirsem.js`):

       GET /bugun-ne-pisirsem/havuz?mod=&kategori=&q=
           → { html, countLabel, categories }
       · üç süzgeç VE ile birleşir
       · kategori rayı MODA GÖRE yeniden kurulur (`renderCategoryRail`)
       · mod değişince kategori seçimi SIFIRLANIR (`scratch.cat = ''`)
       · donörde kategori seçimi TEKLİ ("Tümü" dışlayıcı, `.dt` rayı)

     🔴 KARAR — ADMİN'DE ÇOKLU: donör üye yüzüdür ve orada tek kategori
        bir gezinme kararıdır. Admin bir MODU tanımlar; bir mod ("Fırın
        Yemekleri") birden çok kap kategorisini kapsar. Tekli seçim,
        yöneticiyi modu tanımlayamaz hâle getirirdi. Fark rapora ve
        yüzeydeki yardım rayına YAZILI (donör tekli, admin çoklu).

     🔴 SAYI UYDURULMAZ. Kategori başına tarif sayısı sayfanın kendi
        bildiriminden okunur (`<script data-kap-kategori-sayi>`); o
        bildirim donörün tarifler sayfasındaki kategori kartlarından
        HASAT EDİLMİŞTİR. 30 kap kategorisinin 14'ünde sayı yayımlanıyor;
        kalan 16'sı **0 katkı** verir ve yüzey bunu SAYIYLA BİRLİKTE
        yazar. Sessizce eksik toplamak, "839 tarif" gibi kaynaksız bir
        sayı üretmenin ta kendisiydi.
     ⚠ Toplam bir ÜST SINIRDIR: 14 kategorinin toplamı 2.817, sitedeki
       5.099 tarifin altında; kesişim (bir tarifin birden çok kategoride
       olması) ölçülemedi. Yüzey "en çok" der, "tam" demez.
     ═══════════════════════════════════════════════════════════════ */
  var kapSayi = null;
  function kapSayilari() {
    if (kapSayi) return kapSayi;
    kapSayi = {};
    var d = document.querySelector('[data-kap-kategori-sayi]');
    if (d) { try { kapSayi = JSON.parse(d.textContent || '{}'); } catch (h) { kapSayi = {}; } }
    return kapSayi;
  }

  function secilenKategoriler(kap) {
    return $$('.cipler [data-deger]', kap).map(function (c) { return c.getAttribute('data-deger'); });
  }

  function eslesmeHesapla() {
    var kap = document.querySelector('[data-kap-kategori]');
    var hedef = document.querySelector('[data-eslesme-hedef]');
    if (!kap || !hedef) return;
    var sayilar = kapSayilari();
    var secilen = secilenKategoriler(kap);
    /* Modun kendi havuzu bir KAYIT ALANIdır (`name="mod_toplam"`), kabın
       özniteliği değil: §5b'nin doldurduğu yer alanlardır, öznitelik değil.
       İlk yazım `data-mod-toplam`ı okuyordu ve kayıt yüklense bile hep 0
       kalıyordu — bildirim indi, okuyan yanlış yere baktı. */
    var havuzAlan = document.querySelector('[name="mod_toplam"]');
    var modToplam = havuzAlan ? Number(havuzAlan.value || 0) : 0;

    /* Anahtar ÇİPİN GÖRÜNEN ADIdır: kit çipe yalnız `data-deger` yazıyor,
       slug taşımıyor. İkinci bir anahtar uydurmak yerine bildirim de adla
       anahtarlanıyor — tek ad, tek gerçek. */
    var olculen = [], olculmeyen = [];
    secilen.forEach(function (ad) {
      var n = (sayilar[ad] !== undefined) ? sayilar[ad] : null;
      if (n === null) olculmeyen.push(ad); else olculen.push({ ad: ad, n: n });
    });

    var toplam = secilen.length
      ? olculen.reduce(function (a, x) { return a + x.n; }, 0)
      : modToplam;

    hedef.value = secilen.length
      ? (toplam ? 'en çok ' + toplam.toLocaleString('tr-TR') + ' tarif' : 'ölçülemedi')
      : (modToplam ? modToplam.toLocaleString('tr-TR') + ' tarif' : '—');

    var not = document.querySelector('[data-eslesme-not]');
    if (not) {
      if (!secilen.length) {
        not.textContent = modToplam
          ? 'Kategori seçilmedi — sayı modun kendi havuzudur (' + modToplam.toLocaleString('tr-TR')
            + ' tarif). Kategori seçtikçe daralır.'
          : 'Kategori seçilmedi ve bu modun havuz sayısı ÖLÇÜLMEDİ (donör yalnız aktif modunkini yayımlıyor). '
            + 'Kategori seçince sayı ölçülen kategori toplamlarından hesaplanır.';
      } else {
        var p = olculen.map(function (x) { return x.ad + ' ' + x.n; }).join(' + ');
        not.textContent = 'Seçilen ' + secilen.length + ' kategori · ' + (p || '—')
          + (olculmeyen.length ? ' · ölçülen sayısı OLMAYAN ' + olculmeyen.length
            + ' kategori (' + olculmeyen.join(', ') + ') 0 katkı verdi' : '')
          + ' · kesişim ölçülemediği için toplam ÜST SINIRDIR.';
      }
    }
  }

  /* ═══════════════════════════════════════════════════════════════════
     KÖ-D4 · SIRALAMA ÖLÇÜTÜ — TEK KALIP, KAYNAĞI YAZILI
     ───────────────────────────────────────────────────────────────────
     Ölçüldü — panelde "sıralama ölçütü" DÖRT ayrı şekilde yazılmış:
       admin-onur-listesi-form  3 radyo (.onay-satirlari)      ölçüt
       admin-rozet-form         <select>, seçenek KAYNAĞINI taşıyor
       admin-arama-yonetimi     çıplak <select>, kaynak yok
       admin-sayfa/tarifler/video/yemek-modu  sayı "ağırlık 0–100"
     Dördü de aynı soruyu soruyor: "bu liste neye göre sıralanacak?" —
     ve dördü ayrı cevap veriyor. En güçlüsü rozet formunun kalıbı:
     seçeneğin kendisi NEREDEN geldiğini yazıyor.

     Tek kalıp:
         <div class="alan" data-siralama-olcutu>
           <select name="siralama_olcutu">
             <option value="takipci" data-kaynak="…" data-yon="azalan">…</option>
           …
           <select name="siralama_yonu">…</select>

     Ölçüt değişince KAYNAK SATIRI ve varsayılan YÖN güncellenir; ikinci
     bir metin kaynağı doğmaz (kaynak `data-kaynak`ta, bir yerde).
     ═══════════════════════════════════════════════════════════════ */
  function olcutYaz(kap) {
    var sec = kap.querySelector('select[name="siralama_olcutu"]');
    var yon = kap.querySelector('select[name="siralama_yonu"]');
    var not = kap.querySelector('[data-rol="olcut-kaynak"]');
    if (!sec) return;
    var o = sec.options[sec.selectedIndex];
    if (not) {
      not.textContent = o && o.getAttribute('data-kaynak')
        ? 'Kaynak: ' + o.getAttribute('data-kaynak')
        : 'Bu ölçütün ölçülmüş bir kaynağı YOK — seçilirse sıralama üretilemez.';
      not.classList.toggle('olcut-kaynaksiz', !(o && o.getAttribute('data-kaynak')));
    }
    if (yon && o && o.getAttribute('data-yon')) yon.value = o.getAttribute('data-yon');
  }

  /* ═══════════════════════════════════════════════════════════════════
     KÖ-D6 · SÜZGEÇ ÇİPİ SATIRLARI GERÇEKTEN SÜZER
     ───────────────────────────────────────────────────────────────────
     ÖLÇÜLDÜ — panelde süzgeç çipi hiçbir şeyi süzmüyor. `panel.js`
     satır 158'deki tek dinleyici `.aktif` sınıfını çeviriyor ve tetikteki
     sayacı güncelliyor; `tbody` satırlarına DOKUNMUYOR. Kit tarafında da
     satır süzen bir dal yok (`admin-kit.js`te `tbody tr` yalnız dışa
     aktarma ve kolon seçiminde geçiyor).

     🔴 Bu §11'in ölü butonu — ama düğme gibi görünmediği için ölü buton
        kapısının nüfusuna da tam girmiyor: çip tıklanınca RENK DEĞİŞİYOR
        (sınıf ekleniyor), yani "bir şey oldu" ölçütü YEŞİL veriyor.
        Görünüm değişiyor, iş yapılmıyor. *Kapı sorduğu soruyu ölçer.*

     Kural: çip metni satırın metninde geçiyorsa satır kalır. İlk çip
     ("Tümü") DIŞLAYICIDIR (kit §4) — seçilince öbürleri düşer, ve hiç
     seçim yoksa bütün satırlar görünür. Sayaç (`.suzgec-sayac b`) ve
     boş durum (`[data-durum="bos"]`) birlikte güncellenir; sessizce boş
     kalan bir tablo "sonuç yok" ile "süzgeç bozuk"u aynı gösterirdi.
     ⚠ Kap AYNI kart: bir sayfada iki tablo varsa (yemek modu) her süzgeç
       yalnız KENDİ kartının tablosunu süzer.
     ═══════════════════════════════════════════════════════════════ */
  /* 🔴 ÇİP METNİ SAYAÇ TAŞIYOR — ölçüt METİN DEĞİL, DEĞERDİR.
     Gastro'nun çipleri "Sebzeler (134)" biçiminde: parantez içindeki sayı
     kaç kayıt olduğunu söyler, kaydın kendisinde GEÇMEZ. Ham metinle
     arayan ilk yazım yedi ekranda tabloyu BOŞALTIYORDU (ölçüldü ·
     ansiklopedi 12→0,
     sözlük 12→0, püf noktaları 12→0, yemek modu 20→0 …). Süzgeç
     "sonuç yok" diyordu ve sebep veride değil ÖLÇÜTTEYDİ — sessiz
     yalanların en pahalısı, çünkü ekran haklı görünüyor.
     Kitin `data-deger` sözleşmesiyle aynı sadeleştirme: sondaki
     "(sayı)" yalnız ÖLÇÜTTEN düşülür, çipin görünen metni aynen kalır. */
  function cipDegeri(c) {
    var d = c.getAttribute('data-deger');
    if (d && d !== 'hepsi') return d.trim().toLocaleLowerCase('tr');
    return (c.textContent || '').replace(/\s*\(\s*[\d.]+\s*\)\s*$/, '')
      .trim().toLocaleLowerCase('tr');
  }

  /* 🔴 "TÜMÜ" KONUMLA DEĞİL DEĞERLE TANINIR. İlk yazım `cipler[0]`ı
     "Tümü" sayıyordu. Ölçüldü: 178 süzgeç yüzeyinin 25'inde "Tümü" çipi
     YOK (§4 onu şart koşuyor) ve o yüzeylerin İLK GERÇEK DEĞERİ sessizce
     "Tümü" muamelesi görüyordu — `admin-uyeler` "Üye", `admin-faturalar`
     "Taslak", `admin-sss` "Üyelik ve Hesap" tıklanınca hiçbir şey olmuyor,
     üstelik ölçüte de girmiyordu. Ölü değil, YANLIŞ AD TAKILMIŞ değer.
     Ölçüt: metni "Tümü" ya da `data-deger="hepsi"`. Yoksa yüzeyde
     dışlayıcı çip yoktur ve HER çip gerçek bir değerdir. */
  function tumuCipi(cipler) {
    for (var i = 0; i < cipler.length; i++) {
      var c = cipler[i];
      if (c.getAttribute('data-deger') === 'hepsi') return c;
      if (/^tümü$/i.test((c.textContent || '').trim())) return c;
    }
    return null;
  }

  /* 🔴 VARSAYILAN ÇİP AÇIK SÜZGEÇ DEĞİLDİR (karar 66.2 · 74.2, 30 Eyl).
     "Tümü"süz A5 ekseninde varsayılan değer basılı bir çiptir ("Kayıt:
     Yayında"). Etkin çipleri sayan yazım onu açık süzgeç sayıyordu
     (ölçüldü, gerçek tık): Bildirim ve Sistem Bildirimleri adreste süzgeç
     yokken "1 süzgeç açık" diyor, "Temizle" açılıyor ve Sistem
     Bildirimleri'nde şeridin sağ kümesi 1440'ta karttan taşıyordu.
     Nötr çip, yüzeyin kendi "Temizle"sinin adresini taşıyan çiptir. Tek
     değer seçiliyken seçili çip de o adrese döner (sunucu çipi çevirir);
     iki çip taşıyorsa nötr, etkin OLMAYANIDIR. Kitin ilkesiyle aynı
     (`suzgecTazele`: varsayılan değerini taşıyan tetik açık sayılmaz). */
  function notrCip(yuzey, cipler) {
    var t = yuzey.querySelector('.acilir-bas [data-eylem="suzgec-temizle"][data-a5-git]');
    if (!t) {
      var a3 = yuzey.querySelector('.acilir-bas button[type="submit"][form="a3f"][name]');
      if (!a3) return null;
      var bos = cipler.filter(function (c) { return c.getAttribute('form') === 'a3f' && c.name === a3.name && c.value === a3.value; });
      return bos.length === 1 ? bos[0] : null;
    }
    var adres = t.getAttribute('data-a5-git');
    var ayni = cipler.filter(function (c) { return c.getAttribute('data-a5-git') === adres; });
    if (ayni.length === 1) return ayni[0];
    if (ayni.length === 2) return ayni.filter(function (c) { return !c.classList.contains('aktif'); })[0] || null;
    return null;
  }

  /* 92.2 · Süzgeç açıkken arama kutusu kanonun şeritte verdiği tabanın
     (`flex-basis`) altına ezilmez: sığmayan süzgeç düğmeleri alt satıra
     sarar, arama kutusu ve sağ küme ilk satırda kalır. Kanonun zaten
     sardığı dar ekranda şerit kanonun kendisidir.
     107.1 (patron, 30 Eyl) · Süzgeç kapalıyken de: 1100'de üç ekranın arama
     kutusu kapalı hâlde 15–58 px'e eziliyordu (ölçüldü).
     109.2 · Temizle'si olmayan şeritte de (koşul ölçü, ekran listesi yok):
     Video ve Mutfağa Giriş'in arama kutusu 1440'ta 33 ve 152 px'e eziliyordu
     (ölçüldü); koruma Temizle'yi şart koştuğu için hiç koşmuyordu. Bu iki
     şeridin açılırları kanonun sınıfsız sarmalayıcısında (`display:contents`):
     flex öğesi sarmalayıcı değil açılırın kendisidir, sayım ve `order` ona. */
  function aramaKoru(serit, tazele) {
    if (!serit) return;
    serit.classList.remove('arama-korunur');
    $$(':scope > .suzgec-alt, :scope > div:not([class]) > .suzgec-alt', serit).forEach(function (e) { e.classList.remove('suzgec-alt'); });
    var sag = serit.querySelector(':scope > .sag');
    var arama = [].filter.call(serit.children, function (e) {
      return e.matches('input[type=search], .panel-arama-girdi') || !!e.querySelector('input[type=search], .panel-arama-girdi');
    })[0];
    if (!arama || getComputedStyle(serit).flexWrap !== 'nowrap') return;
    var taban = parseFloat(getComputedStyle(arama).flexBasis);
    if (!(taban > 0) || arama.getBoundingClientRect().width >= taban - 0.5) return;
    serit.classList.add('arama-korunur');
    var cs = getComputedStyle(serit);
    var ara = parseFloat(cs.columnGap) || 0;
    var yer = serit.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0) - 1;
    var akista = function (e) {
      var s = getComputedStyle(e);
      return s.display !== 'none' && s.position !== 'absolute' && s.position !== 'fixed';
    };
    var akis = [];
    [].forEach.call(serit.children, function (e) {
      if (getComputedStyle(e).display === 'contents') [].forEach.call(e.children, function (c) { if (akista(c)) akis.push(c); });
      else if (akista(e)) akis.push(e);
    });
    var sabit = function (e) { return e === arama || e === sag || e.matches('.suzgec-tasma, .suzgec-sayac'); };
    var olcu = akis.map(function (e) { return e === arama ? taban : e.getBoundingClientRect().width; });
    var dolu = -ara;
    akis.forEach(function (e, i) { if (sabit(e)) dolu += olcu[i] + ara; });
    if (dolu > yer) { serit.classList.remove('arama-korunur'); return; }
    var sardi = false;
    akis.forEach(function (e, i) {
      if (sabit(e)) return;
      if (!sardi && dolu + olcu[i] + ara <= yer) { dolu += olcu[i] + ara; return; }
      sardi = true;
      e.classList.add('suzgec-alt');
    });
    var tasma = serit.querySelector(':scope > .suzgec-tasma');
    if (tazele && tasma && !tasma.hidden) window.dispatchEvent(new Event('resize'));
  }
  var aramaZaman;
  function aramaTazele() { $$('.suzgec-cubuk').forEach(function (s) { aramaKoru(s); }); }
  window.addEventListener('resize', function () {
    clearTimeout(aramaZaman);
    aramaZaman = setTimeout(aramaTazele, 200);
  });
  /* 107.1 · Açılıştaki ölçü yazı tipleri yüklenmeden alınıyor; yüklenince düğmeler genişliyor ve arama kutusu
     tabanın altına iniyordu (Kuponlar 1440, süzgeç kapalı: ölçüde 200, sonra 192 px). */
  if (document.fonts) {
    document.fonts.ready.then(aramaTazele);
    document.fonts.addEventListener('loadingdone', aramaTazele);
  }
  window.addEventListener('load', aramaTazele);

  function suzgecUygula(yuzey) {
    /* Kip seçici satır süzmez (sıralama · para birimi · tarih aralığı ·
       gösterim · hedef dil) — bildirimi markup'ta: `data-suzgec-disi`. */
    if (yuzey.hasAttribute('data-suzgec-disi')) { sunucuyaDon(yuzey.closest('.kart') || document); return; }
    var kart = yuzey.closest('.kart') || document;
    /* 🔴 VERİ TABLOSU, YÜKLENİYOR İSKELETİ DEĞİL (karar 33, 30 Eyl).
       Paket Alımları, Ödemeler, Faturalar ve Üyeler kartın içinde, veri
       tablosundan ÖNCE gizli bir yükleniyor iskeleti taşıyor
       (`[aria-busy="true"]`, 5 satır). Kartın ilk tablosunu alan yazım onu
       süzüyordu (ölçüldü, gerçek tık): sayaç sunucunun 3'ü yerine 5 diyordu;
       çip seçilince iskelet süzülüp sayaç 0 ve "Bu süzgeçle sonuç yok"
       açılıyordu, sunucunun satırı ekrandayken. İskelet tablo da gövde de
       olabilir; ikisi de atlanır. */
    var tablo = $$('.tablo, table', kart).filter(function (t) { return !t.closest('[aria-busy="true"]'); })[0];
    if (!tablo) return;
    var govde = [].filter.call(tablo.tBodies, function (b) { return !b.closest('[aria-busy="true"]'); })[0];
    if (!govde) return;

    var cipler = $$('.cip.suzgec', yuzey);
    if (!cipler.length) return;
    var tumu = tumuCipi(cipler);
    var degerCipleri = cipler.filter(function (c) { return c !== tumu; });
    var secili = degerCipleri.filter(function (c) { return c.classList.contains('aktif'); });

    if (tumu) tumu.classList.toggle('aktif', secili.length === 0);
    cipler.forEach(function (c) { c.setAttribute('aria-selected', String(c.classList.contains('aktif'))); });

    /* Aynı kartın BÜTÜN süzgeçleri VE ile birleşir. */
    var yuzeyler = $$('.acilir-yuzey.suzgec', kart)
      .filter(function (y) { return !y.hasAttribute('data-suzgec-disi'); });
    var secimler = yuzeyler.map(function (y) {
      var cs = $$('.cip.suzgec', y);
      var t = tumuCipi(cs);
      var n = notrCip(y, cs);
      return cs.filter(function (c) { return c !== t && c !== n && c.classList.contains('aktif'); })
        .map(function (c) { return cipDegeri(c); });
    });
    /* Sunucuda süzülen eksen (A4 `data-a4-eksen`: çip adrese gider, satırı
       sunucu süzer) satır METNİNDE aranmaz; çipin adı satırda geçmeyebilir.
       İskelet düzelince ölçüldü: Ödemeler "PayTR" ve Faturalar "Yenileme"
       sunucunun bastığı satırı gizliyor, sayacı 0'a çevirip boş durumu
       açıyordu. Açık süzgeç sayısına ve "Temizle"ye girmeye devam eder.
       A5 (`data-a5-git`) ve A1 (`data-a1-adres`) çipleri de adrese gider
       (arayuz-23, gerçek tık): Kuponlar "Yüzde indirim" ve "Ücretsiz",
       Paketler "Aylık" sunucunun bastığı satırı gizliyordu. */
    var sunucuda = function (y) { return !!(y.closest('[data-a4-eksen], [data-a3-eksen]') || y.querySelector('.cip[data-a5-git], .cip[data-a1-adres]')); };
    var kume = secimler.filter(function (k, i) { return k.length && !sunucuda(yuzeyler[i]); });

    var gorunur = 0;
    [].forEach.call(govde.rows, function (tr) {
      var t = (tr.textContent || '').toLocaleLowerCase('tr');
      var kal = kume.every(function (k) {
        return k.some(function (v) { return t.indexOf(v) !== -1; });
      });
      tr.hidden = !kal;
      if (kal) gorunur++;
    });

    /* 🔴 SAYFALANAN LİSTEDE ŞERİT SUNUCUNUN TOPLAMINI SÖYLER (karar 40, 30 Eyl).
       Sunucu sayfa başına 10 satır basıyor, şerit toplamı. Görünür satırı
       yazan yazım 14 kayıtlık listede "10", ikinci sayfada "4" diyordu
       (ölçüldü, gerçek tık); sayfa bilgisi sayfalayıcıda. "Ezmemek" yetmez:
       kit (`suzgecTazele`) adresteki süzgeçle açılışta şeride panelden ÖNCE
       belgenin ilk tbody'sinin sayısını yazıyor (iskeletli listede "0").
       Toplam Blade'in şeride bastığı `data-sunucu-toplam`dan okunur, şeritteki
       metinle aynı biçimde. Satırı tarayıcıda süzen bir çip seçiliyse (`kume`)
       görünür sayı kalır. */
    var sayac = kart.querySelector('.suzgec-sayac b');
    if (sayac) {
      var toplam = sayac.closest('.suzgec-sayac').getAttribute('data-sunucu-toplam');
      sayac.textContent = toplam !== null && !kume.length ? toplam : String(gorunur);
    }
    /* KÖ-D6b · §4'ün YAZILI AMA UYGULANMAMIŞ yarısı: "Temizle düğmesi
       YALNIZ süzgeç açıkken görünür". Uygulanmadığı için düğme her zaman
       oradaydı ve temizlenecek bir şey yokken tıklanınca hiçbir şey
       olmuyordu — ölü buton kapısı onu haklı olarak sayıyordu. Kuralı
       uygulamak hem kusuru hem de kapının kırmızısını kapatır. */
    var acik = secimler.reduce(function (a, k) { return a + k.length; }, 0);
    /* ⚠ YALNIZ SÜZGEÇ yüzeylerinin "Temizle"si — kolon seçicideki
       "Sıfırla" da aynı `data-eylem`i taşıyor ama işi BAŞKA (kolonları
       geri getirir) ve süzgeç açık olmasa da anlamlıdır. İlk yazımda
       ikisini birden gizledim ve kolon sıfırlama sessizce kayboldu:
       *aynı ada bakan kanca, iki ayrı işi tek iş sanar.* */
    kart.querySelectorAll('.suzgec-cubuk [data-eylem="suzgec-temizle"], .acilir-yuzey.suzgec [data-eylem="suzgec-temizle"]')
      .forEach(function (t) { t.hidden = acik === 0; });
    var sayi = document.querySelector('[data-rol="suzgec-sayisi"]');
    if (sayi) sayi.textContent = acik ? acik + ' süzgeç açık' : '';
    var serit = kart.querySelector('.suzgec-cubuk');
    aramaKoru(serit, true);
    var sagTasiyor = function () {
      var sag = serit && serit.querySelector(':scope > .sag');
      return !!sag && sag.getBoundingClientRect().right >
        serit.getBoundingClientRect().right - (parseFloat(getComputedStyle(serit).paddingRight) || 0) + 1;
    };
    if (sagTasiyor()) {
      window.dispatchEvent(new Event('resize'));
      setTimeout(function () { if (sagTasiyor()) window.dispatchEvent(new Event('resize')); }, 250);
    }
    /* 🔴 "HİÇ YOK" İLE "SÜZGEÇ ELEDİ" AYRI GÖRÜNMELİ. Ekranda bir boş
       durum yüzeyi varsa o açılır; YOKSA sessizce boş bir tablo kalıyordu
       ve kullanıcı süzgecin bozuk olduğunu sanıyordu (ölçüldü: dört
       ekranda "BOŞ DURUM YOK"). Kitin kendi geri düşüşüyle aynı kalıp —
       `.suzgec-bos-satiri` — burada da kurulur; markup ÜRETMEK değil,
       DURUMU söylemek (toast'la aynı sınıf).
       🔴 SUNUCUNUN SEÇTİĞİ BOŞ DURUM KAZANIR (karar 130.5, lead 1 Eki). İlk
       yazım kartın İLK boş durumunu görünür satır 0 olunca açıyordu: sunucu
       süzgeçle boş liste döndürünce "Henüz kupon yok" (kayıt varken) "Bu
       süzgeçle sonuç yok"un yanında açılıyordu (liste kapısı, 1440 süzgeç
       görünümleri: 19 sayfa). Boş durumların açık/kapalı hâli sunucunundur;
       istemci yalnız KENDİ çip süzgeci sunucunun bastığı satırların hepsini
       eleyince süzgeç boş durumunu açar, ekranda o yoksa geri düşüş satırı.
       Metne bakılmaz (dile göre değişir): ad `data-durum`dan. */
    var kap = tablo.closest('.tablo-kap');
    var durumlar = bosDurumlari(kart);
    if (durumlar.length) {
      var veri = [].filter.call(govde.rows, function (r) { return !r.classList.contains('suzgec-bos-satiri'); });
      var kalan = veri.filter(function (r) { return !r.hidden; }).length;
      var sunucu = sunucuHali(durumlar, veri.length);
      var eledi = kume.length > 0 && veri.length > 0 && kalan === 0;
      var sb = suzgecBosu(durumlar);
      durumlar.forEach(function (d) { d.hidden = sunucu.get(d); });
      if (eledi && sb) sb.hidden = false;
      if (kap) kap.hidden = kalan === 0 && durumlar.some(function (d) { return !d.hidden; });
      bosSatiri(tablo, govde, eledi && !sb);
    } else {
      if (kap) kap.hidden = false;
      bosSatiri(tablo, govde, gorunur === 0 && acik > 0);
    }
  }

  /* Kartın liste boş durumları; yetkisiz, servis hatası ve yükleniyor değil. */
  function bosDurumlari(kart) {
    return $$('.bos-durum', kart).filter(function (d) {
      return !d.matches('.yetkisiz, .servis-hatasi, [data-durum="yetkisiz"], [data-durum="servis"], [data-durum="yukleniyor"]');
    });
  }
  /* Süzgeç boş durumu adıyla: `bos-suzgec`; "hiç yok"u `bos-ilk` olan ekranda süzgecinki `bos`. */
  function suzgecBosu(durumlar) {
    var ad = function (n) { return durumlar.filter(function (d) { return d.getAttribute('data-durum') === n; })[0] || null; };
    return ad('bos-suzgec') || (ad('bos-ilk') ? ad('bos') : null);
  }
  /* Sunucunun hâli ilk görüşte saklanır. ⚠ Kit (`admin-kit.js` `suzgecTazele`: adresteki
     süzgeçle açılışta bu dosyadan ÖNCE, kit çipinde de) belgenin İLK `.bos-durum`unu gizler.
     Sunucu boş listede bir boş durum açar; liste boşken kartta hiçbiri açık değilse kitin
     gizlediği o ilk boş durumdu ve sunucunun seçimi odur. */
  var SUNUCU_HALI = new WeakMap();
  function sunucuHali(durumlar, veri) {
    var yeni = durumlar.filter(function (d) { return !SUNUCU_HALI.has(d); });
    if (!yeni.length) return SUNUCU_HALI;
    yeni.forEach(function (d) { SUNUCU_HALI.set(d, d.hidden); });
    var ilk = document.querySelector('.bos-durum');
    if (veri === 0 && yeni.indexOf(ilk) !== -1 && durumlar.every(function (d) { return SUNUCU_HALI.get(d); })) SUNUCU_HALI.set(ilk, false);
    return SUNUCU_HALI;
  }
  /* 🔴 İSTEMCİ SÜZGECİ OLMAYAN KARTTA DA SUNUCUNUN HÂLİ (karar 136, lead 1 Eki). Onarım yalnız yukarıdaki
     boş durum bloğundaydı ve `suzgecUygula` `data-suzgec-disi` yüzeyde ilk satırda dönüyor: tek yüzeyi
     sunucuda süzen Sistem Durumu "Bağlantılar" kartında kitin gizlediği "Bu süzgeçle sonuç yok" hiç geri
     açılmıyordu (liste kapısı, üç `s[durum]` görünümü: sunucu açık basıyor, tablo boş). Kartta istemci
     süzgeci varsa iş onundur; yoksa istemci süzmez, yalnız sunucunun hâli uygulanır. */
  function sunucuyaDon(kart) {
    if ($$('.acilir-yuzey.suzgec', kart).some(function (y) { return !y.hasAttribute('data-suzgec-disi'); })) return;
    var durumlar = bosDurumlari(kart);
    var tablo = $$('.tablo, table', kart).filter(function (t) { return !t.closest('[aria-busy="true"]'); })[0];
    var govde = tablo && [].filter.call(tablo.tBodies, function (b) { return !b.closest('[aria-busy="true"]'); })[0];
    if (!durumlar.length || !govde) return;
    var veri = [].filter.call(govde.rows, function (r) { return !r.classList.contains('suzgec-bos-satiri'); });
    var sunucu = sunucuHali(durumlar, veri.length);
    durumlar.forEach(function (d) { d.hidden = sunucu.get(d); });
  }
  /* Geri düşüş satırı (kitinkiyle aynı kalıp). */
  function bosSatiri(tablo, govde, goster) {
    var bs = govde.querySelector('.suzgec-bos-satiri');
    if (goster) {
      if (!bs) {
        bs = document.createElement('tr');
        bs.className = 'suzgec-bos-satiri';
        var kolon = (tablo.tHead && tablo.tHead.rows[0]) ? tablo.tHead.rows[0].cells.length
                  : (govde.rows[0] ? govde.rows[0].cells.length : 1);
        bs.innerHTML = '<td colspan="' + kolon + '"><div class="sonuc-kutu">' +
          '<span class="sonuc-bas"><i class="fa-solid fa-filter-circle-xmark" aria-hidden="true"></i> ' +
          'Bu süzgeçle eşleşen kayıt yok</span></div></td>';
        govde.appendChild(bs);
      }
      bs.hidden = false;
    } else if (bs) { bs.hidden = true; }
  }

  document.addEventListener('click', function (e) {
    var c = e.target.closest('.acilir-yuzey.suzgec .cip.suzgec');
    if (c) {
      var y = c.closest('.acilir-yuzey');
      /* "Tümü" DIŞLAYICIDIR — öbürlerini düşürür. */
      var cs = $$('.cip.suzgec', y);
      if (c === tumuCipi(cs)) {                    /* "Tümü" DIŞLAYICIDIR */
        cs.forEach(function (x) { if (x !== c) x.classList.remove('aktif'); });
      }
      setTimeout(function () { suzgecUygula(y); }, 0);
      return;
    }
    var t = e.target.closest('[data-eylem="suzgec-temizle"]');
    if (!t) return;
    var kart = t.closest('.kart') || document;
    /* KÖ-D6c · KOLON SEÇİCİDEKİ "Sıfırla" GERÇEKTEN SIFIRLASIN.
       Markup ona da `data-eylem="suzgec-temizle"` yazmıştı; kit o eylemi
       süzgeç için tanıyor ve kolon listesine hiç dokunmuyordu — tıklanınca
       hiçbir şey olmuyordu (§11). İş adına değil, DURDUĞU YERE göre
       belirlenir: kolon seçicinin içindeyse kolonları geri getirir. */
    var yuzey = t.closest('.acilir-yuzey');
    /* ⚠ `.kolon-secim` sınıfı YÜZEYİN KENDİSİNDE olabiliyor (markup:
       `<div class="acilir-yuzey saga kolon-secim" id="kol-0">`), kit
       sonradan kurduğunda ise İÇİNDE bir kap olarak doğuyor. İlk yazım
       yalnız içeriye baktı ve kolon "Sıfırla"sı yine ölü kaldı —
       *kancanın iki biçimden yalnız birini tanıması.* */
    if (yuzey && (yuzey.classList.contains('kolon-secim')
        || yuzey.querySelector('.kolon-secim, [data-kolon-anahtar]'))) {
      var acildi = 0;
      yuzey.querySelectorAll('input[type="checkbox"]').forEach(function (k) {
        if (!k.disabled && !k.checked) { k.checked = true; k.dispatchEvent(new Event('change', { bubbles: true })); acildi++; }
      });
      toast(acildi ? acildi + ' kolon geri getirildi.' : 'Bütün kolonlar zaten görünür.', acildi ? 'basarili' : 'bilgi');
      return;
    }
    $$('.acilir-yuzey.suzgec:not([data-suzgec-disi])', kart).forEach(function (y) {
      var cs = $$('.cip.suzgec', y);
      var t = tumuCipi(cs);
      cs.forEach(function (x) { if (x !== t) x.classList.remove('aktif'); });
      suzgecUygula(y);
    });
  });

  /* 🔴 KİT ŞERİDE BELGENİN İLK TBODY'SİNİ YAZAR (karar 47.2, 30 Eyl).
     Kitin `suzgecTazele`si (adresteki süzgeçle açılışta; admin-kit.js ~1380, yazanın yığını ölçüldü) belgenin İLK
     tbody'sinin görünür satırını şeride yazar. Liste sayfalıysa bu sayfa sayısıdır: Yasal'ın dil görünümü 25 metin
     varken "12 metin" diyordu. Yüzeyleri panelin süzgecine girmeyen listede (`data-suzgec-disi`) onu düzelten yoktu;
     yüzeyli listede `suzgecUygula` zaten yazar. Kural: "N / T" şeridinde `b` = görünür veri satırı; tek sayılı şeritte
     veri satırı süzülmüyorsa sunucunun toplamı (`data-sunucu-toplam`), süzülüyorsa görünür sayı.
     Aramada (`aramada`) yüzeyli kartta da koşar ve özniteliksiz tek sayılıda görünür veri satırını yazar (karar 47.3). */
  function seritDuzelt(aramada) {
    var b = document.querySelector('.suzgec-sayac b');
    if (!b) return;
    var serit = b.closest('.suzgec-sayac');
    var kart = serit.closest('.kart') || document;
    if (!aramada && kart.querySelector('.acilir-yuzey.suzgec:not([data-suzgec-disi])')) return;
    var tablo = $$('.tablo, table', kart).filter(function (t) { return !t.closest('[aria-busy="true"]'); })[0];
    var govde = tablo && [].filter.call(tablo.tBodies, function (g) { return !g.closest('[aria-busy="true"]'); })[0];
    if (!govde) return;
    var veri = [].filter.call(govde.rows, function (r) {
      return !r.classList.contains('suzgec-bos-satiri') && !r.classList.contains('grup-satiri');
    });
    var gorunen = veri.filter(function (r) { return !r.hidden; }).length;
    var toplam = serit.getAttribute('data-sunucu-toplam');
    if (/^\s*\/\s*[\d.]/.test(b.nextSibling ? b.nextSibling.textContent : '')) b.textContent = String(gorunen);
    else if (toplam !== null) b.textContent = gorunen === veri.length ? toplam : String(gorunen);
    else if (aramada) b.textContent = String(gorunen);
  }

  /* 🔴 KİTİN ARAMASI DA ŞERİDE BELGENİN İLK TBODY'SİNİ YAZAR (karar 47.3, 30 Eyl).
     Kitin arama dinleyicisi (admin-kit.js ~2494, `document` üzerinde) her tuşta belgenin İLK tbody'sini süzüp sayısını
     ilk `.suzgec-sayac b`ye yazar. Ölçüldü (Enter'sız, gerçek tuş): iskeletli listelerde (Paket Alımları, Ödemeler,
     Faturalar, Üyeler) ilk gövde gizli yükleniyor iskeleti; şerit "0" diyor, 10 satır görünür duruyor. Mutfağa Giriş'te
     ilk gövde Konular kartının; şerit o tablonun sayısını yazıyor. Rozetler'de grup başlığı satırları da sayılıyor
     (kutu silinince 91 değil 97). Dinleyici `window`da: olay belgeden sonra oraya kabarır, kit yazdıktan SONRA koşar.
     Satır gizleme kitin işi, değişmez; yalnız şerit görünen veri satırını (ya da toplamı) söyler. */
  window.addEventListener('input', function (e) {
    if (e.target.closest && e.target.closest('.suzgec-cubuk input[type=search], .suzgec-cubuk .panel-arama-girdi')) { suzgecDisiKoru(); seritDuzelt(true); }
  });

  /* 🔴 SÜZGEÇ DIŞI GÖVDE: KİTİN İLK TBODY'Sİ BAŞKA KARTIN OLABİLİR (karar 63.4, 30 Eyl).
     Kit aramayı (tuşta) ve adresteki ölçütü (açılışta, `suzgecTazele`) belgenin İLK tbody'sine uygular. Mutfağa Giriş'te
     arama kutusu Dersler kartında, ilk tbody Konular'ın: yazınca Konular 11 → 1, Enter'dan sonra 0 ve şerit "0 ders"
     (sunucu 6). Donörde de böyle (7 → 0; maket artığı, ölçüldü). `data-suzgec-disi` taşıyan gövdenin satırları kitin
     süzgecine girmez: kit yazdıktan sonra sunucunun bastığı hâle döner (gizleme kalkar, satır kaldırılmaz; o gövdenin
     sunucu satırı `hidden` basılmıyor). Şeridi `seritDuzelt(true)` arama kutusunun kartından sayar. */
  function suzgecDisiKoru() {
    var ilk = document.querySelector('.tablo tbody, table tbody');
    if (!ilk || !ilk.closest('[data-suzgec-disi]')) return false;
    [].forEach.call(ilk.rows, function (r) {
      var gizli = r.classList.contains('suzgec-bos-satiri');
      if (r.hidden !== gizli) r.hidden = gizli;
    });
    var tablo = ilk.closest('table');
    if (tablo && tablo.hidden) tablo.hidden = false;
    return true;
  }

  /* ═══════════════════════════════════════════════════════════════════
     BAĞLAMA — kit'ten SONRA, ve kit satır ekleyince YENİDEN
     ⚠ Kit `formDoldur` ile satır SAYISINI kayda göre değiştiriyor ve bu
       `Lkur`dan sonra olabiliyor. Sabit bir "kurulum anı" yok; bu yüzden
       hem olayla hem MutationObserver'la dinlenir. Tek koşumluk kurulum,
       "kaydı yükledikten sonra sayı eski kalır" kusurunu doğururdu.
     ═══════════════════════════════════════════════════════════════ */
  function bagla() {
    tumHesaplar();
    eslesmeHesapla();
    $$('[data-siralama-olcutu]').forEach(olcutYaz);
    /* Süzgeç yüzeyleri açılışta bir kez hizalanır: "Temizle" düğmesi
       §4 gereği kapalı başlar, sayaç sıfırlanır. */
    $$('.acilir-yuzey.suzgec').forEach(suzgecUygula);
    seritDuzelt(suzgecDisiKoru());
  }

  document.addEventListener('input', function (e) {
    if (e.target.closest('.adim-liste, .kalem-listesi')) tumHesaplar();
    if (e.target.closest('[data-kap-kategori]')) eslesmeHesapla();
  });
  document.addEventListener('change', function (e) {
    if (e.target.closest('.adim-liste, .kalem-listesi')) tumHesaplar();
    var o = e.target.closest && e.target.closest('[data-siralama-olcutu]');
    if (o) olcutYaz(o);
    if (e.target.closest('[data-kap-kategori]')) eslesmeHesapla();
  });
  /* Satır ekle / sil / sırala — kit kendi işini bitirdikten SONRA. */
  document.addEventListener('click', function () { setTimeout(bagla, 0); });

  var gozcu = new MutationObserver(function () { bagla(); });
  function gozle() {
    $$('.adim-liste, .kalem-listesi, [data-kap-kategori] .cipler').forEach(function (l) {
      gozcu.observe(l, { childList: true, subtree: true });
    });
  }

  function baslat() { gozle(); bagla(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(baslat, 0); });
  else setTimeout(baslat, 0);

  window.GEK_D = { hesapla: tumHesaplar, eslesme: eslesmeHesapla, bagla: bagla };
})();

/* ═══════════════════════════════════════════════════════════════════
   KOLONLAR'DA İŞARETLENEN SÜTUN GÖRÜNÜR (karar 46.3 · 49.1, 30 Eyl)
   ───────────────────────────────────────────────────────────────────
   ÖLÇÜLDÜ (gerçek tık, 12 liste): kitin kolon disiplini (`kolonDisiplini`, en çok 4 veri sütunu) sunucunun açık
   bastığı sütunu gizleyip kutuyu işaretsiz yapıyor. Kullanıcı o kutuyu işaretleyince:
     · A4 (Ödemeler "Yöntem", Faturalar "Kesim tarihi", Paket Alımları "Ücret", Üyeler "Puan"): sürücü sütunu
       adrese (`?kolon=`) yazıyor, sunucu basıyor, kit yeniden gizliyor ve kutuyu yine boşaltıyor;
     · A5 / A1 (Entegrasyonlar, Kuponlar, Paketler, Sayfalar, Yasal): kutunun adresi sunucunun kümesini çeviriyor —
       sunucu sütunu açık bildiği için adres onu ÇIKARIYOR ve sütun büsbütün kalkıyor.
   Tık bir şey yapıyor gibi görünüp yapmıyordu: yalan yüzey.
   Kural: kullanıcının açık seçimi disiplini yener. Adreste `kolon` varsa kutunun sunucudaki işareti
   (`defaultChecked`) sütunun hâlidir. Adreste yoksa A5/A1 kutularının adresi EKRANDA görünen kümeden kurulur:
   sunucunun çevirdiği kümeden disiplinin gizledikleri düşer, tıklanan gizliyse eklenir — işaretlenen gelir,
   kaldırılan gider, başka sütun kıpırdamaz. Kanon değişmez; disiplin açılışta aynen koşar. */
(function () {
  'use strict';
  var $$ = function (s, k) { return [].slice.call((k || document).querySelectorAll(s)); };
  function kolonSec() {
    var acik = new URLSearchParams(location.search).has('kolon');
    var kartlar = [];
    $$('[data-kolon-anahtar]').forEach(function (k) {
      var kart = k.closest('.kart') || document;
      if (kartlar.indexOf(kart) === -1 && kart.querySelector('table[data-kolon-disiplin="1"]')) kartlar.push(kart);
    });
    kartlar.forEach(function (kart) {
      var kutular = $$('[data-kolon-anahtar]', kart);
      if (acik) {
        kutular.forEach(function (k) {
          k.checked = k.defaultChecked;
          $$('[data-kolon="' + k.getAttribute('data-kolon-anahtar') + '"]', kart)
            .forEach(function (h) { h.classList.toggle('gizli', !k.defaultChecked); });
        });
        return;
      }
      var gizli = kutular.filter(function (k) { return k.defaultChecked && !k.checked; })
        .map(function (k) { return k.getAttribute('data-kolon-anahtar'); });
      if (!gizli.length) return;
      kutular.forEach(function (k) {
        var ad = k.hasAttribute('data-a5-git') ? 'data-a5-git' : k.hasAttribute('data-a1-adres') ? 'data-a1-adres' : null;
        if (!ad || k.disabled) return;
        var a = k.getAttribute('data-kolon-anahtar');
        var u = new URL(k.getAttribute(ad), location.href);
        var kume = (u.searchParams.get('kolon') || '').split(',')
          .filter(function (x) { return x && x !== '0' && (x === a || gizli.indexOf(x) === -1); });
        if (gizli.indexOf(a) !== -1 && kume.indexOf(a) === -1) kume.push(a);
        kume.sort(function (x, y) { return parseInt(x, 10) - parseInt(y, 10); });
        u.searchParams.set('kolon', kume.join(','));
        k.setAttribute(ad, u.pathname + '?' + u.searchParams.toString());
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kolonSec);
  else kolonSec();
})();

/* eklendi (revize, 29 Eyl 00:2x · form düzeni ekibi): SEKME ŞERİDİ TAŞMASI — sayfa ve form sekmeleri.
   Sığmayan şerit yatay kayar; hangi kenarda devamı varsa şerit `data-serit-tasma`="sol" · "sag" · "sol sag"
   taşır ve o kenar solar (`gastro-ek.css`). Açık sekme görünür alana gelir: açılışta (sayfa sekmesi yeni sayfa
   yükler) ve sekme değişince. Sayfa dikeyde kaydırılmaz; yalnız şeridin kendi yatay kaydırması değişir.
   Kanonun `.tasiyor` kaldıracını kit hiç kurmuyor (ölçüldü: Taksonomi şeridi 1052 px'e 1573 px içerikle
   solmasız ve son sekmeleri kesik duruyordu). Dil rayı (`.dil-sekmeler`) kapsam dışı.
   KAYDIRICI (panel revize G9·3, patron 2 Eki: "sığmıyorsa yatay kaydırılan şerit: kenarlarda solma maskesi + sol/sağ
   ok düğmeleri, aktif adım her zaman görünür alana kaydırılsın, fareyle sürükleme ve tekerlekle kaydırma çalışsın.
   Aynı davranış bütün panelde sığmayan sekme satırlarında geçerli."):
   · Ok, donörün sayfalama okudur (`admin-arama-yonetimi.html`: `.sayfa-dugme.sade.ok` + `fa-chevron-left/right`).
     Şeridin ÖNÜNE kardeş olarak eklenir: `role=tablist` yalnız sekme taşır, sarmalayıcı ya da arkaya eklenen öğe
     kanonun `.kart > .sekmeler + *` · `.sekmeler + .suzgec-cubuk` kurallarını bozardı. Şeridin kenarına CSS çapa
     konumuyla oturur (`gastro-ek.css`, `data-serit-no`); çapayı bilmeyen tarayıcıda ok basılmaz, gerisi kalır.
   · Ok yalnız devamı olan kenarda görünür (solmayla aynı kenar); taşmayan şeritte ne ok ne solma. Ok bir sekme
     kaydırır: o yönde yarım kalan ilk sekmenin eni ve aralık kadar; o sekme bütünüyle görünür alana gelir. Gizlenen okta odak varsa öbür oka geçer.
   · Açık sekme animasyonsuz `scrollIntoView({inline:'nearest', block:'nearest'})` ile gelir; şeridin
     `scroll-padding-inline`ı onu okun ve solmanın altında bırakmaz; sayfa dikeyde kıpırdarsa yeri geri konur.
   · Fareyle sürükleme 5 px eşiği aşınca başlar; bırakınca gelen tık yutulur (sekme değişmez, bağ gitmez).
   · Dikey tekerlek yalnız şerit taşarken ve o yönde gidecek yer varken yataya çevrilir; uca gelince sayfa kayar. */
(function () {
  'use strict';
  var $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var CAPA = !!(window.CSS && CSS.supports && CSS.supports('anchor-name', '--a') && CSS.supports('position-anchor', '--a'));
  var CAPA_SAYISI = 12; /* `gastro-ek.css`teki çapa adları: --serit-1 … --serit-12 */
  var ESIK = 5;
  var sonNo = 0;
  var azHareket = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  function seritler() { return $$('.panel-sayfa [role="tablist"]:not(.dil-sekmeler)'); }
  function tasiyor(t) { return t.scrollWidth > t.clientWidth + 1; }
  function sekmeleri(t) { return [].slice.call(t.children).filter(function (e) { return e.offsetWidth > 0; }); }
  function gorunenAlan(t) {
    var c = getComputedStyle(t); var k = t.getBoundingClientRect();
    return { sol: k.left + (parseFloat(c.scrollPaddingLeft) || 0), sag: k.right - (parseFloat(c.scrollPaddingRight) || 0) };
  }
  /* O yönde yarım kalan ilk sekme kadar (eni + aralık) kayar; sekmenin gizli kısmı daha uzunsa o kadar. */
  function okla(t, yon) {
    var a = gorunenAlan(t); var fark = 0;
    var aralik = parseFloat(getComputedStyle(t).columnGap) || 0;
    var s = sekmeleri(t);
    if (yon < 0) s.reverse();
    for (var i = 0; i < s.length && !fark; i += 1) {
      var r = s[i].getBoundingClientRect();
      if (yon > 0 && r.right > a.sag + 1) fark = Math.max(r.right - a.sag, r.width + aralik);
      else if (yon < 0 && r.left < a.sol - 1) fark = -Math.max(a.sol - r.left, r.width + aralik);
    }
    if (!fark) fark = yon * Math.max(1, (a.sag - a.sol) / 2);
    t.scrollBy({ left: fark, behavior: azHareket && azHareket.matches ? 'auto' : 'smooth' });
  }
  function okKur(t, yon) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'sayfa-dugme sade ok';
    b.setAttribute('data-serit-ok', yon);
    b.setAttribute('data-serit-no', t.getAttribute('data-serit-no'));
    b.setAttribute('aria-label', yon === 'sol' ? 'Önceki sekmeler' : 'Sonraki sekmeler');
    b.hidden = true;
    b.innerHTML = '<i class="fa-solid fa-chevron-' + (yon === 'sol' ? 'left' : 'right') + '" aria-hidden="true"></i>';
    b.addEventListener('click', function () { okla(t, yon === 'sol' ? -1 : 1); });
    return b;
  }
  function oklar(t) {
    if (t.__seritOklar || !CAPA || sonNo >= CAPA_SAYISI) return t.__seritOklar || null;
    sonNo += 1;
    t.setAttribute('data-serit-no', String(sonNo));
    var o = { sol: okKur(t, 'sol'), sag: okKur(t, 'sag') };
    t.parentNode.insertBefore(o.sol, t);
    t.parentNode.insertBefore(o.sag, t);
    t.__seritOklar = o;
    return o;
  }
  function durumYaz(t) {
    var sol = t.scrollLeft > 1;
    var sag = t.scrollLeft + t.clientWidth < t.scrollWidth - 1;
    var d = sol && sag ? 'sol sag' : sol ? 'sol' : sag ? 'sag' : '';
    if (d) t.setAttribute('data-serit-tasma', d); else t.removeAttribute('data-serit-tasma');
    var o = d ? oklar(t) : t.__seritOklar;
    if (!o) return;
    var odak = document.activeElement;
    o.sol.hidden = !sol;
    o.sag.hidden = !sag;
    if (d) t.setAttribute('data-serit-oklu', ''); else t.removeAttribute('data-serit-oklu');
    if ((odak === o.sol && !sol) || (odak === o.sag && !sag)) {
      var yedek = sol ? o.sol : sag ? o.sag : t.querySelector('[role="tab"][tabindex="0"]');
      if (yedek) yedek.focus({ preventScroll: true });
    }
  }
  function aciginGorunsun(t) {
    var s = t.querySelector('[role="tab"][aria-selected="true"]');
    if (!s || !tasiyor(t)) return;
    var x = window.scrollX; var y = window.scrollY;
    try { s.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'instant' }); }
    catch (h) { s.scrollIntoView({ inline: 'nearest', block: 'nearest' }); }
    if (window.scrollX !== x || window.scrollY !== y) window.scrollTo(x, y);
  }
  function suruklemeKur(t) {
    var bas = null;
    var yut = false;
    t.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !tasiyor(t)) return;
      bas = { x: e.clientX, sol: t.scrollLeft, id: e.pointerId, surukluyor: false };
    });
    t.addEventListener('pointermove', function (e) {
      if (!bas || e.pointerId !== bas.id) return;
      var dx = e.clientX - bas.x;
      if (!bas.surukluyor) {
        if (Math.abs(dx) < ESIK) return;
        bas.surukluyor = true;
        try { t.setPointerCapture(e.pointerId); } catch (h) { /* imleç bırakılmış */ }
        t.setAttribute('data-serit-surukleniyor', '');
        if (window.getSelection) window.getSelection().removeAllRanges();
      }
      t.scrollLeft = bas.sol - dx;
    });
    function bitir(e) {
      if (!bas || e.pointerId !== bas.id) return;
      if (bas.surukluyor) {
        yut = true;
        setTimeout(function () { yut = false; }, 0);
        t.removeAttribute('data-serit-surukleniyor');
      }
      bas = null;
    }
    t.addEventListener('pointerup', bitir);
    t.addEventListener('pointercancel', bitir);
    t.addEventListener('click', function (e) {
      if (!yut) return;
      yut = false;
      e.preventDefault();
      e.stopPropagation();
    }, true);
    t.addEventListener('dragstart', function (e) { if (tasiyor(t)) e.preventDefault(); });
  }
  function tekerlekKur(t) {
    t.addEventListener('wheel', function (e) {
      if (e.ctrlKey || !tasiyor(t) || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      var adim = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? t.clientWidth : 1);
      var en = t.scrollWidth - t.clientWidth;
      if ((adim < 0 && t.scrollLeft <= 0) || (adim > 0 && t.scrollLeft >= en - 1)) return;
      e.preventDefault();
      t.scrollLeft += adim;
    }, { passive: false });
  }
  var gozcu = window.ResizeObserver ? new ResizeObserver(function (kayitlar) {
    kayitlar.forEach(function (k) { aciginGorunsun(k.target); durumYaz(k.target); });
  }) : null;
  function kur() {
    seritler().forEach(function (t) {
      if (!t.__seritTasma) {
        t.__seritTasma = true;
        t.addEventListener('scroll', function () { durumYaz(t); }, { passive: true });
        suruklemeKur(t);
        tekerlekKur(t);
        if (gozcu) gozcu.observe(t);
      }
      durumYaz(t);
      aciginGorunsun(t);
      durumYaz(t);
    });
  }
  /* Sekme değişimi: panel.js tıklamada ve ok tuşlarında `aria-selected`i çevirir; o işini bitirdikten sonra. */
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[role="tab"]')) setTimeout(kur, 0); });
  document.addEventListener('keyup', function (e) { if (e.target.closest && e.target.closest('[role="tablist"]')) setTimeout(kur, 0); });
  window.addEventListener('resize', kur);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(kur, 0); });
  else setTimeout(kur, 0);
  window.addEventListener('load', kur);
})();

/* eklendi (panel revizesi R2, 29 Eyl): ARANABİLİR AÇILIR LİSTE — uzun `select.alan-secim` listenin
   üstündeki kutuya yazdıkça süzülür, klavyeyle gezilir, Türkçe harfleri doğru eşler. Kitte tekli aranabilir seçici
   yok (kitin `.coklu-secim`i çip seçer, onay kutulu açılırı çoklu seçer); panelin TEK ortak bileşeni budur.
   · Aşamalı geliştirme: yerel `<select>` yerinde, kutusunda ve değerinde kalır; tetikleyici select'in KENDİSİdir
     (geometri ve görünüm birebir; `name` · `form=` · `required` · `disabled` · `aria-invalid` · `<label for>`
     dokunulmaz). Fare ve klavye yerel listeyi açmak yerine bu yüzeyi açar; seçim select'e yazılır, sonra `input` ve
     `change` (bubbles) atılır: süzgeç gönderimi ve bağımlı alanlar aynen çalışır. JS yoksa yerel select çalışır.
   · Hedef `.yetkili select.alan-secim`; `multiple`, `size>1`, `hidden`, aynı adlı `type=hidden` kardeşi olan ve
     `.coklu-secim` kaynağı olan select hariç. Eşik: boş değerli yer tutucu hariç ESIK ve üstü seçenek.
     `data-aranabilir="kapali"` hariç tutar, `"acik"` eşiği yok sayar. Seçenekler ya da öznitelik sonradan değişirse
     (bağımlı alan) select yeniden değerlendirilir.
   · Yüzey kitin render edilmiş DOM'undan: kitin onay kutulu açılırının düzeni (yüzey › arama › liste › boş satır)
     ve `.acilir-*` öğeleri (combobox arama + `button.acilir-kalem[role=option]`). Kap: select'in ebeveyni kitin
     `.acilir-kap`ını alır. Taşma menüsünde kit yüzeyi akışa alır.
   · Panel CSS'indeki üç kural (CSS'te yorum yok: herkese açık CSS'in yorumları kopyalamada silinir):
     1 genişlik en az kitin taşma menüsü kadar (`min-width:220px`), menünün içinde değil (orada yüzey akıştadır ve
     menünün genişliğini alır); 2 arama yerinde durur, liste kendi içinde kayar (kitin onay kutulu açılır düzeni);
     3 `aria-activedescendant`in gösterdiği kalem kitin odak halkasını alır (`.acilir-kalem:focus-visible`), gerçek
     odak arama kutusunda kalır.
   · ARIA (APG "düzenlenebilir combobox + listbox açılırı"): select `aria-haspopup=listbox` + `aria-expanded`;
     arama kutusu `role=combobox` + `aria-controls` + `aria-activedescendant`; liste `role=listbox`, kalem
     `role=option` + `aria-selected`. Odak arama kutusunda kalır. Select'e `aria-controls` YAZILMAZ ve yüzeyin
     tıklamaları yüzeyde durdurulur: panelin açılır betiği `[aria-expanded][aria-controls]` taşıyan her öğeyi kendi
     açılırı sayıp listeyi gizler, kit de `[role=listbox]` kalemlerini ikinci kez çevirir.
   · İkinci bağlantı (C, 29 Eyl): aynı çekirdek kitin çip süzgeci ve kolon seçici yüzeylerine de bağlanır; aşağıda
     "ÇİP VE KOLON YÜZEYİ". */
(function () {
  'use strict';
  var ESIK = 10;
  var HARF = { 'ı': 'i', 'ş': 's', 'ğ': 'g', 'ç': 'c', 'ö': 'o', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
  /* Türkçe katlama (lead kararı): önce `tr` küçültmesi (I → ı, İ → i), sonra harf eşlemesi, sonra NFD ile kalan
     birleşik işaretler atılır. "ISTANBUL" · "ıstanbul" · "istanbul" · "İstanbul" dördü de "istanbul" olur. */
  function katla(s) {
    return String(s == null ? '' : s).toLocaleLowerCase('tr')
      .replace(/[ışğçöüâîû]/g, function (h) { return HARF[h]; })
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  var durumlar = new WeakMap();
  var acik = null;
  var sayac = 0;

  function metin(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function adi(s) {
    var l = s.labels && s.labels[0];
    return metin(s.getAttribute('aria-label') || (l ? l.textContent : '') || s.name).replace(/[:：*]\s*$/, '');
  }
  function doluSayisi(s) {
    var n = 0;
    for (var i = 0; i < s.options.length; i++) if (s.options[i].value !== '' && !s.options[i].hidden) n++;
    return n;
  }
  function uygun(s) {
    if (!s.isConnected || !s.matches('.yetkili select.alan-secim')) return false;
    if (s.multiple || s.size > 1 || s.hidden || s.closest('.coklu-secim')) return false;
    if (s.id && document.querySelector('.coklu-secim[data-kaynak="#' + CSS.escape(s.id) + '"]')) return false;
    if (s.name && [].some.call(s.parentElement.children, function (x) {
      return x !== s && x.tagName === 'INPUT' && x.type === 'hidden' && x.name === s.name;
    })) return false;
    var b = s.getAttribute('data-aranabilir');
    if (b === 'kapali') return false;
    return b === 'acik' || doluSayisi(s) >= ESIK;
  }

  function kur(s) {
    var kok = 'ars-' + (s.id || 'secim-' + (++sayac));
    var ad = adi(s);
    var y = document.createElement('div');
    y.className = 'acilir-yuzey';
    y.id = kok;
    y.hidden = true;
    y.setAttribute('data-aranabilir-yuzey', '');
    var ara = document.createElement('input');
    ara.type = 'search';
    ara.className = 'acilir-arama';
    ara.placeholder = 'Ara…';
    ara.autocomplete = 'off';
    ara.setAttribute('role', 'combobox');
    ara.setAttribute('aria-autocomplete', 'list');
    ara.setAttribute('aria-expanded', 'false');
    ara.setAttribute('aria-controls', kok + '-liste');
    ara.setAttribute('aria-label', ad ? ad + ' — seçeneklerde ara' : 'Seçeneklerde ara');
    var liste = document.createElement('div');
    liste.id = kok + '-liste';
    liste.setAttribute('role', 'listbox');
    if (ad) liste.setAttribute('aria-label', ad);
    var bos = document.createElement('p');
    bos.className = 'acilir-bos';
    bos.hidden = true;
    bos.textContent = 'Eşleşen seçenek yok.';
    y.appendChild(ara); y.appendChild(liste); y.appendChild(bos);

    var d = { s: s, kap: s.parentElement, y: y, ara: ara, liste: liste, bos: bos, kok: kok,
              kalemler: [], etkin: -1, kirli: true, kapEkledi: !s.parentElement.classList.contains('acilir-kap') };
    d.fare = function (e) {
      if (e.button !== 0 || s.disabled) return;
      e.preventDefault();
      if (acik === d) kapat(d, true); else ac(d, '');
    };
    d.tus = function (e) {
      if (e.isComposing || s.disabled || acik === d) return;
      var k = e.key;
      if (k === 'Enter' || k === ' ' || k === 'ArrowDown' || k === 'ArrowUp' || k === 'F4' ||
          k === 'Home' || k === 'End' || k === 'PageUp' || k === 'PageDown') {
        e.preventDefault(); ac(d, ''); return;
      }
      /* Harf: yerel select sessizce o harfle başlayan seçeneğe atlar ve `change` atardı (süzgeç anında gider);
         burada yüzey açılır ve harf aramanın ilk harfi olur. */
      if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); ac(d, k); }
    };
    s.addEventListener('mousedown', d.fare);
    s.addEventListener('keydown', d.tus);

    ara.addEventListener('input', function (e) { e.stopPropagation(); suz(d, false); });
    ara.addEventListener('change', function (e) { e.stopPropagation(); });
    ara.addEventListener('keydown', function (e) {
      if (e.isComposing) return;
      var k = e.key;
      if (k === 'ArrowDown' || k === 'ArrowUp') {
        e.preventDefault();
        etkinYap(d, d.etkin < 0 ? uc(d, k === 'ArrowDown' ? 1 : -1) : adim(d, k === 'ArrowDown' ? 1 : -1));
      } else if (k === 'Home' || k === 'End') {
        e.preventDefault(); etkinYap(d, uc(d, k === 'Home' ? 1 : -1));
      } else if (k === 'Enter') {
        e.preventDefault(); if (d.etkin >= 0) sec(d, d.etkin);
      } else if (k === 'Escape') {
        e.preventDefault(); e.stopPropagation(); kapat(d, true);
      } else if (k === 'Tab') {
        /* Odak doğal sırayla ilerler (kalemler sekme durağı değil); ilerlediği yer yüzeyin dışıysa `focusout`
           kapatır. Sayfada sonraki durak yoksa odak hiçbir yere gitmez; o hâlde de kapanır. */
        setTimeout(function () { if (!y.contains(document.activeElement)) kapat(d, false); }, 0);
      }
    });
    /* Kalem tıklanınca odak arama kutusunda kalır (`aria-activedescendant` kalıbı). */
    y.addEventListener('mousedown', function (e) { if (e.target.closest('[role="option"]')) e.preventDefault(); });
    y.addEventListener('click', function (e) {
      e.stopPropagation();
      var k = e.target.closest('[role="option"]');
      if (k && !k.disabled) sec(d, +k.getAttribute('data-sira'));
      else if (e.target !== ara && !y.hidden) ara.focus();
    });
    y.addEventListener('focusout', function (e) {
      var h = e.relatedTarget;
      if (h && !y.contains(h)) kapat(d, false);
    });

    s.setAttribute('aria-haspopup', 'listbox');
    s.setAttribute('aria-expanded', 'false');
    s.setAttribute('data-aranabilir-kuruldu', '');
    d.kap.classList.add('acilir-kap');
    s.insertAdjacentElement('afterend', y);
    durumlar.set(s, d);
  }

  function sok(d) {
    if (acik === d) kapat(d, false);
    d.s.removeEventListener('mousedown', d.fare);
    d.s.removeEventListener('keydown', d.tus);
    ['aria-haspopup', 'aria-expanded', 'data-aranabilir-kuruldu'].forEach(function (a) { d.s.removeAttribute(a); });
    d.y.remove();
    if (d.kapEkledi && d.kap) d.kap.classList.remove('acilir-kap');
    durumlar.delete(d.s);
  }

  function ciz(d) {
    var s = d.s;
    d.kalemler = [];
    var grup = null, grupKap = null;
    for (var i = 0; i < s.options.length; i++) {
      var o = s.options[i];
      if (o.hidden) continue;
      var og = o.parentElement && o.parentElement.tagName === 'OPTGROUP' ? o.parentElement : null;
      if (og !== grup) {
        grup = og; grupKap = null;
        if (og) {
          grupKap = document.createElement('div');
          grupKap.setAttribute('role', 'group');
          var bas = document.createElement('div');
          bas.className = 'acilir-bas';
          bas.id = d.kok + '-g' + i;
          bas.textContent = metin(og.label);
          grupKap.setAttribute('aria-labelledby', bas.id);
          grupKap.appendChild(bas);
        }
      }
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'acilir-kalem';
      b.id = d.kok + '-' + i;
      b.tabIndex = -1;
      b.setAttribute('role', 'option');
      b.setAttribute('data-sira', String(d.kalemler.length));
      b.textContent = metin(o.label || o.textContent);
      if (o.disabled || (og && og.disabled)) b.disabled = true;
      d.kalemler.push({ el: b, idx: i, katli: katla(b.textContent), grup: grupKap, gorunur: true });
    }
    d.kirli = false;
  }

  /* Süzme listeyi yeniden dizer (gizlemez): kitin `.acilir-kalem`i `display:flex` taşır ve `[hidden]`i ezer. */
  function suz(d, seciliyeGit) {
    var q = katla(d.ara.value.trim());
    d.liste.textContent = '';
    var gorunen = 0, grupKap = null;
    d.kalemler.forEach(function (k) {
      k.gorunur = !q || k.katli.indexOf(q) !== -1;
      if (!k.gorunur) return;
      gorunen++;
      if (k.grup) {
        if (k.grup !== grupKap) { grupKap = k.grup; while (grupKap.children.length > 1) grupKap.lastChild.remove(); d.liste.appendChild(grupKap); }
        grupKap.appendChild(k.el);
      } else {
        grupKap = null;
        d.liste.appendChild(k.el);
      }
    });
    d.bos.hidden = gorunen !== 0;
    var hedef = -1;
    if (seciliyeGit) {
      d.kalemler.forEach(function (k, j) { if (k.idx === d.s.selectedIndex && k.gorunur && !k.el.disabled) hedef = j; });
    }
    etkinYap(d, hedef >= 0 ? hedef : uc(d, 1));
  }

  function adim(d, yon) {
    for (var j = d.etkin + yon; j >= 0 && j < d.kalemler.length; j += yon) {
      if (d.kalemler[j].gorunur && !d.kalemler[j].el.disabled) return j;
    }
    return d.etkin;
  }
  function uc(d, yon) {
    var n = d.kalemler.length;
    for (var j = yon > 0 ? 0 : n - 1; j >= 0 && j < n; j += yon) {
      if (d.kalemler[j].gorunur && !d.kalemler[j].el.disabled) return j;
    }
    return -1;
  }
  /* Halkayı kalemin kutusu (`kutu`) alır ve görünür tutulan odur; etkin diye bildirilen ve seçilen `el`dir. Select'te
     ikisi aynı düğme, kolon seçicide kutu `<label>`, kalem onay kutusu. */
  function etkinYap(d, j) {
    var eski = d.kalemler[d.etkin];
    if (eski) (eski.kutu || eski.el).removeAttribute('data-etkin');
    d.etkin = j;
    var k = d.kalemler[j];
    if (!k) { d.ara.removeAttribute('aria-activedescendant'); return; }
    (k.kutu || k.el).setAttribute('data-etkin', '');
    d.ara.setAttribute('aria-activedescendant', k.el.id);
    gorunurYap(d.kaydirici || d.liste, k.kutu || k.el, d.kaydirici ? d.ara : null);
  }
  /* Yalnız kap kayar; `scrollIntoView` sayfayı da (yatayda bile) kaydırırdı. `ust`: kabın tepesine yapışan arama
     kutusu (çip yüzeyi); kalem onun altında görünmeli. */
  function gorunurYap(kap, el, ust) {
    var l = kap.getBoundingClientRect(), r = el.getBoundingClientRect();
    var tepe = l.top + kap.clientTop, dip = tepe + kap.clientHeight;
    if (ust) tepe = Math.max(tepe, ust.getBoundingClientRect().bottom);
    if (r.top < tepe) kap.scrollTop -= tepe - r.top;
    else if (r.bottom > dip) kap.scrollTop += r.bottom - dip;
  }

  /* ── YERLEŞİM (C; 4c, 29 Eyl, lead kararı c) ─────────────────────────────────────────────────────────────────
     Açılan her yüzey (`.yetkili .acilir-yuzey`: kitin, bu dosyanın select'i, çip ve kolon) açılınca ölçülür. Sınır
     ekranla `.panel-sayfa`nın kesişimi. Hiza kitin `.saga`sıdır (yoksa sola yaslı).
     · Markup'taki hizasında sığan yüzeye dokunulmaz.
     · Sığmıyorsa hiza ters çevrilir. Dar ekranda satır başına düşen sağa yaslı yüzey soldan, satır sonundaki sola
       yaslı yüzey sağdan taşıyordu (360–430).
     · Ters hizada da taşıyorsa şeride kıstırılır (`.kistir`, panel CSS'i): şerit kapsayıcı blok olur, yüzey şeridin
       solundan ve tetiğin hemen altından (durağan konumu) açılır. Tetik satırın ortasında, yüzey ekran genişliğine
       yakınken olur ("Daha fazla süzgeç").
     · Hiçbiri sığmıyorsa en az taşan seçilir.
     · Kapanınca markup hâline döner. Açıkken pencere boyutu değişirse yeniden ölçülür.
     · Taşma menüsünün ("•••") yüzeyi (B) ve menünün içindeki yüzey (akışta) yerleştirilmez.
     Satır içi stil yazılmaz: yalnız kitin `.saga`sı ve `.kistir` sınıfı. */
  var hizalar = new WeakMap();

  function sinir(y) {
    var sayfa = y.closest('.panel-sayfa'), r = sayfa ? sayfa.getBoundingClientRect() : null;
    return { sol: Math.max(0, r ? r.left : 0), sag: Math.min(window.innerWidth, r ? r.right : window.innerWidth) };
  }
  function tasma(y, s) {
    var r = y.getBoundingClientRect();
    return Math.max(0, s.sol - r.left - 0.5) + Math.max(0, r.right - s.sag - 0.5);
  }
  /* `toggle` durum değişmiyorsa sınıfa yazmaz; `remove` her çağrıda yazar, o yüzden önce sorulur. */
  function markupaDon(y) {
    if (!hizalar.has(y)) return;
    y.classList.toggle('saga', hizalar.get(y));
    if (y.classList.contains('kistir')) y.classList.remove('kistir');
  }
  function yerlestir(y) {
    if (!hizalar.has(y)) hizalar.set(y, y.classList.contains('saga'));
    markupaDon(y);
    if (y.hidden || y.closest('.suzgec-tasma-yuzey') || !y.getClientRects().length) return;
    var s = sinir(y), saga = hizalar.get(y);
    var adaylar = [function () {}, function () { y.classList.toggle('saga', !saga); }];
    if (y.closest('.suzgec-cubuk')) adaylar.push(function () { y.classList.add('kistir'); });
    var enIyi = null, enAz = Infinity;
    for (var i = 0; i < adaylar.length; i++) {
      markupaDon(y);
      adaylar[i]();
      var t = tasma(y, s);
      if (!t) return;
      if (t < enAz) { enAz = t; enIyi = adaylar[i]; }
    }
    markupaDon(y);
    enIyi();
  }
  /* Açılış: sayfanın bütün tıklama dinleyicileri (kitin kolon çizimi dahil) bittikten sonra, boyamadan önce.
     Select'in yüzeyi `ac`ta, çip ve kolon yüzeyi `cipAc`ta (kutu eklendikten sonra) bir kez daha yerleşir. */
  function yerlesimDurumu(y) {
    if (y.hidden) { markupaDon(y); return; }
    requestAnimationFrame(function () { if (!y.hidden && y.isConnected) yerlestir(y); });
  }
  /* Boyut değişince açık yüzey yeniden ölçülür: hemen ve kitin şerit taşma menüsü (120 ms sonra) yeniden kurulunca. */
  function yenidenYerlestir() {
    [].forEach.call(document.querySelectorAll('.yetkili .acilir-yuzey:not([hidden])'), yerlestir);
  }
  var boyutZaman;
  window.addEventListener('resize', function () {
    requestAnimationFrame(yenidenYerlestir);
    clearTimeout(boyutZaman);
    boyutZaman = setTimeout(yenidenYerlestir, 150);
  });

  function ac(d, ilk) {
    if (d.s.disabled) return;
    if (acik && acik !== d) kapat(acik, false);
    if (d.kirli) ciz(d);
    d.kalemler.forEach(function (k) {
      var secili = k.idx === d.s.selectedIndex;
      k.el.classList.toggle('aktif', secili);
      k.el.setAttribute('aria-selected', String(secili));
    });
    d.ara.value = ilk || '';
    d.y.hidden = false;
    acik = d;
    d.s.setAttribute('aria-expanded', 'true');
    d.ara.setAttribute('aria-expanded', 'true');
    suz(d, !ilk);
    yerlestir(d.y);
    d.ara.focus();
  }

  function kapat(d, odakla) {
    if (d.y.hidden) return;
    d.y.hidden = true;
    if (acik === d) acik = null;
    d.s.setAttribute('aria-expanded', 'false');
    d.ara.setAttribute('aria-expanded', 'false');
    d.ara.removeAttribute('aria-activedescendant');
    if (odakla) d.s.focus();
  }

  function sec(d, j) {
    var k = d.kalemler[j];
    if (!k || k.el.disabled) return;
    var degisti = d.s.selectedIndex !== k.idx;
    if (degisti) d.s.selectedIndex = k.idx;
    kapat(d, true);
    if (!degisti) return;
    d.s.dispatchEvent(new Event('input', { bubbles: true }));
    d.s.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /* ── ÇİP VE KOLON YÜZEYİ (C, 29 Eyl) ───────────────────────────────────────────────────────────────────────────
     "Her uzun açılır liste" kuralının ikinci yarısı: şeridin çip süzgeçleri (`.acilir-yuzey.suzgec` ›
     `.cip.suzgec`; öbekli "Daha fazla süzgeç" dahil) ve kolon seçici (`.kolon-secim` onay kutuları). Yüzey kitin
     kendisidir; açıp kapatan `panel.js`, seçimi uygulayan sayfanın sürücüsüdür. Bu kol aynı çekirdeği (katlama ·
     süzme · ↓ ↑ Home End · Enter) yüzeyin içine bağlar; ikinci bir açılır yazılmaz.
     · Eşik select'teki gibi: "Tümü" hariç ESIK ve üstü kalem (kolonda onay kutusu); `data-aranabilir` yüzeyde aynı
       anlamı taşır. Markup'ta arama kutusu olan yüzey (donör: üyeler "Rol") eşik aranmadan bağlanır: bağlanmayan
       kutuyu kitin etiket girişi sürücüsü (`.coklu-secim .acilir-arama` → `csAc`) ilk tıklamada ele geçirip yüzeyi
       `innerHTML=''` ile siliyor, yerine "Yaz ve Enter’a bas…" basıyordu (ölçüldü).
     · Kutu donörün yerinde (`.acilir-bas`ın hemen altı) ve kitin `.acilir-arama`sıdır; `type=text` + `role=combobox`
       (APG'nin örneği): kitin taşma kuralı (§1c `suzgecTasmaKur`) `input[type=search]` taşıyan şerit öğesini aday
       saymaz, arama tipi kutu çipi "•••" menüsünden alıkoyardı. Kutunun olayları kutuda durur: kitin etiket girişi
       sürücüsü, kitin şerit araması (yazılanı tablo satırlarında arar) ve `panel.js`in açılır kalıbı onu görmez.
       Escape ve Tab geçer: kapatmak `panel.js`in işi (odağı tetiğe verir), sıra tarayıcının.
     · Süzme kalemi `hidden`la gizler (kitin `[hidden]` kuralı `!important`) ama yerinden oynatmaz: sayfa
       sürücüleri seçili çipi yüzeyde arar. Eşleşmesi kalmayan öbek başlığıyla gizlenir. Kapanınca yüzey ilk
       hâline döner; açılınca kalemler yeniden toplanır (kit kolon listesini ilk açılışta çizer).
     · Enter etkin kalemi GERÇEK tıklamayla seçer (`click()`): sayfanın sürücüsü neyse o çalışır; kolonda kutu
       çevrilir ve yüzey açık kalır. Seçim yüzeyi kapatırsa odak tetiğe döner.
     · Panel CSS'indeki kurallar: genişlik select'teki gibi en az 220px; kutu yüzeyin
       tepesine yapışır, kalemler altında kayar; etkin kalem kitin odak halkasını alır (çipte `.cip`in, kolonda
       `.acilir-kalem`in). */
  var yuzeyler = new WeakMap();

  function kolonMu(y) { return y.classList.contains('kolon-secim') || !!y.querySelector('.kolon-secim'); }
  function cipAdayi(y) {
    return y.nodeType === 1 && !!y.id && y.matches('.yetkili .acilir-yuzey') &&
      !y.matches('.suzgec-tasma-yuzey, [data-aranabilir-yuzey]') && (y.classList.contains('suzgec') || kolonMu(y));
  }
  /* Kalem kutuları: kolonda onay kutusunun `<label>`ı, çipte başlık satırı dışındaki `.cip.suzgec`. Markup'ta gizli
     kutu seçenek sayılmaz; bu kolun gizlediği (`data-aranabilir-gizli`) sayılır. */
  function kutular(y) {
    var l = kolonMu(y)
      ? [].filter.call(y.querySelectorAll('.kolon-secim label'), function (x) { return !!x.querySelector('input[type="checkbox"]'); })
      : [].filter.call(y.querySelectorAll('.cip.suzgec'), function (x) { return !x.closest('.acilir-bas'); });
    return l.filter(function (x) { return !x.hidden || x.hasAttribute('data-aranabilir-gizli'); });
  }
  /* Kolonun "zorunlu" notu (`.yan`) aranan metne girmez. */
  function kutuMetni(x) {
    var t = '';
    [].forEach.call(x.childNodes, function (n) { if (!(n.nodeType === 1 && n.classList.contains('yan'))) t += n.textContent; });
    return metin(t);
  }
  function tumuMu(x) { return x.getAttribute('data-deger') === 'hepsi' || /^tümü$/i.test(kutuMetni(x)); }
  /* Seçili: kitin `cipAcik` ölçütü (`.aktif` ya da üç ARIA adından biri); kolonda kutunun işareti. */
  function seciliMi(x) {
    var k = x.querySelector('input[type="checkbox"]');
    if (k) return k.checked;
    return x.classList.contains('aktif') ||
      ['aria-pressed', 'aria-selected', 'aria-checked'].some(function (a) { return x.getAttribute(a) === 'true'; });
  }
  function cipUygun(y) {
    if (!y.isConnected || !cipAdayi(y)) return false;
    var b = y.getAttribute('data-aranabilir');
    if (b === 'kapali') return false;
    if (b === 'acik' || y.querySelector(':scope > .acilir-arama:not([data-aranabilir-ek])')) return true;
    return kutular(y).filter(function (x) { return !tumuMu(x); }).length >= ESIK;
  }
  function gizle(x, evet) {
    if (evet) { if (!x.hidden) { x.hidden = true; x.setAttribute('data-aranabilir-gizli', ''); } }
    else if (x.hasAttribute('data-aranabilir-gizli')) { x.hidden = false; x.removeAttribute('data-aranabilir-gizli'); }
  }
  function tetigi(d) {
    return document.querySelector('[aria-controls="' + CSS.escape(d.y.id) + '"]:not(.acilir-arama)');
  }

  function cipKur(y) {
    var ara = y.querySelector(':scope > .acilir-arama');
    var d = { y: y, kok: y.id, kaydirici: y, kalemler: [], etkin: -1, sira: 0, kendi: !ara, ekNitelik: [] };
    if (d.kendi) {
      ara = document.createElement('input');
      ara.type = 'text';
      ara.className = 'acilir-arama';
      ara.placeholder = 'Ara…';
      ara.setAttribute('data-aranabilir-ek', '');
      var bas = y.querySelector(':scope > .acilir-bas');
      if (bas) bas.insertAdjacentElement('afterend', ara); else y.insertBefore(ara, y.firstChild);
    }
    d.ara = ara;
    var ad = metin(y.getAttribute('aria-label'));
    var nitelik = { role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': y.id,
                    autocomplete: 'off', spellcheck: 'false' };
    if (!ara.hasAttribute('aria-label')) nitelik['aria-label'] = ad ? ad + ' seçenekleri içinde ara' : 'Seçeneklerde ara';
    Object.keys(nitelik).forEach(function (a) {
      if (!ara.hasAttribute(a)) d.ekNitelik.push(a);
      ara.setAttribute(a, nitelik[a]);
    });
    var bos = document.createElement('p');
    bos.className = 'acilir-bos';
    bos.hidden = true;
    bos.textContent = 'Sonuç bulunamadı.';
    bos.setAttribute('data-aranabilir-ek', '');
    y.appendChild(bos);
    d.bos = bos;

    d.dur = function (e) { e.stopPropagation(); };
    d.yaz = function (e) { e.stopPropagation(); cipSuz(d, false); };
    d.tus = function (e) {
      if (e.isComposing) return;
      var k = e.key;
      if (k === 'Escape' || k === 'Tab') return;
      e.stopPropagation();
      if (k === 'ArrowDown' || k === 'ArrowUp') {
        e.preventDefault();
        etkinYap(d, d.etkin < 0 ? uc(d, k === 'ArrowDown' ? 1 : -1) : adim(d, k === 'ArrowDown' ? 1 : -1));
      } else if (k === 'Home' || k === 'End') {
        e.preventDefault(); etkinYap(d, uc(d, k === 'Home' ? 1 : -1));
      } else if (k === 'Enter') {
        e.preventDefault(); if (d.etkin >= 0) cipSec(d, d.etkin);
      }
    };
    ['focusin', 'click', 'change'].forEach(function (t) { ara.addEventListener(t, d.dur); });
    ara.addEventListener('input', d.yaz);
    ara.addEventListener('keydown', d.tus);
    y.setAttribute('data-aranabilir-kuruldu', '');
    yuzeyler.set(y, d);
    cipTopla(d);
  }

  function cipSok(d) {
    cipKapat(d);
    ['focusin', 'click', 'change'].forEach(function (t) { d.ara.removeEventListener(t, d.dur); });
    d.ara.removeEventListener('input', d.yaz);
    d.ara.removeEventListener('keydown', d.tus);
    if (d.kendi) d.ara.remove();
    else d.ekNitelik.forEach(function (a) { d.ara.removeAttribute(a); });
    d.bos.remove();
    d.y.removeAttribute('data-aranabilir-kuruldu');
    yuzeyler.delete(d.y);
  }

  function cipTopla(d) {
    d.kalemler = kutular(d.y).map(function (x) {
      var el = x.querySelector('input[type="checkbox"]') || x;
      if (!el.id) el.id = d.kok + '-k' + (++d.sira);
      return { el: el, kutu: x, katli: katla(kutuMetni(x)), grup: x.closest('.suzgec-ek-obek'), gorunur: true };
    });
  }

  function cipSuz(d, seciliyeGit) {
    var q = katla(d.ara.value.trim());
    var gorunen = 0;
    d.kalemler.forEach(function (k) {
      k.gorunur = !q || k.katli.indexOf(q) !== -1;
      gizle(k.kutu, !k.gorunur);
      if (k.gorunur) gorunen++;
    });
    [].forEach.call(d.y.querySelectorAll('.suzgec-ek-obek'), function (g) {
      gizle(g, !d.kalemler.some(function (k) { return k.grup === g && k.gorunur; }));
    });
    d.bos.hidden = gorunen !== 0;
    ozelIsaretle(d.y, d.kalemler.map(function (k) { return k.kutu; }));
    eslesmeBoya(d, q);
    var hedef = -1;
    if (seciliyeGit) {
      d.kalemler.forEach(function (k, j) { if (hedef < 0 && k.gorunur && !k.el.disabled && seciliMi(k.kutu)) hedef = j; });
    }
    etkinYap(d, hedef >= 0 ? hedef : uc(d, 1));
  }

  function cipAc(d) {
    cipTopla(d);
    d.ara.value = '';
    d.ara.setAttribute('aria-expanded', 'true');
    cipSuz(d, true);
    yerlestir(d.y);
    d.ara.focus();
  }

  function cipKapat(d) {
    var odak = d.y.contains(document.activeElement);
    d.ara.value = '';
    d.ara.setAttribute('aria-expanded', 'false');
    cipSuz(d, false);
    etkinYap(d, -1);
    if (odak) { var t = tetigi(d); if (t) t.focus(); }
  }

  function cipSec(d, j) {
    var k = d.kalemler[j];
    if (!k || k.el.disabled) return;
    k.el.click();
  }

  function cipDegerlendir(y) {
    var d = yuzeyler.get(y), u = cipUygun(y);
    if (u && !d) cipKur(y);
    else if (!u && d) cipSok(d);
  }
  /* Açılış: sayfanın bütün tıklama dinleyicileri (kitin kolon çizimi dahil) bitsin, sonra değerlendir ve odakla. */
  function yuzeyDurumu(y) {
    if (y.hidden) { var d = yuzeyler.get(y); if (d) cipKapat(d); return; }
    setTimeout(function () {
      if (y.hidden || !y.isConnected) return;
      cipDegerlendir(y);
      var d2 = yuzeyler.get(y);
      if (d2) cipAc(d2); else if (duzMu(y)) duzAc(y);
    }, 0);
  }

  /* ── SÜZGEÇ LİSTESİ (95.A, 30 Eyl) ─────────────────────────────────────────────────────────────────────────────
     Görünüm panel CSS'inde (düz satır, sağda onay, sabit baş + arama, ayırıcı); betik yalnız sınıf yazar.
     · "Tümü" ve "…yok" (`data-deger="yok"`) listenin başında; görünenlerin sonuncusu `.ozel-son` alır (ayırıcı),
       arkasında görünen düz seçenek varsa. Öbekli yüzeyde ("Daha fazla süzgeç") ve kolonda yok.
     · Aramada eşleşen kısım CSS Custom Highlight API ile boyanır: çipin metni ve düğümleri DEĞİŞMEZ (kitin süzgeci
       satırı çip metniyle arıyor, sayfa sürücüleri seçili çipi metinle buluyor). API yoksa boyama yok.
     · Aramasız çip yüzeyi (eşiğin altı): açılınca odak seçili seçeneğe (yoksa ilkine); ↑ ↓ ← → Home End seçenekler
       arasında gezdirir; Enter ve boşluk düğmenin kendisi (sayfanın sürücüsü); Esc `panel.js`in (kapatır, odak
       tetiğe). Odak kaydırması yalnız yüzeyi kaydırır, sabit başın altında kalan seçenek görünür yapılır. */
  var ESLESME = 'suzgec-eslesme';

  function ozelMi(x) { return tumuMu(x) || x.getAttribute('data-deger') === 'yok'; }
  function ozelIsaretle(y, l) {
    if (kolonMu(y) || y.querySelector(':scope > .suzgec-ek-obek')) return;
    var son = null, duz = false, bitti = false;
    l.forEach(function (x) {
      if (!bitti && ozelMi(x)) { if (!x.hidden) son = x; } else { bitti = true; if (!x.hidden) duz = true; }
    });
    l.forEach(function (x) {
      var olsun = x === son && duz;
      if (x.classList.contains('ozel-son') !== olsun) x.classList.toggle('ozel-son', olsun);
    });
  }
  function eslesmeBoya(d, q) {
    if (!window.CSS || !CSS.highlights || typeof window.Highlight !== 'function') return;
    var h = new window.Highlight();
    if (q && !kolonMu(d.y)) d.kalemler.forEach(function (k) {
      if (!k.gorunur) return;
      var w = document.createTreeWalker(k.kutu, NodeFilter.SHOW_TEXT);
      for (var n = w.nextNode(); n; n = w.nextNode()) {
        var f = katla(n.data);
        if (f.length !== n.data.length) continue;
        for (var i = f.indexOf(q); i !== -1; i = f.indexOf(q, i + q.length)) {
          var r = document.createRange();
          r.setStart(n, i);
          r.setEnd(n, i + q.length);
          h.add(r);
        }
      }
    });
    if (h.size) CSS.highlights.set(ESLESME, h); else CSS.highlights.delete(ESLESME);
  }

  function duzMu(y) { return y.classList.contains('suzgec') && !kolonMu(y) && !yuzeyler.get(y); }
  function duzSecenekler(y) { return kutular(y).filter(function (x) { return !x.hidden && !x.disabled; }); }
  function duzOdakla(y, x) {
    x.focus({ preventScroll: true });
    gorunurYap(y, x, y.querySelector(':scope > .acilir-bas'));
  }
  function duzAc(y) {
    ozelIsaretle(y, kutular(y));
    var l = duzSecenekler(y);
    var hedef = l.filter(seciliMi)[0] || l[0];
    if (hedef) duzOdakla(y, hedef);
  }
  document.addEventListener('keydown', function (e) {
    var x = e.target.closest ? e.target.closest('.cip.suzgec') : null;
    var y = x ? x.closest('.yetkili .acilir-yuzey.suzgec') : null;
    if (!y || y.hidden || !duzMu(y) || e.altKey || e.ctrlKey || e.metaKey) return;
    var yon = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    var l = duzSecenekler(y), i = l.indexOf(x);
    var j = e.key === 'Home' ? 0 : e.key === 'End' ? l.length - 1 : yon ? Math.min(l.length - 1, Math.max(0, i + yon)) : -1;
    if (j < 0 || i < 0) return;
    e.preventDefault();
    if (l[j] !== x) duzOdakla(y, l[j]);
  });
  function cipTara(kok) {
    var k = kok || document;
    var l = [].slice.call(k.querySelectorAll('.acilir-yuzey'));
    if (k.nodeType === 1 && k.matches('.acilir-yuzey')) l.unshift(k);
    l.forEach(function (y) { if (cipAdayi(y)) cipDegerlendir(y); });
  }

  /* Dışarı tıklama kapatır; select'in kendi tıklaması `d.fare`da açar ya da kapatır. */
  document.addEventListener('pointerdown', function (e) {
    if (acik && !acik.y.contains(e.target) && !acik.s.contains(e.target)) kapat(acik, false);
  }, true);

  function degerlendir(s) {
    var d = durumlar.get(s);
    var u = uygun(s);
    if (u && !d) kur(s);
    else if (!u && d) sok(d);
    else if (d) { d.kirli = true; if (acik === d) { ciz(d); ac(d, d.ara.value); } }
  }
  var bekleyen = [], planli = false;
  function planla(s) {
    if (bekleyen.indexOf(s) === -1) bekleyen.push(s);
    if (planli) return;
    planli = true;
    Promise.resolve().then(function () {
      var l = bekleyen; bekleyen = []; planli = false;
      l.forEach(degerlendir);
    });
  }
  function tara(kok) {
    [].forEach.call((kok || document).querySelectorAll('select.alan-secim'), planla);
    cipTara(kok);
  }

  new MutationObserver(function (kayitlar) {
    kayitlar.forEach(function (r) {
      var t = r.target.nodeType === 1 ? r.target : r.target.parentElement;
      if (!t) return;
      /* Her yüzeyin (select'inki dahil) açılıp kapanması yerleşime gider. */
      if (r.type === 'attributes' && r.attributeName === 'hidden' && t.matches('.yetkili .acilir-yuzey')) yerlesimDurumu(t);
      if (t.closest('[data-aranabilir-yuzey]')) return;
      /* Çip ve kolon yüzeyinin açılıp kapanması ve `data-aranabilir`i. Kalem gizleme kaydı buraya düşmez: hedefi kalem. */
      if (r.type === 'attributes' && (r.attributeName === 'hidden' || r.attributeName === 'data-aranabilir') && cipAdayi(t)) {
        if (r.attributeName === 'hidden') yuzeyDurumu(t); else cipDegerlendir(t);
        return;
      }
      var s = t.closest('select');
      if (s) { if (s.classList.contains('alan-secim')) planla(s); return; }
      if (r.type !== 'childList') return;
      [].forEach.call(r.addedNodes, function (n) {
        if (n.nodeType !== 1 || n.hasAttribute('data-aranabilir-ek')) return;
        if (n.matches('select.alan-secim')) planla(n); else tara(n);
      });
      [].forEach.call(r.removedNodes, function (n) {
        if (n.nodeType !== 1) return;
        (n.matches('select') ? [n] : [].slice.call(n.querySelectorAll('select'))).forEach(function (x) { if (durumlar.has(x)) planla(x); });
      });
    });
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true,
    attributeFilter: ['data-aranabilir', 'disabled', 'hidden', 'label', 'value', 'multiple', 'size'] });

  tara();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(tara, 0); });
  else setTimeout(tara, 0);
  window.addEventListener('load', function () { tara(); });
  window.DM_ARANABILIR = { esik: ESIK, katla: katla, tara: tara };
})();

(function () {
  var rozet = document.querySelector('.panel-bas > .eylem-satiri > [data-onay-durumu], .panel-bas > .eylem-satiri > .eylem-tasma [data-onay-durumu]');
  if (!rozet) return;
  var serit = rozet.closest('.eylem-satiri');
  function geriAl() {
    var tasma = serit.querySelector(':scope > .eylem-tasma');
    var yuzey = tasma && tasma.querySelector(':scope > .eylem-tasma-yuzey');
    if (!yuzey || rozet.parentElement !== yuzey) return;
    serit.insertBefore(rozet, tasma);
    if (!yuzey.children.length) tasma.hidden = true;
  }
  geriAl();
  new MutationObserver(geriAl).observe(serit, { childList: true, subtree: true });
})();

(function () {
  /* "Daha fazla süzgeç" yüzeyi birden çok öbek taşır, her öbeğin kendi "Tümü"sü var (103.1). Kitin açılış kuralı
     yüzeyi tek öbek sayıyor: ilk "Tümü"yü yüzeyin "Tümü"sü alıyor, öbür öbeklerin seçili "Tümü"lerini seçim sayıp
     onu düşürüyor ve tetiğin sayacına yazıyor (süzgeç yokken "2"). Kural öbek başına: öbekte başka seçim yoksa
     "Tümü" seçili; sayaç seçimli öbek sayısı. Kitin ardından koşar; durumu kitin `DM_CIP_DURUM`u yazar. */
  var cipDurum = window.DM_CIP_DURUM;
  if (!cipDurum) return;
  document.querySelectorAll('.suzgec-cubuk .acilir-yuzey').forEach(function (y) {
    var obekler = y.querySelectorAll(':scope > .suzgec-ek-obek');
    if (!obekler.length) return;
    var n = 0;
    obekler.forEach(function (o) {
      var tumu = null, secili = false;
      o.querySelectorAll('.cip.suzgec').forEach(function (c) {
        if (!tumu && !c.hasAttribute('data-deger')) tumu = c;
        else if (c.classList.contains('aktif')) secili = true;
      });
      if (!tumu) return;
      cipDurum(tumu, !secili);
      if (secili) n++;
    });
    var tetik = y.id ? document.querySelector('[aria-controls="' + y.id + '"]') : null;
    var s = tetik && tetik.querySelector('.sayi');
    if (s) { s.textContent = n ? String(n) : ''; s.setAttribute('data-sayi', String(n)); }
  });
})();

(function () {
  /* 106.1 · "•••"e inen süzgecin kendi açılırı menünün içinde açılır (kanonun K33'ü onu akışa alıyor). Panelin açılır
     betiği aynı anda tek açılır tuttuğu için içerideki tetiğe tıklanınca "•••"i kapatıyor, yüzey 0×0 kalıyordu
     (Tarifler 1100 süzgeçsiz ve 1440 seçimden sonra: "Daha fazla süzgeç", Zorluk). "•••" açık kalır; dışarı
     tıklanınca ve içerisi kapalıyken Esc'de kapanır.
     109.3 · İçerisi açıkken "•••" tetiğine tıklanınca içteki açık tetik önce panelin kendi kapatmasıyla kapanır
     (tetiğine tık, yakalama evresinde): panel betiği yalnız "•••"i kapatıyor, içteki tetik `aria-expanded="true"`
     kalıyor ve betik onu açık saydığı için bir sonraki Esc'i yutuyordu. Aranabilir seçimin arama kutusu kendi
     betiğinin (tıklaması yüzeyinde durur), ona dokunulmaz. */
  function tetigi(y) { return y.id ? document.querySelector('[aria-controls="' + y.id + '"]') : null; }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[aria-expanded][aria-controls]');
    var y = t && t.getAttribute('aria-expanded') === 'true' ? document.getElementById(t.getAttribute('aria-controls')) : null;
    if (!y || !y.classList.contains('suzgec-tasma-yuzey')) return;
    y.querySelectorAll('[aria-expanded="true"][aria-controls]:not(.acilir-arama)').forEach(function (d) { d.click(); });
  }, true);
  function kapat(y) {
    var t = tetigi(y);
    y.hidden = true;
    if (t) t.setAttribute('aria-expanded', 'false');
    return t;
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[aria-expanded][aria-controls]');
    var ic = t && t.closest('.suzgec-tasma-yuzey');
    if (ic && t.getAttribute('aria-expanded') === 'true') {
      var ust = tetigi(ic);
      ic.hidden = false;
      if (ust) ust.setAttribute('aria-expanded', 'true');
      return;
    }
    document.querySelectorAll('.suzgec-tasma-yuzey:not([hidden])').forEach(function (y) {
      var ust = tetigi(y);
      if (!y.contains(e.target) && !(ust && ust.contains(e.target))) kapat(y);
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.suzgec-tasma-yuzey:not([hidden])').forEach(function (y) {
      if (y.querySelector('[aria-expanded="true"]')) return;
      var t = kapat(y);
      if (t && y.contains(document.activeElement)) t.focus();
    });
  }, true);
})();

(function () {
  /* 100.4 · Kit var olan kaydın h1'ine " — düzenle" yazıyor (`formDoldur`), düzenleme izni olmayan kilitli formda da.
     Kilitli formda (`form[data-salt-okunur]`) başlık " — görüntüle" der (99.2'nin kalıbı, Şefler'de 41.3). Kit başlığı
     açılışta ve yeniden doldurmada yazdığı için yazıldığı anda düzeltilir. */
  var h1 = document.querySelector('.panel-bas h1');
  if (!h1 || !document.querySelector('form[data-salt-okunur]')) return;
  var ek = / — düzenle$/;
  function duzelt() {
    if (ek.test(h1.textContent)) h1.textContent = h1.textContent.replace(ek, ' — görüntüle');
  }
  duzelt();
  new MutationObserver(duzelt).observe(h1, { childList: true, characterData: true, subtree: true });
})();
