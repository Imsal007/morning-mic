/* Founder Rehearsal: video studio.
   Records a speech video in the browser, with a styled frame and an optional Founder Rehearsal mark.
   Nothing is uploaded. The video stays on the member's device until they download or share it. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var SIZES = { '9:16': [720, 1280], '1:1': [960, 960], '16:9': [1280, 720] };
  var MAX_SECS = 180;
  var cam = null, stream = null, canvas, ctx, raf = 0, rec = null, chunks = [], blob = null, ext = 'webm', t0 = 0, tick = 0, previewUrl = null;
  var ready = false;

  function opts() {
    return {
      style: $('stStyle').value, size: $('stSize').value, name: $('stName').value.trim(), title: $('stTitle').value.trim(),
      logo: $('stLogo').checked
    };
  }

  /* ---------- drawing ---------- */
  function roundRect(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function background(c, w, h, style) {
    var g;
    if (style === 'podcast') { g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0A0F14'); g.addColorStop(1, '#16303A'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(69,189,179,.10)'; c.beginPath(); c.arc(w * .85, h * .15, Math.min(w, h) * .35, 0, 6.3); c.fill(); }
    else if (style === 'sunrise') { g = c.createLinearGradient(0, h, 0, 0); g.addColorStop(0, '#2B1B2E'); g.addColorStop(.6, '#6B3A3A'); g.addColorStop(1, '#C98A5B'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    else if (style === 'stage') { c.fillStyle = '#05080B'; c.fillRect(0, 0, w, h); g = c.createRadialGradient(w / 2, 0, 10, w / 2, h * .5, h * .9); g.addColorStop(0, 'rgba(69,189,179,.35)'); g.addColorStop(1, 'rgba(69,189,179,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    else { c.fillStyle = '#0A0F14'; c.fillRect(0, 0, w, h); }
  }
  function mark(c, w, h) {
    var s = Math.round(Math.min(w, h) * .055), x = Math.round(w * .04), y = Math.round(h * .035);
    c.save(); c.globalAlpha = .95;
    c.fillStyle = '#131C25'; roundRect(c, x, y, s, s, s * .22); c.fill();
    c.fillStyle = 'rgba(69,189,179,.35)'; c.beginPath(); c.moveTo(x + s * .41, y + s * .14); c.lineTo(x + s * .59, y + s * .14); c.lineTo(x + s * .81, y + s * .78); c.lineTo(x + s * .19, y + s * .78); c.closePath(); c.fill();
    c.fillStyle = '#45BDB3'; c.beginPath(); c.arc(x + s * .5, y + s * .47, s * .1, 0, 6.3); c.fill();
    c.beginPath(); c.moveTo(x + s * .34, y + s * .78); c.lineTo(x + s * .34, y + s * .72); c.arc(x + s * .5, y + s * .72, s * .16, Math.PI, 0); c.lineTo(x + s * .66, y + s * .78); c.closePath(); c.fill();
    c.font = '800 ' + Math.round(s * .46) + 'px "Bricolage Grotesque", "Segoe UI", sans-serif'; c.fillStyle = '#EEF2F5'; c.textBaseline = 'middle';
    c.fillText('Founder Rehearsal', x + s * 1.25, y + s * .52);
    c.restore();
  }
  function draw() {
    var o = opts(), d = SIZES[o.size], w = d[0], h = d[1];
    if (canvas.width !== w) { canvas.width = w; canvas.height = h; }
    background(ctx, w, h, o.style);
    var pad = Math.round(Math.min(w, h) * .06), top = o.logo ? Math.round(h * .12) : pad, bottom = (o.name || o.title) ? Math.round(h * .16) : pad;
    var fx = pad, fy = top, fw = w - pad * 2, fh = h - top - bottom;
    if (cam && cam.videoWidth) {
      ctx.save(); roundRect(ctx, fx, fy, fw, fh, Math.round(pad * .6)); ctx.clip();
      var vr = cam.videoWidth / cam.videoHeight, fr = fw / fh, sw, sh, sx, sy;
      if (vr > fr) { sh = cam.videoHeight; sw = sh * fr; sx = (cam.videoWidth - sw) / 2; sy = 0; } else { sw = cam.videoWidth; sh = sw / fr; sx = 0; sy = (cam.videoHeight - sh) / 2; }
      ctx.translate(fx + fw, fy); ctx.scale(-1, 1); // mirror, like a mirror, so it feels natural
      ctx.drawImage(cam, sx, sy, sw, sh, 0, 0, fw, fh);
      ctx.restore();
    }
    ctx.save(); ctx.strokeStyle = 'rgba(69,189,179,.55)'; ctx.lineWidth = 3; roundRect(ctx, fx, fy, fw, fh, Math.round(pad * .6)); ctx.stroke(); ctx.restore();
    if (o.name || o.title) {
      var fs = Math.round(Math.min(w, h) * .05);
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      ctx.font = '800 ' + fs + 'px "Bricolage Grotesque", "Segoe UI", sans-serif'; ctx.fillStyle = '#EEF2F5';
      ctx.fillText(o.name, pad, h - bottom + fs * 1.45, fw);
      ctx.font = '600 ' + Math.round(fs * .62) + 'px "Instrument Sans", "Segoe UI", sans-serif'; ctx.fillStyle = '#45BDB3';
      ctx.fillText(o.title, pad, h - bottom + fs * 2.3, fw);
    }
    if (o.logo) mark(ctx, w, h);
    raf = requestAnimationFrame(draw);
  }

  /* ---------- camera ---------- */
  function say(kind, text) { var m = $('stMsg'); m.className = 'msg' + (kind ? ' ' + kind : ''); m.textContent = text || ''; }
  function startCamera() {
    if (stream) return Promise.resolve();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      say('err', 'This browser cannot record video here. Try Chrome, Edge or Safari on a phone or computer.'); return Promise.reject();
    }
    say('', 'Asking for your camera and microphone…');
    var wide = $('stSize').value === '16:9';
    return navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: wide ? 1280 : 720 }, height: { ideal: wide ? 720 : 1280 } }, audio: { echoCancellation: true, noiseSuppression: true } })
      .then(function (s) {
        stream = s; cam.srcObject = s; return cam.play();
      }).then(function () { say(''); $('stRec').disabled = false; if (!raf) draw(); })
      .catch(function () { say('err', 'We could not reach your camera or microphone. Allow them in your browser, then try again.'); throw 0; });
  }
  function stopCamera() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
    $('stRec').disabled = true;
  }

  /* ---------- recording ---------- */
  function pickType() {
    var list = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    for (var i = 0; i < list.length; i++) if (MediaRecorder.isTypeSupported(list[i])) return list[i];
    return '';
  }
  function startRec() {
    if (!stream) return;
    var type = pickType(), out = canvas.captureStream(30);
    stream.getAudioTracks().forEach(function (t) { out.addTrack(t); });
    chunks = []; blob = null;
    try { rec = new MediaRecorder(out, type ? { mimeType: type, videoBitsPerSecond: 2500000 } : { videoBitsPerSecond: 2500000 }); } catch (e) { say('err', 'Recording did not start on this device.'); return; }
    ext = /mp4/.test(rec.mimeType) ? 'mp4' : 'webm';
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = function () {
      clearInterval(tick);
      blob = new Blob(chunks, { type: rec.mimeType || 'video/webm' });
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = URL.createObjectURL(blob);
      $('stPlayback').src = previewUrl; $('stReview').hidden = false; $('stLive').hidden = true;
      $('stNote').textContent = ext === 'webm' ? 'This device saves video as WebM. Some apps (Instagram, WhatsApp) prefer MP4. On a phone, Chrome and Safari usually give you MP4.' : '';
      $('stRec').setAttribute('aria-pressed', 'false'); $('stRecLabel').textContent = 'Record'; $('stSetup').hidden = false;
    };
    rec.start(1000); t0 = Date.now();
    $('stRec').setAttribute('aria-pressed', 'true'); $('stRecLabel').textContent = 'Stop'; $('stReview').hidden = true; $('stSetup').hidden = true;
    tick = setInterval(function () {
      var s = (Date.now() - t0) / 1000; $('stTime').textContent = Math.floor(s / 60) + ':' + ('0' + Math.floor(s % 60)).slice(-2);
      if (s >= MAX_SECS) stopRec();
    }, 250);
  }
  function stopRec() { if (rec && rec.state !== 'inactive') rec.stop(); }

  /* ---------- after recording ---------- */
  function fileName() { return 'founder-rehearsal-' + new Date().toISOString().slice(0, 10) + '.' + ext; }
  function discard() {
    blob = null; if (previewUrl) { URL.revokeObjectURL(previewUrl); previewUrl = null; }
    $('stPlayback').removeAttribute('src'); $('stReview').hidden = true; $('stTime').textContent = '0:00'; say('ok', 'Deleted. Nothing was saved anywhere.');
  }
  function download() {
    if (!blob) return; var a = document.createElement('a'); a.href = previewUrl; a.download = fileName(); document.body.appendChild(a); a.click(); a.remove();
  }
  function share() {
    if (!blob) return;
    var f = new File([blob], fileName(), { type: blob.type });
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      navigator.share({ files: [f], title: 'My speech', text: 'Practised with Founder Rehearsal: founderrehearsal.com' }).catch(function () {});
    } else { download(); say('ok', 'Sharing from this browser is not available, so the video was downloaded. Post it from your phone or computer.'); }
  }

  /* ---------- wiring ---------- */
  function init() {
    if (ready) return; ready = true;
    cam = document.createElement('video'); cam.muted = true; cam.playsInline = true;
    canvas = $('stCanvas'); ctx = canvas.getContext('2d');
    $('stRec').addEventListener('click', function () { if (rec && rec.state === 'recording') stopRec(); else startRec(); });
    $('stDelete').addEventListener('click', discard);
    $('stDownload').addEventListener('click', download);
    $('stShare').addEventListener('click', share);
    $('stScript').addEventListener('input', function () { $('stPrompt').textContent = this.value; $('stPrompt').hidden = !this.value.trim(); });
    $('stSize').addEventListener('change', function () { if (!rec || rec.state !== 'recording') { canvas.width = SIZES[this.value][0]; } });
    canvas.width = SIZES['9:16'][0]; canvas.height = SIZES['9:16'][1];
    ctx.fillStyle = '#0A0F14'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  window.FRStudio = {
    open: function () { init(); return startCamera().catch(function () {}); },
    close: function () { stopRec(); stopCamera(); },
    _state: function () { return { type: rec && rec.mimeType, size: blob && blob.size, ext: ext }; }
  };
})();
