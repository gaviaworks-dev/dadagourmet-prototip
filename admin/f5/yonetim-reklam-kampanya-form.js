/* F5 · A5 · YÜKLEYİCİ — asıl sürücü `public/f5/a5-panel.js`.
   `App\Http\Middleware\KabukKimligi::ekranBetigi()` yalnız `public/f4/`e ve
   yalnız ROTA ADINDAN türeyen ada bakıyor (`yonetim.yasal` → yonetim-yasal.js).
   Brifim betiklerimi `public/f5/a5-*.js` diye tanımlıyor; ikisi ancak böyle
   buluşuyor. `lead'e istek:` `ekranBetigi()` `f5/`e de baksın — o gün bu 19
   yükleyici silinir. Sürücü tek dosya; 19 kopya, 19 ayrı bozulma demekti. */
(function () {
  if (window.__a5PanelYuklendi) return;
  window.__a5PanelYuklendi = true;
  var s = document.createElement('script');
  s.src = '/f5/a5-panel.js';
  s.defer = true;
  document.head.appendChild(s);
})();

/* Faz 4b · kampanya formu sürücüsü: kayıt bildirimi (tost) ve Rezervasyonlar satırlarının canlı çakışma denetimi.
   Satır değiştikçe (gecikmeli) `data-rz-uc`a satırın alanları gider; yanıt (engel, uyarı, tutar, bitiş) satırın
   `[data-rz=denetim]`ine yazılır. Alan değişince "Nerede" seçenekleri, pay ve varsayılan kitle o alana göre kurulur.
   Faz 8 P4b: yeni paket satışı öğesinde paket, konum, süre ya da başlangıç değişince nokta seçicileri `data-ps-uc`dan gelir
   (kayıtlı öğeninkiyle aynı parça) ve öğenin `[data-ps=nokta]` bloklarının yerine, gerekçenin üstüne konur; formdaki seçim
   gider (o dönemde boş kalan korunur). Paket değişince eskisi hemen kalkar; yanıtlar karışırsa son istek kazanır.
   TD-ESLIK (2 Kas): öneri zorunlu alanda "Nerede"nin ilk seçeneği "Öneri seç"tir ("Her yer" yok); "Kapsam" satırı yalnız tarif
   kapsamlı alanda açılır, "Belirli tarifler"de tarif seçicisi görünür. Seçici püf formunun uzak seçici kalıbıdır
   (`yonetim-puf-noktalari-form.js` §6 `uzakSecici`); o sürücü püf formuna bağlı kapalı bir bütün olduğu için sayfaya dahil
   edilemiyor, satırlar da tekrarlı grupla sonradan eklendiği için burada panoya tek dinleyiciyle (olay yerinden kap) kurulur. */
