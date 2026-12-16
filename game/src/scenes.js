// scenes.js — the four hand-drawn scenes and their seven differences each.
// A painter receives `alt`, the set of difference ids that are "changed" in
// this panel: the left panel is painted with an empty set, the right panel
// with every id, so the two pictures differ in exactly the listed places.
// Panel space is always 580 x 460; difference x/y/r live in that space.

import { rr, fillRR, circle, ellipse, poly, line, text, sans, starField, glow, verticalSky, lantern, cat, pottedPlant, seeded } from './paint.js';

export const PANEL_W = 580;
export const PANEL_H = 460;

/* ---------------------------------------------------------- Night Market */
function paintMarket(ctx, alt, t) {
  verticalSky(ctx, PANEL_W, PANEL_H, [[0, '#241a4d'], [0.55, '#3d2560'], [1, '#5b2a52']]);
  starField(ctx, PANEL_W, 190, 41, 70, t);
  // Moon: full on the left, a crescent bite taken out on the right.
  glow(ctx, 505, 62, 66, 'rgba(255,236,180,0.28)');
  circle(ctx, 505, 62, 30, '#ffeec2');
  circle(ctx, 494, 52, 6, '#f3d9a0');
  circle(ctx, 516, 74, 4.5, '#f3d9a0');
  if (alt.has('moon')) circle(ctx, 522, 50, 26, '#2c1e55');
  // Rooftop silhouettes with lit windows.
  const roofs = [[0, 150, 130], [118, 118, 110], [356, 132, 120], [462, 104, 118]];
  for (const [x, y, w] of roofs) {
    ctx.fillStyle = '#1d1440';
    ctx.fillRect(x, y, w, 300);
    poly(ctx, [[x - 6, y], [x + w / 2, y - 30], [x + w + 6, y]], '#170f36');
    const rnd = seeded(x + 7);
    for (let i = 0; i < 9; i++) {
      const wx = x + 12 + rnd() * (w - 30);
      const wy = y + 18 + rnd() * 90;
      ctx.fillStyle = rnd() > 0.35 ? 'rgba(255,205,110,0.9)' : 'rgba(90,80,140,0.7)';
      ctx.fillRect(wx, wy, 11, 15);
    }
  }
  // Two swags of festoon bulbs; one bulb has gone dark on the right.
  for (const [y0, sag, seed] of [[96, 44, 3], [140, 38, 9]]) {
    ctx.strokeStyle = 'rgba(20,12,40,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, y0);
    ctx.quadraticCurveTo(PANEL_W / 2, y0 + sag * 2, PANEL_W + 6, y0 - 8);
    ctx.stroke();
    for (let i = 0; i <= 14; i++) {
      const f = i / 14;
      const x = -6 + f * (PANEL_W + 12);
      const y = (1 - f) * (1 - f) * y0 + 2 * (1 - f) * f * (y0 + sag * 2) + f * f * (y0 - 8);
      const dark = alt.has('bulb') && y0 === 96 && i === 7;
      const cols = ['#ffd166', '#ff8fa3', '#7fe0c3', '#8ecbff'];
      if (!dark) glow(ctx, x, y + 9, 15, 'rgba(255,210,120,0.35)');
      line(ctx, x, y, x, y + 5, '#140c2e', 2);
      circle(ctx, x, y + 10, 5, dark ? '#4a4066' : cols[(i + seed) % 4]);
    }
  }
  // Ground: cobbles and a puddle catching the light.
  ctx.fillStyle = '#2a1a44';
  ctx.fillRect(0, 398, PANEL_W, 62);
  const rndG = seeded(77);
  for (let i = 0; i < 46; i++) {
    ellipse(ctx, rndG() * PANEL_W, 404 + rndG() * 50, 16 + rndG() * 18, 5, 'rgba(120,95,170,0.35)');
  }
  ellipse(ctx, 300, 434, 86, 11, 'rgba(255,190,110,0.20)');
  ellipse(ctx, 300, 434, 52, 6, 'rgba(255,220,160,0.22)');

  // Left stall: striped awning (stripes change colour), steaming bowls.
  stall(ctx, 26, 214, 238, alt.has('awning') ? '#1f9e8f' : '#d94f5c', '#fff1d6');
  fillRR(ctx, 62, 272, 166, 30, 7, '#2c1a4a');
  sans(ctx, 'SOUP · DUMPLINGS', 145, 288, 15, '#ffe9c4');
  for (let i = 0; i < 3; i++) bowl(ctx, 78 + i * 62, 338, t, i);
  // Right stall: the painted sign loses a letter's shape.
  stall(ctx, 322, 214, 232, '#e8873a', '#fff1d6');
  fillRR(ctx, 352, 238, 172, 44, 8, '#2c1a4a');
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  rr(ctx, 352, 238, 172, 44, 8);
  ctx.stroke();
  text(ctx, alt.has('sign') ? 'RAMEM' : 'RAMEN', 438, 261, 30, '#ffd166');
  // Pickle jars on the right counter: four become three.
  const jars = alt.has('jars') ? 3 : 4;
  for (let i = 0; i < jars; i++) jar(ctx, 368 + i * 44, 330, ['#7fc95e', '#e86a5e', '#f2b84b', '#9b7ede'][i]);
  jar(ctx, 520, 330, '#5ec8c0');
  // Hanging lanterns; the middle one blushes pink on the right.
  line(ctx, 92, 168, 92, 196, '#140c2e', 2);
  lantern(ctx, 92, 222, 24, '#ffb84d', '#a83e2e');
  line(ctx, 290, 158, 290, 182, '#140c2e', 2);
  lantern(ctx, 290, 208, 27, alt.has('lantern') ? '#ff7fa5' : '#ffcf5e', '#a83e2e');
  line(ctx, 492, 168, 492, 196, '#140c2e', 2);
  lantern(ctx, 492, 222, 24, '#ffb84d', '#a83e2e');
  // Crates, a bicycle wheel leaning by, and the market cat.
  crate(ctx, 22, 404, 66, 38);
  crate(ctx, 98, 410, 96, 34);
  ctx.strokeStyle = '#8ecbff';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(272, 392, 26, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    line(ctx, 272, 392, 272 + Math.cos(a) * 25, 392 + Math.sin(a) * 25, 'rgba(142,203,255,0.55)', 1.5);
  }
  cat(ctx, 150, 392, 1.05, '#f2a65a', { collar: alt.has('cat') ? null : '#d94f5c', tailTip: '#fff1d6' });
  // Moth mascot fluttering near the middle lantern.
  moth(ctx, 332 + Math.sin(t * 1.3) * 7, 176 + Math.cos(t * 1.7) * 5, t);
}

