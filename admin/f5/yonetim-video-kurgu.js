/**
 * A3 · SERİ KURGUSU SÜRÜCÜSÜ — sürükleme sırayı GERÇEKTEN kaydetsin.
 *
 * 🔴 NE DÜZELTİR: kanonun tekrar-listesi satırları sürükleyip `data-rol="satir-no"`
 * numarasını yeniden yazıyor, ama satırın gizli `sira[<id>]` girdisine
 * DOKUNMUYOR. Yani ekranda sıra değişiyor, gönderilen değer eski kalıyordu —
 * "tıklandı" ile "bir şey oldu" ayrımının bu ekrandaki hâli.
 *
 * Sürücü gönderim ANINDA numaralandırıyor: DOM'daki satır sırası neyse
 * `sira[...]` o olur. Tık, ok tuşu, sürükleme — hangisi olursa olsun
 * tek kaynak DOM'un kendi sırasıdır.
 *
 * 🔴 TUTAMAK ÖLÜYDÜ (lead kararı 21, ölçüldü 30 Eyl): kit tekrarlayıcı listeyi
 * yalnız bir "satır ekle" düğmesinin gösterdiği kapta tanıyor (`tekrarListeleri`);
 * kurguda o düğme gizli, satırlar hiç `.tekrar-satiri` olmuyordu ve kitin tık,
 * ok tuşu ve sürükleme sürücüleri onları görmüyordu. Kitin kendi benimseme yolu
 * (`DM_TEKRAR_KUR`) tutamaklı listeye burada çağrılır. Tutamak yalnız
 * `video.duzenle` iznine basılıyor; tutamaksız liste benimsenmez.
 * Kabuk bu dosyayı `<head>`e, kitten ÖNCE koyuyor (ölçüldü): koşarken kitin
 * işlevi henüz yok, çağrı `DOMContentLoaded`ı bekler.
 *
 * 🔴 SATIRLAR ARTIK FORMUN İÇİNDE DEĞİL. Parite kökü kapatılırken kart
 * `<form>` olmaktan çıkıp donördeki gibi `<div>` oldu; form gövdenin başında
 * `hidden` duruyor ve girdiler ona `form="…"` ile bağlı. Bu yüzden satırlar
 * `form.querySelectorAll` ile BULUNAMAZ — sürücü kartı `data-kart` kimliğiyle
 * çözer. Bu satır düşerse sürükleme yine ekranda çalışır ama kaydedilen sıra
 * ESKİ kalır, yani sessizce yalan söyler.
 */
(function () {
  function benimse() {
    if (typeof window.DM_TEKRAR_KUR !== 'function') return;
    document.querySelectorAll('.adim-liste[id^="kgListe-"]').forEach(function (liste) {
      if (liste.querySelector('.tekrar-tutamak')) window.DM_TEKRAR_KUR(liste);
    });
  }
  document.addEventListener('DOMContentLoaded', benimse);

  document.addEventListener('submit', function (e) {
    var form = e.target.closest('form[data-seri]');
    if (!form) return;
    var kart = document.getElementById(form.getAttribute('data-kart') || '') || form;
    var n = 0;
    kart.querySelectorAll('.adim-liste .adim-karti').forEach(function (satir) {
      var girdi = satir.querySelector('input[name^="sira["]');
      if (!girdi) return;
      n += 1;
      girdi.value = String(n);
      var no = satir.querySelector('[data-rol="satir-no"]');
      if (no) no.textContent = String(n);
    });
  }, true);
})();
