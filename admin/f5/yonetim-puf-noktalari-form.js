/**
 * admin-puf-noktalari-form · KN2 — ekran sürücüsü (eski `a2-form.js` köprüsünün yerine).
 *
 * Kabuk bu dosyayı ROTA ADINDAN bulur (`yonetim.puf-noktalari-form` →
 * `/f5/yonetim-puf-noktalari-form.js`) ve kitten ÖNCE koşar (`defer`); kitin kurduğu
 * şeylere dokunan iş `DOMContentLoaded`ta başlar.
 *
 * 1 · TEK DİL DURUMU (tarif formunun §3'ü): bir rayda seçilen dil ötekilerde de seçilir.
 * 2 · GÖNDERİMDE SON DEĞER: görünen alanın değeri, panosunun o anki dilinin deposuna
 *     yazılır; editörlü alanda değer editörden okunur (TinyMCE textarea'yı ancak `save`le günceller).
 * 3 · Durum → yayın tarihi alanı yalnız "Yayında"da görünür.
 * 4 · (kalktı) "Arşive taşı": kaydı kaldırmanın tek yolu formun «Kaydı sil»i; kalıcı silmenin
 *     penceresi ve gönderimi ortak sürücüde (`yonetim-kalici-silme.js`, küçük işler KN5b).
 * 5 · Kayıt bildirimi kitin bildirimiyle basılır.
 * 6 · BAĞ SEÇİCİLERİ (`[data-uzak]`): bütün tarif ve püf listesi sayfaya basılmaz; yazılan
 *     aranır (`data-ara-adres`). Kanonun `.coklu-secim` kalıbını kullanır; kitin genel
 *     sürücüsü bu kaplara varmadan yakalama evresinde durur (kaynaksız kap kitte serbest
 *     etiket girişine düşerdi).
 * 7 · METİN EDİTÖRÜ (G9·15, patron onayı 2 Eki: tek "Metin" alanı, tek editör; G6'nın Giriş çubuğunun yerine):
 *     480 px büyük editör, araç çubuğunda YALNIZ istenen araçlar — Başlık 2/3, kalın, italik, iki liste,
 *     bağlantı, alıntı, tablo, biçimi temizle, tam ekran. Kanon `admin-editor.js` değişmez: `tinymce.init`
 *     sarılır ve YALNIZ bu alanın ayarı değişir (public `gastro/puf-editor-yasla.js` emsali). Bu betik
 *     `<head>`de `defer`, kitin `admin-editor.js`inden önce koşar; TinyMCE gövdenin sonunda eşzamanlı
 *     yüklendiği için burada zaten tanımlıdır (sıra tarayıcıda ölçüldü, G6 kanıtı).
 *     Kayıtta kalmayan biçim editörde de durmaz ("yalan yüzey yok"):
 *     - `valid_elements` sunucunun izin listesidir (`IcerikHtml::temizle`): yapıştırılan ya da üretilen
 *       izinsiz öğe ve öznitelik editörde de düşer.
 *     - Tablo: başlık (`caption`) ve tablo altı (`tfoot`) kayıtta YAZISIYLA silinir (G9 önerisi §2.2).
 *       Görünüş seçenekleri (başlık kutusu dahil) ve gelişmiş sekmeler (renk, kenarlık) kapalı; satır
 *       özelliklerindeki "Altbilgi" türü pencereden çıkarılır.
 */
