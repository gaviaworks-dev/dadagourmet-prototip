/**
 * Püf Noktaları (`/yonetim/puf-noktalari`) — liste sürücüsü (marka modülleri 02).
 * Tarif listesinin sürücüsüyle (`yonetim-tarifler.js`) aynı kalıp.
 *
 * Kabuk bu dosyayı rota adından bulur (`yonetim.puf-noktalari` → `/f5/yonetim-puf-noktalari.js`)
 * ve `<head>`e ertelenmiş olarak basar; yani kitten ÖNCE koşar, kitin genel
 * `DOMContentLoaded` işleri bundan sonra gelir.
 * ⚠ Herkese açık dosya: yönetim ucu yazılmaz, adresler markup'tan okunur.
 *
 * Süzgeç, arama, sıralama ve sayfa SUNUCUDA uygulanır; her denetim adresi değiştirir ve
 * sayfa yeniden yüklenir. Kitin ve `panel.js`in aynı öğelerdeki istemci davranışları
 * (satırları metinde süzme, istemci sıralaması, çip sayacı, "süzgeç temizlendi" tostu)
 * yakalama evresinde durdurulur. Açılırın açılıp kapanması kitte kalır.
 */
(function () {
  'use strict';

  var liste = document.querySelector('[data-puf-liste]');
  if (!liste) return;
  var cubuk = liste.querySelector('.suzgec-cubuk');

  /* ── Adres ────────────────────────────────────────────────────────────────
     Süzgeç, arama ya da sıra değişince sayfa numarası düşer: 40. sayfada
     süzgeç daraltan biri boş bir sayfaya inmesin. */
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

  /* Şeritteki süzgeç parametreleri (`q` ve `suz[...]`); `kok` verilirse yalnız onun içindekiler. */
  function parametreler(kok) {
    var degis = {};
    (kok || cubuk).querySelectorAll('[data-suzgec]').forEach(function (el) {
      degis[el.getAttribute('data-suzgec')] = null;
    });

    return degis;
  }

  /* Çipin parametresi: "Daha fazla süzgeç" öbeği kendisi bildirir, ana süzgeçte tetik bildirir. */
  function parametre(el) {
    var obek = el.closest('.suzgec-ek-obek[data-suzgec]');
    if (obek) return obek.getAttribute('data-suzgec');
    var yuzey = el.closest('.acilir-yuzey');
    var tetik = yuzey && yuzey.id ? cubuk.querySelector('[aria-controls="' + yuzey.id + '"]') : null;

    return tetik ? tetik.getAttribute('data-suzgec') : null;
  }

  /* ── 1 · Süzgeç çipi ve açılırın "Temizle"si ──────────────────────────────
     Açılırdaki "Temizle" yalnız o süzgeci siler ("Daha fazla süzgeç"inki o
     paneldekileri); şeridin sağındaki "Temizle" hepsini. */
  document.addEventListener('click', function (e) {
    if (!cubuk || !e.target.closest) return;
    var yuzey = e.target.closest('.acilir-yuzey');
    if (!yuzey || !cubuk.contains(yuzey)) return;
    var cip = e.target.closest('.cip.suzgec');
    var temizle = e.target.closest('[data-eylem="suzgec-temizle"]');
    if (!cip && !temizle) {
      /* Panelin boş yerine basmak bir şey seçmez. Kitin çip yakalayıcısı `data-deger`
         taşıyan öbeği çip sanıp tetiğin etiketini ezmesin. */
      if (yuzey.classList.contains('suzgec-ek')) e.stopPropagation();
      return;
    }
    e.preventDefault();
    e.stopPropagation();

    if (temizle) {
      if (yuzey.classList.contains('suzgec-ek')) return git(parametreler(yuzey));
      var ad = parametre(temizle);
      if (!ad) return;
      var tek = {};
      tek[ad] = null;
      return git(tek);
    }

    var p = parametre(cip);
    if (!p) return;
    var degis = {};
    degis[p] = cip.getAttribute('data-deger') || null;   /* "Tümü" `data-deger` taşımaz: süzgeç kalkar */
    git(degis);
  }, true);

  document.addEventListener('click', function (e) {
    var d = e.target.closest ? e.target.closest('[data-eylem="suzgec-temizle"]') : null;
    if (!d || !cubuk || !cubuk.contains(d) || d.closest('.acilir-yuzey')) return;
    e.preventDefault();
    e.stopPropagation();
    git(parametreler());
  }, true);

  /* ── 2 · Arama: Enter bütün listede arar ──────────────────────────────
     Yazarken satır süzülmez: kitin anlık süzgeci yalnız bu sayfanın satırlarına
     bakar ve listede olan bir püfü "yok" gösterirdi. */
  var ara = document.getElementById('tsAra');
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
    /* Kutunun "×" düğmesi aramayı boşaltır. */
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

  /* ── 4 · Sayfalama ────────────────────────────────────────────────────────── */
  document.addEventListener('click', function (e) {
    var d = e.target.closest ? e.target.closest('.sayfa-dugme[data-sayfa]') : null;
    if (!d || d.disabled || !liste.contains(d)) return;
    e.preventDefault();
    e.stopPropagation();
    var n = d.getAttribute('data-sayfa');
    git({ sayfa: n === '1' ? null : n }, true);
  }, true);

  /* ── 5 · Kalıcı silme: ortak sürücüde (`/f5/yonetim-kalici-silme.js`) ───────── */

  /* ── 6 · Seçili satırları dışa aktar ─────────────────────────────────────── */
  document.addEventListener('click', function (e) {
    var d = e.target.closest ? e.target.closest('[data-puf-disa-aktar]') : null;
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    var u = new URL(d.getAttribute('data-puf-disa-aktar'), window.location.origin);
    liste.querySelectorAll('#tsGovde input[name="idler[]"]:checked').forEach(function (k) {
      u.searchParams.append('idler[]', k.value);
    });
    window.location.assign(u.pathname + u.search);
  }, true);

  /* ── 7 · Satır önizlemesi: arka plan görseli ─────────────────────────────── */
  liste.querySelectorAll('.puf-onizleme[data-gorsel]').forEach(function (el) {
    var yol = el.getAttribute('data-gorsel');
    if (yol) el.style.backgroundImage = 'url(' + JSON.stringify(yol) + ')';
  });

  /* ── 8 · Sunucunun sonucu ─────────────────────────────────────────────────
     Kitin adres okuyucusu (§22) süzgeci şeride işler, sonra bir "…süzgeciyle
     açıldı" notu düşürür ve boş durum kutusunu kendi ölçütüyle açıp kapar. Liste
     sunucuda zaten süzüldü; not sayfadaki 12 satırı sayıp ikinci bir sonuç
     söylerdi. Not kalkar, satırlar ve boş durum sunucunun bastığı gibi kalır. */
  /* `gastro-ek-d.js`in çip süzgeci her açılışta satırları metinde süzer ve bir yüzeyde yalnız ilk
     "Tümü"yü tanır: "Daha fazla süzgeç"teki öteki iki "Tümü"yü seçili değer sayıp bütün satırları
     eler, tablo kabını gizler ve "Liste yüklenemedi" kutusunu açar (tarayıcıda ölçüldü: 12 satırın
     0'ı görünür). Tarif listesiyle aynı düzeltme: liste sunucuda süzülür, yüzeyler o sürücünün
     kendi kancasıyla (`data-suzgec-disi`) dışarıda kalır; kitten önce koşar. */
  liste.querySelectorAll('.acilir-yuzey.suzgec').forEach(function (y) { y.setAttribute('data-suzgec-disi', ''); });
  var bosDurumlar = liste.querySelectorAll('.bos-durum[data-durum="bos"], .bos-durum[data-durum="bos-ilk"]');
  var bosIlk = [].map.call(bosDurumlar, function (el) { return el.hidden; });
  function sunucuHali() {
    document.querySelectorAll('.suzgec-adres-notu, .suzgec-bos-satiri').forEach(function (el) { el.remove(); });
    var govde = document.getElementById('tsGovde');
    if (govde) [].forEach.call(govde.rows, function (tr) { tr.hidden = false; });
    var tablo = document.getElementById('tsTablo');
    if (tablo) tablo.hidden = false;
    [].forEach.call(bosDurumlar, function (el, i) { el.hidden = bosIlk[i]; });
  }

  /* ── 9 · Bildirim ve "Geri al" ────────────────────────────────────────────
     Arşive taşımanın (püf formundan) bildirimi kanonun tostunda "Geri al" düğmesini
     taşır (kitin satır silme kalıbı); basınca aynı püfler arşivden döner. Kalıcı
     silmenin bildirimi geri alma taşımaz. */
  function geriAl(g) {
    var jeton = document.querySelector('#pufToplu input[name="_token"]');
    if (!jeton || !g.yol) return;
    var f = document.createElement('form');
    f.method = 'post';
    f.action = g.yol;
    f.hidden = true;
    var alanlar = [['_token', jeton.value], ['eylem', 'geri-al'], ['geri', window.location.pathname + window.location.search]];
    (g.idler || []).forEach(function (id) { alanlar.push(['idler[]', String(id)]); });
    alanlar.forEach(function (a) {
      var i = document.createElement('input');
      i.type = 'hidden';
      i.name = a[0];
      i.value = a[1];
      f.appendChild(i);
    });
    document.body.appendChild(f);
    f.submit();
  }
  function bildir() {
    var m = document.querySelector('meta[name="puf-bildirim"]');
    if (!m || typeof window.DM_TOAST !== 'function') return;
    var b;
    try { b = JSON.parse(m.getAttribute('content') || '{}'); } catch (h) { return; }
    if (b.hata) window.DM_TOAST(b.hata, 'hata');
    if (!b.basari) return;
    var t = window.DM_TOAST(b.basari, b.tur || 'basarili');
    if (!b.geriAl || !t) return;
    /* Geri alma yolu tost açık kaldıkça durur; kitin 4 saniyesi ona kısa. */
    clearTimeout(t._zaman);
    t._zaman = setTimeout(function () { t.remove(); }, 12000);
    var d = document.createElement('button');
    d.type = 'button';
    d.className = 'toast-geri';
    d.textContent = 'Geri al';
    d.addEventListener('click', function () { d.disabled = true; geriAl(b.geriAl); });
    var sp = t.querySelector('span');
    if (sp) sp.insertAdjacentElement('afterend', d);
  }

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(sunucuHali, 0);
    bildir();
  });
  window.addEventListener('load', sunucuHali);
})();