function stall(ctx, x, y, w, stripe, cream) {
  ctx.fillStyle = '#4a2c20';
  ctx.fillRect(x + 6, y + 66, 9, 128);
  ctx.fillRect(x + w - 15, y + 66, 9, 128);
  fillRR(ctx, x, y + 118, w, 16, 4, '#7a4a2c');           // counter top
  ctx.fillStyle = '#5d3822';
  ctx.fillRect(x + 4, y + 134, w - 8, 62);                 // counter body
  for (let i = 0; i < 5; i++) line(ctx, x + 14 + i * (w - 28) / 4, y + 140, x + 14 + i * (w - 28) / 4, y + 190, 'rgba(0,0,0,0.25)', 3);
  ctx.fillStyle = 'rgba(255,190,110,0.13)';                // warm interior
  ctx.fillRect(x + 12, y + 40, w - 24, 80);
  // Scalloped striped awning.
  const stripes = 8;
  for (let i = 0; i < stripes; i++) {
    const sx = x - 8 + (i * (w + 16)) / stripes;
    ctx.fillStyle = i % 2 ? cream : stripe;
    ctx.beginPath();
    ctx.moveTo(sx, y + 8);
    ctx.lineTo(sx + (w + 16) / stripes, y + 8);
    ctx.lineTo(sx + (w + 16) / stripes - 4, y + 44);
    ctx.arc(sx + (w + 16) / stripes / 2 - 2, y + 44, (w + 16) / stripes / 2 - 1, 0, Math.PI);
    ctx.lineTo(sx + 4, y + 44);
    ctx.closePath();
    ctx.fill();
  }
  fillRR(ctx, x - 10, y, w + 20, 12, 5, stripe);
}

function bowl(ctx, x, y, t, i) {
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  for (const dx of [-10, 2]) {
    ctx.beginPath();
    const wob = Math.sin(t * 2.2 + i * 2 + dx) * 5;
    ctx.moveTo(x + dx, y - 14);
    ctx.bezierCurveTo(x + dx + 8 + wob, y - 24, x + dx - 8 - wob, y - 32, x + dx + wob, y - 44);
    ctx.stroke();
  }
  poly(ctx, [[x - 24, y], [x + 24, y], [x + 15, y + 17], [x - 15, y + 17]], '#3e7cb1');
  ellipse(ctx, x, y, 24, 6, '#f7d08a');
  circle(ctx, x - 7, y - 1, 4, '#7fc95e');
  circle(ctx, x + 8, y, 4, '#e86a5e');
}

function jar(ctx, x, y, fill) {
  fillRR(ctx, x - 15, y - 34, 30, 40, 7, 'rgba(210,235,255,0.35)');
  fillRR(ctx, x - 12, y - 22, 24, 26, 5, fill);
  fillRR(ctx, x - 16, y - 41, 32, 9, 3, '#a83e2e');
  circle(ctx, x - 5, y - 12, 4, 'rgba(255,255,255,0.5)');
  circle(ctx, x + 6, y - 4, 3.4, 'rgba(255,255,255,0.45)');
}

function crate(ctx, x, y, w, h) {
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(40,20,8,0.55)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  line(ctx, x + 2, y + 2, x + w - 2, y + h - 2, 'rgba(40,20,8,0.4)', 2.5);
  line(ctx, x + w - 2, y + 2, x + 2, y + h - 2, 'rgba(40,20,8,0.4)', 2.5);
}

export function moth(ctx, x, y, t) {
  const flap = 0.55 + 0.45 * Math.sin(t * 14);
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, -11, -4, 13, 7 * flap + 2, 'rgba(255,233,184,0.92)', -0.6);
  ellipse(ctx, 11, -4, 13, 7 * flap + 2, 'rgba(255,233,184,0.92)', 0.6);
  ellipse(ctx, -9, 6, 9, 5 * flap + 1.5, 'rgba(242,197,140,0.9)', 0.5);
  ellipse(ctx, 9, 6, 9, 5 * flap + 1.5, 'rgba(242,197,140,0.9)', -0.5);
  ellipse(ctx, 0, 1, 4.4, 10, '#8a5a33');
  circle(ctx, 0, -9, 4.6, '#8a5a33');
  line(ctx, -2, -12, -9, -20, '#8a5a33', 1.6);
  line(ctx, 2, -12, 9, -20, '#8a5a33', 1.6);
  circle(ctx, -9, -20, 2, '#ffd166');
  circle(ctx, 9, -20, 2, '#ffd166');
  ctx.restore();
}

