/* Görevler & Zamanlanmış İşlemler — kabuk bu adı ROTA ADINDAN türetiyor
   (`yonetim.gorevler` → `yonetim-gorevler.js`). İki ortak sürücü yüklenir:
   · `a5-panel.js` — sekmeler ve sayfalama (`data-a5-git`);
   · `a4-liste.js` — sistem görevinin satır işlemleri (`data-a4-gonder`): gerçek form
     gönderimi, sonuç sayfada bildirim olarak görünür; Durdur ve Başlat kitin onay
     penceresini açar (`data-a4-onay`). */
(function () {
  if (!window.__a5PanelYuklendi) {
    window.__a5PanelYuklendi = true;
    var s = document.createElement('script');
    s.src = '/f5/a5-panel.js';
    s.defer = true;
    document.head.appendChild(s);
  }
  if (!(window.__A4_SURUCU__ || document.querySelector('script[data-a4-surucu]'))) {
    var a = document.createElement('script');
    a.src = '/f5/a4-liste.js';
    a.defer = true;
    a.setAttribute('data-a4-surucu', '');
    document.head.appendChild(a);
  }
})();
