/**
 * admin-tarifler-form · Y06 · TARİF SİHİRBAZI — ekran sürücüsü.
 *
 * Kabuk bu dosyayı ROTA ADINDAN bulur (`yonetim.tarifler-form` →
 * `/f5/yonetim-tarifler-form.js`, `KabukKimligi::ekranBetigi`) ve kitten ÖNCE koşar
 * (başta, `defer`). Kitin kurduğu her şeye (dil rayları, onay penceresi, bildirim)
 * dokunan iş `DOMContentLoaded`ta başlar; o an bütün `defer` betikleri koşmuştur.
 *
 * 1 · ADIMLAR. Şerit kanonun `.adim-serit`i, sekme sözleşmesini `panel.js` sürer
 *     (tık, ok tuşu, pano `hidden`). Burada: "İleri"/"Geri", şeridin durumları
 *     (`acik` · `bitti`), açık adımın gizli alana yazılması (kayıttan dönüşte aynı
 *     adım açılır). Yeni tarifte adımlar sırayla açılır: ulaşılmamış adım
 *     `aria-disabled` taşır; tıklama ve ok tuşu yakalama evresinde durur
 *     (`panel.js` `aria-disabled`a bakmaz). Düzenlemede geçiş serbesttir.
 * 2 · ZORUNLU ALAN. Yeni tarifte Künye'den çıkarken tarif adı ve şef sorulur;
 *     sunucu aynı kuralı kayıtta da uygular.
 * 3 · TEK DİL DURUMU (panel form standardı, `yonetim-sayfa-form.js` §1). Kit her
 *     adım panosuna ayrı bir dil rayı kurar; bir rayda seçilen dil ötekilerde de
 *     seçilir — geçişi kitin kendi yolu yapar.
 * 4 · GÖNDERİMDE SON DEĞER (aynı dosyanın §3'ü). Görünen alanın değeri, panosunun o
 *     anki dilinin deposuna yazılır.
 * 5 · Durum → tarih alanı: "Planlandı"da yayın zamanı, "Yayında"da yayın tarihi.
 * 6 · Kategori en çok üç (kit sınır koymaz; sunucu da denetler).
 * 7 · (kalktı) "Arşive taşı": kaydı kaldırmanın tek yolu formun «Kaydı sil»i; kalıcı silmenin
 *     penceresi ve gönderimi ortak sürücüde (`yonetim-kalici-silme.js`, küçük işler KN5b).
 * 8 · Kayıt bildirimi kitin bildirimiyle basılır.
 * 9 · Adım panosundaki metin kutusunda Enter formu kaydetmez, sıradaki adıma geçer.
 */
