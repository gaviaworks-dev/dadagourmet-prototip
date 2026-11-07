/**
 * A4 · uyeler — kabuk bu adı ROTA ADINDAN türetiyor
 * (`yonetim.uyeler` → `yonetim-uyeler.js`), bu yüzden dosya adı kulvar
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
 * Üyeler · ana sekmeler ve sunucunun bastığı liste hâli.
 */
(function () {
  'use strict';

  /* ── 1 · Ana sekmeler: Üyeler · Panel kullanıcıları ─────────────────────
     Sekmeyi panel.js sürüyor (`aria-controls` → pano). Burası yalnız adresteki
     `#panel-kullanicilari` ile o sekmeyi açar ve seçimi adrese yazar; sekme
     bağla paylaşılabilir, geri dönüşte kaybolmaz. */
  var sekmeler = [].slice.call(document.querySelectorAll('[data-uy-ana]'));

  function sec(sekme) {
    sekmeler.forEach(function (t) {
      var bu = t === sekme;
      t.setAttribute('aria-selected', bu ? 'true' : 'false');
      t.classList.toggle('aktif', bu);
      t.tabIndex = bu ? 0 : -1;
      var pano = document.getElementById(t.getAttribute('aria-controls'));
      if (pano) pano.hidden = !bu;
    });
  }

  function adrestenSec() {
    var ad = (window.location.hash || '').replace(/^#/, '');
    var hedef = sekmeler.filter(function (t) { return t.getAttribute('data-uy-ana') === ad; })[0];
    if (hedef) sec(hedef);
    else if (ad === '' && sekmeler[0]) sec(sekmeler[0]);
  }

  function adreseYaz() {
    var secili = sekmeler.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0];
    if (!secili) return;
    var ad = secili === sekmeler[0] ? '' : '#' + secili.getAttribute('data-uy-ana');
    if ((window.location.hash || '') === ad) return;
    history.replaceState(null, '', window.location.pathname + window.location.search + ad);
  }

  if (sekmeler.length) {
    var ray = sekmeler[0].closest('[role="tablist"]');
    if (ray) {
      ['click', 'keyup'].forEach(function (olay) {
        ray.addEventListener(olay, function () { setTimeout(adreseYaz, 0); });
      });
    }
    window.addEventListener('hashchange', adrestenSec);
    document.addEventListener('DOMContentLoaded', function () { setTimeout(adrestenSec, 0); });
  }

  /* ── 2 · Sunucunun sonucu ─────────────────────────────────────────────────
     Liste sunucuda süzülür (arama, rol, durum, kademe, kolon). Kitin adres
     okuyucusu bu parametreleri şeritte denetimi olmayan süzgeç sayıp sayfadaki
     İLK tabloyu — yükleniyor iskeletini — süzüyor, sonra "…süzgeciyle açıldı"
     notunu düşürüp sayacı ve boş durumu kendi sayımıyla yazıyor. Not kalkar;
     sayaç, satırlar ve boş durum sunucunun bastığı gibi kalır. */
  var liste = document.getElementById('uyeListe');
  if (!liste) return;

  var sayac = liste.querySelector('.suzgec-sayac b');
  var suzgecSayisi = liste.querySelector('[data-rol="suzgec-sayisi"]');
  var temizle = liste.querySelector('.suzgec-cubuk .suzgec-temizle');
  var bos = document.getElementById('uyBos');
  var veri = document.getElementById('uyVeri');
  var ilk = {
    sayac: sayac ? sayac.textContent : null,
    suzgecSayisi: suzgecSayisi ? suzgecSayisi.textContent : null,
    temizle: temizle ? temizle.hidden : null,
    bos: bos ? bos.hidden : null,
    veri: veri ? veri.hidden : null,
  };

  function sunucuHali() {
    document.querySelectorAll('.suzgec-adres-notu, .suzgec-bos-satiri').forEach(function (el) { el.remove(); });
    var govde = document.querySelector('#uyTablo tbody');
    if (govde) [].forEach.call(govde.rows, function (tr) { tr.hidden = false; });
    if (sayac) sayac.textContent = ilk.sayac;
    if (suzgecSayisi) suzgecSayisi.textContent = ilk.suzgecSayisi;
    if (temizle) temizle.hidden = ilk.temizle;
    if (bos) bos.hidden = ilk.bos;
    if (veri) veri.hidden = ilk.veri;
  }

  document.addEventListener('DOMContentLoaded', function () { setTimeout(sunucuHali, 0); });
  window.addEventListener('load', sunucuHali);
})();
