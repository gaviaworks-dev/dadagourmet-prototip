/**
 * PANEL GRUP FORMU — izin matrisi (`/yonetim/grup-form`; plan §4.9, eklendi) ve
 * üye listesinin Gruplar panosu (`/yonetim/uyeler`).
 *
 * İki sayfanın `<head>`inde bağlı. Üye listesinde yalnız grup silme sonucunun
 * bildirimi (`data-izin-bildirim`; A4 sürücüsünü o sayfanın kendi betiği kurar).
 * Grup formunda dört iş:
 *   · ortak A4 sürücüsü (`a4-liste.js`) — yalnız "Kaydı sil"in Sil düğmesi için
 *     (`data-a4-gonder`, kendi ucu) — ve `form-hata-kurtarma.js` (kit düzenleme
 *     kipinde `data-form-hata` damgalı hata kutularını geri açar);
 *   · kayıt sonucu: formun `data-bildirim`i kitin bildirimiyle gösterilir;
 *   · matrisin bağımlılık kuralı, işaretleme anında (sunucu aynı kuralı kayıtta
 *     `IzinKatalogu::normalize` ile uygular): ekleme, düzenleme, silme ya da özel
 *     bir izin satırın görüntüle'sini açar; görüntüle kapanınca satırın hepsi kapanır.
 *     Sütun, bölüm ve satır "Tümü" kutuları kapsamdaki kutuları çevirir ve kapsamın
 *     durumunu gösterir (hepsi işaretli · bir kısmı · hiçbiri);
 *   · "Özet" kartı (modül · izin · hassas alan) işaretlemeyi izler; matrisin kabı
 *     taşınca devamı olan kenar solar.
 *
 * 🔴 `DM_TOAST` bu betik koşarken henüz yok (kit sonra kurulur): çağrı koşulsuz
 * `DOMContentLoaded`a bağlı (ekip kuralları, "Kayıt bildirimi").
 */
(function () {
  if (!(window.__A4_SURUCU__ || document.querySelector('script[data-a4-surucu]'))) {
    var s = document.createElement('script');
    s.src = '/f5/a4-liste.js';
    s.defer = true;
    s.setAttribute('data-a4-surucu', '');
    document.head.appendChild(s);
  }
  if (!document.getElementById('gfForm')) return;
  var h = document.createElement('script');
  h.src = '/f5/form-hata-kurtarma.js';
  h.async = false;
  document.head.appendChild(h);
})();

