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

/* Sistem Durumu · "Yeniden kontrol et" (madde 26). Form gerçek POST'tur;
   bu betik yalnız bekleme hâlini gösterir (kontrol birkaç saniye sürer) ve
   sunucunun sonucunu kitin bildirimiyle basar; tür `data-bildirim-tur`da
   (bütün bağlantılar çalışmıyorsa `bilgi`; Raporlar'ın kalıbı). Kit
   `DOMContentLoaded`dan önce kurulur. Form yalnız kontrol izniyle basılır. */
document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('sdKontrol');
  if (!form) return;

  var bildirim = form.getAttribute('data-bildirim');
  if (bildirim && typeof window.DM_TOAST === 'function') window.DM_TOAST(bildirim, form.getAttribute('data-bildirim-tur') || 'basarili');

  form.addEventListener('submit', function () {
    var dugme = document.querySelector('button[form="sdKontrol"]');
    if (!dugme) return;
    dugme.disabled = true;
    dugme.setAttribute('aria-busy', 'true');
    dugme.innerHTML = '<i class="fa-solid fa-rotate fa-spin" aria-hidden="true"></i>Kontrol ediliyor…';
  });
});
