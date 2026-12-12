// Dashboard helpers: live previews of the photo / video you picked, before anything is saved.
// Nothing is uploaded until you press Save.
(function () {
  var FOCUS = { c: [.5, .5], l: [0, .5], r: [1, .5], t: [.5, 0], b: [.5, 1], tl: [0, 0], tr: [1, 0], bl: [0, 1], br: [1, 1], '': [.5, .5] };
  var MIN_W = 1280, MIN_H = 720, RATIO = 16 / 9;
  var pos = function (key) { var f = FOCUS[key] || FOCUS.c; return (f[0] * 100) + '% ' + (f[1] * 100) + '%'; };
  var mb = function (n) { return (n / 1048576).toFixed(1) + ' MB'; };
  var say = function (el, text, kind) { if (!el) return; el.textContent = text; el.className = 'pv-note ' + (kind || ''); el.hidden = !text; };

  // ---------- banners ----------
  document.querySelectorAll('[data-banner]').forEach(function (card) {
    var box = card.querySelector('.preview'), note = card.querySelector('.pv-note');
    var photo = card.querySelector('input[name=image]'), focus = card.querySelector('select[name=focus]'), video = card.querySelector('input[name=video]');
    if (!box || !photo) return;
    var img = box.querySelector('img');
    if (!img) { img = document.createElement('img'); img.alt = ''; img.hidden = true; box.insertBefore(img, box.firstChild); }
    var original = img.getAttribute('src') || '', tag = box.querySelector('.pv-tag'), vid = null, dims = null;

    var refresh = function () {
      var file = photo.files && photo.files[0];
      img.style.objectPosition = focus ? pos(focus.value) : '';
      if (!file) { if (original) { img.src = original; img.hidden = false; } else img.hidden = true; if (tag) tag.hidden = true; if (!vid) say(note, ''); return; }
      if (tag) tag.hidden = false;
      var msg = '', kind = 'ok';
      if (!dims) msg = 'Loading preview…';
      else if (dims.w < MIN_W || dims.h < MIN_H) { msg = 'This photo is ' + dims.w + ' × ' + dims.h + ' px: too small, it would look blurry and will be refused. Use at least ' + MIN_W + ' × ' + MIN_H + ' px (best 1920 × 1080).'; kind = 'bad'; }
      else {
        var r = dims.w / dims.h, size = dims.w + ' × ' + dims.h + ' px · ' + mb(file.size) + '. ';
        if (file.size > 10 * 1048576) { msg = size + 'Too large: the limit is 10 MB.'; kind = 'bad'; }
        else if (Math.abs(r - RATIO) < 0.01) msg = size + 'Already 16:9, a perfect fit. Nothing will be cut off.';
        else if (r > RATIO) { var w = Math.round((1 - RATIO / r) * 100); msg = size + 'Wider than 16:9: about ' + w + '% will be trimmed from the left/right. Use “Which part to keep” to choose which side stays.'; kind = 'warn'; }
        else { var h = Math.round((1 - r / RATIO) * 100); msg = size + 'Taller than 16:9: about ' + h + '% will be trimmed from the top/bottom. Use “Which part to keep” to choose what stays.'; kind = 'warn'; }
      }
      say(note, 'Preview of your new photo, not saved yet. ' + msg, kind);
    };

    photo.addEventListener('change', function () {
      var file = photo.files && photo.files[0]; dims = null;
      if (!file) { refresh(); return; }
      var url = URL.createObjectURL(file), probe = new Image();
      img.src = url; img.hidden = false;
      probe.onload = function () { dims = { w: probe.naturalWidth, h: probe.naturalHeight }; refresh(); };
      probe.onerror = function () { say(note, 'That file can’t be shown as a photo. Please choose a JPG, PNG or WebP image.', 'bad'); };
      probe.src = url; refresh();
    });
    if (focus) focus.addEventListener('change', refresh);
    var fullBox = card.querySelector('input[name=full]');
    if (fullBox) fullBox.addEventListener('change', function () { box.classList.toggle('full', fullBox.checked); });

    if (video) video.addEventListener('change', function () {
      var file = video.files && video.files[0];
      if (vid) { vid.remove(); vid = null; }
      if (!file) { refresh(); return; }
      vid = document.createElement('video'); vid.muted = true; vid.loop = true; vid.autoplay = true; vid.playsInline = true; vid.className = 'pv-video';
      vid.src = URL.createObjectURL(file); box.insertBefore(vid, box.querySelector('.txt'));
      vid.addEventListener('loadedmetadata', function () {
        var big = file.size > 40 * 1048576;
        say(note, 'Preview of your new video, not saved yet: ' + Math.round(vid.duration) + ' s · ' + vid.videoWidth + ' × ' + vid.videoHeight + ' · ' + mb(file.size) + '. ' +
          (big ? 'This is large and will load slowly: try under 6 MB for a banner.' : 'It plays quietly behind the headline on desktop screens.'), big ? 'warn' : 'ok');
      });
      vid.addEventListener('error', function () { say(note, 'This video can’t be played in the browser. Use an MP4 (H.264) or WebM file.', 'bad'); });
    });
  });

  // ---------- home video section ----------
  document.querySelectorAll('[data-vsection]').forEach(function (sec) {
    var input = sec.querySelector('input[name=video]'), slot = sec.querySelector('[data-vslot]'), note = sec.querySelector('.pv-note');
    if (!input || !slot) return;
    input.addEventListener('change', function () {
      var file = input.files && input.files[0]; if (!file) return;
      slot.replaceChildren();
      var v = document.createElement('video'); v.controls = true; v.muted = true; v.playsInline = true; v.preload = 'metadata'; v.className = 'pv-vid';
      v.src = URL.createObjectURL(file); slot.append(v);
      v.addEventListener('loadedmetadata', function () {
        var r = v.videoWidth / v.videoHeight, odd = Math.abs(r - RATIO) > 0.05;
        say(note, 'Preview of your new video, not saved yet: ' + Math.round(v.duration) + ' s · ' + v.videoWidth + ' × ' + v.videoHeight + ' · ' + mb(file.size) + '. ' +
          (odd ? 'Not 16:9: it will be shown with bars or cropped to fit the player.' : '16:9, a good fit.') + (file.size > 40 * 1048576 ? ' Large file: try under 40 MB.' : ''), file.size > 40 * 1048576 || odd ? 'warn' : 'ok');
      });
      v.addEventListener('error', function () { say(note, 'This video can’t be played in the browser. Use an MP4 (H.264) or WebM file.', 'bad'); });
    });
  });

  // ---------- service pictures ----------
  document.querySelectorAll('[data-svc]').forEach(function (card) {
    var input = card.querySelector('input[type=file]'), focus = card.querySelector('select[name=focus]');
    var img = card.querySelector('.svc-shot img'), empty = card.querySelector('.svc-empty'), note = card.querySelector('.pv-note');
    var original = img.getAttribute('src') || '', min = card.dataset.min.split('x').map(Number);
    var place = function () { img.style.objectPosition = pos(input.files[0] ? focus.value : 'c'); };
    focus.addEventListener('change', place);
    input.addEventListener('change', function () {
      var file = input.files && input.files[0];
      if (!file) { if (original) img.src = original; else img.hidden = true; if (empty) empty.hidden = !!original; say(note, ''); place(); return; }
      var probe = new Image();
      probe.onload = function () {
        var small = probe.naturalWidth < min[0] || probe.naturalHeight < min[1], big = file.size > 10 * 1048576;
        say(note, 'Preview, not saved yet: ' + probe.naturalWidth + ' × ' + probe.naturalHeight + ' px · ' + mb(file.size) + '. ' +
          (small ? 'Too small: use at least ' + min[0] + ' × ' + min[1] + ' px.' : big ? 'Too large: the limit is 10 MB.' : 'Press “Save picture”.'), small || big ? 'bad' : 'ok');
      };
      probe.onerror = function () { say(note, 'That file can’t be shown as a photo. Please choose a JPG, PNG or WebP image.', 'bad'); };
      var url = URL.createObjectURL(file); img.src = url; img.hidden = false; if (empty) empty.hidden = true; probe.src = url; place();
    });
  });

  // ---------- product photos ----------
  document.querySelectorAll('[data-pphoto]').forEach(function (wrap) {
    var input = wrap.querySelector('input[type=file]'), thumb = wrap.querySelector('.pv-thumb'), note = wrap.querySelector('.pv-note');
    if (!input || !thumb) return;
    input.addEventListener('change', function () {
      var file = input.files && input.files[0]; if (!file) { thumb.hidden = true; say(note, ''); return; }
      var url = URL.createObjectURL(file), probe = new Image();
      probe.onload = function () { say(note, 'Shown as on the Products page (4:3). ' + probe.naturalWidth + ' × ' + probe.naturalHeight + ' px · ' + mb(file.size) + '.', 'ok'); };
      thumb.src = url; thumb.hidden = false; probe.src = url;
    });
  });

  // ---------- saving and uploading: spinner + real progress bar ----------
  var overlay = null;
  function showOverlay(title, hint) {
    if (!overlay) {
      overlay = document.createElement('div'); overlay.className = 'upload-overlay'; overlay.setAttribute('role', 'alertdialog'); overlay.setAttribute('aria-live', 'polite');
      overlay.innerHTML = '<div class="upload-box"><div class="spinner" aria-hidden="true"></div><h2 class="u-title"></h2><div class="u-bar"><span></span></div><p class="u-pct"></p><p class="u-hint"></p></div>';
      document.body.appendChild(overlay);
    }
    overlay.querySelector('.u-title').textContent = title; overlay.querySelector('.u-hint').textContent = hint || '';
    overlay.querySelector('.u-bar span').style.width = '0%'; overlay.querySelector('.u-pct').textContent = '';
    overlay.hidden = false; document.body.classList.add('is-busy');
  }
  function hideOverlay() { if (overlay) overlay.hidden = true; document.body.classList.remove('is-busy'); }
  function progress(p, text) { overlay.querySelector('.u-bar span').style.width = p + '%'; overlay.querySelector('.u-pct').textContent = text; }

  document.addEventListener('submit', function (e) {
    var form = e.target; if (!form || (form.method || '').toLowerCase() !== 'post') return;
    var submitter = e.submitter;
    var files = Array.prototype.some.call(form.querySelectorAll('input[type=file]'), function (i) { return i.files && i.files.length; });
    if (!files) { // plain save: show a spinner on the button and stop double clicks
      if (submitter && submitter.classList) { submitter.classList.add('loading'); setTimeout(function () { submitter.disabled = true; }, 0); }
      return;
    }
    e.preventDefault();
    var hasVideo = Array.prototype.some.call(form.querySelectorAll('input[type=file][name=video]'), function (i) { return i.files && i.files.length; });
    showOverlay(hasVideo ? 'Uploading your video…' : 'Uploading your photo…', 'Please keep this page open until it finishes.');
    var xhr = new XMLHttpRequest();
    xhr.open('POST', form.getAttribute('action') || location.href);
    xhr.setRequestHeader('X-Requested-With', 'nanofab-admin');
    xhr.upload.onprogress = function (ev) {
      if (!ev.lengthComputable) return;
      var p = Math.round(ev.loaded / ev.total * 100);
      if (p >= 100) { overlay.querySelector('.u-title').textContent = 'Processing…'; progress(100, 'Upload complete. Getting it ready for your website…'); }
      else progress(p, p + '%  ·  ' + mb(ev.loaded) + ' of ' + mb(ev.total));
    };
    xhr.onload = function () {
      var r = null; try { r = JSON.parse(xhr.responseText); } catch (x) {}
      if (xhr.status === 200 && r && r.redirect) { overlay.querySelector('.u-title').textContent = 'Done'; location.href = r.redirect; }
      else { hideOverlay(); alert('The upload did not finish (error ' + xhr.status + '). Please try again, or use a smaller file.'); }
    };
    xhr.onerror = function () { hideOverlay(); alert('The upload was interrupted. Please check your connection and try again.'); };
    xhr.timeout = 15 * 60 * 1000; xhr.ontimeout = xhr.onerror;
    var data = typeof FormData === 'function' && submitter ? new FormData(form, submitter) : new FormData(form);
    xhr.send(data);
  });
  window.addEventListener('pageshow', function () { hideOverlay(); document.querySelectorAll('button.loading').forEach(function (b) { b.classList.remove('loading'); b.disabled = false; }); });
})();