(function () {
  'use strict';

  var IZIN = 'input[type=checkbox][name="izinler[]"]';

  function hepsi(kap, secici) { return [].slice.call(kap.querySelectorAll(secici)); }
  /** Kullanıcının çevirebildiği izin kutuları (kilitli kutular — Yönetici grubu — sayılmaz). */
  function acikKutular(kap) { return hepsi(kap, IZIN + ':not(:disabled)'); }

  /** "Tümü" kutusunun kapsamı: sütun (bütün tablo), bölüm (`tbody`) ya da satır. */
  function kapsam(matris, tumu) {
    var tur = tumu.getAttribute('data-izin-tumu');
    if (tur === 'sutun') {
      return acikKutular(matris).filter(function (k) {
        return k.getAttribute('data-izin-eylem') === tumu.getAttribute('data-izin-eylem');
      });
    }
    return acikKutular(tur === 'bolum' ? tumu.closest('tbody') : tumu.closest('tr'));
  }

  /** Satırın bağımlılık kuralı; `degisen` o satırda son çevrilen kutu. */
  function satirDuzelt(tr, degisen) {
    var gor = tr.querySelector(IZIN + '[data-izin-eylem="goruntule"]');
    if (!gor || gor.disabled) return;
    if (degisen === gor && !gor.checked) {
      acikKutular(tr).forEach(function (k) { k.checked = false; });
      return;
    }
    var yazma = acikKutular(tr).some(function (k) { return k !== gor && k.checked; });
    if (yazma) gor.checked = true;
  }

  function tumuleriGuncelle(matris) {
    hepsi(matris, '[data-izin-tumu]').forEach(function (t) {
      if (t.disabled) return;
      var ks = kapsam(matris, t);
      var isaretli = ks.filter(function (k) { return k.checked; }).length;
      t.checked = ks.length > 0 && isaretli === ks.length;
      t.indeterminate = isaretli > 0 && isaretli < ks.length;
    });
  }

  function ozetGuncelle(form) {
    var matris = form.querySelector('[data-izin-matris]');
    var hassas = form.querySelector('[data-izin-hassas]');
    function yaz(secici, deger) {
      var el = form.querySelector(secici);
      if (el) el.textContent = String(deger);
    }
    if (matris) {
      yaz('[data-izin-ozet-izin]', hepsi(matris, IZIN + ':checked').length);
      yaz('[data-izin-ozet-modul]', hepsi(matris, 'tr[data-izin-modul]').filter(function (tr) {
        return !!tr.querySelector(IZIN + ':checked');
      }).length);
    }
    if (hassas) yaz('[data-izin-ozet-hassas]', hepsi(hassas, IZIN + ':checked').length);
  }

  /** Taşan kabın devamı olan kenarı solar (`yonetim-izin.css` §3). */
  function solmaKur(kap) {
    function olc() {
      var sol = kap.scrollLeft > 1;
      var sag = kap.scrollLeft + kap.clientWidth < kap.scrollWidth - 1;
      kap.toggleAttribute('data-solma-sol', sol);
      kap.toggleAttribute('data-solma-sag', sag);
    }
    kap.addEventListener('scroll', olc, { passive: true });
    window.addEventListener('resize', olc);
    /* Kap gizli sekmede doğar (genişliği 0); sekme açılınca yeniden ölçülür. */
    if (window.ResizeObserver) new ResizeObserver(olc).observe(kap);
    olc();
  }

  document.addEventListener('DOMContentLoaded', function () {
    var sonuc = document.querySelector('[data-izin-bildirim]');
    var metin = sonuc && sonuc.getAttribute('data-izin-bildirim');
    if (metin && typeof window.DM_TOAST === 'function') window.DM_TOAST(metin, 'basarili');

    var form = document.getElementById('gfForm');
    if (!form) return;
    /* Gruplar panosundaki kişi sayısı grubun Üyeler sekmesini açar (`#uyeler`). Sekmeyi panel.js
       sürüyor; tıklama öbür DOMContentLoaded dinleyicilerinden sonra. */
    if (window.location.hash === '#uyeler') {
      setTimeout(function () {
        var sekme = document.getElementById('gfS-uyeler');
        if (sekme) sekme.click();
      }, 0);
    }
    var bildirim = form.getAttribute('data-bildirim');
    if (bildirim && typeof window.DM_TOAST === 'function') window.DM_TOAST(bildirim, 'basarili');

    var matris = form.querySelector('[data-izin-matris]');
    if (matris) {
      matris.addEventListener('change', function (e) {
        var k = e.target;
        if (!(k instanceof HTMLInputElement) || k.type !== 'checkbox') return;
        if (k.hasAttribute('data-izin-tumu')) {
          var ks = kapsam(matris, k);
          ks.forEach(function (x) { x.checked = k.checked; });
          /* Görüntüle sütununu kapatmak her satırın hepsini kapatır; öbür kapsamlarda
             işaretlenen yazma izni satırın görüntüle'sini açar. */
          var satirlar = [];
          ks.forEach(function (x) { var tr = x.closest('tr'); if (satirlar.indexOf(tr) === -1) satirlar.push(tr); });
          satirlar.forEach(function (tr) {
            var gor = tr.querySelector(IZIN + '[data-izin-eylem="goruntule"]');
            satirDuzelt(tr, ks.indexOf(gor) !== -1 ? gor : null);
          });
        } else if (k.matches(IZIN)) {
          satirDuzelt(k.closest('tr'), k);
        }
        tumuleriGuncelle(matris);
        ozetGuncelle(form);
      });
      tumuleriGuncelle(matris);
      var kap = matris.closest('[data-izin-kap]');
      if (kap) solmaKur(kap);
    }
    var hassas = form.querySelector('[data-izin-hassas]');
    if (hassas) hassas.addEventListener('change', function () { ozetGuncelle(form); });
  });
})();
