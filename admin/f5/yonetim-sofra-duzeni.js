/* Sofra Düzeni listesi (`/yonetim/sofra-duzeni`) — sayfanın sürücüsü. Kabuk bu dosyayı rota
   adından türetip yükler (`KabukKimligi::ekranBetigi()`). Sil'in onayı ortak sürücüde
   (`/f5/yonetim-kalici-silme.js`).
   1 · Satır önizlemesinin arka planı `data-gorsel`den kurulur (markup'ta `style=` yok).
   2 · Liste sunucuda süzülür. Kitin adres okuyucusu (§22) süzgeç parametresini satır
       metninde arayıp satırları gizliyor ve bir not düşürüyordu ("Yayında" metni `yayinda`
       aramasına uymaz, bütün satırlar gizlenir); satırlar ve boş durum kutuları sunucunun
       bastığı hâle döner, not kalkar.
   3 · İşlemin sonucu kitin bildiriminde: denetleyici sonucu `sofra_bildirim` ile basar
       (`data-sofra-bildirim`); ortak `a3-bildirim` metası onu okumaz. */
(function () {
  'use strict';
  var liste = document.querySelector('[data-sofra-liste]');
  if (!liste) return;

  /* ── 1 · Satır önizlemesi ─────────────────────────────────────────────── */
  liste.querySelectorAll('.sofra-onizleme[data-gorsel]').forEach(function (el) {
    var yol = el.getAttribute('data-gorsel');
    if (yol) el.style.backgroundImage = 'url(' + JSON.stringify(yol) + ')';
  });

  /* ── 2 · Sunucunun bastığı hâl ────────────────────────────────────────── */
  var tablo = document.getElementById('sfTablo');
  var bosDurumlar = liste.querySelectorAll('.bos-durum');
  var bosIlk = [].map.call(bosDurumlar, function (el) { return el.hidden; });
  var tabloIlk = tablo ? tablo.hidden : false;
  function sunucuHali() {
    document.querySelectorAll('.suzgec-adres-notu, .suzgec-bos-satiri').forEach(function (el) { el.remove(); });
    var govde = document.getElementById('sfGovde');
    if (govde) [].forEach.call(govde.rows, function (tr) { tr.hidden = false; });
    if (tablo) tablo.hidden = tabloIlk;
    [].forEach.call(bosDurumlar, function (el, i) { el.hidden = bosIlk[i]; });
  }

  /* ── 3 · Bildirim ─────────────────────────────────────────────────────── */
  function bildir() {
    if (typeof window.DM_TOAST !== 'function') return;
    var b;
    try { b = JSON.parse(liste.getAttribute('data-sofra-bildirim') || 'null'); } catch (h) { return; }
    if (!b) return;
    if (b.hata) window.DM_TOAST(b.hata, 'hata');
    if (b.basari) window.DM_TOAST(b.basari, b.tur || 'basarili'); // "Değişen sofra yok." `bilgi`
  }

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(sunucuHali, 0);
    bildir();
  });
  window.addEventListener('load', sunucuHali);
})();
