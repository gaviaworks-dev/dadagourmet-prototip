(function () {
  'use strict';
  function source(value) {
    value = value.trim();
    if (/^video-yukleme:[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) return value.toLowerCase();
    if (!value.startsWith('https://')) return null;
    var url;
    try { url = new URL(value); } catch (_) { return null; }
    if (url.username || url.password || url.port || url.hash) return null;
    var host = url.hostname.toLowerCase(), match;
    if (host === 'youtu.be' && !url.search && (match = /^\/([A-Za-z0-9_-]{11})\/?$/.exec(url.pathname))) return 'youtube:' + match[1];
    if (host === 'youtube.com' || host === 'www.youtube.com') {
      if (url.pathname === '/watch' && (match = /^\?v=([A-Za-z0-9_-]{11})$/.exec(url.search))) return 'youtube:' + match[1];
      if (!url.search && (match = /^\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})\/?$/.exec(url.pathname))) return 'youtube:' + match[1];
    }
    if (!url.search && (host === 'vimeo.com' || host === 'www.vimeo.com') && (match = /^\/([0-9]{6,12})\/?$/.exec(url.pathname))) return 'vimeo:' + match[1];
    if (!url.search && host === 'player.vimeo.com' && (match = /^\/video\/([0-9]{6,12})\/?$/.exec(url.pathname))) return 'vimeo:' + match[1];
    return null;
  }

  function start() {
    var input = document.getElementById('rfVideo');
    var duration = document.getElementById('rfVideoSure');
    var form = document.getElementById('rfForm');
    if (!input || !duration || !form) return;
    var settings;
    try { settings = JSON.parse(document.getElementById('dersVideoYuklemeAyar').textContent); } catch (_) { return; }
    var previous = source(input.value);
    function validate(event) {
      var current = source(input.value);
      var invalid = input.value.trim() && !current;
      input.setCustomValidity(invalid ? 'Güvenli bir HTTPS YouTube/Vimeo bağlantısı girin veya video dosyası yükleyin.' : '');
      var uploaded = current && current.startsWith('video-yukleme:');
      duration.readOnly = !!uploaded;
      if (event.isTrusted && current !== previous) {
        duration.value = '';
        duration.dispatchEvent(new Event('input', { bubbles: true }));
      }
      previous = current;
      if (uploaded) {
        event.stopImmediatePropagation();
        privatePreview();
      } else if (invalid) {
        event.stopImmediatePropagation();
        var preview = input.closest('.video-girdi')?.querySelector('[data-rol="video-onizleme"]');
        if (preview) {
          if (preview.childNodes.length) preview.replaceChildren();
          preview.hidden = true;
        }
      }
    }
    input.addEventListener('input', validate, true);
    input.addEventListener('change', validate, true);

    var busy = false, selected = null, uploadKey = null, request = null;
    // `before`: the persisted source and duration a verified upload replaced; "Kaldır" on the
    // uploaded file restores it (the lesson is not saved yet).
    var before = null;
    var status, retry, cancel, clear, file, remove, widget;
    function privatePreview() {
      if (!widget) return;
      var current = source(input.value);
      if (!current || !current.startsWith('video-yukleme:')) return;
      var preview = widget.querySelector('[data-rol="video-onizleme"]');
      if (!preview) return;
      if (preview.dataset.uploadToken !== current || !preview.querySelector('video')) {
        preview.replaceChildren();
        preview.dataset.uploadToken = current;
        var video = document.createElement('video');
        video.className = 'video-oynatici'; video.controls = true; video.preload = 'metadata';
        var url = new URL(settings.onizleme, window.location.origin);
        url.pathname = url.pathname.replace('00000000-0000-0000-0000-000000000000', current.slice(14));
        if (settings.ders) url.searchParams.set('ders', settings.ders);
        video.src = url.href;
        video.addEventListener('error', function () {
          if (preview.contains(video) && source(input.value) === current) {
            status.textContent = 'Video önizlemesi okunamadı. Yetkinizi ve dosyanın durumunu kontrol edin.';
          }
        });
        preview.appendChild(video);
      }
      preview.hidden = false;
    }
    function setBusy(value) {
      busy = value;
      widget.setAttribute('aria-busy', String(value));
      file.disabled = value; input.readOnly = value; clear.disabled = value;
      if (remove) remove.disabled = value;
      cancel.hidden = !value; retry.hidden = true;
    }
    // Clears the shared file field without moving focus or emitting its removal event.
    function emptyField() {
      if (file) file.dispatchEvent(new CustomEvent('dosya-alani:bosalt', { bubbles: true }));
    }
    async function upload() {
      if (!selected || busy) return;
      setBusy(true);
      status.textContent = 'Video yükleniyor ve doğrulanıyor…';
      request = new AbortController();
      var data = new FormData();
      data.append('dosya', selected); data.append('yukleme_anahtari', uploadKey);
      try {
        var response = await fetch(settings.yukleme, {
          method: 'POST', credentials: 'same-origin', signal: request.signal, body: data,
          headers: { Accept: 'application/json', 'X-CSRF-TOKEN': form.querySelector('input[name="_token"]').value }
        });
        var result = await response.json().catch(function (error) {
          if (error.name === 'AbortError') throw error;
          return {};
        });
        if (!response.ok) {
          var errors = result.errors && Object.values(result.errors).flat();
          throw new Error(response.status === 429 ? 'Çok sayıda yükleme denendi. Bir dakika sonra yeniden deneyin.'
            : (errors && errors[0]) || result.message || 'Video yüklenemedi. Mevcut kayıt değişmedi.');
        }
        if (source(result.deger || '') !== 'video-yukleme:' + uploadKey || !Number.isInteger(result.sure_sn) || result.sure_sn <= 0) {
          throw new Error('Yükleme yanıtı doğrulanamadı. Aynı dosyayla yeniden deneyin.');
        }
        before = { value: input.value, duration: duration.value };
        input.value = result.deger;
        duration.value = Math.floor(result.sure_sn / 60) + ':' + String(result.sure_sn % 60).padStart(2, '0');
        input.dispatchEvent(new Event('input', { bubbles: true }));
        duration.dispatchEvent(new Event('input', { bubbles: true }));
        status.textContent = 'Video doğrulandı. Derse bağlamak için dersi kaydedin.';
        setBusy(false);
      } catch (error) {
        setBusy(false);
        status.textContent = error.name === 'AbortError' ? 'Yükleme iptal edildi. Mevcut ders videosu değişmedi.' : error.message;
        retry.hidden = false;
      } finally { request = null; }
    }
    form.addEventListener('submit', function (event) {
      if (busy) {
        event.preventDefault(); event.stopImmediatePropagation();
        status.textContent = 'Dersi kaydetmeden önce video yüklemesini tamamlayın veya iptal edin.';
      } else if (!input.checkValidity()) {
        event.preventDefault(); event.stopImmediatePropagation(); input.reportValidity();
      }
    }, true);
    function bindFile() {
      widget = input.closest('.video-girdi');
      if (!widget) return;
      // G9 · 13: the kit builds the "Dosya yükle" pane with a bare file input. The shared
      // file field (`parcalar/yonetim/dosya-alani`, printed hidden by the form) takes its
      // place; the kit's input and its blob-only preview listener leave with it.
      var pane = widget.querySelector('[data-video-pano="dosya"]');
      var field = document.querySelector('[data-ders-video-dosya] > .alan');
      if (!pane || !field) return;
      observer.disconnect();
      pane.replaceChildren(field);
      file = pane.querySelector('input[type="file"]');
      remove = pane.querySelector('[data-dosya-kaldir]');
      status = document.createElement('p'); status.className = 'alan-yardim'; status.setAttribute('role', 'status');
      status.setAttribute('data-ders-video-durum', '');
      status.textContent = 'Yüklenen MP4 H.264 olmalı (ses isteğe bağlı, AAC). Süre doğrulamadan sonra kendiliğinden dolar.';
      widget.appendChild(status);
      function button(label, action) {
        var element = document.createElement('button'); element.type = 'button'; element.className = 'dugme hayalet';
        element.setAttribute('data-salt-kilit', ''); // salt okunur formda ortak kilit kapatır (yonetim-izin-salt-okunur.js)
        element.textContent = label; element.addEventListener('click', action); widget.appendChild(element); return element;
      }
      retry = button('Yeniden dene', upload); retry.hidden = true;
      cancel = button('Yüklemeyi iptal et', function () { if (request) request.abort(); }); cancel.hidden = true;
      clear = button('Video kaynağını kaldır', function () {
        selected = null; uploadKey = null; before = null; emptyField();
        input.value = ''; duration.value = ''; retry.hidden = true;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        status.textContent = 'Video bağlantısı ders kaydedildiğinde kaldırılacak.';
      });
      if (file) {
        // The shared field stops the native `change` (capture) and checks type and size against
        // the upload rule; an accepted file arrives here. Only a verified POST result may change
        // the persisted source or preview.
        file.addEventListener('dosya-alani:secildi', function (event) {
          var chosen = event.detail && event.detail.dosya;
          if (!chosen) return;
          if (!/\.mp4$/i.test(chosen.name) || chosen.size <= 0 || chosen.size > 200 * 1024 * 1024) {
            selected = null; uploadKey = null; retry.hidden = true; emptyField();
            status.textContent = 'En çok 200 MB boyutunda bir MP4 seçin. Mevcut video değişmedi.';
            return;
          }
          before = null; selected = chosen; uploadKey = crypto.randomUUID(); upload();
        });
        // "Kaldır" on the chosen file: drop the selection; after a verified upload, give back
        // the source it replaced unless the field was changed since.
        file.addEventListener('dosya-alani:kaldirildi', function () {
          var uploaded = uploadKey && input.value.trim().toLowerCase() === 'video-yukleme:' + uploadKey;
          selected = null; uploadKey = null; retry.hidden = true;
          if (uploaded && before) {
            input.value = before.value; duration.value = before.duration;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            duration.dispatchEvent(new Event('input', { bubbles: true }));
            status.textContent = 'Yüklenen video bırakıldı. Ders önceki videosuyla kalır.';
          } else {
            status.textContent = 'Seçilen video bırakıldı. Mevcut ders videosu değişmedi.';
          }
          before = null;
        });
      }
      // Old-input hydration and the kit's initial render do not emit a trusted
      // input event. Recheck them too; the kit's loose regex is not validation.
      function validateHydrated() {
        validate({ isTrusted: false, stopImmediatePropagation: function () {} });
      }
      new MutationObserver(validateHydrated).observe(widget, { childList: true, subtree: true });
      validateHydrated();
      if (source(input.value)?.startsWith('video-yukleme:')) widget.querySelector('[data-video-sekme="dosya"]').click();
    }
    var observer = new MutationObserver(bindFile);
    observer.observe(form, { childList: true, subtree: true });
    bindFile();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
}());
