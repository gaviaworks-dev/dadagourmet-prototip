/**
 * A4 · sss — kabuk bu adı ROTA ADINDAN türetiyor (`yonetim.sss` →
 * `yonetim-sss.js`). Ortak sürücü tek dosyada durur; burası yalnız onu çağırır.
 */
(function () {
  if (window.__A4_SURUCU__ || document.querySelector('script[data-a4-surucu]')) return;
  var s = document.createElement('script');
  s.src = '/f5/a4-liste.js';
  s.defer = true;
  s.setAttribute('data-a4-surucu', '');
  document.head.appendChild(s);
})();

/**
 * SUNUCU SÜZDÜ — liste tarayıcıda ikinci kez süzülmez.
 *
 * Kitin adres okuyucusu (`admin-kit.js` · `adrestenSuzgec`) şeritte denetimi
 * olmayan adres parametresini satır METNİNDE arar: `kategori=uyelik`
 * "Üyelik & Hesap" satırında, `durum=yayinda` "Yayında" satırında geçmez ve
 * satır gizlenir. `gastro-ek-d.js`in çip süzgeci de seçili çipi satır metninde
 * arar. İkisi de sunucunun zaten süzdüğü listeyi yeniden süzer. Çip yüzeyleri
 * o sürücünün kancasıyla (`data-suzgec-disi`) dışarıda kalır; kitin ilk
 * geçişinden sonra satırlar, boş durum ve "Temizle" sunucunun bastığı hâle
 * döner (Tarifler ve Destek listelerinin kalıbı).
 */
(function () {
  'use strict';
  var liste = document.getElementById('ssListe');
  if (!liste) return;
  liste.querySelectorAll('.acilir-yuzey.suzgec').forEach(function (y) { y.setAttribute('data-suzgec-disi', ''); });

  var izlenen = ['ssBos', 'ssVeri'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
  var temizle = liste.querySelector('.suzgec-cubuk .suzgec-temizle');
  var ilk = izlenen.map(function (el) { return el.hidden; });
  var ilkTemizle = temizle ? temizle.hidden : null;

  function sunucuHali() {
    document.querySelectorAll('.suzgec-adres-notu, .suzgec-bos-satiri').forEach(function (el) { el.remove(); });
    /* Konu gruplu listede (G6 c) her konu kendi `<tbody>`unda: tablonun bütün gövdeleri. */
    document.querySelectorAll('#ssTablo > tbody, #ssKonuGovde').forEach(function (govde) {
      [].forEach.call(govde.rows, function (tr) { tr.hidden = false; });
      var tablo = govde.closest('table');
      if (tablo) tablo.hidden = false;
    });
    izlenen.forEach(function (el, i) { el.hidden = ilk[i]; });
    if (temizle) temizle.hidden = ilkTemizle;
  }

  /* Kaydın ve sıranın sonucu kitin tostunda. */
  function bildir() {
    var metin = liste.getAttribute('data-bildirim');
    if (metin && typeof window.DM_TOAST === 'function') window.DM_TOAST(metin, liste.getAttribute('data-bildirim-tur') || 'basarili'); // "değişmedi" `bilgi`
  }

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(sunucuHali, 0);
    bildir();
  });
  window.addEventListener('load', sunucuHali);
})();

/**
 * SIRA — tutamaktan sürükle-bırak, kanon kitinin L10 kalıbıyla (taksonomi
 * listesinin aynısı). Kit L10'u yalnız `satir-ekle` bildiren listeye kendiliğinden
 * bağlar; bu listeler kitin kurulum yüzeyiyle (`DM_TEKRAR_KUR`) bağlanır.
 * Kit sunucuya yazmaz; kalıcı kayıt "Sırayı kaydet" formundadır (DOM sırası).
 * `DOMContentLoaded` bütün ertelenmiş betiklerden, yani kitten sonra gelir.
 *
 * G6 c (plan S10) · KONU GRUPLARI: "Tüm sorular"da her konu kendi `<tbody
 * data-ss-sira data-konu-id>`unda ve kendi gizli formunda (`ssSiraForm-<id>`).
 * L10 satırı yalnız kendi kabında taşır, yani sıra konu içinde kalır. Sıra ucu
 * bir istekte TEK konu yazar; bu yüzden:
 *   · bir konunun sırası değişince öbür konuların tutamakları kilitlenir
 *     (`disabled`: sürükleme, tıklama ve ok tuşu inmez), geri alınınca açılır;
 *   · "Sırayı kaydet" sırası değişen konunun formunu gönderir; hiçbir konu
 *     değişmediyse düğmenin kendi formu gider ve sunucu "Değişiklik yoktu" der.
 */
(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    if (typeof window.DM_TEKRAR_KUR !== 'function') return;
    var konuSira = document.querySelector('[data-ss-konu-sira]');
    if (konuSira) window.DM_TEKRAR_KUR(konuSira);

    var gruplar = [].slice.call(document.querySelectorAll('#ssTablo tbody[data-ss-sira]'));
    if (!gruplar.length) return;
    gruplar.forEach(function (g) { window.DM_TEKRAR_KUR(g); });
    var sirasi = function (g) {
      return [].map.call(g.querySelectorAll('tr[data-id]'), function (tr) { return tr.getAttribute('data-id'); }).join(',');
    };
    var ilk = gruplar.map(sirasi);
    var degisen = function () { return gruplar.filter(function (g, i) { return sirasi(g) !== ilk[i]; }); };

    function kilitle() {
      var d = degisen();
      gruplar.forEach(function (g) {
        var kilitli = d.length > 0 && d.indexOf(g) === -1;
        g.querySelectorAll('.tekrar-tutamak').forEach(function (t) { t.disabled = kilitli; });
      });
    }
    /* Kitin işleyicilerinden SONRA ölçülür (sıfır gecikme). */
    ['dragend', 'click', 'keydown'].forEach(function (olay) {
      document.addEventListener(olay, function (e) {
        if (e.target.closest && e.target.closest('#ssTablo .tekrar-tutamak')) setTimeout(kilitle, 0);
      });
    });

    var kaydet = document.querySelector('[data-ss-sira-kaydet]');
    if (kaydet) kaydet.addEventListener('click', function (e) {
      var d = degisen();
      if (!d.length) return;                      /* düğmenin kendi formu: "Değişiklik yoktu" */
      var form = document.getElementById('ssSiraForm-' + d[0].getAttribute('data-konu-id'));
      if (!form) return;
      e.preventDefault();
      if (typeof form.requestSubmit === 'function') form.requestSubmit();
      else form.submit();
    });
  });
})();