(function () {
  'use strict';
  var form = document.querySelector('form[data-tarif-form]');
  if (!form) return;
  var serit = form.querySelector('[data-tf-serit]');
  var sekmeler = serit ? [].slice.call(serit.querySelectorAll('[role="tab"]')) : [];
  var serbest = form.getAttribute('data-serbest') === '1';
  var adimAlani = form.querySelector('[data-tf-adim-alani]');
  var geriDugme = form.querySelector('[data-tf-geri]');
  var ileriDugme = form.querySelector('[data-tf-ileri]');

  function acikIndex() {
    for (var i = 0; i < sekmeler.length; i++) if (sekmeler[i].getAttribute('aria-selected') === 'true') return i;
    return 0;
  }
  function kapali(s) { return s.getAttribute('aria-disabled') === 'true'; }
  var ulasilan = 0;
  sekmeler.forEach(function (s, i) { if (!kapali(s)) ulasilan = Math.max(ulasilan, i); });

  /* ── 1 · ADIMLAR ────────────────────────────────────────────────── */
  function durumYaz() {
    var acik = acikIndex();
    sekmeler.forEach(function (s, i) {
      s.classList.toggle('acik', i === acik);
      s.classList.toggle('bitti', !serbest && i < ulasilan && i !== acik);
    });
    if (adimAlani && sekmeler[acik]) adimAlani.value = sekmeler[acik].getAttribute('data-tf-adim');
    if (geriDugme) geriDugme.hidden = acik === 0;
    if (ileriDugme) ileriDugme.hidden = acik === sekmeler.length - 1;
    aciginGorunsun();
  }

  /* Şerit sığmayınca yatay kayar (panel form standardı): açık adım şeridin görünen alanına
     getirilir. Yalnız şeridin kendi kaydırması değişir; sayfa dikey kaymaz. */
  function aciginGorunsun() {
    var s = sekmeler[acikIndex()];
    if (!serit || !s || serit.scrollWidth <= serit.clientWidth) return;
    var sol = s.getBoundingClientRect().left - serit.getBoundingClientRect().left + serit.scrollLeft;
    if (sol >= serit.scrollLeft && sol + s.offsetWidth <= serit.scrollLeft + serit.clientWidth) return;
    serit.scrollLeft = Math.max(0, sol - (serit.clientWidth - s.offsetWidth) / 2);
  }

  function git(i, odakla) {
    var hedef = sekmeler[i];
    if (!hedef) return;
    if (kapali(hedef)) {
      hedef.removeAttribute('aria-disabled');
      ulasilan = Math.max(ulasilan, i);
    }
    hedef.click();
    durumYaz();
    serit.scrollIntoView({ behavior: 'instant', block: 'nearest' });
    if (odakla) hedef.focus();
  }

  /* Ulaşılmamış adım: tıklama ve ok tuşu `panel.js`e varmadan durur. */
  document.addEventListener('click', function (e) {
    var s = e.target.closest ? e.target.closest('[data-tf-serit] [role="tab"]') : null;
    if (s && kapali(s)) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  document.addEventListener('keydown', function (e) {
    var s = e.target.closest ? e.target.closest('[data-tf-serit] [role="tab"]') : null;
    if (!s) return;
    var acilabilir = sekmeler.filter(function (x) { return !kapali(x); });
    var i = acilabilir.indexOf(s);
    var y = -1;
    if (e.key === 'ArrowRight') y = (i + 1) % acilabilir.length;
    else if (e.key === 'ArrowLeft') y = (i - 1 + acilabilir.length) % acilabilir.length;
    else if (e.key === 'Home') y = 0;
    else if (e.key === 'End') y = acilabilir.length - 1;
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      if (!kapali(s)) git(sekmeler.indexOf(s), true);
      return;
    } else return;
    e.preventDefault();
    e.stopPropagation();
    git(sekmeler.indexOf(acilabilir[y]), true);
  }, true);

  /* `panel.js` seçimi değiştirince (tık) şerit ve düğmeler tazelenir. */
  if (window.MutationObserver) {
    var izle = new MutationObserver(durumYaz);
    sekmeler.forEach(function (s) { izle.observe(s, { attributes: true, attributeFilter: ['aria-selected'] }); });
  }

  if (geriDugme) geriDugme.addEventListener('click', function () { git(acikIndex() - 1, false); });
  if (ileriDugme) ileriDugme.addEventListener('click', function () {
    var acik = acikIndex();
    if (!serbest && !zorunlulariSor(acik)) return;
    git(acik + 1, false);
  });

  /* ── 2 · ZORUNLU ALAN ───────────────────────────────────────────── */
  function hataGoster(kap, metin) {
    var p = kap && kap.querySelector('.alan-hata');
    if (!p) return;
    kap.classList.add('hatali');
    var dugum = [].filter.call(p.childNodes, function (n) { return n.nodeType === 3; })[0];
    if (dugum) dugum.nodeValue = metin; else p.appendChild(document.createTextNode(metin));
    p.hidden = false;
    p.classList.add('goster');
  }
  function hataKaldir(kap) {
    var p = kap && kap.querySelector('.alan-hata');
    if (!p || !p.classList.contains('goster')) return;
    kap.classList.remove('hatali');
    p.classList.remove('goster');
    p.hidden = true;
  }
  function zorunlulariSor(i) {
    var pano = document.getElementById(sekmeler[i].getAttribute('aria-controls'));
    if (!pano || sekmeler[i].getAttribute('data-tf-adim') !== 'kunye') return true;
    var eksik = [];
    var adAlan = document.getElementById('tfBaslik');
    var depo = pano.querySelector('input[data-dil-depo="tr"][data-dil-ad="baslik"]');
    var grup = adAlan && adAlan.closest('[data-dil-kuruldu="1"]');
    var ad = adAlan && (!grup || grup.getAttribute('data-dil-aktif') === 'tr') ? adAlan.value : (depo ? depo.value : '');
    if (!ad.trim()) eksik.push([adAlan, 'Tarif adı zorunlu.']);
    var sef = pano.querySelector('#tfSef input[data-cs]');
    if (sef && !sef.value.trim()) eksik.push([document.getElementById('tfSefAra'), 'Şef seç.']);
    eksik.forEach(function (x) { if (x[0]) hataGoster(x[0].closest('.alan'), x[1]); });
    if (eksik.length && eksik[0][0]) eksik[0][0].focus();
    return eksik.length === 0;
  }
  form.addEventListener('input', function (e) { hataKaldir(e.target.closest ? e.target.closest('.alan.hatali') : null); });
  form.addEventListener('click', function (e) {
    var cs = e.target.closest ? e.target.closest('.coklu-secim') : null;
    if (!cs) return;
    setTimeout(function () {
      var g = cs.querySelector('input[data-cs]');
      if (g && g.value) hataKaldir(cs.closest('.alan.hatali'));
    }, 0);
  });

  /* ── 3 · TEK DİL DURUMU ─────────────────────────────────────────── */
  var yayiliyor = false;
  form.addEventListener('click', function (e) {
    var sekme = e.target.closest ? e.target.closest('[data-dil-sekme]') : null;
    if (!sekme || yayiliyor) return;
    var kod = sekme.getAttribute('data-dil-sekme');
    yayiliyor = true;
    try {
      [].forEach.call(form.querySelectorAll('.dil-sekmeler'), function (ray) {
        if (ray.contains(sekme)) return;
        var es = ray.querySelector('[data-dil-sekme="' + kod + '"]');
        if (es && es.getAttribute('aria-selected') !== 'true') es.click();
      });
    } finally {
      yayiliyor = false;
    }
  });

  /* ── 4 · GÖNDERİMDE SON DEĞER ───────────────────────────────────── */
  form.addEventListener('submit', function () {
    [].forEach.call(form.querySelectorAll('[data-dil][data-dil-ad]'), function (el) {
      var grup = el.closest('[data-dil-kuruldu="1"]');
      var kod = grup && grup.getAttribute('data-dil-aktif');
      if (!kod) return;
      var kap = el.closest('.alan') || el.parentNode;
      var depo = kap.querySelector('input[type="hidden"][data-dil-depo="' + kod + '"][data-dil-ad="' + el.getAttribute('data-dil-ad') + '"]');
      if (depo) depo.value = el.value;
    });
  }, true);

  /* ── 5 · DURUM → TARİH ALANI ────────────────────────────────────── */
  var durum = form.querySelector('[data-tf-durum]');
  function tarihAlanlari() {
    [].forEach.call(form.querySelectorAll('[data-tf-durum-alani]'), function (a) {
      a.hidden = !durum || a.getAttribute('data-tf-durum-alani') !== durum.value;
    });
  }
  if (durum) durum.addEventListener('change', tarihAlanlari);

  /* ── 6 · KATEGORİ EN ÇOK ÜÇ ─────────────────────────────────────── */
  var kategori = form.querySelector('#tfKategori .cipler');
  if (kategori && window.MutationObserver) {
    new MutationObserver(function () {
      var cipler = kategori.querySelectorAll('[data-deger]');
      if (cipler.length <= 3) return;
      var sil = cipler[cipler.length - 1].querySelector('.cip-sil');
      if (sil) sil.click();
      if (typeof window.DM_TOAST === 'function') window.DM_TOAST('En çok üç kategori seçilebilir.', 'uyari');
    }).observe(kategori, { childList: true });
  }

  /* ── 9 · ENTER KAYDETMEZ ────────────────────────────────────────── */
  form.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.defaultPrevented) return;
    var t = e.target;
    if (!t || t.tagName !== 'INPUT' || /^(submit|button|checkbox|radio|file)$/.test(t.type)
      || t.closest('.coklu-secim') || !t.closest('[role="tabpanel"]')) return;
    e.preventDefault();
    if (ileriDugme && !ileriDugme.hidden) ileriDugme.click();
  });

  window.addEventListener('load', aciginGorunsun);
  document.addEventListener('DOMContentLoaded', function () {
    durumYaz();
    tarihAlanlari();
    /* ── 8 · KAYIT BİLDİRİMİ ── türü `data-bildirim-tur`da ("Değişiklik yoktu" `bilgi`; Raporlar'ın kalıbı). */
    var bildirim = form.getAttribute('data-bildirim');
    if (bildirim && typeof window.DM_TOAST === 'function') window.DM_TOAST(bildirim, form.getAttribute('data-bildirim-tur') || 'basarili');
  });
}());
