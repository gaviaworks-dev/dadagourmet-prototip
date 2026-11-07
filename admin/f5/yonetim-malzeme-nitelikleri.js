/**
 * MALZEME NİTELİKLERİ · çoklu seçimin sunucu hâlini kanonun düzenleme kipinden korur (G6 b, plan S6).
 *
 * Parça: `parcalar/yonetim/malzeme-nitelikleri` (Ölçü Birimleri malzeme formu, `?id=` ile açılır).
 * 🔴 Kanonun düzenleme kipi (`admin-kit.js` §19, `formDoldur`) formdaki BÜTÜN `.coklu-secim` çiplerini ve gizli
 * değerlerini siler, `.alan-hata`ları kapatır, `.hatali`/`aria-invalid`i kaldırır; yalnız `data-kayitlar`ın
 * bildirdiği alanları yeniden kurar. Bu formun kaydı yalnız adı bildiriyor: sunucunun bastığı kaynak çipleri
 * (kayıttan ya da geri dönen girdiden) ve alanın hata hâli silinir, dokunmadan kaydet "Var ama kaynak yok"
 * hatası verirdi. Betik kitten ÖNCE yürür (belgede önce gelir, ikisi de `defer`): hâli alır, kit bitince
 * (DOMContentLoaded + sıfır gecikme) geri koyar. Sunucunun bastığından fazlasını yazmaz.
 */
(function () {
  var kap = document.getElementById('nitelikKaynaklar');
  if (!kap) return;
  var alan = kap.closest('.alan');
  var cipler = kap.querySelector('.cipler');
  var gizli = kap.querySelector('input[data-cs]');
  var arama = kap.querySelector('.acilir-arama');
  var hata = alan && alan.querySelector(':scope > .alan-hata');
  var hal = {
    cipler: cipler ? cipler.innerHTML : '',
    deger: gizli ? gizli.value : '',
    hatali: !!(alan && alan.classList.contains('hatali')),
    hataAcik: !!(hata && hata.classList.contains('goster')),
  };
  function geriKoy() {
    if (cipler && gizli && hal.deger !== '' && gizli.value === '') {
      cipler.innerHTML = hal.cipler;
      gizli.value = hal.deger;
    }
    if (hal.hatali && alan) alan.classList.add('hatali');
    if (hal.hataAcik && hata) {
      hata.classList.add('goster');
      hata.hidden = false;
      if (arama) arama.setAttribute('aria-invalid', 'true');
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(geriKoy, 0); });
  } else {
    setTimeout(geriKoy, 0);
  }
})();
