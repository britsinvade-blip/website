// Makes the PDFs in ../public/printables and their previews. Needs Google Chrome and cwebp.
// Run: node firesandladders-site/src/printables.mjs
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { packs } from './data.mjs';

const PUB = fileURLToPath(new URL('../public/', import.meta.url)), OUT = join(PUB, 'printables');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const img = f => `file://${PUB}images/${f}`.replace(/ /g, '%20');
// The same layout as the browser game's full board
const LADDERS = { 3: 24, 9: 31, 28: 47, 54: 75, 62: 83, 72: 90 }, FIRES = { 36: 16, 48: 29, 70: 53, 93: 74, 96: 77 }, CHANCE = [7, 13, 22, 39, 44, 57, 65, 80, 86, 98];
const at = n => { const r = Math.floor((n - 1) / 10); let c = (n - 1) % 10; if (r % 2) c = 9 - c; return { x: c * 100 + 50, y: (9 - r) * 100 + 50 }; };

function board(plain) {
  const ink = '#2b1208', c = v => plain ? '#fff' : v; let s = '';
  for (let n = 1; n <= 100; n++) {
    const p = at(n), alt = (p.x - 50 + p.y - 50) / 100 % 2;
    const fill = n === 100 ? '#2f9a55' : CHANCE.includes(n) ? '#bfe3dd' : FIRES[n] ? '#f6c6a8' : alt ? '#efdcb8' : '#fdf2db';
    s += `<rect x="${p.x - 49}" y="${p.y - 49}" width="98" height="98" rx="6" fill="${c(fill)}" stroke="${plain ? '#555' : '#c9a877'}" stroke-width="${plain ? 2 : 1}"/>`;
    s += n === 100 ? `<text x="${p.x}" y="${p.y + 10}" text-anchor="middle" class="exit" fill="${plain ? ink : '#fff'}">EXIT</text>` : '';
    if (CHANCE.includes(n)) s += `<circle cx="${p.x}" cy="${p.y + 8}" r="25" fill="${c('#0d7c7c')}" stroke="${ink}" stroke-width="3"/><text x="${p.x}" y="${p.y + 21}" text-anchor="middle" class="q" fill="${plain ? ink : '#fff'}">?</text>`;
  }
  for (const [f, t] of Object.entries(FIRES)) {
    const a = at(+f), b = at(t), an = Math.atan2(b.y - a.y, b.x - a.x); let d = '';
    for (let i = 0; i <= 40; i++) { const k = i / 40, o = Math.sin(k * Math.PI * 2.5) * 30 * Math.sin(k * Math.PI); d += `${i ? 'L' : 'M'}${(a.x + (b.x - a.x) * k - Math.sin(an) * o).toFixed(1)} ${(a.y + (b.y - a.y) * k + Math.cos(an) * o).toFixed(1)}`; }
    for (const [col, w] of plain ? [[ink, 22], ['#fff', 16]] : [['#3b0d06', 24], ['#c9301c', 17], ['#ee6a4c', 5]]) s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
    s += `<circle cx="${b.x}" cy="${b.y}" r="13" fill="${c('#e8a842')}" stroke="${ink}" stroke-width="4"/>`;
  }
  for (const [l, t] of Object.entries(LADDERS)) {
    const a = at(+l), b = at(t), len = Math.hypot(b.x - a.x, b.y - a.y); let g = '';
    for (const [col, w] of [[ink, 16], [c('#edb344'), 9]]) { for (let x = 16; x < len - 6; x += 25) g += `<path d="M${x}-17V17" stroke="${col}" stroke-width="${w - 1}"/>`; g += `<path d="M-8-18H${len + 8}M-8 18H${len + 8}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; }
    s += `<g transform="translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI})">${g}</g>`;
  }
  for (const f of Object.keys(FIRES)) { const a = at(+f); for (const [col, k] of plain ? [['#fff', 1], ['#fff', .55]] : [['#d9361a', 1], ['#ff8a22', .72], ['#ffe07a', .42]]) s += `<path d="M0 0C-40 0-40-38-20-56C-20-42-10-40-8-46C-14-70 4-84 8-98C10-78 38-60 34-28C32-8 18 0 0 0Z" fill="${col}" ${plain ? `stroke="${ink}" stroke-width="${3 / k}"` : ''} transform="translate(${a.x} ${a.y + 40}) scale(${k})"/>`; }
  // Numbers go on last, so no ladder or hose hides one
  for (let n = 1; n < 100; n++) { const p = at(n); s += `<text x="${p.x - 42}" y="${p.y - 24}" class="num">${n}</text>`; }
  return `<svg class="board" viewBox="-6 -6 1012 1012"><rect x="-6" y="-6" width="1012" height="1012" rx="12" fill="${plain ? '#fff' : '#78401c'}" stroke="${ink}" stroke-width="${plain ? 3 : 0}"/>${s}</svg>`;
}

const top = (t, sub = '') => `<header><img src="${img('icon-180.webp')}"><div><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ''}</div></header>`;
const foot = text => `<footer><div>${text}</div><img src="${img('get-qr.svg')}"><p><b>Get the free app</b><br>iPhone and iPad<br>firesandladders.tayloriellos.co.uk</p></footer>`;
const rules = '<b>How to play.</b> Everyone starts on square 1. Take turns to roll one dice and move that many squares. Land at the foot of a ladder: climb it. Land on a fire: slide down the hose. Land on a ? square: take a chance card. You need the exact number to land on 100, and the first one there wins.';
const page = (body, cls = '') => `<section class="${cls}">${body}</section>`;

const crew = [['woman_1', 'Firefighter'], ['man_0', 'Firefighter'], ['dalmatian', 'Dalmatian'], ['fireEngine', 'Fire engine'], ['helicopter', 'Helicopter'], ['fireBoat', 'Fireboat']];
const pips = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const net = (() => {
  // Opposite faces add up to seven once it is folded
  const cell = (n, x, y) => `<rect x="${x}" y="${y}" width="100" height="100" fill="#fffaf0" stroke="#2b1208" stroke-width="1.5"/>` + pips[n].map(i => `<circle cx="${x + 25 + i % 3 * 25}" cy="${y + 25 + Math.floor(i / 3) * 25}" r="9" fill="#cc331c"/>`).join('');
  const tab = p => `<path d="${p}" fill="#f2e0bd" stroke="#2b1208" stroke-width="1.5"/>`;
  return `<svg viewBox="0 -26 430 352">${tab('M225 0l10-22h80l10 22z')}${tab('M225 300l10 22h80l10-22z')}${tab('M225 0l-22 10v80l22 10z')}${tab('M325 0l22 10v80l-22 10z')}${tab('M225 200l-22 10v80l22 10z')}${tab('M325 200l22 10v80l-22 10z')}
  ${cell(1, 25, 100)}${cell(2, 125, 100)}${cell(3, 225, 0)}${cell(6, 225, 100)}${cell(4, 225, 200)}${cell(5, 325, 100)}${tab('M25 100l-20 10v80l20 10z')}</svg>`;
})();

const GAPS = [3, 6, 8, 12, 15, 17, 21, 24, 28, 30, 33, 35, 39, 42, 46, 48, 51, 54, 57, 60, 63, 65, 69, 72, 74, 78, 81, 85, 87, 90, 94, 96, 99];
const grid = answers => `<div class="grid">${Array.from({ length: 100 }, (_, i) => { const row = 9 - Math.floor(i / 10), n = row % 2 ? row * 10 + 10 - i % 10 : row * 10 + i % 10 + 1; return `<i class="${GAPS.includes(n) ? 'gap' : ''}">${GAPS.includes(n) && !answers ? '' : n}</i>`; }).join('')}</div>`;
const moves = [[4, 3], [11, 5], [23, 4], [38, 6], [47, 5], [56, 2], [69, 4], [75, 6], [84, 1], [94, 6]];
const rides = [...Object.entries(LADDERS).slice(0, 3).map(([a, b]) => [`The ladder goes from ${a} up to ${b}. How many squares is that?`, b - a]), ...Object.entries(FIRES).slice(0, 3).map(([a, b]) => [`The hose goes from ${a} down to ${b}. How many squares is that?`, a - b])];
const sum = (t, a) => `<li>${t} <u>${a ?? ''}</u></li>`;
const sheets = answers => page(top(answers ? 'Answers: missing numbers' : 'The numbers went up in smoke!', answers ? '' : 'Fill in the missing numbers. Start at the bottom left and zigzag up, like the game.') + grid(answers) + (answers ? '' : '<p class="name">Name:</p>')) +
  page(top(answers ? 'Answers: where do you land?' : 'Where do you land?', answers ? '' : 'Count on from your square. Use the board to help.') + `<ol class="sums">${moves.map(([a, b]) => sum(`You’re on ${a} and roll a ${b}. You land on`, answers ? a + b : null)).join('')}</ol><h2>Ladders and hoses</h2><ol class="sums">${rides.map(([t, a]) => sum(t, answers ? a : null)).join('')}</ol>` + foot(''));

const docs = {
  'fires-and-ladders-board': page(top('Fires and Ladders', 'A printable snakes and ladders board, with fires for snakes') + board(false) + foot(rules)),
  'colour-in-board': page(top('Colour in your own board', 'Then play on it!') + board(true) + foot(rules)),
  'pieces-and-dice': page(top('Pieces and dice', 'Print on card if you can. Grown-ups, help with the scissors.') + `<div class="crew">${crew.map(([f, n]) => `<div class="stand"><span>glue</span><img class="up" src="${img(`pieces/${f}.webp`)}"><hr><img src="${img(`pieces/${f}.webp`)}"><span>glue</span></div>`).join('')}</div><p><b>Pieces:</b> cut out each strip, fold it in half along the dotted line, then fold both glue tabs under and stick them to a coin or a square of card.</p><div class="die">${net}<p><b>Dice:</b> cut around the outside, fold along every line and glue the tabs inside.</p></div>` + foot('')),
  'chance-cards': page(`<div class="deck">${packs[0][2].map(([f, n, t]) => `<div><img src="${img(`cards/${f}.webp`)}"><h3>${n}</h3><p>${t}</p></div>`).join('')}</div>`, 'wide'),
  'counting-worksheets': sheets(false) + sheets(true),
};

const css = `@page{size:A4;margin:0}@page wide{size:A4 landscape;margin:0}*{box-sizing:border-box;margin:0}body{font:500 10.5pt/1.4 "Avenir Next",sans-serif;color:#2b1208;-webkit-print-color-adjust:exact;print-color-adjust:exact}
section{width:210mm;height:296.5mm;padding:9mm 11mm;display:flex;flex-direction:column;gap:4mm;overflow:hidden;break-after:page}section:last-child{break-after:auto}.wide{page:wide;width:297mm;height:209.5mm;padding:7mm}
header{display:flex;align-items:center;gap:5mm}header img{width:17mm;border-radius:4mm}h1{font:italic 900 27pt/1 "Avenir Next Condensed";color:#a32411}h2{font:italic 900 19pt/1 "Avenir Next Condensed";color:#a32411}header p{font-size:12pt;margin-top:1mm}
.board{width:188mm;height:188mm}.num{font:700 20px "Avenir Next";stroke:#fff;stroke-width:5px;paint-order:stroke;stroke-linejoin:round}.exit{font:italic 900 30px "Avenir Next Condensed"}.q{font:900 36px "Avenir Next Condensed"}
footer{margin-top:auto;display:flex;align-items:center;gap:4mm;font-size:9.5pt;line-height:1.38}footer div{flex:1}footer img{width:23mm}footer p{white-space:nowrap}
.crew{display:grid;grid-template-columns:repeat(6,1fr);gap:3mm}.stand{border:.4mm solid #2b1208;text-align:center;border-radius:1mm}.stand img{height:33mm;width:100%;object-fit:contain;object-position:50% 100%;display:block;padding:1mm}.stand .up{rotate:180deg}.stand hr{border:0;border-top:.5mm dotted #2b1208}.stand span{display:block;background:#f2e0bd;font-size:8pt;padding:1.4mm}
.die{display:flex;align-items:center;gap:8mm}.die svg{width:118mm;flex:none}
.deck{display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(3,1fr);height:100%;border:.3mm dashed #777;border-width:.3mm 0 0 .3mm}.deck>div{border:.3mm dashed #777;border-width:0 .3mm .3mm 0;padding:2.5mm;text-align:center;overflow:hidden}.deck img{height:36mm;border-radius:2mm;max-width:100%}.deck h3{font:italic 900 14pt/1.1 "Avenir Next Condensed";color:#0d6b6b;margin-top:1mm}.deck p{font-size:9pt;line-height:1.3}
.grid{display:grid;grid-template-columns:repeat(10,1fr);border:.6mm solid #2b1208}.grid i{font:700 17pt "Avenir Next";aspect-ratio:1;display:grid;place-items:center;border:.25mm solid #2b1208}.gap{background:#fbe3d2;color:#a32411}.name{font-size:14pt;border-bottom:.3mm solid #2b1208;margin-top:8mm}
.sums{font-size:13.5pt;line-height:2;padding-left:8mm}.sums u{display:inline-block;min-width:20mm;border-bottom:.3mm solid #2b1208;text-decoration:none;text-align:center;font-weight:700;line-height:1.2}`;

mkdirSync(OUT, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'printables-'));
const chrome = (...a) => execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${tmp}/profile`, ...a], { stdio: 'pipe', timeout: 60000 });
try {
  for (const [name, body] of Object.entries(docs)) {
    const html = join(tmp, name + '.html'), wide = body.includes('class="wide"');
    writeFileSync(html, `<!DOCTYPE html><html lang="en-GB"><meta charset="utf-8"><title>Fires and Ladders: ${name.replace(/-/g, ' ')}</title><style>${css}</style>${body}`);
    chrome('--no-pdf-header-footer', `--print-to-pdf=${join(OUT, name + '.pdf')}`, `file://${html}`);
    chrome('--hide-scrollbars', `--window-size=${wide ? '1123,794' : '794,1123'}`, `--screenshot=${tmp}/p.png`, `file://${html}`);
    execFileSync('cwebp', ['-quiet', '-q', '80', '-resize', '560', '0', `${tmp}/p.png`, '-o', join(OUT, name + '.webp')]);
    console.log('Made', name);
  }
} finally { rmSync(tmp, { recursive: true, force: true }); }