/* ------------------------------------------------------------- Lighthouse */
function paintHarbor(ctx, alt, t) {
  verticalSky(ctx, PANEL_W, PANEL_H, [[0, '#2e2a63'], [0.42, '#8a4a7d'], [0.68, '#e8836b'], [0.72, '#f7b267']]);
  starField(ctx, PANEL_W, 130, 123, 46, t, '#ffe9d0');
  glow(ctx, 336, 298, 130, 'rgba(255,170,90,0.35)');
  circle(ctx, 336, 304, 38, '#ffb267'); // low sun
  // Clouds.
  for (const [x, y, s, c] of [[96, 84, 1, 'rgba(70,50,110,0.85)'], [330, 58, 0.8, 'rgba(90,58,120,0.8)'], [470, 120, 0.7, 'rgba(120,70,120,0.75)'], [210, 150, 0.6, 'rgba(150,84,120,0.6)']]) {
    ellipse(ctx, x, y, 52 * s, 15 * s, c);
    ellipse(ctx, x - 30 * s, y + 6 * s, 34 * s, 11 * s, c);
    ellipse(ctx, x + 34 * s, y + 5 * s, 38 * s, 12 * s, c);
  }
  // Gulls — one of the flock is missing on the right.
  const gulls = [[86, 92], [128, 70], [176, 104], [238, 66], [300, 96]];
  gulls.forEach(([x, y], i) => {
    if (alt.has('gull') && i === 2) return;
    const flap = Math.sin(t * 3 + i * 1.7) * 5;
    ctx.strokeStyle = '#fff4e0';
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 18, y + flap);
    ctx.quadraticCurveTo(x - 6, y - 9, x, y);
    ctx.quadraticCurveTo(x + 6, y - 9, x + 18, y + flap);
    ctx.stroke();
  });
  // Distant headland + tiny ship.
  poly(ctx, [[0, 318], [120, 288], [250, 318]], '#3a2c5e');
  ctx.fillStyle = '#2c214e';
  ctx.fillRect(52, 300, 34, 7);
  poly(ctx, [[66, 300], [66, 282], [80, 300]], '#e8ddff');
  // Sea.
  ctx.save();
  ctx.translate(0, 318);
  const sea = ctx.createLinearGradient(0, 0, 0, 142);
  sea.addColorStop(0, '#9a5a86');
  sea.addColorStop(0.25, '#5a447e');
  sea.addColorStop(1, '#26245c');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, PANEL_W, 142);
  // Sun glitter path.
  const rndS = seeded(31);
  for (let i = 0; i < 60; i++) {
    const y = rndS() * 130;
    const spread = 14 + y * 0.55;
    const x = 336 + (rndS() - 0.5) * 2 * spread + Math.sin(t * 2 + i) * 3;
    ctx.globalAlpha = 0.25 + rndS() * 0.55;
    fillRR(ctx, x, y, 8 + rndS() * 22, 2.6, 1.3, '#ffc98a');
  }
  ctx.globalAlpha = 1;
  // Wavelets.
  ctx.strokeStyle = 'rgba(220,225,255,0.4)';
  ctx.lineWidth = 2;
  const rndW = seeded(97);
  for (let i = 0; i < 34; i++) {
    const x = rndW() * PANEL_W;
    const y = 8 + rndW() * 126;
    const w = 14 + rndW() * 26;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 4, x + w, y);
    ctx.stroke();
  }
  ctx.restore();

  // Rocky point + lighthouse; its middle band changes colour, flag too.
  poly(ctx, [[398, 460], [428, 330], [520, 318], [580, 356], [580, 460]], '#33284f');
  poly(ctx, [[428, 330], [520, 318], [545, 348], [445, 356]], '#463a66');
  const lx = 478;
  // Light beam sweeping gently.
  ctx.save();
  ctx.globalAlpha = 0.16;
  const beamA = Math.sin(t * 0.5) * 0.05;
  poly(ctx, [[lx, 118], [lx - 330, 74 + beamA * 300], [lx - 330, 150 + beamA * 300]], '#ffe9a8');
  ctx.restore();
  const bands = ['#f4ead8', '#d94f5c', alt.has('band') ? '#1f9e8f' : '#f4ead8', '#d94f5c', '#f4ead8'];
  bands.forEach((c, i) => {
    const y = 150 + i * 38;
    const wTop = 30 + i * 3.4;
    const wBot = 30 + (i + 1) * 3.4;
    poly(ctx, [[lx - wTop / 2, y], [lx + wTop / 2, y], [lx + wBot / 2, y + 38], [lx - wBot / 2, y + 38]], c);
  });
  fillRR(ctx, lx - 26, 138, 52, 14, 3, '#2c214e');        // gallery
  fillRR(ctx, lx - 15, 108, 30, 32, 4, '#ffd166');        // lamp room
  glow(ctx, lx, 124, 44, 'rgba(255,220,130,0.55)');
  poly(ctx, [[lx - 20, 110], [lx, 88], [lx + 20, 110]], '#2c214e');
  line(ctx, lx, 88, lx, 58, '#2c214e', 3);
  const wave = Math.sin(t * 4) * 3;
  poly(ctx, [[lx, 58], [lx + 30, 64 + wave], [lx, 74]], alt.has('flag') ? '#1f9e8f' : '#ffd166');
  fillRR(ctx, lx - 9, 292, 18, 34, 8, '#2c214e');         // door
  circle(ctx, lx, 206, 6, '#2c214e');                      // portholes
  circle(ctx, lx, 282, 6, '#2c214e');

  // Keeper's cottage on the left; one window goes dark.
  ctx.fillStyle = '#4a3568';
  ctx.fillRect(38, 252, 108, 72);
  poly(ctx, [[28, 254], [92, 214], [156, 254]], '#33234e');
  ctx.fillStyle = '#5d4480';
  ctx.fillRect(118, 222, 16, 30);
  for (const [wx, wy, id] of [[54, 272, 'win'], [96, 272, null], [74, 300, null]]) {
    const dark = id === 'win' && alt.has('win');
    fillRR(ctx, wx, wy, 22, 24, 3, dark ? '#241a44' : '#ffd98a');
    line(ctx, wx + 11, wy, wx + 11, wy + 24, '#4a3568', 2.4);
    line(ctx, wx, wy + 12, wx + 22, wy + 12, '#4a3568', 2.4);
    if (!dark) glow(ctx, wx + 11, wy + 12, 26, 'rgba(255,210,120,0.30)');
  }
  poly(ctx, [[0, 460], [0, 356], [190, 338], [300, 392], [330, 460]], '#2e2350'); // near shore
  // Sailboat with an emblem on its sail: star becomes moon.
  const bx = 218, by = 356 + Math.sin(t * 1.4) * 2.5;
  line(ctx, bx, by - 96, bx, by + 6, '#3a2c20', 4);
  poly(ctx, [[bx + 4, by - 92], [bx + 4, by - 8], [bx + 56, by - 8]], '#fff4e0');
  poly(ctx, [[bx - 4, by - 84], [bx - 4, by - 8], [bx - 42, by - 8]], '#ffd9c2');
  if (alt.has('sail')) {
    circle(ctx, bx + 24, by - 46, 11, '#8a4a7d');
    circle(ctx, bx + 30, by - 50, 9, '#fff4e0');
  } else {
    star(ctx, bx + 24, by - 46, 12, '#d94f5c');
  }
  poly(ctx, [[bx - 52, by], [bx + 62, by], [bx + 44, by + 24], [bx - 34, by + 24]], '#a83e2e');
  fillRR(ctx, bx - 52, by - 4, 114, 8, 3, '#7a2c20');
  ellipse(ctx, bx + 4, by + 34, 62, 6, 'rgba(255,220,190,0.25)');
  // Numbered buoy bobbing in the foreground.
  const uy = 414 + Math.sin(t * 1.8 + 2) * 3;
  poly(ctx, [[282, uy + 26], [300, uy - 22], [318, uy + 26]], '#e8873a');
  fillRR(ctx, 288, uy + 2, 24, 10, 3, '#fff4e0');
  sans(ctx, alt.has('buoy') ? '1' : '7', 300, uy + 18, 17, '#5d2c14');
  ellipse(ctx, 300, uy + 32, 34, 5, 'rgba(255,255,255,0.28)');
  // Dock lantern post at the right edge: lit, or snuffed out.
  line(ctx, 556, 460, 556, 348, '#57457e', 7);
  line(ctx, 556, 348, 528, 348, '#57457e', 6);
  const lit = !alt.has('lamp');
  if (lit) glow(ctx, 526, 370, 46, 'rgba(255,210,120,0.55)');
  fillRR(ctx, 510, 348, 32, 42, 6, '#241a44');
  fillRR(ctx, 515, 354, 22, 30, 4, lit ? '#ffd98a' : '#3a3460');
  poly(ctx, [[506, 350], [526, 336], [546, 350]], '#241a44');
  // Barrels and a coiled rope on the shore.
  barrel(ctx, 66, 398);
  barrel(ctx, 104, 406);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  for (const r of [16, 11, 6]) { ctx.beginPath(); ctx.arc(168, 420, r, 0, Math.PI * 2); ctx.stroke(); }
}

