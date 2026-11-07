/**
 * SALT OKUNUR FORM — kaydetme izni olmayan grubun formu (plan §8: "görüntüle-only formda
 * Kaydet yok, alanlar kilitli").
 *
 * Form Blade'i Kaydet'i `@can` ile basar; izin yoksa `eylem` yuvası boş kalır, kalıp
 * (`x-yonetim.form-duzeni`) forma `data-salt-okunur` yazar ve bu betiği formun içinde bağlar.
 * Betik formun alanlarını kilitler:
 *   · formun bütün girdileri (`form.elements`: `form=` ile dışarıdan bağlananlar ve kitin
 *     `data-dil` aynasının bıraktığı adsız görünen girdi dahil) `disabled` olur; gizli
 *     girdiye dokunulmaz, başka forma bağlı girdi (ör. formun içindeki süzgeç) kilitlenmez;
 *   · kitin alan biçimli düğmeleri de alandır ve kilitlenir (`button.alan-girdi`: ikon seçicinin
 *     ve çoklu seçimin tetiği; 3c · 9, açıkken salt okunur formda seçim yüzeyini açıyordu);
 *   · kitin çip silme düğmesi (`button.cip-sil`: konu, eğitmen, tarif çoklu seçimleri) ve modül
 *     betiklerinin alana yazan düğmeleri (`data-salt-kilit`; ör. `mutfaga-giris-video.js`in "Video
 *     kaynağını kaldır"ı) da kilitlenir (3c · 11: açıkken salt okunur formda seçimi formdan
 *     düşürüyor ve "kaydedildiğinde kaldırılacak" diyordu). Görünüm sekmeleri (`role=tab`) açık kalır;
 *   · kitin görsel alanı düğmeleri (`button[data-gorsel]`: "Kütüphaneden seç"; 3c · 31, açıkken salt
 *     okunur formda medya penceresini açıyordu). Kit düğmeyi yeniden kurar ve `data-salt-kilit`i
 *     düşürür (ölçüldü); `data-gorsel` kalır;
 *   · kit ve eklentiler alanı sonradan kurar (radyo → seçim çevirimi, tarih seçicinin görünen
 *     girdisi): formda yeni düğüm belirince kilit yeniden koşar;
 *   · TinyMCE `disabled`ı tanımıyor: editör `readonly` kipine alınır. Betik `defer` ve formun
 *     içinde basıldığı için sayfa sonundaki `admin-editor.js`ten önce koşar; `AddEditor`
 *     dinleyicisi editörler kurulmadan yerindedir.
 * Kilit görünümdür; kayıt yetkisi sunucuda (`can:<modül>.kaydet`): elle gönderilen istek 403.
 */
(function () {
  var formlar = document.querySelectorAll('form[data-salt-okunur]');
  if (!formlar.length) return;

  function kilitle(form) {
    Array.prototype.forEach.call(form.elements, function (g) {
      if (!g.matches('input, select, textarea, button.alan-girdi, button.cip-sil, button[data-salt-kilit], button[data-gorsel]') || g.disabled) return;
      if ((g.type || '').toLowerCase() === 'hidden') return;
      g.disabled = true;
    });
  }

  formlar.forEach(function (form) {
    kilitle(form);
    new MutationObserver(function () { kilitle(form); }).observe(form, { childList: true, subtree: true });
  });

  function editoruKilitle(ed) {
    var hedef = ed.getElement();
    if (hedef && hedef.form && hedef.form.hasAttribute('data-salt-okunur')) ed.mode.set('readonly');
  }

  if (window.tinymce) {
    window.tinymce.get().forEach(function (ed) {
      if (ed.initialized) editoruKilitle(ed); else ed.on('init', function () { editoruKilitle(ed); });
    });
    window.tinymce.on('AddEditor', function (e) {
      e.editor.on('init', function () { editoruKilitle(e.editor); });
    });
  }
})();
