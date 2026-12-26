// The Android test: the sign-up form on /android and each tester's own page, /tester.
// Both call the functions in the FiresAndLadders repo (firebase/functions/src/beta.ts).
(function () {
  var local = location.hostname === 'localhost';
  var API = local ? 'http://localhost:5001/demo-fires/europe-west1/' : 'https://europe-west1-fire-and-ladders-app.cloudfunctions.net/';
  var $ = function (id) { return document.getElementById(id); };
  var MESSAGES = {
    'bad-email': 'Please enter a valid email address.',
    'bad-name': 'Please enter just your first name.',
    'bad-device': 'Please enter a shorter device name, like Pixel 8.',
    'bad-feedback': 'Please write something first, up to 2,000 characters.',
    'consent': 'Please tick the box, so we know you’re 18 or over and happy for us to email you.',
    'closed': 'Sign-ups are closed at the moment. Thank you for offering to help.',
    'too-many-requests': 'That’s a lot of tries. Please wait an hour and try again.',
    'no-tester': 'This link no longer works. You may have already left the test.',
  };

  function call(name, data) {
    return fetch(API + name, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: data }) })
      .then(function (r) { return r.json(); })
      .then(function (body) {
        if (body.error) throw Object.assign(new Error('refused'), { reason: (body.error.details && body.error.details.reason) || body.error.message });
        return body.result;
      });
  }
  function show(box, error) {
    box.textContent = MESSAGES[error.reason] || 'Sorry, something went wrong. Please try again, or email hello@tayloriellos.co.uk.';
    box.hidden = false;
  }
  // Runs a call for a button: off while it works, and any problem shown in `box`.
  function run(button, box, name, data, done) {
    var label = button.textContent;
    box.hidden = true; button.disabled = true; button.textContent = 'One moment…';
    call(name, data).then(done).catch(function (e) { show(box, e); }).then(function () { button.disabled = false; button.textContent = label; });
  }

  /* Signing up */
  var form = $('join-form');
  if (form) {
    var email = $('join-email');
    email.addEventListener('blur', function () {
      var domain = (email.value.split('@')[1] || '').trim().toLowerCase();
      $('join-email-note').hidden = domain.indexOf('.') < 0 || domain === 'gmail.com' || domain === 'googlemail.com';
    });
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var q = new URLSearchParams(location.search);
      var data = {
        name: $('join-name').value, email: email.value, device: $('join-device').value, consent: $('join-consent').checked,
        website: $('join-website').value, source: q.get('utm_source') || q.get('src') || null,
      };
      var wrong = !data.name.trim() ? 'bad-name' : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email.trim()) ? 'bad-email' : !data.consent ? 'consent' : null;
      if (wrong) return show($('join-error'), { reason: wrong });
      run($('join-submit'), $('join-error'), 'betaJoin', data, function (result) {
        trackEvent('android_tester_signup', {});
        $('join-sent-to').textContent = data.email.trim();
        $(result.automatic ? 'join-next-auto' : 'join-next-hand').hidden = false;
        form.hidden = true;
        $('join-sent').hidden = false;
        $('join-sent').focus();
      });
    });
  }

  /* A tester's own page. The key was after the # (the page's first script moved it out of the address). */
  if ($('tester')) {
    var token = sessionStorage.getItem('tester');
    var day = function (ms) { return new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }); };
    var draw = function (t) {
      $('t-loading').hidden = true;
      $('tester').hidden = false;
      $('t-name').textContent = t.name.split(' ')[0];
      $('t-email').textContent = t.email;
      $('t-out').hidden = Boolean(t.joinedAt);
      $('t-in').hidden = !t.joinedAt;
      $('t-group').hidden = !t.groupUrl;
      if (t.groupUrl) $('t-group-link').href = t.groupUrl;
      $('t-links').hidden = !t.invited;
      if (t.joinedAt) {
        var n = Math.floor((Date.now() - t.joinedAt) / 864e5) + 1;
        $('t-day').textContent = n > t.daysNeeded ? 'You’ve done all ' + t.daysNeeded + ' days. Thank you!' : 'Day ' + n + ' of ' + t.daysNeeded;
        $('t-until').textContent = n > t.daysNeeded ? 'Please stay signed up until the game is released if you can.' : 'Please stay signed up until at least ' + day(t.joinedAt + t.daysNeeded * 864e5) + '.';
        $('t-bar').style.width = Math.min(100, n / t.daysNeeded * 100) + '%';
      }
    };
    var gone = function (text) { $('t-loading').hidden = true; $('tester').hidden = true; $('t-gone').hidden = false; $('t-gone-text').textContent = text; };
    if (!token) gone('Open this page from the link in one of our emails. Not signed up yet? You can do that below.');
    else call('betaTester', { token: token, action: 'get' }).then(draw).catch(function (e) { gone(MESSAGES[e.reason] || 'We couldn’t load your page. Please check your connection and try the link again.'); });

    $('t-joined').onclick = function () { run(this, $('t-error'), 'betaTester', { token: token, action: 'joined' }, draw); };
    $('t-feedback').addEventListener('submit', function (event) {
      event.preventDefault();
      if (!$('t-text').value.trim()) return show($('t-feedback-error'), { reason: 'bad-feedback' });
      $('t-thanks').hidden = true;
      run($('t-send'), $('t-feedback-error'), 'betaTester', { token: token, action: 'feedback', text: $('t-text').value }, function () { $('t-text').value = ''; $('t-thanks').hidden = false; });
    });
    $('t-leave').onclick = function () {
      if (!confirm('Leave the test? We’ll delete your details straight away.')) return;
      run(this, $('t-leave-error'), 'betaTester', { token: token, action: 'leave' }, function () {
        sessionStorage.removeItem('tester');
        gone('You’ve left the test and we’ve deleted your details. To finish, uninstall the game and choose “Leave the programme” on its Google Play testing page. Thank you for helping.');
      });
    };
  }
})();
