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

/* KN2 · satırın Sil'i — ortak A4 sürücüsü (`data-a4-gonder` + `data-a4-onay-baslik`): kitin onay
   penceresi ("Emin misin?", tek "Sil"), onay gelirse gerçek form gönderimi (`_method=DELETE`);
   yönlendirmeyi tarayıcı yürütür, sonuç listenin uyarı kutusunda. Vazgeç, örtü ve Escape hiçbir şey göndermez.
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

/* YENİDEN ONAY PENCERESİ (14 Eki) — toplu "Yeniden onay iste" (`data-a5-toplu="yeniden-onay"`) seçili sürümleri
   onay zorunlu yapar; üyeleri yeniden onaya düşürecekse sunucu işlemi ancak pencerenin sayısıyla alır
   (`YasalDenetleyicisi::topluIslem`). Tık A5 sürücüsünden ÖNCE yakalanır (bu dosya onu yükler, dinleyici önce
   kaydolur): aynı uca `yeniden_onay=sor` sorulur (hiçbir şey yazılmaz), sayı sıfırdan büyükse kitin onay penceresi
   (`window.DM_ONAY`) açılır. "Uygula" sayıyı şeridin gizli `data-a5-toplu-alan` alanına yazar ve düğmeyi yeniden
   tıklar; A5 sürücüsü alanı gövdeye ekleyip gönderir. Vazgeç, örtü ve Escape hiçbir şey göndermez. */
(function () {
  'use strict';
  var onaylandi = false;

  function jeton() {
    var m = document.querySelector('meta[name="dada-kimlik"]');
    try { return (JSON.parse(m ? m.getAttribute('content') : '{}') || {}).csrf || ''; } catch (h) { return ''; }
  }

  function surdur(d, serit, sayi) {
    var alan = serit.querySelector('input[data-a5-toplu-alan="yeniden_onay"]');
    if (!alan) {
      alan = document.createElement('input');
      alan.type = 'hidden';
      alan.setAttribute('data-a5-toplu-alan', 'yeniden_onay');
      serit.appendChild(alan);
    }
    alan.value = sayi;
    onaylandi = true;
    try { d.click(); } finally { onaylandi = false; }
  }

  document.addEventListener('click', function (e) {
    var d = e.target && e.target.closest && e.target.closest('[data-a5-toplu="yeniden-onay"]');
    var serit = d && d.closest('[data-a5-toplu-uc]');
    if (!serit || onaylandi || !window.fetch) return;
    e.preventDefault();
    e.stopImmediatePropagation();

    var idler = Array.prototype.map.call(document.querySelectorAll('[data-a5-secim]:checked'), function (x) { return x.value; });
    if (!idler.length) return;
    var g = new FormData();
    g.append('_token', jeton());
    g.append('islem', 'yeniden-onay');
    g.append('yeniden_onay', 'sor');
    idler.forEach(function (id) { g.append('secim[]', id); });

    fetch(serit.getAttribute('data-a5-toplu-uc'), {
      method: 'POST', body: g, credentials: 'same-origin',
      headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    }).then(function (y) { return y.ok ? y.json() : null; }).then(function (p) {
      if (!p || !(p.sayi > 0) || typeof window.DM_ONAY !== 'function') { surdur(d, serit, ''); return; }
      window.DM_ONAY(p.baslik, p.metin, p.dugme, function (evet) { if (evet) surdur(d, serit, String(p.sayi)); });
    }).catch(function () { surdur(d, serit, ''); });
  }, true);
}());
