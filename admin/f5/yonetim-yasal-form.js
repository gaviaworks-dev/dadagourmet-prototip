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

/* KN2 · "Kaydı sil" — ortak A4 sürücüsü (`data-a4-gonder` + `data-a4-onay-baslik`): kitin onay
   penceresi ("Emin misin?", tek "Sil"), onay gelirse gerçek form gönderimi (`_method=DELETE`);
   yönlendirmeyi tarayıcı yürütür. Vazgeç, örtü ve Escape hiçbir şey göndermez.
   🔴 A1'in `data-a1-sil`i bu işe bağlanmaz: `onayla()` kitin geri çağrısını sonucuna bakmadan
   koşturuyor ve kit onu Vazgeç'te de (`cb(false)`) çağırıyor — pencere kapanınca da siliyordu. */
(function () {
  'use strict';
  if (window.__A4_SURUCU__ || document.querySelector('script[data-a4-surucu]')) return;
  var s = document.createElement('script');
  s.src = '/f5/a4-liste.js';
  s.defer = true;
  s.setAttribute('data-a4-surucu', '');
  document.head.appendChild(s);
}());

/**
 * KN2 · FORM DÜZENİ — `form#ysForm` (panel form standardı, sayfa formunun kalıbı).
 *
 * 1 · GÖNDERİMDE SON DEĞER. TinyMCE textarea'yı ancak `save` ile günceller ve kit (K12) dil
 *     deposunu ancak dil değişince ya da `input` olayında doldurur: son tuştan hemen sonra
 *     Kaydet'e basılırsa son cümle depoya geçmeden gidebilirdi. Gönderimde her görünen alanın
 *     değeri, panosunun o anki dilinin deposuna yazılır. Editörün aynı metni başka yazımla
 *     vermesi (`<b>` → `<strong>`) sunucuda okurun gördüğü biçimle karşılaştırılır; aynıysa
 *     hiçbir şey yazılmaz.
 * 2 · KAYIT BİLDİRİMİ. Sunucunun bildirimi (`data-bildirim`) kanonun toast'ıyla basılır; türü
 *     `data-bildirim-tur`da ("Değişiklik yoktu" `bilgi`, başarı değil; Görev formunun kalıbı).
 */
(function () {
  'use strict';
  var form = document.getElementById('ysForm');
  if (!form) return;

  function editor(el) {
    return window.tinymce && window.tinymce.get && el.id ? window.tinymce.get(el.id) : null;
  }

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

  document.addEventListener('DOMContentLoaded', function () {
    var bildirim = form.getAttribute('data-bildirim');
    if (bildirim && typeof window.DM_TOAST === 'function') window.DM_TOAST(bildirim, form.getAttribute('data-bildirim-tur') || 'basarili');
  });
}());

/**
 * YENİDEN ONAY PENCERESİ (14 Eki) — kayıt belgenin onay zorunlu sürümünü değiştirip üyeleri yeniden onaya
 * düşürüyorsa sunucu kaydı ancak pencerenin sayısıyla alır (`YasalMetinIstegi`). Gönderimde önce aynı uca
 * `yeniden_onay=sor` ile sorulur: kayıt yazılmaz, yanıt pencerenin içeriğidir (`sayi` · `baslik` · `metin` · `dugme`).
 * Sayı sıfırsa form olduğu gibi gider; değilse kitin onay penceresi (`window.DM_ONAY`) açılır. Kaydet sayıyı gizli
 * alana yazıp formu gönderir; Vazgeç, örtü ve Escape hiçbir şey göndermez. Soru doğrulamadan dönerse (422) form
 * gönderilir ve sunucu hatayı alanında basar. Pencere yoksa sayı gönderilmez: sunucu kaydetmez, alan hatası sayıyı söyler.
 * Bu dinleyici yukarıdaki dil deposu eşitlemesinden SONRA kaydedilir; soru son değerlerle gider.
 */
(function () {
  'use strict';
  var form = document.getElementById('ysForm');
  if (!form || !window.fetch || !window.FormData) return;
  var onaylandi = false;

  function gonder(sayi) {
    var alan = form.querySelector('input[type="hidden"][name="yeniden_onay"]');
    if (!alan) {
      alan = document.createElement('input');
      alan.type = 'hidden';
      alan.name = 'yeniden_onay';
      form.appendChild(alan);
    }
    alan.value = sayi;
    onaylandi = true;
    if (typeof form.requestSubmit === 'function') form.requestSubmit(); else form.submit();
  }

  form.addEventListener('submit', function (e) {
    if (onaylandi || e.defaultPrevented) return;
    e.preventDefault();
    var veri = new FormData(form);
    veri.set('yeniden_onay', 'sor');
    fetch(form.action, {
      method: 'POST', body: veri, credentials: 'same-origin',
      headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    }).then(function (y) { return y.ok ? y.json() : null; }).then(function (p) {
      if (!p || !(p.sayi > 0) || typeof window.DM_ONAY !== 'function') { gonder(''); return; }
      window.DM_ONAY(p.baslik, p.metin, p.dugme, function (evet) { if (evet) gonder(String(p.sayi)); });
    }).catch(function () { gonder(''); });
  });
}());