(function () {
  'use strict';
  var TL = new Intl.NumberFormat('tr-TR');
  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('rkForm');
    if (!form) return;
    var bildirim = form.getAttribute('data-bildirim');
    if (bildirim && window.DM_TOAST) window.DM_TOAST(bildirim, form.getAttribute('data-bildirim-tur') || 'basarili');
    var uc = form.getAttribute('data-rz-uc');
    var pano = document.getElementById('rf-p4');
    if (!uc || !pano) return;
    var alanlar = JSON.parse(pano.getAttribute('data-rz-alanlar') || '{}');
    var nereler = JSON.parse(pano.getAttribute('data-rz-nereler') || '{}');
    var jeton = (form.querySelector('input[name=_token]') || {}).value;
    var sayaclar = new WeakMap();

    function satirVerisi(oge) {
      var v = { kitle: [] };
      oge.querySelectorAll('[name]').forEach(function (g) {
        var m = /\]\[([a-z_]+)\](\[\])?$/.exec(g.name);
        if (!m || g.disabled) return;
        if (g.type === 'checkbox') {
          if (m[2]) { if (g.checked) v[m[1]].push(g.value); } else if (g.checked) v[m[1]] = '1';
        } else v[m[1]] = g.value;
      });
      return v;
    }
    function yaz(oge, html) { var d = oge.querySelector('[data-rz=denetim]'); if (d) d.innerHTML = html; }
    function kacis(s) { var e = document.createElement('span'); e.textContent = s; return e.innerHTML; }
    function tarih(iso) { return iso ? iso.split('-').reverse().join('.') : ''; }
    function denetle(oge) {
      var satir = satirVerisi(oge);
      if (!satir.alan_id) { yaz(oge, '<span></span>'); return; }
      fetch(uc, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-TOKEN': jeton },
        body: JSON.stringify({ kampanya_id: form.getAttribute('data-rz-kampanya'), satir: satir }) })
        .then(function (y) { return y.ok ? y.json() : Promise.reject(y.status); })
        .then(function (s) {
          var p = [];
          (s.engeller || []).forEach(function (e) { p.push('<b>Engel:</b> ' + kacis(e.ileti)); });
          (s.uyarilar || []).forEach(function (e) { p.push('<b>Uyarı:</b> ' + kacis(e.ileti)); });
          if (!(s.engeller || []).length) {
            var f = s.fiyat || {};
            var tutar = f.ozel_fiyat_kurus != null ? f.ozel_fiyat_kurus : (f.hesaplanan_fiyat_kurus != null ? f.hesaplanan_fiyat_kurus + (f.munhasirlik_eki_kurus || 0) : null);
            p.push((tutar != null ? 'Tutar ' + TL.format(Math.round(tutar / 100)) + ' TL (KDV hariç)' : 'Liste fiyatı yok (demo özel süre)') + (s.bitis ? ' · bitiş ' + tarih(s.bitis) : ''));
          }
          yaz(oge, '<span>' + p.join('<br>') + '</span>');
        })
        .catch(function () { yaz(oge, '<span>Çakışma denetimi şu an yapılamadı; kayıtta yine denetlenir.</span>'); });
    }
    function gecikmeli(oge) { clearTimeout(sayaclar.get(oge)); sayaclar.set(oge, setTimeout(function () { denetle(oge); }, 300)); }
    function alanDegisti(oge) {
      var a = alanlar[(oge.querySelector('[data-rz=alan]') || {}).value] || null;
      var ne = oge.querySelector('[data-rz=nerede]');
      if (ne) {
        ne.innerHTML = '';
        var bos = document.createElement('option');
        bos.value = '';
        bos.textContent = a && a.zorunlu ? 'Öneri seç' : 'Her yer';
        ne.appendChild(bos);
        var liste = a && a.nerede ? (nereler[a.nerede] || {}) : {};
        Object.keys(liste).forEach(function (id) { var o = document.createElement('option'); o.value = id; o.textContent = liste[id]; ne.appendChild(o); });
        ne.disabled = !(a && a.nerede);
      }
      var pay = oge.querySelector('[data-rz=pay]');
      if (pay) Array.prototype.forEach.call(pay.options, function (o) { o.disabled = !!a && a.satis !== 'payli' && o.value !== '100'; if (o.disabled && o.selected) pay.value = '100'; });
      if (a) oge.querySelectorAll('[data-rz=kitle]').forEach(function (k) { k.checked = a.kitle.indexOf(k.value) !== -1; });
      kapsamDegisti(oge);
    }
    function kapsamDegisti(oge) {
      var a = alanlar[(oge.querySelector('[data-rz=alan]') || {}).value] || null;
      var acik = !!(a && a.kapsam);
      var satir = oge.querySelector('[data-rz=kapsam-satiri]');
      var kapsam = oge.querySelector('[data-rz=kapsam]');
      var tarifler = oge.querySelector('[data-rz=tarifler]');
      var gizli = oge.querySelector('[data-rz=tarif-idleri]');
      if (satir) satir.hidden = !acik;
      if (kapsam) kapsam.disabled = !acik;
      if (gizli) gizli.disabled = !acik;
      if (tarifler) tarifler.hidden = !acik || !kapsam || kapsam.value !== 'belirli';
    }

    /* Tarif kapsamının uzak seçicisi: yazılan aranır (`data-ara-adres`), seçilen çip olur, gizli alan virgüllü kimliktir. */
    var tsZaman = new WeakMap();
    var tsIstek = new WeakMap();
    function tsKap(e) { return e.target instanceof Element ? e.target.closest('.coklu-secim[data-uzak]') : null; }
    function tsParca(kap) {
      return { ara: kap.querySelector('.acilir-arama'), yuzey: kap.querySelector('.acilir-yuzey'), cipler: kap.querySelector('.cipler'),
        gizli: kap.querySelector('input[type="hidden"][data-cs]') };
    }
    function tsSecili(p) { return [].map.call(p.cipler.querySelectorAll('[data-deger]'), function (c) { return c.getAttribute('data-deger'); }); }
    function tsYaz(kap) {
      var p = tsParca(kap);
      p.gizli.value = tsSecili(p).join(',');
      var oge = kap.closest('[data-tekrarli-oge]');
      if (oge) gecikmeli(oge);
    }
    function tsKapat(kap) { var p = tsParca(kap); p.yuzey.hidden = true; p.ara.setAttribute('aria-expanded', 'false'); }
    function tsGoster(p) { p.yuzey.hidden = false; p.ara.setAttribute('aria-expanded', 'true'); }
    function tsBos(p, metin) {
      var b = document.createElement('div');
      b.className = 'acilir-bos';
      b.textContent = metin;
      p.yuzey.replaceChildren(b);
      tsGoster(p);
    }
    function tsDoldur(kap, liste) {
      var p = tsParca(kap);
      var olan = tsSecili(p);
      p.yuzey.replaceChildren();
      liste.forEach(function (k) {
        if (olan.indexOf(String(k.id)) !== -1) return;
        var o = document.createElement('button');
        o.type = 'button';
        o.className = 'acilir-kalem';
        o.setAttribute('role', 'option');
        o.setAttribute('aria-selected', 'false');
        o.setAttribute('data-cs-deger', String(k.id));
        o.textContent = k.ad;
        p.yuzey.appendChild(o);
      });
      if (!p.yuzey.children.length) { tsBos(p, 'Eşleşen tarif yok.'); return; }
      tsGoster(p);
    }
    function tsSorgula(kap) {
      var p = tsParca(kap);
      var q = p.ara.value.trim();
      var adres = kap.getAttribute('data-ara-adres');
      if (q.length < 2 || !adres) { tsKapat(kap); return; }
      var no = (tsIstek.get(kap) || 0) + 1;
      tsIstek.set(kap, no);
      fetch(adres + (adres.indexOf('?') === -1 ? '?' : '&') + 'q=' + encodeURIComponent(q), { headers: { Accept: 'application/json' }, credentials: 'same-origin' })
        .then(function (y) { if (!y.ok) throw new Error(String(y.status)); return y.json(); })
        .then(function (liste) { if (tsIstek.get(kap) === no) tsDoldur(kap, liste); })
        .catch(function () { if (tsIstek.get(kap) === no) tsBos(tsParca(kap), 'Arama yapılamadı; yeniden dene.'); });
    }
    function tsSec(kap, dugme) {
      var p = tsParca(kap);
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
      p.cipler.appendChild(cip);
      tsYaz(kap);
      p.ara.value = '';
      tsKapat(kap);
      p.ara.focus();
    }
    function tsDigerleriniKapat(kap) {
      pano.querySelectorAll('.coklu-secim[data-uzak]').forEach(function (k) { if (k !== kap) tsKapat(k); });
    }
    /* Kitin `.coklu-secim` dinleyicileri bu kaplara girmez (yakalama evresinde durdurulur; kaynaksız kap kitte serbest etiket girişine düşerdi). */
    document.addEventListener('input', function (e) {
      var kap = tsKap(e);
      if (!kap || !pano.contains(kap) || e.target !== tsParca(kap).ara) return;
      e.stopImmediatePropagation();
      clearTimeout(tsZaman.get(kap));
      tsZaman.set(kap, setTimeout(function () { tsSorgula(kap); }, 250));
    }, true);
    ['focusin', 'mousedown'].forEach(function (tur) {
      document.addEventListener(tur, function (e) {
        var kap = tsKap(e);
        if (tur === 'focusin') tsDigerleriniKapat(kap && pano.contains(kap) ? kap : null);
        if (!kap || !pano.contains(kap)) return;
        e.stopImmediatePropagation();
        if (tur === 'mousedown' && e.target.closest('[data-cs-deger], .cip-sil')) e.preventDefault();
      }, true);
    });
    document.addEventListener('click', function (e) {
      var kap = tsKap(e);
      if (!kap || !pano.contains(kap)) { tsDigerleriniKapat(null); return; }
      e.stopImmediatePropagation();
      var o = e.target.closest('[data-cs-deger]');
      var sil = e.target.closest('.cip-sil');
      if (o) { e.preventDefault(); tsSec(kap, o); } else if (sil) {
        e.preventDefault();
        sil.closest('[data-deger]').remove();
        tsYaz(kap);
        tsParca(kap).ara.focus();
      } else { tsParca(kap).ara.focus(); }
    }, true);
    document.addEventListener('keydown', function (e) {
      var kap = tsKap(e);
      if (!kap || !pano.contains(kap)) return;
      e.stopImmediatePropagation();
      var p = tsParca(kap);
      if (e.key === 'Escape') { e.preventDefault(); tsKapat(kap); } else if (e.target === p.ara && e.key === 'Enter') {
        e.preventDefault();
        var ilk = p.yuzey.hidden ? null : p.yuzey.querySelector('[data-cs-deger]');
        if (ilk) tsSec(kap, ilk);
      } else if (e.target === p.ara && e.key === 'Backspace' && !p.ara.value) {
        var son = p.cipler.querySelector('[data-deger]:last-child');
        if (son) { e.preventDefault(); son.remove(); tsYaz(kap); }
      }
    }, true);
    var psUc = form.getAttribute('data-ps-uc');
    var psSira = new WeakMap();
    function psNoktalar(oge) {
      var paket = oge.querySelector('select[id$="-paket"]');
      var sira = (psSira.get(oge) || 0) + 1;
      psSira.set(oge, sira);
      if (!paket || !paket.value) return;
      function deger(ad) { var g = oge.querySelector('[name$="[' + ad + ']"]'); return g ? g.value : ''; }
      var secim = {};
      oge.querySelectorAll('select[name*="[noktalar]"]').forEach(function (s) {
        var m = /\[noktalar\]\[(\d+)\]\[\]$/.exec(s.name);
        if (m && s.value) (secim[m[1]] = secim[m[1]] || []).push(s.value);
      });
      fetch(psUc, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'Accept': 'text/html', 'X-CSRF-TOKEN': jeton },
        body: JSON.stringify({ kampanya_id: form.getAttribute('data-rz-kampanya'), onek: paket.name.replace(/\[paket_id\]$/, ''), kimlik: paket.id.replace(/-paket$/, ''),
          oge: { paket_id: paket.value, konum: deger('konum'), sure_turu: deger('sure_turu'), baslangic: deger('baslangic'), noktalar: secim } }) })
        .then(function (y) { return y.ok ? y.text() : Promise.reject(y.status); })
        .then(function (html) {
          if (psSira.get(oge) !== sira) return;
          var yer = (oge.querySelector('[id$="-gerekce"]') || {}).parentNode;
          if (!yer) return;
          oge.querySelectorAll('[data-ps=nokta]').forEach(function (b) { b.remove(); });
          var t = document.createElement('template');
          t.innerHTML = html;
          yer.parentNode.insertBefore(t.content, yer);
        })
        .catch(function () {});
    }
    pano.addEventListener('change', function (e) {
      var oge = e.target.closest('[data-tekrarli-oge]');
      if (!oge) return;
      if (oge.closest('#rk-paketler')) {
        var kimlik = oge.querySelector('input[name$="[id]"]');
        if (!psUc || !kimlik || kimlik.value !== '' || !e.target.matches('[id$="-paket"], [id$="-konum"], [id$="-sure"], [id$="-bas"]')) return;
        if (e.target.matches('[id$="-paket"]')) oge.querySelectorAll('[data-ps=nokta]').forEach(function (b) { b.remove(); });
        clearTimeout(sayaclar.get(oge));
        sayaclar.set(oge, setTimeout(function () { psNoktalar(oge); }, 300));
        return;
      }
      if (e.target.matches('[data-rz=alan]')) alanDegisti(oge);
      if (e.target.matches('[data-rz=kapsam]')) kapsamDegisti(oge);
      gecikmeli(oge);
    });
    pano.querySelectorAll('[data-tekrarli-oge]').forEach(function (oge) { denetle(oge); });
  });
})();
