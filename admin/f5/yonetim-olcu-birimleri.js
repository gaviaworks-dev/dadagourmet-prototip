/**
 * Ölçü Birimleri (`/yonetim/olcu-birimleri`) — liste sürücüsü (KN2 · marka PDF 06 ve 07).
 *
 * Kabuk bu dosyayı rota adından bulur (`yonetim.olcu-birimleri` → bu dosya) ve `<head>`e
 * ertelenmiş basar; kitten ÖNCE koşar. Önceden A2'nin ortak liste sürücüsünü yükleyen bir
 * köprüydü; o sürücü sayfa numarasını `page` diye yazıyordu ve kit tanımadığı parametreyi satır
 * metninde aradığı için ikinci sayfanın satırları gizleniyordu. Bu sayfanın kendi sürücüsüdür
 * (Tarif Kütüphanesi'nin `yonetim-tarifler.js` kalıbı).
 * ⚠ Herkese açık dosya: yönetim ucu yazılmaz, adresler markup'tan okunur.
 *
 * Arama, grup süzgeci, sıralama ve sayfa SUNUCUDA uygulanır; her denetim adresi değiştirir ve
 * sayfa yeniden yüklenir. Kitin aynı öğelerdeki istemci davranışları (satırları metinde süzme,
 * istemci sıralaması, çip sayacı) yakalama evresinde durdurulur.
 */
