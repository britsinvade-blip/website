// Builds every page in ../public. Run: node firesandladders-site/src/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SITE, STORE, storeLink, VERSION, UPDATED, boards, pieces, modes, packs, ranks, medals, dice, celebrations, odds, faqs } from './data.mjs';

const OUT = new URL('../public/', import.meta.url);
// A new address whenever a file changes, so browsers never mix an old stylesheet with a new page
const asset = f => `/${f}?v=${createHash('sha256').update(readFileSync(new URL(f, OUT))).digest('hex').slice(0, 8)}`;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const plain = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
const cta = (where, text = 'Get it free on the App Store', cls = '') => `<a class="btn ${cls}" href="${esc(storeLink(where))}" onclick="track('${where}')">${text}</a>`;
// Android isn't on Google Play yet, so its button opens the tester sign-up. `src` shows in the admin page as where they came from.
const android = (where, text, cls = '', path = '') => `<a class="btn brass ${cls}" href="${path === '/android' ? '#join-form' : `/android?src=site_${where}`}" onclick="trackEvent('android_test_click',{place:'${where}'})">${text}</a>`;
const stores = (where, path) => cta(where, '<span><small>iPhone and iPad</small>App Store</span>', 'store') + android(where, '<span><small>Android</small>Join the test</span>', 'store', path);
const scene = (n, alt = '', eager = false) => `<picture><source media="(max-width:760px)" srcset="/images/scenes/${n}-tall.webp"><img src="/images/scenes/${n}-1920.webp" srcset="/images/scenes/${n}-960.webp 960w, /images/scenes/${n}-1920.webp 1920w" sizes="100vw" width="1920" height="1080" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}></picture>`;
const clip = (n, label) => `<div class="phone"><video data-loop muted loop playsinline preload="none" poster="/video/${n}.webp" aria-label="${label}" width="480" height="1044"><source src="/video/${n}.mp4" type="video/mp4"></video></div>`;
const allFaqs = Object.values(faqs).flat();
const q = t => { const f = allFaqs.find(x => x[0] === t); if (!f) throw new Error('No FAQ: ' + t); return f; };
const faqHtml = list => list.map(([a, b]) => `<details><summary>${a}</summary><p>${b}</p></details>`).join('\n');
const allCards = packs.flatMap(p => p[2]);
if (allCards.length !== 27 || ranks.length !== 15 || medals.length !== 10 || modes.length !== 8 || boards.length !== 7) throw new Error('Counts in the copy no longer match data.mjs');

/* ---------- Structured data ---------- */
const ORG = { '@type': 'Organization', '@id': 'https://www.tayloriellos.co.uk/#organization', name: 'Tayloriellos', url: 'https://www.tayloriellos.co.uk/', email: 'hello@tayloriellos.co.uk' };
const GAME = {
  '@type': ['VideoGame', 'MobileApplication'], '@id': `${SITE}/#game`, name: 'Fires and Ladders', alternateName: ['Fires & Ladders', 'Fires and Ladders: Board Game'], url: `${SITE}/`,
  description: 'A free snakes and ladders board game for iPhone and iPad with a firefighter twist. Two to six players climb ladders, dodge fires and race to the exit on square 100. It works offline and has no in-app purchases.',
  image: `${SITE}/images/icon.png`, screenshot: ['01_board', '02_ladder', '03_fire', '05_chance', '06_wheel', '07_station'].map(n => `${SITE}/images/${n}.webp`),
  operatingSystem: 'iOS 26.0 or later, iPadOS 26.0 or later', applicationCategory: 'GameApplication', applicationSubCategory: 'Board game', gamePlatform: ['iPhone', 'iPad'], genre: ['Board game', 'Family game'],
  playMode: ['SinglePlayer', 'MultiPlayer'], numberOfPlayers: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 6 }, softwareVersion: VERSION, fileSize: '67MB', datePublished: '2025-11-18', contentRating: '4+', inLanguage: 'en', isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP', availability: 'https://schema.org/InStock', url: STORE }, downloadUrl: STORE, installUrl: STORE, sameAs: [STORE], publisher: { '@id': ORG['@id'] }, author: { '@id': ORG['@id'] },
  featureList: ['2 to 6 players on one device', 'Play against the computer', 'Works offline', '8 game modes', '7 boards', '27 chance cards', '15 ranks and 10 medals', 'Game Center leaderboards', 'VoiceOver support', 'No in-app purchases'],
};
const faqLd = list => ({ '@type': 'FAQPage', mainEntity: list.map(([a, b]) => ({ '@type': 'Question', name: a, acceptedAnswer: { '@type': 'Answer', text: plain(b) } })) });