(function () {
  'use strict';
  var form = document.querySelector('form[data-puf-form]');
  if (!form) return;

  /* ── 7 · METİN EDİTÖRÜ ─────────────────────────────────────────── */
  var METIN_ARACLARI = 'undo redo | blocks | bold italic | bullist numlist | link blockquote table | removeformat | fullscreen';
  var METIN_OGELERI = '#p,br,h2,h3,strong/b,em/i,u,s,sub,sup,ul,ol,li,blockquote,table,thead,tbody,tr,' +
    'th[colspan|rowspan],td[colspan|rowspan],a[href|title|rel]';
  /* Satır özellikleri penceresinin "Satır türü" listesinden "Altbilgi" (`tfoot`) düşer. */
  function altbilgisiz(oge) {
    if (Array.isArray(oge)) return oge.map(altbilgisiz);
    if (!oge || typeof oge !== 'object') return oge;
    var kopya = Object.assign({}, oge);
    if (kopya.type === 'listbox' && kopya.name === 'type' && Array.isArray(kopya.items)) {
      kopya.items = kopya.items.filter(function (i) { return i.value !== 'footer'; });
    }
    ['body', 'items', 'tabs'].forEach(function (k) { if (kopya[k]) kopya[k] = altbilgisiz(kopya[k]); });
    return kopya;
  }
  var tm = window.tinymce;
  if (tm && typeof tm.init === 'function' && !tm.__pfMetinSarili) {
    var asilInit = tm.init;
    tm.__pfMetinSarili = true;
    tm.init = function (ayar) {
      var hedef = ayar && ayar.target;
      if (hedef && hedef.getAttribute && hedef.getAttribute('data-dil-ad') === 'metin' && form.contains(hedef)) {
        var asilKurulum = ayar.setup;
        ayar = Object.assign({}, ayar, {
          toolbar: METIN_ARACLARI,
          block_formats: 'Paragraf=p; Başlık 2=h2; Başlık 3=h3',
          valid_elements: METIN_OGELERI,
          table_appearance_options: false,
          table_advtab: false,
          table_row_advtab: false,
          table_cell_advtab: false,
          table_use_colgroups: false,
          setup: function (ed) {
            if (typeof asilKurulum === 'function') asilKurulum(ed);
            /* Pencere yöneticisi kurulumdan sonra doğar (`setup`ta yok, ölçüldü). */
            ed.on('init', function () {
              var ac = ed.windowManager.open;
              ed.windowManager.open = function (tanim, secenek) {
                return ac.call(this, altbilgisiz(tanim), secenek);
              };
            });
          },
        });
      }
      return asilInit.call(this, ayar);
    };
  }

  function editor(el) {
    return window.tinymce && window.tinymce.get && el.id ? window.tinymce.get(el.id) : null;
  }

  /* ── 1 · TEK DİL DURUMU ─────────────────────────────────────────── */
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

  /* ── 2 · GÖNDERİMDE SON DEĞER ───────────────────────────────────── */
  form.addEventListener('submit', function () {
    try { if (window.tinymce && window.tinymce.triggerSave) window.tinymce.triggerSave(); } catch (h) { /* editör yok */ }
    [].forEach.call(form.querySelectorAll('[data-dil][data-dil-ad]'), function (el) {
      var grup = el.closest('[data-dil-kuruldu="1"]');
      var kod = grup && grup.getAttribute('data-dil-aktif');
      if (!kod) return;
      var kap = el.closest('.alan') || el.parentNode;
      var depo = kap.querySelector('input[type="hidden"][data-dil-depo="' + kod + '"][data-dil-ad="' + el.getAttribute('data-dil-ad') + '"]');
      var ed = editor(el);
      if (depo) depo.value = ed ? ed.getContent() : el.value;
    });
  }, true);

  /* ── 3 · DURUM → YAYIN TARİHİ ───────────────────────────────────── */
  var durum = form.querySelector('[data-pf-durum]');
  function tarihAlani() {
    [].forEach.call(form.querySelectorAll('[data-pf-durum-alani]'), function (a) {
      a.hidden = !durum || a.getAttribute('data-pf-durum-alani') !== durum.value;
    });
  }
  if (durum) durum.addEventListener('change', tarihAlani);

  /* ── 6 · BAĞ SEÇİCİLERİ ─────────────────────────────────────────── */
  function uzakSecici(kap) {
    var ara = kap.querySelector('.acilir-arama');
    var yuzey = kap.querySelector('.acilir-yuzey');
    var cipler = kap.querySelector('.cipler');
    var gizli = kap.querySelector('input[type="hidden"][data-cs]');
    if (!ara || !yuzey || !cipler || !gizli) return;
    var zamanlayici = null;
    var istek = 0;
    yuzey.id = yuzey.id || kap.id + 'Liste';
    ara.setAttribute('aria-controls', yuzey.id);
    ara.setAttribute('aria-autocomplete', 'list');

    function secili() {
      return [].map.call(cipler.querySelectorAll('[data-deger]'), function (c) { return c.getAttribute('data-deger'); });
    }
    function yaz() { gizli.value = secili().join(','); }
    function kapat() { yuzey.hidden = true; ara.setAttribute('aria-expanded', 'false'); }
    function goster() { yuzey.hidden = false; ara.setAttribute('aria-expanded', 'true'); }
    function bos(metin) {
      var b = document.createElement('div');
      b.className = 'acilir-bos';
      b.textContent = metin;
      yuzey.replaceChildren(b);
      goster();
    }
    function doldur(liste) {
      var olan = secili();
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
      if (!yuzey.children.length) return bos('Eşleşen kayıt yok.');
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
      var cip = document.createElement('span');
      cip.className = 'cip aktif';
      cip.setAttribute('data-deger', dugme.getAttribute('data-cs-deger'));
      var ad = document.createElement('span');
      ad.textContent = dugme.textContent;
      var sil = document.createElement('button');
      sil.type = 'button';
      sil.className = 'cip-sil';
      sil.setAttribute('aria-label', dugme.textContent + ' seçimini kaldır');
      var ikon = document.createElement('i');
      ikon.className = 'fa-solid fa-xmark';
      ikon.setAttribute('aria-hidden', 'true');
      sil.appendChild(ikon);
      cip.append(ad, sil);
      cipler.appendChild(cip);
      yaz();
      ara.value = '';
      kapat();
      ara.focus();
    }
    function icinde(e) { return e.target instanceof Element && kap.contains(e.target); }
    document.addEventListener('input', function (e) {
      if (e.target !== ara) return;
      e.stopImmediatePropagation();
      clearTimeout(zamanlayici);
      zamanlayici = setTimeout(sorgula, 250);
    }, true);
    ['focusin', 'mousedown'].forEach(function (tur) {
      document.addEventListener(tur, function (e) {
        if (!icinde(e)) { if (tur === 'focusin') kapat(); return; }
        e.stopImmediatePropagation();
        if (tur === 'mousedown' && e.target.closest('[data-cs-deger], .cip-sil')) e.preventDefault();
      }, true);
    });
    document.addEventListener('click', function (e) {
      if (!icinde(e)) { kapat(); return; }
      e.stopImmediatePropagation();
      var o = e.target.closest('[data-cs-deger]');
      var sil = e.target.closest('.cip-sil');
      if (o) { e.preventDefault(); sec(o); } else if (sil) {
        e.preventDefault();
        sil.closest('[data-deger]').remove();
        yaz();
        ara.focus();
      } else { ara.focus(); }
    }, true);
    document.addEventListener('keydown', function (e) {
      if (!icinde(e)) return;
      e.stopImmediatePropagation();
      if (e.key === 'Escape') { e.preventDefault(); kapat(); } else if (e.target === ara && e.key === 'Enter') {
        e.preventDefault();
        var ilk = yuzey.hidden ? null : yuzey.querySelector('[data-cs-deger]');
        if (ilk) sec(ilk);
      } else if (e.target === ara && e.key === 'Backspace' && !ara.value) {
        var son = cipler.querySelector('[data-deger]:last-child');
        if (son) { e.preventDefault(); son.remove(); yaz(); }
      }
    }, true);
    form.addEventListener('submit', yaz, true);
  }
  [].forEach.call(form.querySelectorAll('.coklu-secim[data-uzak]'), uzakSecici);

  document.addEventListener('DOMContentLoaded', function () {
    tarihAlani();
    /* ── 5 · KAYIT BİLDİRİMİ ── türü `data-bildirim-tur`da ("Değişiklik yoktu" `bilgi`; Raporlar'ın kalıbı). */
    var bildirim = form.getAttribute('data-bildirim');
    if (bildirim && typeof window.DM_TOAST === 'function') window.DM_TOAST(bildirim, form.getAttribute('data-bildirim-tur') || 'basarili');
  });
}());
