/**
 * admin-hazir-menu-form · İş 3 — ekran sürücüsü. Kabuk bu dosyayı ROTA ADINDAN bulur
 * (`yonetim.hazir-menu-form` → `/f5/yonetim-hazir-menu-form.js`) ve kitten ÖNCE koşar (`defer`).
 *
 * 1 · TEK TARİF ARAMASI (`.coklu-secim[data-hm-ekle]`, RT · R1): formda bir arama kutusu var; seçilen tarif
 *     tekrarlı grubun (`#hm-duraklar`) sonuna yeni satır olarak eklenir (`DM_TEKRARLI_GRUP.ekle`). Sıra, sil ve
 *     sınır grubun kendisinde (sürükle-bırak, ↑ ↓, Geri al). Bütün tarif listesi sayfaya basılmaz; yazılan
 *     aranır (`data-ara-adres`, en az iki harf). Kalıp püf formunun bağ seçicisi (`yonetim-puf-noktalari-form.js`
 *     §6). Kitin genel `.coklu-secim` sürücüsü yakalama evresinde durdurulur (kaynaksız kap kitte serbest
 *     etiket girişine düşerdi).
 */
(function () {
  'use strict';
  var form = document.querySelector('form[data-hazir-menu-form]');
  var kap = document.querySelector('.coklu-secim[data-hm-ekle]');
  if (!form || !kap) return;

  var ara = kap.querySelector('.acilir-arama');
  var yuzey = kap.querySelector('.acilir-yuzey');
  var istek = 0;
  var zamanlayici = null;

  function grup() { return document.getElementById('hm-duraklar'); }
  function icinde(el) { return el instanceof Element && kap.contains(el); }
  function kapat() {
    yuzey.hidden = true;
    ara.setAttribute('aria-expanded', 'false');
  }
  function goster() {
    yuzey.hidden = false;
    ara.setAttribute('aria-expanded', 'true');
  }
  function bos(metin) {
    var b = document.createElement('div');
    b.className = 'acilir-bos';
    b.textContent = metin;
    yuzey.replaceChildren(b);
    goster();
  }
  /* Menüde zaten olan tarifler önerilmez: aynı tarif iki satırda olamaz. */
  function menudekiler() {
    return [].map.call(form.querySelectorAll('#hm-duraklar [data-tekrarli-liste] input[data-hm-tarif]'), function (g) { return g.value; })
      .filter(Boolean);
  }
  function doldur(liste) {
    var olan = menudekiler();
    yuzey.replaceChildren();
    liste.forEach(function (k) {
      if (olan.indexOf(String(k.id)) !== -1) return;
      var o = document.createElement('button');
      o.type = 'button';
      o.className = 'acilir-kalem';
      o.setAttribute('role', 'option');
      o.setAttribute('aria-selected', 'false');
      o.setAttribute('data-cs-deger', String(k.id));
      o.textContent = k.ad;
      yuzey.appendChild(o);
    });
    if (!yuzey.children.length) return bos('Eşleşen tarif yok.');
    goster();
  }
  function sorgula() {
    var q = ara.value.trim();
    if (q.length < 2) { kapat(); return; }
    var no = ++istek;
    var adres = kap.getAttribute('data-ara-adres');
    fetch(adres + (adres.indexOf('?') === -1 ? '?' : '&') + 'q=' + encodeURIComponent(q), { headers: { Accept: 'application/json' }, credentials: 'same-origin' })
      .then(function (y) { if (!y.ok) throw new Error(String(y.status)); return y.json(); })
      .then(function (liste) { if (no === istek) doldur(liste); })
      .catch(function () { if (no === istek) bos('Arama yapılamadı; yeniden dene.'); });
  }
  function sec(dugme) {
    var g = grup();
    var oge = g && window.DM_TEKRARLI_GRUP ? window.DM_TEKRARLI_GRUP.ekle(g) : null;
    if (oge) {
      oge.querySelector('input[data-hm-tarif]').value = dugme.getAttribute('data-cs-deger');
      oge.querySelector('input[data-hm-tarif-ad]').value = dugme.textContent;
      ara.value = '';
    }
    kapat();
    ara.focus();
  }

  document.addEventListener('input', function (e) {
    if (e.target !== ara) return;
    e.stopImmediatePropagation();
    clearTimeout(zamanlayici);
    zamanlayici = setTimeout(sorgula, 250);
  }, true);
  ['focusin', 'mousedown'].forEach(function (tur) {
    document.addEventListener(tur, function (e) {
      if (!icinde(e.target)) { if (tur === 'focusin') kapat(); return; }
      e.stopImmediatePropagation();
      if (tur === 'mousedown' && e.target.closest('[data-cs-deger]')) e.preventDefault();
    }, true);
  });
  document.addEventListener('click', function (e) {
    if (!icinde(e.target)) { kapat(); return; }
    e.stopImmediatePropagation();
    var o = e.target.closest('[data-cs-deger]');
    if (o) { e.preventDefault(); sec(o); } else { ara.focus(); }
  }, true);
  document.addEventListener('keydown', function (e) {
    if (!icinde(e.target)) return;
    e.stopImmediatePropagation();
    if (e.key === 'Escape') { e.preventDefault(); kapat(); } else if (e.target === ara && e.key === 'Enter') {
      e.preventDefault();
      var ilk = yuzey.hidden ? null : yuzey.querySelector('[data-cs-deger]');
      if (ilk) sec(ilk);
    }
  }, true);
}());