/* ---------- Shell ---------- */
const NAV = [['/play', 'Play online'], ['/how-to-play', 'How to play'], ['/game-modes', 'Game modes'], ['/fire-station', 'Fire station'], ['/printables', 'Printables'], ['/parents', 'Parents'], ['/faq', 'FAQ']];
const pages = [];
function page({ path, title, desc, body, ld = [], js = '', crumb, share = 'share.jpg', noindex, head = '' }) {
  const url = SITE + path, links = NAV.map(([h, t]) => `<a href="${h}"${h === path ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  if (title.length > 65) throw new Error(`Title too long (${title.length}): ${title}`);
  if (desc.length > 160) throw new Error(`Description too long (${desc.length}): ${desc}`);
  const graph = [ORG, { '@type': 'WebSite', '@id': `${SITE}/#website`, name: 'Fires and Ladders', url: `${SITE}/`, inLanguage: 'en-GB', publisher: { '@id': ORG['@id'] } },
    { '@type': 'WebPage', '@id': url + '#page', url, name: title, description: desc, inLanguage: 'en-GB', isPartOf: { '@id': `${SITE}/#website` }, about: { '@id': `${SITE}/#game` }, dateModified: UPDATED },
    ...(crumb ? [{ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Fires and Ladders', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: crumb, item: url }] }] : []), GAME, ...ld];
  const html = `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">
<meta name="robots" content="max-image-preview:large, max-video-preview:-1, max-snippet:-1">
<meta name="apple-itunes-app" content="app-id=6755175089, affiliate-data=pt=308593&amp;ct=web_banner">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Fires and Ladders">
<meta property="og:locale" content="en_GB">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${asset(`images/${share}`)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Snakes and ladders just caught fire: a burning tower beside the Fires and Ladders game on a phone">
<meta name="twitter:card" content="summary_large_image">`}
<meta name="theme-color" content="#140b18">
<link rel="icon" href="/favicon.ico">
<link rel="apple-touch-icon" href="/images/icon.png">
<link rel="stylesheet" href="${asset('styles.css')}">
${head}<script src="${asset('consent.js')}"></script>
${noindex ? '' : `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`}
</head>
<body>
<a class="skip" href="#main">Skip to the content</a>
<header class="top"><div class="wrap"><a class="logo" href="/"><img src="/images/icon-180.webp" alt="" width="40" height="40">Fires and Ladders</a><nav aria-label="Main">${links}</nav><div class="gets">${cta('header', 'App Store', 'small')}${android('header', 'Android', 'small', path)}</div><details><summary>Menu</summary><nav aria-label="Menu">${links}</nav></details></div></header>
<main id="main">
${body}
</main>
<footer><div class="wrap">
<nav aria-label="Footer"><a href="/">Home</a>${links}<a href="/chance-cards">Chance cards</a><a href="/android">Android testers</a><a href="/snakes-and-ladders">Snakes and ladders guide</a><a href="/press">Press</a></nav>
<p>Made in Tring by <a href="https://www.tayloriellos.co.uk/">Tayloriellos</a>. <a href="https://www.tayloriellos.co.uk/privacy#fires-and-ladders">Privacy</a> · <a href="mailto:hello@tayloriellos.co.uk">Contact</a> · <button class="link" id="consent-open" type="button">Cookie choices</button></p>
<p class="fine">Apple, iPhone, iPad, Game Center and App Store are trademarks of Apple Inc.</p>
</div></footer>
<div class="bar">${stores('mobile_bar', path)}</div>
<div class="consent" id="consent" role="region" aria-label="Cookie choices" hidden>
<p>Can we use Google Analytics cookies to count visits, web game plays and App Store clicks? The site works the same either way.</p>
<button id="consent-yes" type="button">Accept</button><button id="consent-no" type="button">Decline</button>
</div>
<script src="${asset('site.js')}" defer></script>${js}
</body>
</html>
`;
  writeFileSync(new URL((path === '/' ? 'index' : path.slice(1)) + '.html', OUT), html);
  if (!noindex) pages.push([path, title, desc]);
}
const hero = (sc, crumb, h1, lead) => `<section class="page-hero">${scene(sc, '', true)}<div class="wrap"><p class="crumbs"><a href="/">Fires and Ladders</a> / ${crumb}</p><h1>${h1}</h1><p class="lead">${lead}</p></div></section>`;
const last = (where, h = 'Race your family to the exit') => `<section class="last">${scene('firehouse')}<div class="wrap"><h2>${h}</h2><p class="lead">Free on iPhone and iPad, and in testing on Android. No Wi-Fi needed, nothing to buy.</p><div class="get">${stores(where, where === 'android' ? '/android' : '')}<span class="qr"><img src="/images/app-store-qr.svg" alt="QR code that opens Fires and Ladders on the App Store" width="84" height="84" loading="lazy">Scan with your<br>iPhone or iPad</span></div></div><img class="engine" src="/images/pieces/fireEngine.webp" alt="" width="320" height="336" loading="lazy"></section>`;

/* ---------- Home ---------- */
const homeFaq = ['Is Fires and Ladders free?', 'How many people can play?', 'Does it need Wi-Fi?', 'Is it like snakes and ladders?', 'What age is it for?', 'Are there ads?', 'Which iPhones and iPads does it work on?', 'Is Fires and Ladders on Android?'].map(q);
const wheelPrizes = [['dalmatian', 'You’d win the Dalmatian, the station’s best friend.'], ['harbour', 'You’d win the Harbour Rescue board.'], ['helicopter', 'You’d win Air Rescue, the helicopter piece.'], ['hydrant', 'You’d win the Hydrant piece.'], ['blizzard', 'You’d win the Blizzard Response board.'], ['fireBoat', 'You’d win the Fireboat, water cannons and all.'], ['stationBell', 'You’d win the polished brass Station Bell.'], ['helmet', 'Legendary! You’d win the Gold Helmet.']];
const wheelColors = ['#8a1b0e', '#0d7c7c', '#5b2f7a', '#1f5f70', '#0d7c7c', '#8a1b0e', '#1f5f70', '#b57a15'];
const wheelSvg = (() => {
  const n = wheelPrizes.length, pt = (a, r) => [200 + r * Math.sin(a), 200 - r * Math.cos(a)].map(v => v.toFixed(1)).join(' ');
  const segs = wheelPrizes.map(([im, text], i) => {
    const a = i / n * 2 * Math.PI, b = (i + 1) / n * 2 * Math.PI, m = (a + b) / 2, deg = m * 180 / Math.PI, round = ['harbour', 'blizzard'].includes(im);
    return `<g data-prize="${esc(text)}"><path d="M200 200L${pt(a, 182)}A182 182 0 0 1 ${pt(b, 182)}Z" fill="${wheelColors[i]}" stroke="#3b1c06" stroke-width="3"/><g transform="rotate(${deg.toFixed(1)} 200 200)">${round ? `<svg x="166" y="42" width="68" height="68" viewBox="0 0 68 68"><image href="/images/scenes/${im}-960.webp" x="-${im === 'harbour' ? 62 : 6}" y="0" width="121" height="68" preserveAspectRatio="xMidYMid slice"/><rect x="1.5" y="1.5" width="65" height="65" rx="8" fill="none" stroke="#ffc733" stroke-width="3"/></svg>` : `<image href="/images/pieces/${im}.webp" x="162" y="34" width="76" height="80"/>`}</g></g>`;
  }).join('');
  const bulbs = Array.from({ length: 24 }, (_, i) => { const [x, y] = pt(i / 24 * 2 * Math.PI, 190).split(' '); return `<circle cx="${x}" cy="${y}" r="3.6" fill="${i % 2 ? '#fff3c4' : '#ffc733'}"/>`; }).join('');
  return `<svg viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="199" fill="#c98a25"/><circle cx="200" cy="200" r="190" fill="none" stroke="#8a5512" stroke-width="13"/>${bulbs}<g class="spin">${segs}</g></svg>`;
})();
const pick = [['dalmatian', 'Dalmatian'], ['woman_2', 'Firefighter'], ['man_0', 'Firefighter, second look'], ['helicopter', 'Air Rescue'], ['fireEngine', 'Fire Engine']];
const pips = { 1: ['2/2'], 2: ['1/1', '3/3'], 3: ['1/1', '2/2', '3/3'], 4: ['1/1', '1/3', '3/1', '3/3'], 5: ['1/1', '1/3', '2/2', '3/1', '3/3'], 6: ['1/1', '1/3', '2/1', '2/3', '3/1', '3/3'] };
const cube = Object.entries(pips).map(([n, a]) => `<i class="f${n}">${a.map(p => `<b style="grid-area:${p}"></b>`).join('')}</i>`).join('');

const webGame = full => `<div class="demo${full ? ' full' : ''}">
<div class="frame"><svg id="board"${full ? ' data-full' : ''} viewBox="0 0 1000 ${full ? 1000 : 500}" role="img" aria-label="A board with squares ${full ? '1 to 100, six ladders, five fires and ten chance squares' : '51 to 100, three ladders, three fires and five chance squares'}"></svg>
<div class="confetti" id="confetti" aria-hidden="true"></div><div class="pop" id="pop" aria-hidden="true" hidden></div>
<div class="over" id="over" hidden><h3 id="over-t"></h3><p id="over-p"></p><p class="full">Get the full game free</p><div class="get">${stores(full ? 'play_page' : 'web_game')}</div><button class="share" id="dare" type="button">Challenge a friend</button></div></div>
<div class="side">
${full ? `<fieldset class="pick"><legend>Who’s playing?</legend><div class="players"><label><input type="radio" name="players" value="1" checked><span>Me against Robo</span></label><label><input type="radio" name="players" value="2"><span>2 players</span></label></div></fieldset>
` : ''}<fieldset class="pick"><legend>Pick your piece</legend><div>${pick.map(([v, t], i) => `<label><input type="radio" name="piece" value="${v}"${i ? '' : ' checked'}><span><img src="/images/pieces/${v}.webp" alt="${t}" width="36" height="46"></span></label>`).join('')}</div></fieldset>
<div class="scene3" aria-hidden="true"><div class="cube">${cube}</div></div>
<p class="say" id="say" role="status">The web game needs JavaScript. The full game is free on the App Store.</p>
<button class="btn" id="roll" type="button">Roll the dice</button>
<p class="fine">${full ? 'The app has up to 6 players, 27 chance cards, 7 boards and a new layout every game.' : 'The app has the full 100 squares, up to 6 players and a new board every game. <a href="/play">Play all 100 squares here</a>'}</p>
</div></div>`;

page({
  path: '/', title: 'Fires and Ladders: Free Snakes and Ladders Game for iPhone, iPad',
  desc: 'Climb the ladders, dodge the fires and be first out! A free firefighter snakes and ladders game for 2 to 6 players. Works offline, nothing to buy.',
  js: `\n<script src="${asset('game.js')}" defer></script>`,
  ld: [faqLd(homeFaq), { '@type': 'VideoObject', name: 'Fires and Ladders gameplay on iPhone', description: 'A game starts with a fire alarm, the dice roll, and a fire engine lands on a ladder and climbs to square 37.', thumbnailUrl: `${SITE}/video/gameplay.webp`, contentUrl: `${SITE}/video/gameplay.mp4`, uploadDate: `${UPDATED}T12:00:00Z`, duration: 'PT16S' }],
  body: `<section class="hero">
${scene('downtown', '', true)}
<div class="glow"></div><canvas id="embers" aria-hidden="true"></canvas>
<div class="wrap"><div class="copy">
<h1>Snakes and ladders just caught fire</h1>
<p class="lead">Climb the ladders. Dodge the flames. Be first out of the burning building, in the free family board game for iPhone and iPad.</p>
<div class="get">${stores('hero')}<span class="qr"><img src="/images/app-store-qr.svg" alt="QR code that opens Fires and Ladders on the App Store" width="84" height="84">On a computer?<br>Scan with your<br>iPhone or iPad</span></div>
<p class="fine">2 to 6 players. Works offline. Free with ads, no in-app purchases.</p>
<p><a class="quiet" href="#play">Or play a round right here</a></p>
</div>
${clip('gameplay', 'Gameplay: the fire alarm sounds, the dice roll and a fire engine climbs a ladder')}
</div>
<button class="motion" id="motion" type="button" hidden>Pause animations</button>
</section>

<section class="answer"><div class="wrap">
<p><strong>Fires and Ladders is a free snakes and ladders board game for iPhone and iPad with a firefighter twist.</strong> Ladders carry you up. Fires send you sliding back down the hose. The first player to reach the exit on square 100 wins.</p>
<dl><dt>Players</dt><dd>2 to 6 on one device, or play the computer</dd><dt>Price</dt><dd>Free, with ads. No in-app purchases</dd><dt>Internet</dt><dd>Not needed to play</dd><dt>Age</dt><dd>Rated 4+, for anyone who can count to six</dd><dt>Works on</dt><dd>iOS and iPadOS 26.0 or later</dd></dl>
</div></section>

<section class="band paper" id="play"><div class="wrap">
<h2>Can you beat Robo to the exit?</h2>
<p class="lead">Here’s the top half of a board. Pick your piece, roll the dice and get out first.</p>
${webGame(false)}
</div></section>

<section class="band plum night"><div class="wrap">
<h2>One roll can change everything</h2>
<p class="lead">You’re one good roll from winning. Then you smell smoke.</p>
<div class="trio">
<figure>${clip('ladder', 'A firefighter climbs a golden ladder')}<figcaption><h3>Climb</h3><p>Land at the foot of a ladder and shoot straight up it. Sorry, everyone else.</p></figcaption></figure>
<figure>${clip('fire', 'Flames fill the screen and a firefighter slides down a hose')}<figcaption><h3>Slide</h3><p>Land on a fire and the screen goes up in flames. Down the hose you go.</p></figcaption></figure>
<figure>${clip('winner', 'Fireworks and confetti for the winner')}<figcaption><h3>Escape</h3><p>Reach the exit first for the medal, the fireworks and a week of bragging.</p></figcaption></figure>
</div></div></section>

<section class="worlds" aria-labelledby="w-h">
${boards.map(([id], i) => `<div class="bg${i ? '' : ' on'}" data-board="${id}">${id === 'night-city' ? '' : i ? `<img data-src="/images/scenes/${id}-1920.webp" alt="">` : scene(id)}</div>`).join('\n')}
<div class="wrap"><h2 id="w-h">Seven boards, seven emergencies</h2>
<div><div class="now" id="w-panel" role="tabpanel" aria-live="polite"><div><h3 id="w-name">${boards[0][1]}</h3><p class="lead" id="w-text">${boards[0][2]}</p></div><div class="phone"><img id="w-phone" src="/images/boards/${boards[0][0]}.webp" alt="A game in progress on the ${boards[0][1]} board" width="480" height="1044" loading="lazy"></div></div>
<div class="tabs" role="tablist" aria-label="Boards">${boards.map(([id, n, t], i) => `<button type="button" role="tab" aria-controls="w-panel" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-board="${id}" data-name="${n}" data-text="${t}">${n}</button>`).join('')}</div></div>
</div></section>

<section class="band paper"><div class="wrap">
<h2>Who’s on your crew?</h2>
<p class="lead">Six pieces are ready from your first game. Win the other six by playing, starting with the dog everyone argues over.</p>
<ul class="crew">${pieces.map(([f, n, t]) => `<li><img src="/images/pieces/${f}.webp" alt="${n} playing piece" width="176" height="210" loading="lazy"><div><strong style="display:block">${n}</strong><small>${t}</small></div></li>`).join('')}</ul>
</div></section>

<section class="band night"><div class="wrap split">
<div><h2>27 cards. Total chaos.</h2><p class="lead">Rescue a kitten and roll again. Lose your boot to a cheeky dalmatian. Let the Chief march the leader back ten squares.</p><p>Land on a teal question mark and you draw a chance card. Some save you, some sink you, and a few do it to everyone.</p><p><a href="/chance-cards">See all 27 chance cards</a></p></div>
<div><div class="deck"><div class="card" aria-live="polite"><img src="/images/cards/catInTree.webp" alt="" width="520" height="344" loading="lazy"><h3>Cat in a Tree!</h3><p>You rescue a kitten and the crowd cheers. Roll again.</p></div></div><button class="btn brass deckbtn" id="draw" type="button">Draw a card</button></div>
<script type="application/json" id="deck-data">${JSON.stringify(allCards).replace(/</g, '\\u003c')}</script>
</div></section>

<section class="band plum night"><div class="wrap split">
<div><div class="wheel">${wheelSvg}<button class="btn" id="spin" type="button">Spin!</button></div><p class="prize" id="prize" role="status">Go on, give it a spin.</p></div>
<div><h2>Every spin wins something new</h2><p class="lead">In the app, the Callout Wheel hands out boards, pieces, dice, card packs, celebrations and game modes.</p><p>You earn spins by playing: one for every promotion, and two for a full week on your shift roster. Your very first game brings a free one. Spins can’t be bought, so nobody will ever ask you for a credit card.</p><p><a href="/fire-station">See everything you can unlock</a></p></div>
</div></section>

<section class="band paper"><div class="wrap">
<h2>Eight ways to play</h2>
<p class="lead">Quick one before bed, or a marathon on the motorway.</p>
<dl class="modes">${modes.map(([n, t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`).join('')}</dl>
<p style="margin-top:1.6rem"><a href="/game-modes">Which mode should you play?</a></p>
</div></section>

<section class="band night"><div class="wrap split">
<div><h2>Start as a Probie. Finish a Legend.</h2><p class="lead">Every finished game earns XP for your station, whoever wins. Climb 15 ranks and earn 10 medals.</p>
<ul class="medals">${medals.slice(0, 6).map(([f, n, t]) => `<li><img src="/images/medals/${f}.webp" alt="" width="58" height="58" loading="lazy"><div><strong>${n}</strong>${t}</div></li>`).join('')}</ul></div>
<ol class="climb" reversed>${[...ranks].reverse().map(([n, x]) => `<li>${n}<span>${x.toLocaleString('en-GB')} XP</span></li>`).join('')}</ol>
</div></section>

<section class="band paper"><div class="wrap split">
<div><h2>Good news for grown-ups</h2><p class="lead">The plain facts before you hand over the iPad.</p><p><a href="/parents">Read the guide for parents and teachers</a></p></div>
<ul class="plain"><li><strong>Nothing to buy.</strong> No in-app purchases, no subscriptions. Ads pay for the game.</li><li><strong>Counting in disguise.</strong> Children count the squares and move their own piece. If they miscount, they just try again.</li><li><strong>No chat, no accounts.</strong> Nobody can message your child, and names stay on your device.</li><li><strong>Made for car journeys.</strong> It plays offline and saves itself, so you can stop at any time.</li></ul>
</div></section>

<section class="band night"><div class="wrap">
<h2>The game you know, with the heat turned up</h2>
<div class="scroll"><table><caption class="sr">Traditional snakes and ladders compared with Fires and Ladders</caption><thead><tr><th scope="col"><span class="sr">Feature</span></th><th scope="col">Snakes and ladders on the table</th><th scope="col">Fires and Ladders</th></tr></thead><tbody>
<tr><th scope="row">Goal</th><td>First to square 100</td><td>First to the exit on square 100</td></tr>
<tr><th scope="row">What sends you back</th><td>Snakes</td><td>Fires, down a hose</td></tr>
<tr><th scope="row">The board</th><td>The same every time</td><td>New ladders, fires and chance squares every game</td></tr>
<tr><th scope="row">Playing alone</th><td>You need someone else</td><td>Play the computer</td></tr>
<tr><th scope="row">Surprises</th><td>The dice</td><td>The dice, plus 27 chance cards</td></tr>
<tr><th scope="row">Lost pieces</th><td>Check under the sofa</td><td>Never</td></tr></tbody></table></div>
<p><a href="/snakes-and-ladders">Read our snakes and ladders guide: rules, odds and history</a></p>
</div></section>

<section class="band paper"><div class="wrap faq"><h2>Quick questions</h2>
${faqHtml(homeFaq)}
<p style="margin-top:1.6rem"><a href="/faq">See all the questions</a></p></div></section>
${last('footer')}`,
});

/* ---------- Play online ---------- */
const playFaq = [
  ['Is the online game free?', 'Yes. It runs in your browser, with nothing to download, no sign-up and no ads.'],
  ['Can two people play?', 'Yes. Choose 2 players and take turns on the same screen. The app takes up to six.'],
  ['Do you need the exact number to win?', 'You need to land exactly on 100. Roll too high and you bounce back by the extra squares.'],
  ['What’s different in the app?', 'The free app has a new board layout every game, eight game modes, 27 chance cards, up to six players, and boards and pieces to unlock. It also works offline.'],
];
page({
  path: '/play', crumb: 'Play online', title: 'Play Snakes and Ladders Online Free: Fires and Ladders',
  desc: 'Play a full 100-square game of snakes and ladders in your browser, with fires for snakes. One or two players, free, no download and no sign-up.',
  js: `\n<script src="${asset('game.js')}" defer></script>`,
  ld: [faqLd(playFaq)],
  body: `<section class="band paper" id="play" style="padding-top:2.4rem"><div class="wrap">
<h1 style="color:#a32411;font-size:clamp(2.3rem,5vw,3.8rem);margin-bottom:.8rem">Play snakes and ladders online</h1>
<p class="lead">Fires replace the snakes. Climb the ladders, dodge the flames and be first to land on 100. Take on Robo, or pass the screen to a friend.</p>
${webGame(true)}
</div></section>
<section class="band night"><div class="wrap prose"><h2>How it works</h2>
<ul class="plain"><li><strong>Roll.</strong> Your piece moves by itself, so there’s no counting to do here.</li><li><strong>Climb.</strong> Land at the foot of a ladder and go straight to the top.</li><li><strong>Slide.</strong> Land on a fire and go down the hose.</li><li><strong>Take a chance.</strong> Teal question marks deal you a card. It could be good news or bad.</li></ul>
<h2>Quick questions</h2><div class="faq">${faqHtml(playFaq)}</div>
<p class="next"><a href="/printables">Print a board to play on paper</a><a href="/snakes-and-ladders">Snakes and ladders rules, odds and history</a></p></div></section>` + last('play_footer', 'Want the whole crew to play?'),
});

/* ---------- Printables ---------- */
const sheets = [
  ['fires-and-ladders-board', 'Game board', 'A full-colour 100-square board with the rules on the page.', '1 page'],
  ['colour-in-board', 'Colour-in board', 'The same board in outline. It uses less ink, and keeps them busy before the game starts.', '1 page'],
  ['pieces-and-dice', 'Pieces and dice', 'Six stand-up pieces and a dice to cut, fold and glue.', '1 page'],
  ['chance-cards', 'Chance cards', 'Twelve cards from the app. Draw one when you land on a question mark.', '1 page'],
  ['counting-worksheets', 'Counting worksheets', 'Missing numbers to 100, counting on, and ladder and hose sums. Answers included.', '4 pages'],
];
page({
  path: '/printables', crumb: 'Printables', title: 'Free Printable Snakes and Ladders Board, Cards and Worksheets',
  desc: 'Free A4 PDFs: a firefighter snakes and ladders board, a colour-in version, pieces and dice, chance cards and counting worksheets with answers.',
  ld: [{ '@type': 'ItemList', name: 'Free Fires and Ladders printables', itemListElement: sheets.map(([f, n, t], i) => ({ '@type': 'ListItem', position: i + 1, name: n, description: t, url: `${SITE}/printables/${f}.pdf` })) }],
  body: hero('firehouse', 'Printables', 'Free printable snakes and ladders', '<strong>Print a firefighter snakes and ladders game at home or at school.</strong> Everything is A4, free and ready to download, with no sign-up.') + `
<section class="band paper"><div class="wrap"><h2>Pick your sheets</h2><ul class="sheets">${sheets.map(([f, n, t, p]) => `<li><img src="${asset(`printables/${f}.webp`)}" alt="Preview of the ${n.toLowerCase()}" width="560" height="672" loading="lazy"><h3>${n}</h3><p>${t} <span class="fine">PDF, ${p}.</span></p><a class="btn small" href="${asset(`printables/${f}.pdf`)}" onclick="trackEvent('printable_download',{sheet:'${f}'})" download="${f}.pdf">Download<span class="sr"> the ${n.toLowerCase()}</span></a></li>`).join('')}</ul></div></section>
<section class="band night"><div class="wrap prose"><h2>What you need to play</h2><p>The board, one dice and a piece for each player. Coins or buttons work if you’d rather not cut anything out. The chance cards are optional: without them, treat the question marks as ordinary squares.</p>
<h2>For schools, libraries and fire stations</h2><p>Print as many copies as you like for a class, a library table or a station open day. If you’d like to share them online, please link to this page so people get the latest version. Questions? Email <a href="mailto:hello@tayloriellos.co.uk">hello@tayloriellos.co.uk</a>.</p>
<p class="next"><a href="/play">Play online instead</a><a href="/parents">Guide for parents and teachers</a></p></div></section>` + last('printables', 'No printer? No problem'),
});

/* ---------- Android testers ---------- */
const testersJs = `\n<script src="${asset('testers.js')}" defer></script>`;
page({
  path: '/android', crumb: 'Android testers', title: 'Fires and Ladders for Android: Help Test It',
  desc: 'Fires and Ladders isn’t on Google Play yet. Grown-ups in the UK with an Android phone or tablet can sign up to test it before it comes out.',
  js: testersJs,
  body: hero('wildfire', 'Android testers', 'Help bring it to Android', '<strong>Fires and Ladders isn’t on Google Play yet, and we need testers to get it there.</strong> If you’re 18 or over, in the UK, and have an Android phone or tablet, you can help.') + `
<section class="band paper"><div class="wrap prose">
<form class="form" id="join-form" novalidate><h2>Join the test crew</h2>
<label for="join-name">First name</label><input id="join-name" autocomplete="given-name" maxlength="60" required>
<label for="join-email">Google Play email address</label><input id="join-email" type="email" inputmode="email" autocomplete="email" maxlength="254" required aria-describedby="join-email-help">
<p class="fine" id="join-email-help">The Google account you use in the Play Store. To check, open the Play Store and tap your profile picture.</p>
<p class="fine" id="join-email-note" hidden><strong>That isn’t a Gmail address.</strong> It’s fine if it’s the one the Play Store shows.</p>
<label for="join-device">Phone or tablet (optional)</label><input id="join-device" maxlength="60" autocomplete="off" placeholder="Pixel 8, Galaxy Tab A9">
<div class="trap" aria-hidden="true"><label for="join-website">Leave this empty</label><input id="join-website" tabindex="-1" autocomplete="off"></div>
<label class="tick"><input type="checkbox" id="join-consent" required><span>I’m 18 or over. Email me the invitation to test Fires and Ladders on Android, and messages about the test while it runs.</span></label>
<button class="btn" id="join-submit" type="submit">Sign me up</button>
<p class="error" id="join-error" role="alert" hidden></p>
</form>
<div class="form" id="join-sent" tabindex="-1" hidden><h2>You’re on the list!</h2>
<p id="join-next-auto" hidden>We’ve emailed your invitation. Open it on your Android phone or tablet to install the game.</p>
<p id="join-next-hand" hidden>We’ll add you to the tester list on Google Play, then email you the link to install the game. We add people in batches, so it can take a few days.</p>
<p>Look out for an email to <strong id="join-sent-to"></strong>. If it isn’t there in a few minutes, check your spam folder.</p>
<p class="next"><a href="/play">Play in your browser while you wait</a></p></div>
<h2>What we’re asking</h2>
<ol><li>Sign up with the Google account you use on Google Play.</li><li>Open our email on your Android device and follow the link to install the game.</li><li>Stay signed up for at least 14 days in a row, because Google asks for that before a new game can be released.</li><li>Play when you like, with the family if you want, and tell us about anything odd.</li></ol>
<h2>What happens to your details</h2><p>We use them to add you to the test on Google Play and to email you about it: your invitation, a reminder if you need one, a question after a week and the odd update. We won’t add you to a mailing list. Every email has a link to leave, which deletes your details straight away. The <a href="https://www.tayloriellos.co.uk/privacy#fires-and-ladders-testers">privacy policy</a> has the rest.</p>
<h2>Can’t wait?</h2><p class="next"><a href="/play">Play in your browser</a><a href="/printables">Print the board game</a></p></div></section>` + last('android', 'Got an iPad in the house?'),
});

/* A tester's own page, opened from our emails. Their key is after the #, and is taken out of the address before analytics can load. */
page({
  path: '/tester', title: 'Your Android test: Fires and Ladders', desc: 'Your page for the Fires and Ladders Android test.', noindex: true, js: testersJs,
  head: `<script>if(/^#[a-f0-9]{48}$/.test(location.hash)){sessionStorage.setItem('tester',location.hash.slice(1));history.replaceState(null,'',location.pathname)}</script>\n`,
  body: hero('firehouse', 'Your Android test', 'Crew room', 'Your page for the Fires and Ladders Android test.') + `
<section class="band paper"><div class="wrap prose">
<p id="t-loading">Finding your page…</p><noscript><p>This page needs JavaScript.</p></noscript>
<div class="form" id="t-gone" hidden><p id="t-gone-text"></p><p class="next"><a href="/android">Sign up to test</a><a href="/play">Play in your browser</a></p></div>
<div id="tester" hidden>
<div class="form"><h2>Hello, <span id="t-name"></span></h2>
<div id="t-out"><p>Have you installed the game from Google Play? Tell us, and we’ll start counting your 14 days.</p><button class="btn" id="t-joined" type="button">I’ve installed it</button><p class="error" id="t-error" role="alert" hidden></p></div>
<div id="t-in" hidden><p class="lead"><strong id="t-day"></strong></p><div class="days"><i id="t-bar"></i></div><p id="t-until"></p></div>
<div id="t-links" hidden><h3>Getting the game</h3><p>If Google asks you to sign in, use <strong id="t-email"></strong>.</p><p id="t-group" hidden>First, <a id="t-group-link">join the testers’ group</a>.</p><p><a href="https://play.google.com/apps/testing/tayloriellos.fireandladders">Accept your invitation and install</a></p></div></div>
<form class="form" id="t-feedback" novalidate><h2>Tell us what you think</h2><label for="t-text">What’s good, what’s odd, what’s slow?</label><textarea id="t-text" maxlength="2000"></textarea>
<p style="margin-top:1rem"><button class="btn" id="t-send" type="submit">Send feedback</button></p><p class="error" id="t-feedback-error" role="alert" hidden></p><p id="t-thanks" role="status" hidden><strong>Thank you. We read every message.</strong></p></form>
<h2>Leaving</h2><p>You can stop at any time. We’ll delete your details and won’t email you again.</p><p><button class="btn small" id="t-leave" type="button">Leave the test</button></p><p class="error" id="t-leave-error" role="alert" hidden></p>
</div></div></section>`,
});

/* ---------- How to play ---------- */
const steps = [
  ['Roll the dice', '04_turn', 'The dice on a red screen with Mia’s turn showing', 'On your turn, tap the dice. It tumbles and lands on a number from 1 to 6. Everyone gets one roll a turn, even if it’s a six.'],
  ['Count and move', 'boards/downtown', 'A path of arrows leading from square 23 to square 28', 'Count the squares and drag your piece to the right one. Get it wrong and you can try again, with no penalty.'],
  ['Climb the ladders', '02_ladder', 'A firefighter climbing a ladder', 'Land at the foot of a ladder and you climb straight to the top. A standard board has four.'],
  ['Slide away from fires', '03_fire', 'A firefighter sliding down a hose from a burning window', 'Land on a fire and you slide down the hose to a lower square. A standard board has four of these too.'],
  ['Take a chance', '05_chance', 'The Fireproof Suit chance card', 'Land on a teal question mark to draw a chance card. It might help you, hold you up or move everybody. There are six chance squares, one in each part of the board.'],
  ['Get out first', '08_winner', 'The winner’s medal with fireworks', 'The first player to land on square 100, the exit, wins. You need the exact number: roll too high and you stay where you are.'],
];
page({
  path: '/how-to-play', crumb: 'How to play', title: 'How to Play Fires and Ladders: Rules in 6 Steps',
  desc: 'The full rules of Fires and Ladders: rolling, ladders, fires, chance cards and how to win. Roll, count, climb and be first to land on square 100.',
  ld: [{ '@type': 'HowTo', name: 'How to play Fires and Ladders', description: 'Rules of the firefighter snakes and ladders game for 2 to 6 players.', image: `${SITE}/images/01_board.webp`, step: steps.map(([n, i, , t], k) => ({ '@type': 'HowToStep', position: k + 1, name: n, text: t, image: `${SITE}/images/${i}.webp`, url: `${SITE}/how-to-play#step-${k + 1}` })) }],
  body: hero('firehouse', 'How to play', 'How to play Fires and Ladders', '<strong>Roll the dice, move that many squares, climb any ladder you land on and slide down any fire.</strong> The first player to land exactly on square 100 wins. It takes about a minute to explain.') + `
<section class="band paper"><div class="wrap"><ol class="steps">${steps.map(([n, i, a, t], k) => `<li id="step-${k + 1}"><img src="/images/${i}.webp" alt="${a}" width="480" height="480" ${k ? 'loading="lazy"' : ''}><div><h2>${n}</h2><p class="lead">${t}</p></div></li>`).join('')}</ol></div></section>
<section class="band night"><div class="wrap prose">
<h2>House rules you can change</h2>
<ul class="plain"><li><strong>Exact finish.</strong> On as standard. Turn it off in Settings and a roll that’s too high bounces you back by the extra squares.</li><li><strong>Chance cards.</strong> Turn them off for a simple first game with very young children.</li><li><strong>Game mode.</strong> <a href="/game-modes">Eight modes</a> change the number of ladders and fires, where you start and how you win.</li></ul>
<h2>Common rules questions</h2>
<div class="faq">${faqHtml(['Do you get another go if you roll a six?', 'Do you need the exact number to finish?', 'Is the board the same every time?', 'Can we stop halfway and finish later?', 'How long does a game take?'].map(q))}</div>
<h2>Tips for playing with little ones</h2>
<p>Let them drag their own piece and count out loud. Start with chance cards off, or play <a href="/game-modes">Ladder Frenzy</a> once you’ve unlocked it: six ladders and only two fires means far fewer tears.</p>
</div></section>` + last('how_to_play'),
});

/* ---------- Game modes ---------- */
page({
  path: '/game-modes', crumb: 'Game modes', title: 'All 8 Fires and Ladders Game Modes, Explained',
  desc: 'Quick Shift, Storm Mode, Team Up and more: what all 8 Fires and Ladders game modes change, how many can play and which one suits your family.',
  ld: [{ '@type': 'ItemList', name: 'Fires and Ladders game modes', itemListElement: modes.map(([n, t], i) => ({ '@type': 'ListItem', position: i + 1, name: n, description: t })) }],
  body: hero('wildfire', 'Game modes', 'Eight ways to play', '<strong>Fires and Ladders has eight game modes: Classic, Quick Shift, Ladder Frenzy, Chance Chaos, Marathon, Hot Zone, Team Up and Storm Mode.</strong> Classic is ready from the start. Win the rest on the Callout Wheel.') + `
<section class="band paper"><div class="wrap">
<h2>What each mode does</h2>
<dl class="modes">${modes.map(([n, t, w]) => `<div><dt>${n}</dt><dd>${t}</dd><dd class="fine">Best for: ${w}</dd></div>`).join('')}</dl></div></section>
<section class="band night"><div class="wrap">
<h2>Modes side by side</h2>
<div class="scroll"><table><thead><tr><th scope="col">Mode</th><th scope="col">Ladders</th><th scope="col">Fires</th><th scope="col">Start on</th><th scope="col">Players</th><th scope="col">Rarity</th></tr></thead><tbody>${modes.map(([n, , , p, r]) => { const l = { 'Ladder Frenzy': 6, 'Hot Zone': 3 }[n] ?? 4, f = { 'Ladder Frenzy': 2, 'Hot Zone': 6, 'Storm Mode': '4, then more' }[n] ?? 4; return `<tr><th scope="row">${n}</th><td>${l}</td><td>${f}</td><td>${n === 'Quick Shift' ? 31 : 1}</td><td>${p}</td><td>${r}</td></tr>`; }).join('')}</tbody></table></div>
<div class="prose"><h2>Which mode should you play?</h2>
<h3>With very young children</h3><p>Ladder Frenzy. There are three ladders for every fire, so they spend more time going up than down.</p>
<h3>When you’re short of time</h3><p>Quick Shift. Everyone starts on square 31.</p>
<h3>With four or more players</h3><p>Team Up. Players split into Red Watch and Blue Watch, and the first piece home wins it for the team.</p>
<h3>When you want a proper challenge</h3><p>Storm Mode. The wind spreads a new fire every two rounds, so the board gets more dangerous the longer you take.</p>
<p class="next"><a href="/chance-cards">See the chance cards</a><a href="/fire-station">See what else you can unlock</a></p></div></div></section>` + last('game_modes', 'Pick a mode. Ring the bell.'),
});

/* ---------- Chance cards ---------- */
page({
  path: '/chance-cards', crumb: 'Chance cards', title: 'All 27 Fires and Ladders Chance Cards and What They Do',
  desc: 'Every Fires and Ladders chance card, with its picture and what it does: the 12 in the Classic Deck and 15 more in four packs to unlock.',
  ld: [{ '@type': 'ItemList', name: 'Fires and Ladders chance cards', numberOfItems: 27, itemListElement: allCards.map(([f, n, t], i) => ({ '@type': 'ListItem', position: i + 1, name: n.replace('!', ''), description: t, image: `${SITE}/images/cards/${f}.webp` })) }],
  body: hero('blizzard', 'Chance cards', '27 chance cards', '<strong>You draw a chance card when you land on a teal question mark.</strong> Twelve are in the Classic Deck from your first game. Unlock four packs to shuffle in fifteen more.') + packs.map(([n, t, cs], i) => `
<section class="band ${i % 2 ? 'night' : 'paper'}"><div class="wrap"><h2>${n}</h2><p class="lead">${t}</p><ul class="cards">${cs.map(([f, c, d]) => `<li><img src="/images/cards/${f}.webp" alt="Artwork for the ${c.replace('!', '')} chance card" width="520" height="344" loading="lazy"><h3>${c}</h3><p>${d}</p></li>`).join('')}</ul></div></section>`).join('') + `
<section class="band night"><div class="wrap prose"><h2>How the deck works</h2><p>The deck is shuffled, and every card comes up once before any card repeats. If a card moves you on to a ladder or a fire, that counts too. The exceptions are the cards that only swap places, and Rope Rescue: nobody takes a ladder or fire after those.</p><p>Prefer a simpler game? You can turn chance cards off.</p></div></section>` + last('chance_cards', 'Feeling lucky?'),
});

/* ---------- Fire station ---------- */
page({
  path: '/fire-station', crumb: 'Fire station', title: 'Fire Station: Boards, Pieces, Ranks and Medals to Unlock',
  desc: 'Everything you can unlock in Fires and Ladders by playing: 7 boards, 12 pieces, 6 dice, 5 celebrations, 15 ranks and 10 medals. Nothing costs money.',
  body: hero('harbour', 'Fire station', 'Build your fire station', '<strong>Everything in Fires and Ladders is unlocked by playing, never by paying.</strong> Finish games to earn XP, climb 15 ranks and spin the Callout Wheel for new boards, pieces, dice, cards and modes.') + `
<section class="band paper"><div class="wrap"><h2>The 7 boards</h2><p class="lead">The rules are the same on every board. The view isn’t.</p>
<ul class="cards">${boards.map(([id, n, t, r]) => `<li><img src="${id === 'night-city' ? '/images/hero.webp' : `/images/scenes/${id}-960.webp`}" alt="The ${n} board artwork" width="960" height="540" style="aspect-ratio:16/9;object-fit:cover" loading="lazy"><h3>${n}</h3><p>${t}</p><p class="fine">${r}</p></li>`).join('')}</ul></div></section>
<section class="band paper" style="padding-top:0"><div class="wrap"><h2>The 12 pieces</h2><ul class="crew">${pieces.map(([f, n, t, r]) => `<li><img src="/images/pieces/${f}.webp" alt="${n} playing piece" width="176" height="210" loading="lazy"><div><strong style="display:block">${n}</strong><small>${t}. ${r}.</small></div></li>`).join('')}</ul></div></section>
<section class="band night"><div class="wrap split"><div><h2>The 15 ranks</h2><p class="lead">Every finished game earns XP for the whole household, whoever wins. A win earns more.</p><p>Each promotion brings a spin of the wheel. After Legend, more XP keeps earning more spins.</p></div>
<ol class="climb" reversed>${[...ranks].reverse().map(([n, x]) => `<li>${n}<span>${x.toLocaleString('en-GB')} XP</span></li>`).join('')}</ol></div></section>
<section class="band plum night"><div class="wrap"><h2>The 10 medals</h2><p class="lead">Medals are Game Center achievements too, if you’re signed in.</p><ul class="medals" style="grid-template-columns:repeat(auto-fill,minmax(270px,1fr))">${medals.map(([f, n, t]) => `<li><img src="/images/medals/${f}.webp" alt="" width="58" height="58" loading="lazy"><div><strong>${n}</strong>${t}</div></li>`).join('')}</ul></div></section>
<section class="band paper"><div class="wrap"><h2>Dice and celebrations</h2><ul class="swatches">${dice.map(([n, t, c, p]) => `<li><i style="background:${c};--pip:${p}"></i><div><strong>${n}</strong><br>${t}</div></li>`).join('')}</ul>
<h3 style="margin-top:3rem">Five ways to celebrate a win</h3><ul class="plain">${celebrations.map(([n, t]) => `<li><strong>${n}.</strong> ${t}.</li>`).join('')}</ul></div></section>
<section class="band night"><div class="wrap prose"><h2>How to earn spins</h2><ul class="plain"><li><strong>Play your first game.</strong> It comes with a free welcome spin.</li><li><strong>Get promoted.</strong> Every new rank wins a spin.</li><li><strong>Turn up.</strong> Work through the 7-day shift roster for spins on days 3 and 7.</li><li><strong>Answer callouts.</strong> Three small jobs a day earn bonus XP, which speeds up your next promotion.</li></ul><p>Each spin wins something you don’t already have. Spins can’t be bought.</p></div></section>` + last('fire_station', 'Your station is waiting'),
});

/* ---------- Snakes and ladders guide ---------- */
const guideFaq = [
  ['Is snakes and ladders luck or skill?', 'It’s all luck. You never make a decision, so a four-year-old has the same chance as a grown-up. That’s why it works so well for mixed ages.'],
  ['Does going first help in snakes and ladders?', 'A little. In our simulated two-player games, the player who went first won 51.2% of the time. With six players, the first won 17.9% and the last won 15.4%.'],
  ['How many turns does snakes and ladders take?', 'In our simulation, a two-player game took 56 dice rolls on average, or 28 each. With four players it took 93 rolls, or about 23 each.'],
  ['Can you play snakes and ladders on your own?', 'On a real board you’d have to roll for everyone. In an app such as Fires and Ladders, the computer plays the other pieces.'],
];
page({
  path: '/snakes-and-ladders', crumb: 'Snakes and ladders guide', title: 'Snakes and Ladders Guide: Rules, Odds and History',
  desc: 'How to play snakes and ladders, how long a game takes, whether going first helps and where it came from. With results from 750,000 simulated games.',
  ld: [{ '@type': 'Article', headline: 'Snakes and ladders: rules, odds and history', description: 'Rules, simulated odds and the history of snakes and ladders.', image: `${SITE}/images/share.jpg`, datePublished: UPDATED, dateModified: UPDATED, author: { '@id': ORG['@id'] }, publisher: { '@id': ORG['@id'] }, mainEntityOfPage: `${SITE}/snakes-and-ladders`, citation: ['https://collections.vam.ac.uk/item/O26003/snakes-and-ladders-board-game-unknown/', 'https://en.wikipedia.org/wiki/Snakes_and_ladders'] }, faqLd(guideFaq)],
  body: hero('bridge', 'Snakes and ladders guide', 'Snakes and ladders: rules, odds and history', '<strong>Snakes and ladders is a dice race for two or more players on a board numbered 1 to 100.</strong> Ladders move you up, snakes move you down, and the first to reach 100 wins.') + `
<section class="band paper"><div class="wrap prose">
<h2>The rules of snakes and ladders</h2>
<ol><li>Everyone starts at the bottom of the board and takes turns to roll one dice.</li><li>Move forward by the number you rolled. The squares zigzag: left to right, then right to left.</li><li>Land at the bottom of a ladder and climb to the top.</li><li>Land on a snake’s head and slide down to its tail.</li><li>The first player to reach square 100 wins.</li></ol>
<p>Families differ on two points. Many say you need the exact number to land on 100, and some give you another roll for a six. Agree both before you start.</p>
<h2>How long does a game take?</h2>
<p>We simulated 150,000 games for each number of players. Two players needed 56 rolls between them on average. Adding players makes the game longer overall, but each person takes slightly fewer turns, because there are more chances for somebody to get lucky.</p>
<div class="scroll"><table><caption>Average length of a game, and how often the first and last player win</caption><thead><tr><th scope="col">Players</th><th scope="col">Rolls in total</th><th scope="col">Rounds</th><th scope="col">Most games take</th><th scope="col">First player wins</th><th scope="col">Last player wins</th></tr></thead><tbody>${odds.map(([p, r, o, m, f, l]) => `<tr><th scope="row">${p}</th><td>${r}</td><td>${o}</td><td>${m} rolls</td><td>${f}%</td><td>${l}%</td></tr>`).join('')}</tbody></table></div>
<p class="fine">How we did it: 150,000 simulated games per row on randomly laid-out 100-square boards from Fires and Ladders, each with four ladders and four fires in place of snakes. Exact finish on, no chance cards. “Most games” is the middle 80%. A traditional board with more snakes and ladders will give different numbers.</p>
<h2>Where snakes and ladders came from</h2>
<p>The game began in India, where versions were known by names including gyan chaupar and moksha patam. It was a lesson in morals as much as a race: ladders stood for virtues, snakes for vices, and the last square for spiritual freedom.</p>
<p>It reached England in the 1890s. Early English boards kept the moral lessons but swapped in Victorian virtues and vices. Over time those faded, and the simple race we know was left.</p>
<p class="fine">Sources: <a href="https://collections.vam.ac.uk/item/O26003/snakes-and-ladders-board-game-unknown/">Victoria and Albert Museum</a>, <a href="https://en.wikipedia.org/wiki/Snakes_and_ladders">Wikipedia</a>, <a href="https://scroll.in/article/972864/gyan-chaupar-to-snakes-and-ladders-how-a-game-about-a-karmic-journey-became-a-plaything-for-kids">Scroll.in</a>.</p>
<h2>What children get from it</h2>
<p>Counting to six, reading numbers up to 100, taking turns, and losing without throwing the board. Let them move their own piece and count each square out loud.</p>
<h2>Quick answers</h2><div class="faq">${faqHtml(guideFaq)}</div>
<h2>Play it with firefighters</h2>
<p>Fires and Ladders is our free version for iPhone and iPad. Fires replace the snakes, the board changes every game, and you can play the computer when nobody else is around.</p>
<p class="next"><a href="/play">Play a full game in your browser</a><a href="/printables">Print a free board</a><a href="/how-to-play">Read the full rules</a></p>
</div></section>` + last('guide', 'Swap the snakes for fires'),
});

/* ---------- Parents ---------- */
page({
  path: '/parents', crumb: 'Parents and teachers', title: 'Fires and Ladders for Parents and Teachers: Ads, Data, Age',
  desc: 'What parents and teachers ask about Fires and Ladders: age rating, ads, data, cost, offline play and counting practice. Plain answers, nothing hidden.',
  ld: [faqLd(faqs['Children'])],
  body: hero('firehouse', 'Parents and teachers', 'For parents and teachers', '<strong>Fires and Ladders is a free counting and turn-taking game, rated 4+, with ads but no in-app purchases, chat or accounts.</strong> Here’s everything you’d want to know first.') + `
<section class="band paper"><div class="wrap prose">
<h2>What it costs</h2><p>Nothing. There are no in-app purchases and no subscriptions. Wheel spins can’t be bought.</p>
<h2>What children practise</h2><ul class="plain"><li><strong>Counting on.</strong> They roll, count the squares and drag their own piece. The game asks them to try again if they miscount.</li><li><strong>Reading numbers to 100.</strong> Every square is numbered.</li><li><strong>Taking turns.</strong> The screen shows clearly whose go it is.</li><li><strong>Coping with bad luck.</strong> Everyone slides down a hose sooner or later.</li></ul>
<h2>Ads</h2><p>Ads pay for the game: a banner, and an occasional full-screen ad after a game. On iPhone and iPad they come from Google AdMob. Where the law requires it, for example in the UK and EEA, you’re asked for consent first. Where that form applies, you can change your choice in Settings under Ad privacy choices.</p>
<h2>Data</h2><p>There’s no account, chat or social feed. Player names and saved games stay on the device. The app does send usage and crash data to Google Firebase, tied to random identifiers. The <a href="https://www.tayloriellos.co.uk/privacy#fires-and-ladders">privacy policy</a> has the full detail.</p>
<h2>Offline and on the move</h2><p>No Wi-Fi or mobile data is needed to play. The game saves itself, so you can stop whenever you arrive.</p>
<h2>Accessibility</h2><p>The iPhone and iPad game supports VoiceOver.</p>
<h2>In class, or at a fire station open day</h2><p>Up to six players can share one iPad. Try Team Up for a bigger group: Red Watch against Blue Watch, with children taking turns to roll for their side.</p><p>There are <a href="/printables">free printables</a> too: a board, pieces, chance cards and counting worksheets with answers.</p><p>Questions are welcome at <a href="mailto:hello@tayloriellos.co.uk">hello@tayloriellos.co.uk</a>.</p>
<h2>More questions</h2><div class="faq">${faqHtml(faqs['Children'])}</div>
</div></section>` + last('parents', 'Ready for family game night?'),
});

/* ---------- FAQ ---------- */
page({
  path: '/faq', crumb: 'FAQ', title: 'Fires and Ladders FAQ: Price, Players, Offline, Android',
  desc: 'Short answers about Fires and Ladders: is it free, how many can play, does it work offline, is it on Android, what age is it for and how do unlocks work?',
  ld: [faqLd(allFaqs)],
  body: hero('downtown', 'FAQ', 'Questions, answered', 'Everything people ask about Fires and Ladders. Something missing? Email <a href="mailto:hello@tayloriellos.co.uk">hello@tayloriellos.co.uk</a>.') + `
<section class="band paper"><div class="wrap prose faq">${Object.entries(faqs).map(([h, l]) => `<h2>${h}</h2>\n${faqHtml(l)}`).join('\n')}</div></section>` + last('faq'),
});

/* ---------- Press ---------- */
const facts = [['Name', 'Fires and Ladders: Board Game'], ['Developer', 'Tayloriellos, Tring'], ['Price', 'Free, ad supported, no in-app purchases'], ['Platforms', 'iPhone and iPad (iOS and iPadOS 26.0 or later). Android in testing'], ['Version', `${VERSION}, released 16 December 2026`], ['First released', '18 November 2025'], ['Age rating', '4+'], ['Players', '2 to 6 on one device, or against the computer'], ['App Store', `<a href="${STORE}">apps.apple.com/app/fires-and-ladders/id6755175089</a>`], ['Contact', '<a href="mailto:hello@tayloriellos.co.uk">hello@tayloriellos.co.uk</a>']];
page({
  path: '/press', crumb: 'Press', title: 'Fires and Ladders Press Kit: Screenshots, Facts, Video',
  desc: 'Press kit for Fires and Ladders, the free firefighter snakes and ladders game for iPhone and iPad. Fact sheet, screenshots, icon and gameplay video.',
  body: hero('harbour', 'Press', 'Press kit', 'Fires and Ladders is a free snakes and ladders board game with a firefighter twist. Players climb ladders, dodge fires and race to the exit on square 100. It supports 2 to 6 players on one device and works offline.') + `
<section class="band paper"><div class="wrap split"><div><h2>Fact sheet</h2><table>${facts.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</table>
<p><a class="btn" href="/press-kit/fires-and-ladders-press-kit.zip" download>Download the press kit</a></p><p class="fine">13 screenshots, 6 painted scenes, icon, banner, gameplay clip and fact sheet, 16 MB. You’re welcome to use them in coverage of the game. The gameplay clip is <a href="/video/gameplay.mp4">here as an MP4</a>.</p></div>
<div style="max-width:290px;margin:auto">${clip('gameplay', 'Gameplay clip')}</div></div></section>
<section class="band night"><div class="wrap prose"><h2>Story ideas</h2>
<h3>Does going first help at snakes and ladders?</h3><p>We simulated 750,000 games to find out. With two players, whoever goes first wins ${odds[0][4]}% of the time. With six, the first player wins ${odds[4][4]}% and the last ${odds[4][5]}%. <a href="/snakes-and-ladders">See the numbers and how we got them</a>.</p>
<h3>A free activity for families and schools</h3><p>A <a href="/printables">printable board, pieces, cards and counting worksheets</a>, free with no sign-up. There’s also a <a href="/play">version to play in a browser</a>.</p></div></section>` + last('press', 'Try it yourself'),
});

page({ path: '/404', title: 'Page not found: Fires and Ladders', desc: 'That page isn’t here.', noindex: true, body: hero('downtown', 'Lost', 'Down the hose!', 'That page isn’t here. You’ve slid back to square 1.') + `<section class="band night"><div class="wrap"><p class="next"><a href="/">Back to the start</a><a href="/how-to-play">How to play</a><a href="/faq">FAQ</a></p></div></section>` });

/* ---------- For crawlers ---------- */
writeFileSync(new URL('sitemap.xml', OUT), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(([p]) => `  <url><loc>${SITE}${p}</loc><lastmod>${UPDATED}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(new URL('llms.txt', OUT), `# Fires and Ladders

> Fires and Ladders is a free snakes and ladders board game for iPhone and iPad with a firefighter twist. Two to six players share one device, or play the computer. Ladders move you up, fires send you down a hose, and the first to land on square 100 wins. It works offline and has ads but no in-app purchases.

- App Store: ${STORE}
- Developer: Tayloriellos, Tring, UK (hello@tayloriellos.co.uk)
- Requires: iOS or iPadOS 26.0 or later. Rated 4+. Version ${VERSION}. The Android version is in testing and is not on Google Play.

## Pages

${pages.map(([p, t, d]) => `- [${t}](${SITE}${p}): ${d}`).join('\n')}

## Questions and answers

${allFaqs.map(([a, b]) => `### ${a}\n${plain(b)}`).join('\n\n')}
`);
console.log(`Built ${pages.length} pages and the 404.`);