(function () {
  'use strict';

  var liste = document.querySelector('[data-olcu-liste]');
  if (!liste) return;
  var cubuk = liste.querySelector('.suzgec-cubuk');

  /* ── Adres: süzgeç, arama ya da sıra değişince sayfa numarası düşer ───────── */
  function adres(degis, sayfayiKoru) {
    var u = new URL(window.location.href);
    Object.keys(degis).forEach(function (k) {
      var v = degis[k];
      if (v === null || v === undefined || v === '') u.searchParams.delete(k);
      else u.searchParams.set(k, v);
    });
    if (!sayfayiKoru) u.searchParams.delete('sayfa');

    return u.pathname + u.search;
  }
  function git(degis, sayfayiKoru) { window.location.assign(adres(degis, sayfayiKoru)); }

  /* ── 1 · Grup çipi, açılırın ve şeridin "Temizle"si ──────────────────────── */
  document.addEventListener('click', function (e) {
    if (!cubuk || !e.target.closest) return;
    var temizle = e.target.closest('[data-eylem="suzgec-temizle"]');
    var yuzey = e.target.closest('.acilir-yuzey');
    var cip = e.target.closest('.cip.suzgec');
    if (temizle && liste.contains(temizle)) {
      e.preventDefault();
      e.stopPropagation();
      /* Açılırdaki "Temizle" yalnız grubu, şeritteki ve boş durumdaki hepsini siler. */
      return git(yuzey ? { 'suz[grup]': null } : { q: null, 'suz[grup]': null });
    }
    if (!cip || !yuzey || !cubuk.contains(yuzey)) return;
    e.preventDefault();
    e.stopPropagation();
    git({ 'suz[grup]': cip.getAttribute('data-deger') || null });   /* "Tümü" `data-deger` taşımaz */
  }, true);

  /* ── 2 · Arama: Enter bütün tabloda arar ─────────────────────────────────────
     Yazarken satır süzülmez: kitin anlık süzgeci yalnız bu sayfanın yedi satırına bakıp
     başka sayfadaki malzemeyi "yok" gösterirdi. */
  var ara = document.getElementById('obAra');
  var aranan = new URL(window.location.href).searchParams.get('q') || '';
  function aramaGonder() {
    var v = (ara.value || '').trim();
    if (v === aranan) return;
    aranan = v;
    git({ q: v || null });
  }
  if (ara) {
    ara.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      aramaGonder();
    });
    ara.addEventListener('search', function () { if (!ara.value) aramaGonder(); });
    document.addEventListener('input', function (e) {
      if (e.target === ara) e.stopPropagation();
    }, true);
  }

  /* ── 3 · Sıralama: aynı kolona ikinci basış yönü çevirir ─────────────────── */
  document.addEventListener('click', function (e) {
    var d = e.target.closest ? e.target.closest('th.sirali[data-sira] > button') : null;
    if (!d || !liste.contains(d)) return;
    e.preventDefault();
    e.stopPropagation();
    var th = d.parentElement;
    git({ sirala: th.getAttribute('data-sira'), yon: th.getAttribute('aria-sort') === 'ascending' ? 'desc' : 'asc' });
  }, true);

  /* ── 4 · Sayfalama ──────────────────────────────────────────────────────────── */
  document.addEventListener('click', function (e) {
    var d = e.target.closest ? e.target.closest('.sayfa-dugme[data-sayfa]') : null;
    if (!d || d.disabled || !liste.contains(d)) return;
    e.preventDefault();
    e.stopPropagation();
    var n = d.getAttribute('data-sayfa');
    git({ sayfa: n === '1' ? null : n }, true);
  }, true);

  /* ── 5 · Dönüşümü kaldırma onayı ──────────────────────────────────────────────
     Düğme gizli forma bağlı bir gönderme düğmesidir; onay gelince form o düğmeyle gönderilir
     (`formaction` satırın ucunu taşır). Malzemenin kendisi silinmez. */
  document.addEventListener('click', function (e) {
    var d = e.target.closest ? e.target.closest('button[data-olcu-sil]') : null;
    if (!d || !d.form) return;
    e.preventDefault();
    e.stopPropagation();
    var gonder = function () {
      if (typeof d.form.requestSubmit === 'function') d.form.requestSubmit(d);
      else { d.removeAttribute('data-olcu-sil'); d.click(); }
    };
    if (typeof window.DM_ONAY !== 'function') return gonder();
    window.DM_ONAY('Dönüşüm silinsin mi?',
      '“' + d.getAttribute('data-olcu-sil') + '” ölçü tablosundan çıkarılacak: ölçüleri silinir ve sitedeki tabloda görünmez. ' +
      'Malzemenin kendisi ve tariflerdeki kullanımı kalır.', 'Sil', function (evet) {
        if (evet) gonder();
      });
  }, true);

  /* ── 6 · Sunucunun sonucu ───────────────────────────────────────────────────
     Kitin adres okuyucusu (§22) bir "…süzgeciyle açıldı" notu düşürür ve boş durumu kendi
     ölçütüyle açıp kapar. Liste sunucuda süzüldü; satırlar ve boş durum sunucunun bastığı gibi kalır.
     `gastro-ek-d.js`in çip süzgeci de açılışta seçili grup çipinin değerini satır metninde arar;
     bulamayınca satırları eler, tablo kabını gizler ve "Liste yüklenemedi" kutusunu açar (lead,
     tarayıcıda ölçtü: `?suz[grup]=hamur-ve-pastacilik-malzemeleri` 7 satırın 0'ını gösteriyordu).
     Tarif ve püf listesiyle aynı düzeltme: grup yüzeyi o sürücünün kancasıyla (`data-suzgec-disi`)
     dışarıda kalır; kitten önce koşar. */
  liste.querySelectorAll('.acilir-yuzey.suzgec').forEach(function (y) { y.setAttribute('data-suzgec-disi', ''); });
  var bosDurumlar = liste.querySelectorAll('.bos-durum[data-durum="bos"], .bos-durum[data-durum="bos-ilk"]');
  var bosIlk = [].map.call(bosDurumlar, function (el) { return el.hidden; });
  var tablo = document.getElementById('obTablo');
  var tabloIlk = tablo ? tablo.hidden : true;
  function sunucuHali() {
    document.querySelectorAll('.suzgec-adres-notu, .suzgec-bos-satiri').forEach(function (el) { el.remove(); });
    var govde = document.getElementById('obGovde');
    if (govde) [].forEach.call(govde.rows, function (tr) { tr.hidden = false; });
    if (tablo) tablo.hidden = tabloIlk;
    [].forEach.call(bosDurumlar, function (el, i) { el.hidden = bosIlk[i]; });
  }

  /* ── 7 · Bildirim ──────────────────────────────────────────────────────────── */
  function bildir() {
    var m = document.querySelector('meta[name="olcu-bildirim"]');
    if (m && typeof window.DM_TOAST === 'function') window.DM_TOAST(m.getAttribute('content') || '', 'basarili');
  }

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(sunucuHali, 0);
    bildir();
  });
  window.addEventListener('load', sunucuHali);
})();