function star(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function barrel(ctx, x, y) {
  fillRR(ctx, x - 17, y - 34, 34, 40, 9, '#8a5a33');
  ctx.strokeStyle = 'rgba(40,20,8,0.6)';
  ctx.lineWidth = 3;
  for (const dy of [-26, -14, -2]) { ctx.beginPath(); ctx.moveTo(x - 17, y + dy); ctx.lineTo(x + 17, y + dy); ctx.stroke(); }
  ellipse(ctx, x, y - 34, 17, 5, '#a87444');
}

/* ------------------------------------------------------------- Greenhouse */
function paintGreenhouse(ctx, alt, t) {
  verticalSky(ctx, PANEL_W, PANEL_H, [[0, '#cfe8c8'], [0.6, '#eef3d8'], [1, '#f7ecc8']]);
  // Glasshouse panes and sun rays.
  ctx.strokeStyle = 'rgba(90,130,110,0.45)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 5; i++) line(ctx, i * 116, 0, i * 116, 380, 'rgba(90,130,110,0.4)', 3);
  for (let i = 0; i <= 3; i++) line(ctx, 0, i * 118, PANEL_W, i * 118, 'rgba(90,130,110,0.4)', 3);
  poly(ctx, [[40, 0], [210, 0], [90, 380], [0, 380]], 'rgba(255,246,200,0.30)');
  poly(ctx, [[330, 0], [430, 0], [360, 380], [270, 380]], 'rgba(255,246,200,0.22)');
  circle(ctx, 516, 58, 30, '#ffdf7e');
  glow(ctx, 516, 58, 74, 'rgba(255,220,120,0.5)');
  // Leafy silhouettes behind the glass.
  const rndL = seeded(55);
  for (let i = 0; i < 26; i++) {
    ellipse(ctx, rndL() * PANEL_W, 20 + rndL() * 150, 26 + rndL() * 30, 13 + rndL() * 12, 'rgba(90,150,95,0.28)', rndL() * 3);
  }
  // Terracotta floor tiles.
  ctx.fillStyle = '#d9906a';
  ctx.fillRect(0, 382, PANEL_W, 78);
  ctx.strokeStyle = 'rgba(140,70,40,0.5)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i <= 8; i++) line(ctx, i * 76 - 20, 382, i * 76 - 44, 460, 'rgba(140,70,40,0.45)', 2.4);
  line(ctx, 0, 420, PANEL_W, 420, 'rgba(140,70,40,0.45)', 2.4);
  // Hanging planters.
  for (const [x, len] of [[86, 54], [196, 82], [402, 66]]) {
    line(ctx, x, 0, x, len, '#7a5a3a', 2.4);
    poly(ctx, [[x - 26, len], [x + 26, len], [x + 18, len + 30], [x - 18, len + 30]], '#b85c38');
    const rnd = seeded(x);
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.08 + rnd() * 0.84);
      const vx = x + Math.cos(a) * (30 + rnd() * 26);
      const vy = len + 8 + Math.sin(a) * (26 + rnd() * 34);
      line(ctx, x, len + 4, vx, vy, '#4a7d4e', 2);
      ellipse(ctx, vx, vy, 9, 4.6, i % 2 ? '#5da862' : '#3f7d4a', a);
    }
  }
  // Wall clock: tea time, or an hour later.
  circle(ctx, 478, 128, 40, '#fff8ea');
  ctx.strokeStyle = '#7a5a3a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(478, 128, 40, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 478 + Math.cos(a) * 31, 128 + Math.sin(a) * 31, i % 3 ? 1.8 : 3, '#7a5a3a');
  }
  const hourA = (alt.has('clock') ? 5 : 4) / 12 * Math.PI * 2 - Math.PI / 2;
  line(ctx, 478, 128, 478 + Math.cos(hourA) * 24, 128 + Math.sin(hourA) * 24, '#4a3520', 6);
  line(ctx, 478, 128, 478, 128 - 29, '#4a3520', 3.4);
  circle(ctx, 478, 128, 4, '#d94f5c');
  // Butterfly drifting by the left panes; its wings change colour.
  const bx = 128 + Math.sin(t * 0.8) * 14;
  const by = 168 + Math.cos(t * 1.1) * 9;
  const flap = 0.45 + 0.55 * Math.abs(Math.sin(t * 6));
  const wing = alt.has('butterfly') ? '#f2994a' : '#9b7ede';
  ellipse(ctx, bx - 15 * flap, by - 8, 16 * flap, 11, wing, -0.5);
  ellipse(ctx, bx + 15 * flap, by - 8, 16 * flap, 11, wing, 0.5);
  ellipse(ctx, bx - 11 * flap, by + 8, 11 * flap, 8, wing, 0.5);
  ellipse(ctx, bx + 11 * flap, by + 8, 11 * flap, 8, wing, -0.5);
  circle(ctx, bx - 15 * flap, by - 9, 3.6, '#fff4e0');
  circle(ctx, bx + 15 * flap, by - 9, 3.6, '#fff4e0');
  ellipse(ctx, bx, by, 3.6, 13, '#4a3520');
  line(ctx, bx - 2, by - 12, bx - 11, by - 22, '#4a3520', 2);
  line(ctx, bx + 2, by - 12, bx + 11, by - 22, '#4a3520', 2);
  circle(ctx, bx - 11, by - 22, 2.4, '#4a3520');
  circle(ctx, bx + 11, by - 22, 2.4, '#4a3520');
  // Shelf of books on the left; one spine swaps colour.
  fillRR(ctx, 30, 292, 150, 10, 3, '#8a5a33');
  const spines = ['#d94f5c', '#3e7cb1', alt.has('book') ? '#f2b84b' : '#5da862', '#9b7ede', '#e8873a', '#1f9e8f'];
  spines.forEach((c, i) => {
    const h = 52 + (i % 3) * 7;
    fillRR(ctx, 40 + i * 23, 292 - h, 19, h, 2, c);
    fillRR(ctx, 43 + i * 23, 292 - h + 8, 13, 4, 1, 'rgba(255,248,234,0.75)');
  });
  pottedPlant(ctx, 206, 262, 0.72, '#b85c38', '#5da862', '#3f7d4a', 6);
  // Round tea table with cloth, teapot, cups and a cake stand.
  ellipse(ctx, 310, 356, 140, 26, 'rgba(120,70,40,0.25)');
  poly(ctx, [[192, 318], [428, 318], [404, 396], [216, 396]], '#fff6e6');
  for (let i = 0; i < 6; i++) line(ctx, 214 + i * 38, 322, 228 + i * 34, 392, 'rgba(217,79,92,0.35)', 5);
  ellipse(ctx, 310, 318, 120, 20, '#fffaf0');
  ctx.strokeStyle = '#e8c9a8';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(310, 318, 120, 20, 0, 0, Math.PI * 2); ctx.stroke();
  // Teapot: mint, or blush pink, with a darker outline so it reads clearly.
  const potC = alt.has('teapot') ? '#f2a0b5' : '#7fc8bc';
  const potEdge = alt.has('teapot') ? '#c96a86' : '#4a9d8f';
  ctx.strokeStyle = potEdge;
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(318, 294, 17, -1.2, 1.2); ctx.stroke();
  poly(ctx, [[240, 286], [212, 268], [230, 308]], potC);
  line(ctx, 212, 268, 230, 308, potEdge, 3);
  ellipse(ctx, 272, 296, 40, 30, potC);
  ctx.strokeStyle = potEdge;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(272, 296, 40, 30, 0, 0, Math.PI * 2); ctx.stroke();
  ellipse(ctx, 272, 270, 19, 8, potC);
  circle(ctx, 272, 261, 6, '#d94f5c');
  circle(ctx, 258, 294, 5, 'rgba(255,255,255,0.65)');
  circle(ctx, 282, 304, 4, 'rgba(255,255,255,0.55)');
  ctx.strokeStyle = 'rgba(120,140,130,0.8)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  const wob = Math.sin(t * 2.4) * 3;
  ctx.moveTo(218, 268);
  ctx.quadraticCurveTo(214 + wob, 254, 220 - wob, 242);
  ctx.stroke();
  // Cups.
  for (const cx of [330, 364]) {
    fillRR(ctx, cx - 15, 306, 30, 17, 5, '#fffaf0');
    ctx.strokeStyle = '#d9b48f';
    ctx.lineWidth = 2;
    rr(ctx, cx - 15, 306, 30, 17, 5);
    ctx.stroke();
    ellipse(ctx, cx, 307, 14, 3.6, '#b06a35');
  }
  // Cake stand; a cherry goes missing.
  line(ctx, 414, 318, 414, 292, '#c9a86a', 5);
  ellipse(ctx, 414, 320, 30, 6, '#c9a86a');
  ellipse(ctx, 414, 292, 36, 8, '#fffaf0');
  poly(ctx, [[384, 292], [444, 292], [436, 264], [392, 264]], '#f7c8d8');
  ellipse(ctx, 414, 264, 24, 6, '#fff0f4');
  const cherries = alt.has('cherries') ? 2 : 3;
  [[400, 258], [414, 254], [428, 258]].slice(0, cherries).forEach(([x, y]) => {
    circle(ctx, x, y, 6.5, '#c92a42');
    circle(ctx, x - 2, y - 2, 2, 'rgba(255,255,255,0.8)');
  });
  // Floor plants and the flower pot that loses a bloom.
  pottedPlant(ctx, 66, 398, 1.15, '#b85c38', '#5da862', '#3f7d4a', 8);
  pottedPlant(ctx, 520, 392, 1.3, '#3e7cb1', '#6fbf73', '#47854f', 9);
  // Flowering pot, bottom left of the table.
  poly(ctx, [[128, 404], [172, 404], [164, 440], [136, 440]], '#e8873a');
  fillRR(ctx, 124, 396, 52, 11, 3, '#c96a28');
  const blooms = alt.has('flowers') ? 3 : 5;
  [[136, 372], [150, 358], [164, 372], [143, 384], [158, 386]].slice(0, blooms).forEach(([x, y], i) => {
    line(ctx, 150, 398, x, y + 6, '#47854f', 2.6);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 7, y + Math.sin(a) * 7, 6, i % 2 ? '#ff8fa3' : '#ffd166');
    }
    circle(ctx, x, y, 4.6, '#e8873a');
  });
  // Watering can, bottom right; it trades teal for coral.
  const canC = alt.has('can') ? '#e86a5e' : '#2a9d8f';
  fillRR(ctx, 452, 404, 52, 38, 9, canC);
  poly(ctx, [[504, 414], [540, 396], [544, 406], [506, 428]], canC);
  circle(ctx, 544, 400, 8, canC);
  ctx.strokeStyle = canC;
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(478, 402, 20, Math.PI, Math.PI * 2); ctx.stroke();
  ellipse(ctx, 478, 406, 17, 5, 'rgba(0,0,0,0.18)');
}

