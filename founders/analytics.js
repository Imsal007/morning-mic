/* Founder Rehearsal: analytics with consent. Public pages only; never add this file to the member room (app/).
   Nothing is requested from Google Analytics or Microsoft Clarity unless the visitor presses Accept. */
(function () {
  'use strict';
  if (/\/app(\/|$)/.test(location.pathname)) return;
  var ID = 'G-EEWT6MLNNY', CLARITY = 'zjxc817b0y', KEY = 'fr-analytics-2', OLD_KEY = 'fr-analytics', SIX_MONTHS = 183 * 864e5;
  var live = /(^|\.)founderrehearsal\.com$/.test(location.hostname); // never send test visits
  var loaded = false, banner = null;

  function stored(key) {
    try { var v = JSON.parse(localStorage.getItem(key)); if (v && Date.now() - v.at < SIX_MONTHS) return v.choice; } catch (e) {}
    return null;
  }
  // Adding Clarity changed what people are agreeing to: an earlier "yes" is asked again, an earlier "no" still counts.
  function read() { return stored(KEY) || (stored(OLD_KEY) === 'denied' ? 'denied' : null); }

  function loadClarity() {
    // mask everything from the first moment, whatever the project settings say
    document.body.setAttribute('data-clarity-mask', 'True');
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    if (!live) return;
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.clarity.ms/tag/' + CLARITY;
    document.head.appendChild(s);
  }
  function save(choice) { try { localStorage.setItem(KEY, JSON.stringify({ choice: choice, at: Date.now() })); } catch (e) {} }

  function load() {
    window['ga-disable-' + ID] = false;
    if (loaded) return;
    loaded = true;
    loadClarity();
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('js', new Date());
    window.gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 60 * 60 * 24 * 60 });
    if (!live) return;
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }
  function removeCookies() {
    var hosts = ['', location.hostname, '.' + location.hostname.replace(/^www\./, '')];
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^(_ga|_cl[cs]k)/.test(name)) return;
      hosts.forEach(function (h) { document.cookie = name + '=; Max-Age=0; path=/' + (h ? '; domain=' + h : ''); });
    });
  }
  function choose(choice) {
    var before = read();
    save(choice); close();
    if (choice === 'granted') { load(); return; }
    window['ga-disable-' + ID] = true;
    if (loaded && window.clarity) { window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' }); window.clarity('consent', false); }
    removeCookies();
    if (before === 'granted' && loaded) location.reload(); // start clean, without either script
  }

  // events carry a name only: never pass anything a person typed
  window.frTrack = function (name) { if (loaded && read() === 'granted') window.gtag('event', name); };

  function close() { if (banner) { banner.remove(); banner = null; } }
  function privacyHref() {
    var a = document.querySelector('footer a[href$="cookies/"]');
    return a ? a.getAttribute('href') : '/cookies/';
  }
  function open() {
    if (banner) return;
    banner = document.createElement('section');
    banner.className = 'consent'; banner.setAttribute('aria-label', 'Analytics choice');
    var p = document.createElement('p');
    p.textContent = 'May we use Google Analytics and Microsoft Clarity to see which pages help visitors? Clarity replays clicks and scrolling, with page text and typing masked. Both load only if you accept, never in the member room. ';
    var link = document.createElement('a'); link.href = privacyHref(); link.textContent = 'Cookie details';
    p.appendChild(link);
    var row = document.createElement('div');
    [['Accept', 'granted'], ['Reject', 'denied']].forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-ghost btn-sm'; b.textContent = o[0];
      b.addEventListener('click', function () { choose(o[1]); });
      row.appendChild(b);
    });
    banner.appendChild(p); banner.appendChild(row);
    document.body.appendChild(banner);
  }

  var style = document.createElement('style');
  style.textContent = '.consent{position:fixed;left:16px;right:16px;bottom:16px;z-index:60;max-width:560px;margin:0 auto;padding:16px 18px;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:14px;box-shadow:0 24px 60px -20px rgba(0,0,0,.85);display:grid;gap:12px;font-size:14.5px;line-height:1.55}.consent p{margin:0}.consent a{color:var(--accent)}.consent div{display:grid;grid-template-columns:1fr 1fr;gap:10px}.consent .btn{width:100%;border-color:var(--muted)}@media (max-width:560px){.consent{left:10px;right:10px;bottom:10px;padding:12px 14px;gap:8px;font-size:12.5px;line-height:1.45}.consent .btn{min-height:40px;padding-top:8px;padding-bottom:8px}}.footer-btn{all:unset;cursor:pointer}.footer-btn:hover{color:var(--ink)}.footer-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}';
  document.head.appendChild(style);

  var slot = document.querySelector('footer [data-cookie-slot]');
  var nav = slot || document.querySelector('footer nav');
  if (nav) {
    var again = document.createElement('button'); again.type = 'button'; again.className = 'footer-btn'; again.textContent = 'Cookie settings';
    again.addEventListener('click', function () { open(); banner.querySelector('button').focus(); });
    if (slot) { var li = document.createElement('li'); li.appendChild(again); slot.appendChild(li); } else { nav.appendChild(again); }
  }

  var choice = read();
  if (choice === 'granted') load();
  else if (choice !== 'denied') open();
})();
