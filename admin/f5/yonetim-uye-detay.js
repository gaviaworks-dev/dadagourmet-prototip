/**
 * A4 · uye-detay — kabuk bu adı ROTA ADINDAN türetiyor
 * (`yonetim.uye-detay` → `yonetim-uye-detay.js`), bu yüzden dosya adı kulvar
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
 * Üye detayı · sekmeler, adres ve sunucunun bildirimi.
 */
(function () {
  'use strict';

  /* ── 1 · Sekme ↔ adres ──────────────────────────────────────────────────
     Sekmeyi panel.js sürüyor (`aria-controls` → pano). Burası adresteki
     `#yetki-ve-hesap` gibi bir adla o sekmeyi açar ve seçimi adrese yazar;
     sekme bağla paylaşılabilir. Adres bir sekmenin İÇİNDEKİ öğeyi gösteriyorsa
     (`#editoryal-rozetler`) o öğenin sekmesi açılır ve öğe görünüme gelir.
     Adres boşsa sunucunun açtığı sekme kalır: doğrulama hatası ve yazma
     ucunun sonucu kullanıcının işlem yaptığı sekmede açılır.
     K2 (form standardı, 1 Eki): panonun dışında duran sekmeye ait öğeler —
     yan sütunun kartları (`data-ud-yan`) ve ana kartın işlem çubuğu
     (`data-ud-cubuk`) — seçili sekmeyle birlikte açılıp kapanır. */
  var sekmeler = [].slice.call(document.querySelectorAll('[data-ud-sekme]'));
  if (!sekmeler.length) return;
  var sekmeyeAit = [].slice.call(document.querySelectorAll('[data-ud-yan], [data-ud-cubuk]'));

  function yanEsitle() {
    var secili = sekmeler.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0];
    var kod = secili ? secili.getAttribute('data-ud-sekme') : '';
    sekmeyeAit.forEach(function (o) {
      o.hidden = (o.getAttribute('data-ud-yan') || o.getAttribute('data-ud-cubuk')) !== kod;
    });
    /* Görünen eylem çubuğu değişti; kit sabit çubuğu yeniden seçsin. */
    if (typeof window.DM_EYLEM_CUBUGU === 'function') window.DM_EYLEM_CUBUGU();
  }

  function sec(sekme) {
    sekmeler.forEach(function (t) {
      var bu = t === sekme;
      t.setAttribute('aria-selected', bu ? 'true' : 'false');
      t.classList.toggle('aktif', bu);
      t.tabIndex = bu ? 0 : -1;
      var pano = document.getElementById(t.getAttribute('aria-controls'));
      if (pano) pano.hidden = !bu;
    });
    yanEsitle();
  }

  function adrestenSec(ilkAcilis) {
    var ad = '';
    try { ad = decodeURIComponent((window.location.hash || '').replace(/^#/, '')); } catch (e) { ad = ''; }
    if (ad === '') {
      if (!ilkAcilis) sec(sekmeler[0]);
      return;
    }
    var hedef = sekmeler.filter(function (t) { return t.getAttribute('data-ud-sekme') === ad; })[0];
    if (hedef) { sec(hedef); return; }
    var oge = document.getElementById(ad);
    /* Öğe yan sütunda olabilir (`#editoryal-rozetler`): sekmesi kartın `data-ud-yan`ı. */
    var yan = oge && oge.closest('[data-ud-yan]');
    var pano = oge && oge.closest('[role="tabpanel"][id^="ud-pano-"]');
    var sahibi = yan
      ? sekmeler.filter(function (t) { return t.getAttribute('data-ud-sekme') === yan.getAttribute('data-ud-yan'); })[0]
      : pano && sekmeler.filter(function (t) { return t.getAttribute('aria-controls') === pano.id; })[0];
    if (!sahibi) return;
    sec(sahibi);
    oge.scrollIntoView({ behavior: 'instant', block: 'start' });
  }

  function adreseYaz() {
    var secili = sekmeler.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0];
    if (!secili) return;
    var ad = secili === sekmeler[0] ? '' : '#' + secili.getAttribute('data-ud-sekme');
    if ((window.location.hash || '') === ad) return;
    history.replaceState(null, '', window.location.pathname + window.location.search + ad);
  }

  var ray = sekmeler[0].closest('[role="tablist"]');
  if (ray) {
    ['click', 'keyup'].forEach(function (olay) {
      ray.addEventListener(olay, function () { yanEsitle(); setTimeout(adreseYaz, 0); });
    });
  }
  window.addEventListener('hashchange', function () { adrestenSec(false); });
  document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { adrestenSec(true); }, 0); });

  /* ── 2 · Sunucunun bildirimi ────────────────────────────────────────────
     Yetki ve hesap işlemi uçları sayfaya `ok` ile döner; sonuç kitin kendi
     bildirimiyle söylenir; türü `data-bildirim-tur`dan ("Değişiklik yoktu" bilgidir).
     Hata aynı sekmenin özetinde (`#udYetkiOzet`). */
  window.addEventListener('load', function () {
    var kap = document.querySelector('[data-bildirim]');
    var metin = kap ? kap.getAttribute('data-bildirim') : '';
    if (metin && typeof window.DM_TOAST === 'function') window.DM_TOAST(metin, kap.getAttribute('data-bildirim-tur') || 'basarili');
  });
})();