/* ------------------------------------------------------------ Snow Village */
function paintVillage(ctx, alt, t) {
  verticalSky(ctx, PANEL_W, PANEL_H, [[0, '#101c3f'], [0.55, '#1d3260'], [1, '#33507e']]);
  starField(ctx, PANEL_W, 240, 202, 90, t, '#eaf2ff');
  // Aurora ribbons.
  for (const [base, col, ph] of [[64, 'rgba(94,234,180,0.20)', 0], [96, 'rgba(140,160,255,0.16)', 2]]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, base);
    for (let x = 0; x <= PANEL_W; x += 29) ctx.lineTo(x, base + Math.sin(x / 90 + ph + t * 0.35) * 18);
    for (let x = PANEL_W; x >= 0; x -= 29) ctx.lineTo(x, base + 44 + Math.sin(x / 90 + ph + t * 0.35) * 18);
    ctx.closePath();
    ctx.fill();
  }
  glow(ctx, 74, 66, 58, 'rgba(220,235,255,0.30)');
  circle(ctx, 74, 66, 26, '#eef4ff');
  circle(ctx, 64, 58, 5, '#cfdcf2');
  circle(ctx, 84, 76, 4, '#cfdcf2');
  // Far pines.
  for (const [x, s] of [[8, 1.1], [44, 0.85], [520, 1.15], [556, 0.9], [486, 0.75]]) pine(ctx, x, 330, s, '#16294e', '#dfeaf8');
  // Snowy ground with drifts and footprints.
  ctx.fillStyle = '#e8f0fb';
  ctx.beginPath();
  ctx.moveTo(0, 356);
  ctx.quadraticCurveTo(150, 336, 300, 352);
  ctx.quadraticCurveTo(450, 366, PANEL_W, 348);
  ctx.lineTo(PANEL_W, PANEL_H);
  ctx.lineTo(0, PANEL_H);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 120, 428, 130, 20, 'rgba(170,195,235,0.45)');
  ellipse(ctx, 470, 442, 140, 18, 'rgba(170,195,235,0.4)');
  const rndF = seeded(8);
  for (let i = 0; i < 12; i++) ellipse(ctx, 60 + i * 38 + rndF() * 10, 404 + (i % 2) * 14 + rndF() * 8, 7, 3.4, 'rgba(150,175,220,0.55)', 0.4);

  // Left cottage; one window is dark, wreath bow changes.
  cottage(ctx, 34, 238, 150, 118, '#7a4a5e', alt);
  // Right cottage with chimney smoke — one puff fewer.
  cottage(ctx, 402, 252, 138, 104, '#3e5e7a', null);
  const puffs = alt.has('smoke') ? 2 : 4;
  for (let i = 0; i < puffs; i++) {
    const px = 508 + i * 13 + Math.sin(t * 0.9 + i) * 3;
    const py = 196 - i * 22;
    circle(ctx, px, py, 9 + i * 4.5, `rgba(230,238,250,${0.75 - i * 0.14})`);
  }
  // The village tree, centre stage, with a star (or a bow) on top.
  pine(ctx, 292, 404, 1.18, '#1f5e46', '#eaf4ff', 1.5);
  const rndO = seeded(64);
  const ornCols = ['#e84a5f', '#ffd166', '#7fe0c3', '#ff8fa3', '#8ecbff'];
  for (let i = 0; i < 34; i++) {
    const f = rndO();
    const y = 404 - 26 - f * 208;
    const halfW = 148 * (1 - f * 0.8);
    const x = 292 + (rndO() - 0.5) * 2 * halfW * 0.84;
    circle(ctx, x, y, 4.8, ornCols[i % 5]);
    circle(ctx, x - 1.4, y - 1.4, 1.5, 'rgba(255,255,255,0.85)');
  }
  ctx.strokeStyle = 'rgba(255,209,102,0.8)';
  ctx.lineWidth = 2.2;
  for (const [y, hw] of [[362, 128], [312, 98], [264, 66], [222, 40]]) {
    ctx.beginPath();
    ctx.moveTo(292 - hw, y);
    ctx.quadraticCurveTo(292, y + 28, 292 + hw, y);
    ctx.stroke();
  }
  if (alt.has('topper')) {
    poly(ctx, [[292, 150], [260, 128], [263, 164]], '#e84a5f');
    poly(ctx, [[292, 150], [324, 128], [321, 164]], '#e84a5f');
    circle(ctx, 292, 150, 9, '#c92a42');
  } else {
    glow(ctx, 292, 146, 44, 'rgba(255,220,120,0.55)');
    star(ctx, 292, 146, 22, '#ffd166');
    star(ctx, 292, 146, 10, '#ffe9a8');
  }
  // Presents under the tree; the big one changes wrap.
  present(ctx, 216, 404, 44, alt.has('gift') ? '#3e7cb1' : '#c92a42', '#ffd166');
  present(ctx, 332, 412, 34, '#1f9e8f', '#fff4e0');
  present(ctx, 262, 424, 28, '#9b7ede', '#ffd166');
  // Snowman with a scarf that swaps colour.
  ellipse(ctx, 478, 424, 40, 10, 'rgba(150,175,220,0.5)');
  circle(ctx, 478, 398, 34, '#f6faff');
  circle(ctx, 478, 348, 25, '#f6faff');
  circle(ctx, 478, 312, 18, '#ffffff');
  circle(ctx, 471, 308, 2.6, '#22304e');
  circle(ctx, 485, 308, 2.6, '#22304e');
  poly(ctx, [[478, 313], [502, 318], [478, 320]], '#e8873a');
  ctx.strokeStyle = '#22304e';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(478, 318, 8, 0.3, Math.PI - 0.6); ctx.stroke();
  circle(ctx, 478, 344, 3.4, '#22304e');
  circle(ctx, 478, 360, 3.4, '#22304e');
  const scarf = alt.has('scarf') ? '#1f9e8f' : '#e84a5f';
  fillRR(ctx, 458, 326, 42, 12, 6, scarf);
  fillRR(ctx, 490, 334, 13, 34, 5, scarf);
  line(ctx, 490, 362, 503, 362, 'rgba(255,255,255,0.6)', 2.4);
  line(ctx, 452, 348, 420, 324, '#7a5a3a', 4.4);   // twig arms
  line(ctx, 504, 348, 534, 328, '#7a5a3a', 4.4);
  // Signpost: the arrow points the other way.
  line(ctx, 92, 452, 92, 368, '#6a4a2c', 7);
  const dir = alt.has('signpost') ? -1 : 1;
  poly(ctx, [[92 - 34 * dir, 378], [92 + 40 * dir, 378], [92 + 56 * dir, 390], [92 + 40 * dir, 402], [92 - 34 * dir, 402]], '#8a5a33');
  sans(ctx, 'NORTH', 92 + 2 * dir, 391, 14, '#ffe9c4');
  fillRR(ctx, 62, 410, 60, 20, 4, '#8a5a33');
  sans(ctx, 'PIES →', 92, 421, 12.5, '#ffe9c4');
  circle(ctx, 92, 364, 7, '#e8f0fb');
  // Falling snow, identical in both panels.
  const rndSn = seeded(19);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 70; i++) {
    const x = (rndSn() * PANEL_W + t * 9 * (0.5 + rndSn())) % PANEL_W;
    const y = (rndSn() * PANEL_H + t * 26 * (0.6 + rndSn() * 0.7)) % PANEL_H;
    circle(ctx, x, y, 1.4 + rndSn() * 2, 'rgba(255,255,255,0.85)');
  }
}

