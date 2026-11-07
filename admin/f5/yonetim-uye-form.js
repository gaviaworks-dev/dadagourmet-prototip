/**
 * A4 · uye-form — kabuk bu adı ROTA ADINDAN türetiyor
 * (`yonetim.uye-form` → `yonetim-uye-form.js`), bu yüzden dosya adı kulvar
 * öneki taşıyamaz. Ortak sürücü tek dosyada durur; burası yalnız onu çağırır
 * ve `__A4_SURUCU__` bayrağı ikinci kez kurulmasını engeller.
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
 * Üye formu · sunucunun bildirimi. Kayıt ucu forma `ok` ile döner ("Üye
 * kaydedildi." ya da "Değişiklik yoktu…"); sonuç kitin kendi bildirimiyle
 * söylenir, türü `data-bildirim-tur`dan ("Değişiklik yoktu" bilgidir). Doğrulama hatası sayfanın özetinde ve alanın altında.
 */
(function () {
  'use strict';
  window.addEventListener('load', function () {
    var form = document.getElementById('ufForm');
    var metin = form ? form.getAttribute('data-bildirim') : '';
    if (metin && typeof window.DM_TOAST === 'function') window.DM_TOAST(metin, form.getAttribute('data-bildirim-tur') || 'basarili');
  });
})();

/**
 * Üye formu · ülke kodlu telefon (panel PDF'i madde 05).
 *
 * Seçicinin davranışı `/iletisim`inkiyle aynı (`public/f5/iletisim.js` ·
 * `telefonKur`, kanonun FIT_ULKE sözleşmesi): düğme listeyi açar, yazmak
 * süzer, ↑ ↓ gezinir, Enter seçer, Esc kapatır ve odak düğmeye döner, dışarı
 * tıklamak kapatır. Liste sunucudan basılı (`UlkeKodlari`), burada yalnız
 * sürülür; seçim gizli `telefon_ulke`ye yazılır. Maske ve anlık denetim ortak
 * bileşenden (`/gastro/telefon-alani.js`), kökün `data-telefon-betik`inden
 * yüklenir. Düğme `aria-controls` taşımaz: panel.js'in genel aç/kapa sürücüsü
 * aynı düğmeye ikinci dinleyici bağlasa bir tıklama açar, öbürü kapatır.
 */
