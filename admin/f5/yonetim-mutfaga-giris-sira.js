/* Mutfağa Giriş · derslerin sırası (lead kararı 13).
   Kitin tutamağı (`.tutamak`, `data-eylem="sirala"`: tıklama satırı bir aşağı, ↑/↓ yukarı/aşağı taşır)
   satırı yalnız DOM'da çevirir ve olay yaymaz. Bu betik tutamaktaki hareketten sonra gövdede gerçekten
   bir taşıma olduysa konunun bütün derslerini yeni sırayla `data-mg-sira` ucuna yazar (SSS ve taksonominin
   kalıbı: konu + `sira[]`). Art arda taşımalar tek isteğe toplanır; aynı düzene dönen liste sunucudan
   "Değişiklik yoktu; sıra aynı kaldı." alır. Hata olursa kitin hata tostu basılır ve satırlar son kaydedilen
   sıraya döner. Tutamak yalnız sıralama kipinde basılır (tek konu, arama/başka süzgeç yok, sıra artan);
   betik de yalnız o zaman yüklenir.
   G4 · 13 (patron: konu sıralama): Konular tablosu da aynı kalıpla sıralanır. Gövdesi `data-mg-sira-kume="konu"`
   taşır; istek `konu_id` yerine `kume=konu` ve bütün konuların yeni sırasını gönderir. Her gövde kendi
   kaydını tutar.
   G4 · 14 (patron: rozet sırası): Rozetler kataloğu da bu betiği yükler (`data-mg-sira-kume="rozet"`, uç
   `yonetim.rozetler.aileler`); gönderilen, sayfadaki tek ailenin rozetleridir. */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    [].slice.call(document.querySelectorAll('tbody[data-mg-sira]')).forEach(kur);
  });

  function kur(govde) {
    if (!govde.querySelector('[data-mg-sira-id]')) return;

    var BEKLE = 700;
    var kayitli = sira();
    var tasindi = false;
    var gidiyor = false;
    var zaman = null;

    function satirlar() { return [].slice.call(govde.rows); }
    function kimlik(tr) {
      var d = tr.querySelector('[data-mg-sira-id]');
      return d ? d.getAttribute('data-mg-sira-id') : null;
    }
    function sira() { return satirlar().map(kimlik).filter(Boolean); }
    function jeton() {
      var m = document.querySelector('meta[name="csrf-token"]');
      if (m && m.getAttribute('content')) return m.getAttribute('content');
      var t = document.querySelector('input[name="_token"]');
      return t ? t.value : '';
    }
    function toast(metin, tur) { if (window.DM_TOAST) window.DM_TOAST(metin, tur); }

    /* Kit taşıdığında gövdenin çocukları yer değiştirir; yalnız bu olursa istek gider. */
    var gozcu = new MutationObserver(function () { tasindi = true; });
    gozcu.observe(govde, { childList: true });

    function geriAl(idler) {
      var harita = {};
      satirlar().forEach(function (tr) { var k = kimlik(tr); if (k) harita[k] = tr; });
      idler.forEach(function (k) { if (harita[k]) govde.appendChild(harita[k]); });
      gozcu.takeRecords();
      tasindi = false;
    }

    /* Sıra kolonu kayıtlı değeri gösterir (`.adim-no`); kit onu numaralamaz. */
    function numarala(harita) {
      satirlar().forEach(function (tr) {
        var k = kimlik(tr);
        var n = tr.querySelector('.adim-no');
        if (k && n && Object.prototype.hasOwnProperty.call(harita, k)) n.textContent = String(harita[k]);
      });
    }

    function planla() {
      clearTimeout(zaman);
      zaman = setTimeout(gonder, BEKLE);
    }

    function gonder() {
      if (gidiyor || !tasindi) return;
      tasindi = false;
      var yeni = sira();
      var veri = new FormData();
      if (govde.hasAttribute('data-mg-sira-kume')) veri.append('kume', govde.getAttribute('data-mg-sira-kume'));
      else veri.append('konu_id', govde.getAttribute('data-mg-sira-konu'));
      yeni.forEach(function (k) { veri.append('sira[]', k); });
      gidiyor = true;
      fetch(govde.getAttribute('data-mg-sira'), {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'X-CSRF-TOKEN': jeton(), Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        body: veri
      }).then(function (y) {
        return y.json().catch(function () { return {}; }).then(function (j) { return { tamam: y.ok, j: j }; });
      }).then(function (s) {
        if (!s.tamam || s.j.tur === 'hata') throw new Error(s.j.mesaj || '');
        kayitli = yeni;
        numarala(s.j.sira || {});
        toast(s.j.mesaj, s.j.tur);
      }).catch(function (h) {
        geriAl(kayitli);
        toast((h && h.message) || 'Sıra kaydedilemedi; sayfayı yenileyip yeniden dene.', 'hata');
      }).then(function () {
        gidiyor = false;
        if (tasindi) planla();
      });
    }

    /* Kitin kendi dinleyicileri taşır; bu dinleyiciler yalnız kaydı zamanlar. */
    document.addEventListener('click', function (e) {
      var d = e.target.closest ? e.target.closest('[data-eylem="sirala"]') : null;
      if (d && govde.contains(d)) planla();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      var d = e.target.closest ? e.target.closest('.tutamak, [data-eylem="sirala"]') : null;
      if (d && govde.contains(d)) planla();
    });
  }
})();
