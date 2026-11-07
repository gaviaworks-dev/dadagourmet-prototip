/* F5 · A5 · YÜKLEYİCİ — asıl sürücü `public/f5/a5-panel.js` (arama, süzgeç, sıralama, sayfa, kolon, Sil).
   Kabuk bu dosyayı rota adından bulur (`KabukKimligi::ekranBetigi()`). Açılış Vitrini'nin iki ekranında bu
   yükleyici YOKTU (15 Eki ölçüldü): Sil onay penceresi kapanıyor ama istek gitmiyordu, sayfa düğmesi adresi
   değiştirmiyordu. Kapı: `tests/Feature/Yonetim/Mobil/A5SurucuKapisiTest.php`. */
(function () {
  if (window.__a5PanelYuklendi) return;
  window.__a5PanelYuklendi = true;
  var s = document.createElement('script');
  s.src = '/f5/a5-panel.js';
  s.defer = true;
  document.head.appendChild(s);
})();
