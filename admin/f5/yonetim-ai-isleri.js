/**
 * Plan §13 A2 · Yapay Zekâ işleri — kabuk bu adı ROTA ADINDAN türetiyor (`yonetim.ai-isleri` → `yonetim-ai-isleri.js`).
 * Ortak liste sürücüsü (`/f5/a4-liste.js`) tek dosyada durur; burası onu yükler (Geri Bildirimler'in kalıbı).
 */
(function () {
  if (window.__A4_SURUCU__ || document.querySelector('script[data-a4-surucu]')) return;
  var s = document.createElement('script');
  s.src = '/f5/a4-liste.js';
  s.defer = true;
  s.setAttribute('data-a4-surucu', '');
  document.head.appendChild(s);
})();