(function () {
  'use strict';
  var d = document;

  function kucuk(x) { return String(x).toLocaleLowerCase('tr'); }

  function kur() {
    var kok = d.querySelector('#ufForm [data-ulke-kok]');
    if (!kok) return;
    var dugme = kok.querySelector('.alan-ulke');
    var katman = kok.querySelector('.alan-ulke-katman');
    var ara = kok.querySelector('.alan-ulke-arama input');
    var liste = kok.querySelector('.alan-ulke-liste');
    var bos = kok.querySelector('.alan-ulke-bos');
    var gizli = kok.querySelector('input[type="hidden"][name="telefon_ulke"]');
    var tel = kok.querySelector('input[type="tel"]');
    /* Hassas alan izni yoksa (plan §4.6) numara kilitli ve maskeli basılır; biçimlendirici
       bağlanmaz, yoksa maskenin yıldızlarını silip son iki haneyi numara gibi gösterirdi. */
    if (tel && tel.disabled) return;
    var hataSatiri = d.getElementById('ufTelHata');
    if (!dugme || !katman || !liste || !tel || !gizli) return;
    var satirlar = [].slice.call(liste.querySelectorAll('li[data-iso]'));
    var gorunen = satirlar;
    var imlec = 0;
    var alan = null;

    function seciliSatir() {
      return satirlar.filter(function (li) { return li.dataset.iso === gizli.value; })[0] || satirlar[0];
    }
    function kod() { return seciliSatir().dataset.kod.replace('+', ''); }
    function trMi() { return seciliSatir().dataset.iso === 'TR'; }

    function hata(metin) {
      if (!hataSatiri) return;
      var yazi = hataSatiri.querySelector('span') || hataSatiri;
      yazi.textContent = metin || '';
      hataSatiri.classList.toggle('goster', !!metin);
      hataSatiri.hidden = !metin;
      tel.classList.toggle('hatali', !!metin);
      if (metin) tel.setAttribute('aria-invalid', 'true'); else tel.removeAttribute('aria-invalid');
    }

    function sus(q) {
      q = kucuk((q || '').trim()).replace(/^\+/, '');
      gorunen = satirlar.filter(function (li) {
        var uyar = !q || kucuk(li.querySelector('.ad').textContent).indexOf(q) > -1
          || li.dataset.kod.replace('+', '').indexOf(q) === 0 || kucuk(li.dataset.iso) === q;
        li.hidden = !uyar;
        return uyar;
      });
      if (bos) bos.hidden = gorunen.length > 0;
      liste.hidden = gorunen.length === 0;
    }
    function imleciTasi(n) {
      if (!gorunen.length) return;
      imlec = Math.max(0, Math.min(gorunen.length - 1, n));
      satirlar.forEach(function (li) { li.classList.remove('on'); });
      var li = gorunen[imlec];
      li.classList.add('on');
      if (ara) ara.setAttribute('aria-activedescendant', li.id);
      li.scrollIntoView({ block: 'nearest' });
    }
    function ac() {
      katman.hidden = false;
      dugme.setAttribute('aria-expanded', 'true');
      if (ara) ara.value = '';
      sus('');
      imleciTasi(gorunen.indexOf(seciliSatir()));
      if (ara) ara.focus();
    }
    function kapat(odak) {
      katman.hidden = true;
      dugme.setAttribute('aria-expanded', 'false');
      if (odak) dugme.focus();
    }
    function sec(li) {
      satirlar.forEach(function (x) {
        var bu = x === li;
        x.classList.toggle('secili', bu);
        x.setAttribute('aria-selected', bu ? 'true' : 'false');
      });
      gizli.value = li.dataset.iso;
      var ad = li.querySelector('.ad').textContent;
      dugme.querySelector('.alan-ulke-bayrak').textContent = li.querySelector('.bayrak').textContent;
      dugme.querySelector('.alan-ulke-kod').textContent = li.dataset.kod;
      dugme.setAttribute('aria-label', 'Ülke kodu — şu an ' + ad + ' ' + li.dataset.kod);
      tel.placeholder = trMi() ? '5__ ___ __ __' : 'Telefon numarası';
      kapat(false);
      if (alan) { alan.uygula(false); alan.denetle(false); }
      tel.focus();
    }

    satirlar.forEach(function (li) { li.id = 'ufTelUlke-' + li.dataset.iso; });
    dugme.addEventListener('click', function () { if (katman.hidden) ac(); else kapat(true); });
    if (ara) {
      liste.id = 'ufTelUlkeListe';
      ara.setAttribute('role', 'combobox');
      ara.setAttribute('aria-controls', liste.id);
      ara.setAttribute('aria-expanded', 'true');
      ara.addEventListener('input', function () { sus(ara.value); imleciTasi(0); });
    }
    liste.addEventListener('click', function (e) { var li = e.target.closest('li[data-iso]'); if (li) sec(li); });
    katman.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kapat(true); return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); imleciTasi(imlec + 1); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); imleciTasi(imlec - 1); return; }
      /* Enter formu göndermesin: listeden seçer. */
      if (e.key === 'Enter') { e.preventDefault(); if (gorunen[imlec]) sec(gorunen[imlec]); }
    });
    d.addEventListener('click', function (e) { if (!katman.hidden && !kok.contains(e.target)) kapat(false); });

    function bagla() {
      alan = window.GastroTelefonAlani.bagla({ tel: tel, trMi: trMi, kod: kod, hata: hata });
    }
    if (window.GastroTelefonAlani) bagla();
    else if (kok.dataset.telefonBetik) {
      var betik = d.createElement('script');
      betik.src = kok.dataset.telefonBetik;
      betik.onload = bagla;
      d.head.appendChild(betik);
    }
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', kur); else kur();
})();
