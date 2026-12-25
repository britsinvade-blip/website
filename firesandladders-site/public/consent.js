// Google Analytics loads only after the visitor accepts. The choice is kept in localStorage.
(function () {
  var ID = 'G-S1FFNJK5J7', KEY = 'analytics-consent', loaded = false;
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadAnalytics() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    // Own cookie domain, so this choice stays separate from the main website's.
    gtag('config', ID, { cookie_domain: location.hostname });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }

  function clearCookies() {
    document.cookie.split('; ').forEach(function (c) {
      var name = c.split('=')[0];
      if (name.indexOf('_ga') === 0) document.cookie = name + '=; Max-Age=0; path=/; domain=' + location.hostname;
    });
  }

  window.track = function (where) {
    if (loaded) gtag('event', 'app_store_click', { app_name: 'Fires & Ladders', location: where });
  };

  window.trackEvent = function (name, params) { if (loaded) gtag('event', name, params); };

  document.addEventListener('DOMContentLoaded', function () {
    var bar = document.getElementById('consent');
    if (!read()) bar.hidden = false;
    document.getElementById('consent-yes').onclick = function () { save('yes'); bar.hidden = true; loadAnalytics(); };
    document.getElementById('consent-no').onclick = function () {
      save('no'); bar.hidden = true;
      if (loaded || document.cookie.indexOf('_ga') !== -1) {
        window['ga-disable-' + ID] = true;
        clearCookies();
      }
      loaded = false;
    };
    document.getElementById('consent-open').onclick = function () { bar.hidden = false; };
  });

  if (read() === 'yes') loadAnalytics();
})();