function pine(ctx, x, groundY, s, green, snow, wScale = 1) {
  ctx.fillStyle = '#5d3a22';
  ctx.fillRect(x - 6 * s, groundY - 26 * s, 12 * s, 26 * s);
  const tiers = [[86, 0], [68, 52], [48, 100], [28, 142]];
  for (const [hw, lift] of tiers) {
    const w = hw * s * wScale;
    poly(ctx, [[x - w, groundY - 18 * s - lift * s], [x, groundY - 84 * s - lift * s], [x + w, groundY - 18 * s - lift * s]], green);
    poly(ctx, [[x - w * 0.42, groundY - 52 * s - lift * s], [x, groundY - 84 * s - lift * s], [x + w * 0.42, groundY - 52 * s - lift * s]], snow);
  }
}

function cottage(ctx, x, y, w, h, wall, alt) {
  ctx.fillStyle = wall;
  ctx.fillRect(x, y, w, h);
  poly(ctx, [[x - 14, y + 6], [x + w / 2, y - 52], [x + w + 14, y + 6]], '#4a3550');
  poly(ctx, [[x - 14, y + 6], [x + w / 2, y - 52], [x + w + 14, y + 6], [x + w - 6, y + 6], [x + w / 2, y - 38], [x + 6, y + 6]], '#eef4ff');
  ctx.fillStyle = '#6a4a5e';
  ctx.fillRect(x + w - 34, y - 44, 18, 34);
  fillRR(ctx, x + w - 38, y - 50, 26, 9, 3, '#eef4ff');
  // Door with a wreath (only the left cottage's bow is a difference).
  fillRR(ctx, x + w / 2 - 17, y + h - 62, 34, 62, 8, '#4a2c20');
  circle(ctx, x + w / 2 + 10, y + h - 30, 3, '#ffd166');
  ctx.strokeStyle = '#2e7d4f';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(x + w / 2, y + h - 46, 12, 0, Math.PI * 2); ctx.stroke();
  circle(ctx, x + w / 2 - 9, y + h - 54, 3, '#e84a5f');
  circle(ctx, x + w / 2 + 10, y + h - 40, 3, '#e84a5f');
  if (alt) {
    const bow = alt.has('wreath') ? '#ffd166' : '#e84a5f';
    poly(ctx, [[x + w / 2, y + h - 33], [x + w / 2 - 11, y + h - 40], [x + w / 2 - 10, y + h - 26]], bow);
    poly(ctx, [[x + w / 2, y + h - 33], [x + w / 2 + 11, y + h - 40], [x + w / 2 + 10, y + h - 26]], bow);
  }
  // Windows; the left cottage's upper-left one can go dark.
  const wins = [[x + 16, y + 22, 'win'], [x + w - 42, y + 22, null], [x + 16, y + h - 52, null], [x + w - 42, y + h - 52, null]];
  for (const [wx, wy, id] of wins) {
    const dark = alt && id === 'win' && alt.has('win');
    if (!dark) glow(ctx, wx + 13, wy + 15, 30, 'rgba(255,205,110,0.35)');
    fillRR(ctx, wx, wy, 26, 30, 3, dark ? '#1c2a4a' : '#ffd98a');
    line(ctx, wx + 13, wy, wx + 13, wy + 30, wall, 3);
    line(ctx, wx, wy + 15, wx + 26, wy + 15, wall, 3);
    fillRR(ctx, wx - 3, wy - 5, 32, 7, 3, '#eef4ff');
  }
  // Icicles along the eaves.
  ctx.fillStyle = 'rgba(220,238,255,0.9)';
  for (let i = 0; i < 7; i++) {
    const ix = x + 8 + i * (w - 16) / 6;
    poly(ctx, [[ix - 3, y + 8], [ix + 3, y + 8], [ix, y + 22 + (i % 3) * 5]], 'rgba(220,238,255,0.9)');
  }
}

