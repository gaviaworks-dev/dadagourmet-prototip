/**
 * admin-taksonomi — A1 EKRAN SÜRÜCÜSÜ.
 *
 * Kabuk (`KabukKimligi::ekranBetigi`) bu dosyayı ROTA ADINDAN bulur
 * (`yonetim.taksonomi` → `/f5/yonetim-taksonomi.js`). Ortak sürücü ayrı dosyada durur ve
 * buradan çağrılır: 11 ekranın aynı davranışı 11 kez kopyalanmaz.
 *
 * Eşzamansız yükleme güvenli — ölçüldü: `admin-kit.js`in click
 * dinleyicilerinin hiçbiri yakalama evresinde değil, bu yüzden ortak
 * sürücünün kayıt ANI tıklama önceliğini değiştirmiyor.
 */
(function () {
  'use strict';
  if (window.__A1_ORTAK_KURULDU || document.querySelector('script[data-a1-ortak]')) return;
  var s = document.createElement('script');
  s.src = '/f5/a1-ortak.js';
  s.setAttribute('data-a1-ortak', '');
  document.head.appendChild(s);
}());

/**
 * SUNUCU SÜZDÜ — kitin adres süzgeci listeyi İKİNCİ KEZ süzmez.
 *
 * 🔴 Kitin §22'si (`admin-kit.js` · `adrestenSuzgec`) adresteki her parametreyi
 * (`SUZGEC_DISI` dışındakileri) satır METNİNDE arar ve eşleşmeyen satırı
 * gizler. Bu listede `q`, `s[durum]`, `s[grup]` ve `kolon` sunucuda zaten
 * uygulandı; kitin ikinci süzgeci değeri görünen metinde arıyor:
 * `s[grup]=ogun` "Öğün" satırında `ogun` bulamaz, `s[grup]=zorluk,butce`
 * ve `kolon=1,3` hiçbir satırda geçmez — liste boşalır, sayaç görünen satır
 * sayısına döner ve "süzgeciyle açıldı" notu doğar. Kanon değiştirilmez;
 * kitin çalışmasından önce sunucunun bastığı durum alınır, sonra geri konur.
 * Aynı karşı önlem `yonetim-log.js`te.
 * Bu betik kitten ÖNCE koşar (ertelenmiş betikler belge sırasıyla; kabuk
 * ekran betiğini kitin önüne basıyor), yani ilk okuma sunucunun hâlidir.
 */
(function () {
  'use strict';
  var govde = document.querySelector('[data-tx-govde]');
  var cubuk = document.querySelector('.suzgec-cubuk');
  if (!govde || !cubuk) return;

  var sayac = cubuk.querySelector('.suzgec-sayac b');
  var not = cubuk.querySelector('[data-rol="suzgec-sayisi"]');
  var temizle = cubuk.querySelector('.suzgec-temizle');
  var bos = document.querySelector('.bos-durum');
  var ilk = {
    sayac: sayac ? sayac.textContent : null,
    not: not ? not.textContent : null,
    temizle: temizle ? temizle.hidden : null,
    bos: bos ? bos.hidden : null
  };

  function geriKoy() {
    document.querySelectorAll('.suzgec-adres-notu, .suzgec-bos-satiri').forEach(function (el) { el.remove(); });
    [].forEach.call(govde.rows, function (tr) { tr.hidden = false; });
    var tablo = govde.closest('table');
    if (tablo) tablo.hidden = false;
    if (sayac) sayac.textContent = ilk.sayac;
    if (not) not.textContent = ilk.not;
    if (temizle) temizle.hidden = ilk.temizle;
    if (bos) bos.hidden = ilk.bos;
  }

  document.addEventListener('DOMContentLoaded', function () { setTimeout(geriKoy, 0); });
  window.addEventListener('load', geriKoy);
}());

/**
 * SIRA — tutamaktan sürükle-bırak, kanon kitinin L10 kalıbıyla.
 *
 * Kit L10'u yalnız bir `satir-ekle` düğmesinin bildirdiği listeye kendiliğinden
 * bağlar; bu listede terim eklemek ayrı bir formdur, `satir-ekle` yok. Liste
 * kitin kendi kurulum yüzeyiyle (`DM_TEKRAR_KUR`) bağlanır: satır
 * `.tekrar-satiri` olur, tutamak sürüklenir, ↑/↓ ve tıklama taşır. Kit
 * sunucuya yazmaz; kalıcı kayıt "Sırayı kaydet" formundadır (DOM sırası).
 * `DOMContentLoaded` bütün ertelenmiş betiklerden, yani kitten sonra gelir.
 */
(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    var govde = document.querySelector('[data-tx-sira]');
    if (govde && typeof window.DM_TEKRAR_KUR === 'function') window.DM_TEKRAR_KUR(govde);
  });
}());
