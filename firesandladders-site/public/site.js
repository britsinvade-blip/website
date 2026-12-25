// Embers, looping clips, the board switcher, the chance deck and the wheel. Every feature works from plain HTML without it.
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, still = reduce;

  /* Clips play only while on screen */
  var clips = $$('video[data-loop]');
  function play(v) { if (!still && v.dataset.seen === '1') { v.preload = 'auto'; var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.dataset.seen = e.isIntersecting ? '1' : '0'; play(e.target); }); }, { threshold: .25 });
    clips.forEach(function (v) { io.observe(v); });
  }

  /* Embers over the hero painting */
  var cv = $('#embers'), run = false;
  if (cv) {
    var c = cv.getContext('2d'), w, h, bits = [], last = 0, seen = true;
    var size = function () { var d = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); };
    var spark = function (any) { return { x: Math.random() * w * 1.1 - w * .1, y: any ? Math.random() * h : h + 10, r: .8 + Math.random() * 2.4, v: 18 + Math.random() * 55, s: Math.random() * 6.3, l: .4 + Math.random() * .6 }; };
    var draw = function (t) {
      if (!run) return;
      var dt = Math.min((t - last) / 1000, .05); last = t;
      c.clearRect(0, 0, w, h); c.globalCompositeOperation = 'lighter';
      bits.forEach(function (b, i) {
        b.y -= b.v * dt; b.x += (Math.sin(t / 900 + b.s) * 14 + 9) * dt;
        if (b.y < -10) bits[i] = b = spark();
        var a = b.l * Math.min(1, b.y / (h * .5)) * (.65 + .35 * Math.sin(t / 130 + b.s));
        c.fillStyle = 'rgba(255,' + (120 + b.s * 14 | 0) + ',40,' + Math.max(0, a * .22) + ')'; c.beginPath(); c.arc(b.x, b.y, b.r * 3.4, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,214,120,' + Math.max(0, a) + ')'; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill();
      });
      requestAnimationFrame(draw);
    };
    var go = function () { var on = seen && !still && !document.hidden; if (on && !run) { run = true; last = performance.now(); requestAnimationFrame(draw); } else if (!on) run = false; };
    size(); for (var i = 0; i < (w < 700 ? 32 : 75); i++) bits.push(spark(true));
    addEventListener('resize', size); document.addEventListener('visibilitychange', go);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; go(); }).observe(cv); else go();
    cv.go = go;
  }
  var mb = $('#motion');
  if (mb) {
    var label = function () { mb.textContent = still ? 'Play animations' : 'Pause animations'; };
    if (reduce) mb.hidden = true; else mb.hidden = false;
    label();
    mb.onclick = function () { still = !still; document.body.classList.toggle('still', still); label(); clips.forEach(play); if (cv) cv.go(); };
  }

  /* Download bar on phones, once the first button has scrolled away */
  var bar = $('.bar'), first = $('main .btn');
  if (bar && first && 'IntersectionObserver' in window) {
    // Out of the way while a button is already on screen, and during the web game and board picker
    var past = false, near = [], paint = function () { bar.classList.toggle('on', past && !near.length); };
    new IntersectionObserver(function (e) { past = !e[0].isIntersecting && e[0].boundingClientRect.top < 0; paint(); }).observe(first);
    var no = new IntersectionObserver(function (es) { es.forEach(function (e) { near = near.filter(function (x) { return x !== e.target; }); if (e.isIntersecting) near.push(e.target); }); paint(); }, { threshold: .3 });
    $$('.demo, .worlds, .last').forEach(function (x) { no.observe(x); });
  }

  /* Boards */
  var tabs = $$('.tabs [role=tab]');
  function show(t, focus) {
    tabs.forEach(function (b) { var on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    var id = t.dataset.board;
    $$('.worlds .bg').forEach(function (b) { var on = b.dataset.board === id, im = $('img[data-src]', b); if (on && im) { im.src = '/images/scenes/' + id + (innerWidth <= 760 ? '-tall' : '-1920') + '.webp'; im.removeAttribute('data-src'); } b.classList.toggle('on', on); });
    $('#w-name').textContent = t.dataset.name; $('#w-text').textContent = t.dataset.text;
    var ph = $('#w-phone'); ph.src = '/images/boards/' + id + '.webp'; ph.alt = 'A game in progress on the ' + t.dataset.name + ' board';
    if (focus) t.focus();
    t.parentNode.scrollTo({ left: t.offsetLeft - 60, behavior: still ? 'auto' : 'smooth' });
  }
  tabs.forEach(function (t, i) {
    t.onclick = function () { show(t); };
    t.onkeydown = function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length], true); } };
  });

  /* Chance deck: every card once before any repeats, like the game's own deck */
  var data = $('#deck-data'), draw1 = $('#draw');
  if (data && draw1) {
    var cards = JSON.parse(data.textContent), left = [], card = $('.card'), next;
    var pull = function () { if (!left.length) left = cards.slice().sort(function () { return Math.random() - .5; }); var n = left.pop(); new Image().src = '/images/cards/' + n[0] + '.webp'; return n; };
    if ('IntersectionObserver' in window) { var pre = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { next = pull(); pre.disconnect(); } }); pre.observe(card); }
    draw1.onclick = function () {
      var n = next || pull(); next = pull();
      $('img', card).src = '/images/cards/' + n[0] + '.webp'; $('h3', card).textContent = n[1]; $('p', card).textContent = n[2];
      card.classList.remove('deal'); void card.offsetWidth; card.classList.add('deal');
      draw1.textContent = 'Draw another';
    };
  }

  /* Callout Wheel */
  var sb = $('#spin');
  if (sb) {
    var face = $('.wheel .spin'), prizes = $$('.wheel [data-prize]'), angle = 0, out = $('#prize'), lastP = -1;
    sb.onclick = function () {
      var i; do { i = Math.floor(Math.random() * prizes.length); } while (i === lastP); lastP = i;
      var seg = 360 / prizes.length, want = 360 - i * seg - seg / 2 + (Math.random() - .5) * seg * .6;
      angle += 360 * 5 + ((want - angle % 360) + 360) % 360;
      face.style.transform = 'rotate(' + angle + 'deg)'; sb.disabled = true; out.textContent = 'Round it goes...';
      setTimeout(function () { sb.disabled = false; out.textContent = prizes[i].dataset.prize; }, reduce ? 60 : 4700);
    };
  }
})();