function present(ctx, x, y, s, wrap, ribbon) {
  fillRR(ctx, x - s / 2, y - s * 0.72, s, s * 0.72, 4, wrap);
  fillRR(ctx, x - s / 2 - 3, y - s * 0.86, s + 6, s * 0.2, 4, wrap);
  fillRR(ctx, x - 4, y - s * 0.86, 8, s * 0.86, 2, ribbon);
  ellipse(ctx, x - 9, y - s * 0.94, 10, 5.4, ribbon, -0.5);
  ellipse(ctx, x + 9, y - s * 0.94, 10, 5.4, ribbon, 0.5);
}

/* -------------------------------------------------------------- registry */
export const SCENES = [
  {
    id: 'market', title: 'Lantern Row Market', subtitle: 'Scene 1 · a warm-up among the stalls',
    time: 150, accent: '#ffb84d', paint: paintMarket,
    diffs: [
      { id: 'moon', x: 505, y: 62, r: 36, label: 'the moon lost a bite' },
      { id: 'bulb', x: 290, y: 150, r: 30, label: 'a festoon bulb went dark' },
      { id: 'lantern', x: 290, y: 208, r: 38, label: 'the middle lantern blushed pink' },
      { id: 'awning', x: 145, y: 240, r: 52, label: 'the soup-stall awning turned teal' },
      { id: 'sign', x: 438, y: 261, r: 48, label: 'RAMEN became RAMEM' },
      { id: 'jars', x: 442, y: 322, r: 46, label: 'a pickle jar vanished' },
      { id: 'cat', x: 140, y: 378, r: 44, label: 'the cat lost its red collar' },
    ],
  },
  {
    id: 'harbor', title: 'The Lighthouse Keeper', subtitle: 'Scene 2 · dusk over the harbour',
    time: 140, accent: '#f7b267', paint: paintHarbor,
    diffs: [
      { id: 'gull', x: 176, y: 104, r: 30, label: 'a gull left the flock' },
      { id: 'flag', x: 493, y: 66, r: 32, label: 'the lighthouse flag turned teal' },
      { id: 'band', x: 478, y: 245, r: 40, label: 'a lighthouse band changed colour' },
      { id: 'win', x: 65, y: 284, r: 32, label: 'a cottage window went dark' },
      { id: 'sail', x: 242, y: 310, r: 38, label: 'the sail star became a moon' },
      { id: 'buoy', x: 300, y: 414, r: 38, label: 'buoy 7 became buoy 1' },
      { id: 'lamp', x: 528, y: 372, r: 34, label: 'the dock lantern was snuffed out' },
    ],
  },
  {
    id: 'greenhouse', title: 'Tea in the Greenhouse', subtitle: 'Scene 3 · small things, closer looking',
    time: 130, accent: '#7fc95e', paint: paintGreenhouse,
    diffs: [
      { id: 'butterfly', x: 128, y: 168, r: 40, label: 'the butterfly changed its wings' },
      { id: 'clock', x: 478, y: 128, r: 46, label: 'the clock jumped an hour' },
      { id: 'book', x: 96, y: 262, r: 38, label: 'a book spine swapped colour' },
      { id: 'teapot', x: 272, y: 292, r: 50, label: 'the teapot turned blush pink' },
      { id: 'cherries', x: 414, y: 270, r: 40, label: 'a cherry left the cake' },
      { id: 'flowers', x: 150, y: 376, r: 44, label: 'two blooms closed up' },
      { id: 'can', x: 492, y: 414, r: 48, label: 'the watering can turned coral' },
    ],
  },
  {
    id: 'village', title: 'Snowfall Village', subtitle: 'Scene 4 · the last seven, by aurora light',
    time: 120, accent: '#8ecbff', paint: paintVillage,
    diffs: [
      { id: 'topper', x: 292, y: 148, r: 40, label: 'the star became a bow' },
      { id: 'smoke', x: 524, y: 172, r: 46, label: 'the chimney smoke thinned' },
      { id: 'win', x: 63, y: 275, r: 34, label: 'a cottage window went dark' },
      { id: 'wreath', x: 109, y: 312, r: 34, label: 'the wreath bow turned gold' },
      { id: 'scarf', x: 478, y: 338, r: 42, label: 'the snowman swapped scarves' },
      { id: 'gift', x: 216, y: 388, r: 40, label: 'the big present was re-wrapped' },
      { id: 'signpost', x: 92, y: 390, r: 48, label: 'the signpost points the other way' },
    ],
  },
];
