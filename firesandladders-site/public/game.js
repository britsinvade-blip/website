// The browser taster: squares 51 to 100 of a Fires and Ladders board, you against Robo.
(function () {
  var svg = document.getElementById('board'); if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg', FROM = 51, S = 100;
  var LADDERS = { 54: 75, 62: 83, 72: 90 }, FIRES = { 70: 53, 93: 74, 96: 77 }, CHANCE = [57, 65, 80, 86, 98];
  var CARDS = [
    ['tailwind', 'Tailwind!', 'Move forward 8 spaces.', 8], ['promotion', 'Promotion!', 'Move up a whole floor: 10 spaces.', 10],
    ['freeRollAgain', 'Lucky Break!', 'Roll again straight away.', 'again'], ['fireproofSuit', 'Fireproof Suit!', 'The next fire can’t touch you.', 'suit'],
    ['firePole', 'Fire Pole!', 'Whoosh! Go back 6 spaces.', -6], ['goBack10', 'Wrong Turn!', 'Move back 10 spaces.', -10], ['catInTree', 'Cat in a Tree!', 'The crowd cheers. Roll again!', 'again']
  ];
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var roll = document.getElementById('roll'), say = document.getElementById('say'), cube = document.querySelector('.cube'), over = document.getElementById('over'), pop = document.getElementById('pop'), conf = document.getElementById('confetti');
  var turnX = -20, turnY = 25, busy = false, started = false, you, robo, run = 0;

  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; }
  function at(n) { var r = Math.floor((n - 1) / 10), c = (n - 1) % 10; if (r % 2) c = 9 - c; return { x: c * S + 50, y: (9 - r) * S + 50 }; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, reduce ? Math.min(ms, 350) : ms); }); }
  function hosePt(a, b, t) { var an = Math.atan2(b.y - a.y, b.x - a.x), e = Math.sin(t * Math.PI), o = Math.sin(t * Math.PI * 2.5) * 30 * e; return { x: a.x + (b.x - a.x) * t - Math.sin(an) * o, y: a.y + (b.y - a.y) * t + Math.cos(an) * o }; }

  /* Draw the board the way the app does: cream tiles, brass ladders, red hoses */
  for (var n = FROM; n <= 100; n++) {
    var p = at(n), alt = (p.x / S + p.y / S | 0) % 2, k = n === 100 ? 'sq-exit' : CHANCE.indexOf(n) >= 0 ? 'sq-chance' : FIRES[n] ? 'sq-fire' : 't' + alt;
    el('rect', { x: p.x - 49, y: p.y - 49, width: 98, height: 98, rx: 7, 'class': k });
    if (n === 100) el('text', { x: p.x, y: p.y + 10, 'class': 'exit-t' }).textContent = 'EXIT'; else el('text', { x: p.x - 42, y: p.y - 27, 'class': 'num' }).textContent = n;
    if (k === 'sq-chance') { el('circle', { cx: p.x, cy: p.y + 6, r: 25, fill: '#0d7c7c', stroke: '#0a5054', 'stroke-width': 4 }); el('text', { x: p.x, y: p.y + 19, 'text-anchor': 'middle', style: 'font:900 36px var(--display);fill:#fff' }).textContent = '?'; }
  }
  Object.keys(FIRES).forEach(function (f) {
    var a = at(+f), b = at(FIRES[f]), d = ''; for (var i = 0; i <= 40; i++) { var q = hosePt(a, b, i / 40); d += (i ? 'L' : 'M') + q.x.toFixed(1) + ' ' + q.y.toFixed(1); }
    [['#3b0d06', 24], ['#c9301c', 17], ['#ee6a4c', 5]].forEach(function (s) { el('path', { d: d, fill: 'none', stroke: s[0], 'stroke-width': s[1], 'stroke-linecap': 'round' }); });
    el('circle', { cx: b.x, cy: b.y, r: 13, fill: '#e8a842', stroke: '#3b1c06', 'stroke-width': 4 });
  });
  Object.keys(LADDERS).forEach(function (l) {
    var a = at(+l), b = at(LADDERS[l]), len = Math.hypot(b.x - a.x, b.y - a.y), g = el('g', { transform: 'translate(' + a.x + ' ' + a.y + ') rotate(' + Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + ')' });
    [['#3b1c06', 16], ['#edb344', 9]].forEach(function (s) {
      for (var x = 16; x < len - 6; x += 25) el('path', { d: 'M' + x + ' -17V17', stroke: s[0], 'stroke-width': s[1] - 1 }, g);
      el('path', { d: 'M-8 -18H' + (len + 8) + 'M-8 18H' + (len + 8), stroke: s[0], 'stroke-width': s[1], 'stroke-linecap': 'round' }, g);
    });
  });
  Object.keys(FIRES).forEach(function (f) {
    var a = at(+f), g = el('g', { 'class': 'flame' }), T = 'translate(' + a.x + ' ' + (a.y + 40) + ') scale(';
    [['#d9361a', 1], ['#ff8a22', .72], ['#ffe07a', .42]].forEach(function (s) { el('path', { d: 'M0 0C-40 0-40-38-20-56C-20-42-10-40-8-46C-14-70 4-84 8-98C10-78 38-60 34-28C32-8 18 0 0 0Z', fill: s[0], transform: T + s[1] + ')' }, g); });
  });

  function piece(src, dx) {
    var g = el('g', {}); el('ellipse', { cx: 0, cy: 34, rx: 27, ry: 9, fill: '#3b1c06', opacity: .35 }, g);
    var im = el('image', { href: src, x: -40, y: -56, width: 80, height: 92, preserveAspectRatio: 'xMidYMax meet' }, g);
    return { g: g, im: im, dx: dx, sq: FROM, suit: false, put: function (q, lift) { this.g.setAttribute('transform', 'translate(' + (q.x + this.dx) + ' ' + (q.y - (lift || 0)) + ')'); } };
  }
  function tween(ms, f) { return new Promise(function (r) { if (reduce) { f(1); return r(); } var t0; function s(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / ms); f(k); k < 1 ? requestAnimationFrame(s) : r(); } requestAnimationFrame(s); }); }
  function hop(p, to) { var a = at(p.sq), b = at(to); p.sq = to; return tween(190, function (k) { p.put({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }, Math.sin(k * Math.PI) * 26); }); }
  async function walk(p, steps) { for (var i = 0, d = steps < 0 ? -1 : 1; i < Math.abs(steps); i++) { if (d > 0 && p.sq === 100) d = -1; if (d < 0 && p.sq === FROM) break; await hop(p, p.sq + d); } }
  async function ride(p, to, hose) { var a = at(p.sq), b = at(to); await tween(1000, function (k) { var e = k * k * (3 - 2 * k); p.put(hose ? hosePt(a, b, e) : { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e }); }); p.sq = to; }

  function face(v) { var f = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] }[v]; turnX = Math.ceil((turnX + 360) / 360) * 360 + f[0]; turnY = Math.ceil((turnY + 720) / 360) * 360 + f[1]; cube.style.transform = 'rotateX(' + turnX + 'deg) rotateY(' + turnY + 'deg)'; }
  function who(p, a, b) { return p === you ? a : b; }

  async function land(p) {
    if (p.sq === 100) return;
    if (LADDERS[p.sq]) { say.textContent = who(p, 'Ladder! Up you go to ', 'Robo found a ladder, up to ') + LADDERS[p.sq] + '.'; await wait(500); await ride(p, LADDERS[p.sq]); }
    else if (FIRES[p.sq]) {
      if (p.suit) { p.suit = false; say.textContent = who(p, 'Fire! But your fireproof suit saves you.', 'Fire! But Robo’s suit holds.'); await wait(1100); }
      else { say.textContent = who(p, 'Fire! Slide down the hose to ', 'Robo hits a fire and slides to ') + FIRES[p.sq] + '.'; await wait(500); await ride(p, FIRES[p.sq], true); }
    }
  }
  async function turn(p, mine) {
    var v = 1 + Math.floor(Math.random() * 6); face(v); say.textContent = who(p, 'Rolling...', 'Robo is rolling...'); await wait(1080); if (mine !== run) return;
    say.textContent = who(p, 'You rolled a ', 'Robo rolled a ') + v + (p.sq + v > 100 ? '. Too high: bounce back!' : '.'); await walk(p, v); await wait(200);
    var again = false;
    if (CHANCE.indexOf(p.sq) >= 0) {
      var c = CARDS[Math.floor(Math.random() * CARDS.length)];
      pop.innerHTML = '<img src="/images/cards/' + c[0] + '.webp" width="520" height="344" alt=""><strong></strong><span></span>'; pop.children[1].textContent = c[1]; pop.children[2].textContent = c[2]; pop.hidden = false;
      say.textContent = who(p, 'You draw: ', 'Robo draws: ') + c[1] + ' ' + c[2]; await new Promise(function (r) { setTimeout(r, 2300); }); pop.hidden = true; if (mine !== run) return;
      if (typeof c[3] === 'number') { await walk(p, c[3]); await land(p); } else if (c[3] === 'suit') p.suit = true; else again = true;
    } else await land(p);
    if (mine === run && again && p.sq !== 100) return turn(p, mine);
  }
  function ready() { busy = false; roll.disabled = false; roll.textContent = 'Roll the dice'; }
  function end(won) {
    if (window.trackEvent) trackEvent('web_game_finish', { result: won ? 'win' : 'lose' });
    document.getElementById('over-t').textContent = won ? 'You’re out! You win!' : 'Robo got out first!';
    document.getElementById('over-p').textContent = won ? 'Now take on the whole family, from square 1.' : 'Get your revenge on the full board.';
    over.hidden = false; say.textContent = won ? 'First to the EXIT!' : 'So close. Another go?'; roll.textContent = 'Play again'; roll.disabled = false; busy = false;
    if (won && !reduce) { conf.innerHTML = ''; for (var i = 0; i < 70; i++) { var b = document.createElement('i'); b.style.cssText = 'left:' + Math.random() * 100 + '%;background:' + ['#ffc733', '#cc331c', '#2ab3ab', '#fdf2db', '#4b8df0'][i % 5] + ';animation-delay:' + Math.random() * .9 + 's'; conf.appendChild(b); } }
  }
  function reset() { run++; over.hidden = true; pop.hidden = true; conf.innerHTML = ''; [you, robo].forEach(function (p) { p.sq = FROM; p.suit = false; p.put(at(FROM)); }); say.textContent = 'You’re on 51. Robo’s the fireboat. First to the EXIT wins.'; ready(); }

  roll.onclick = async function () {
    if (busy) return; if (!over.hidden) return reset();
    if (!started) { started = true; if (window.trackEvent) trackEvent('web_game_start', {}); }
    busy = true; roll.disabled = true; var mine = run;
    await turn(you, mine); if (mine !== run) return; if (you.sq === 100) return end(true);
    await wait(450); roll.textContent = 'Robo’s turn';
    await turn(robo, mine); if (mine !== run) return; if (robo.sq === 100) return end(false);
    say.textContent += ' Your turn!'; ready();
  };
  robo = piece('/images/pieces/fireBoat.webp', 17); you = piece('/images/pieces/dalmatian.webp', -17);
  [].forEach.call(document.querySelectorAll('input[name=piece]'), function (i) { i.onchange = function () { you.im.setAttribute('href', '/images/pieces/' + i.value + '.webp'); }; if (i.checked) i.onchange(); });
  cube.style.transform = 'rotateX(-20deg) rotateY(25deg)'; reset();
})();
