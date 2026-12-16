// main.js — Moth & Moonlight: Spot the Seven.
// Two near-identical pictures, seven differences hiding in each of four
// scenes. Click either picture (or steer the crosshair with arrow keys and
// press Enter). Wrong taps cost five seconds; hints cost points; combos pay.

import { SCENES, PANEL_W, PANEL_H, moth } from './scenes.js';
import { rr, fillRR, circle, ellipse, line, text, sans, glow } from './paint.js';
import { unlockAudio, setMuted, isMuted, playFound, playWrong, playHint, playTick, playSceneClear, playGameOver, playClick } from './audio.js';

const W = 1280;
const H = 720;
const PANEL_Y = 122;
const LEFT_X = 36;
const RIGHT_X = W - 36 - PANEL_W;

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const game = {
  state: 'title',            // title | playing | paused | clear | over | won
  sceneIndex: 0,
  unlocked: 1,
  found: new Set(),
  foundAt: new Map(),
  timeLeft: 0,
  score: 0,
  sceneScore: 0,
  combo: 0,
  mistakes: 0,
  hintsLeft: 2,
  hintsUsed: 0,
  clearedScenes: new Set(),
  lastFoundLabel: '',
  hintTarget: null,
  hintUntil: 0,
  popups: [],
  misses: [],
  crosshair: { x: PANEL_W / 2, y: PANEL_H / 2, shown: false },
  shakeUntil: 0,
  startedAt: 0,
  elapsed: 0,
};

function scene() {
  return SCENES[game.sceneIndex];
}

function remaining() {
  return scene().diffs.length - game.found.size;
}

function announce(msg) {
  statusEl.textContent = msg;
}

function startScene(index, keepScore = true) {
  game.sceneIndex = index;
  game.found = new Set();
  game.foundAt = new Map();
  game.timeLeft = scene().time;
  game.combo = 0;
  game.hintsLeft = 2;
  game.sceneScore = 0;
  game.hintTarget = null;
  game.popups = [];
  game.misses = [];
  game.lastFoundLabel = '';
  game.state = 'playing';
  game.startedAt = performance.now();
  if (!keepScore) game.score = 0;
  announce(`${scene().title}. Find ${scene().diffs.length} differences.`);
}

function guess(px, py) {
  if (game.state !== 'playing') return;
  const now = performance.now();
  const hit = scene().diffs.find(
    (d) => !game.found.has(d.id) && Math.hypot(px - d.x, py - d.y) <= d.r + 12,
  );
  if (hit) {
    game.found.add(hit.id);
    game.foundAt.set(hit.id, now);
    game.combo += 1;
    const gained = 100 + (game.combo - 1) * 25;
    game.sceneScore += gained;
    game.lastFoundLabel = hit.label;
    game.popups.push({ x: hit.x, y: hit.y - hit.r - 8, text: `+${gained}`, at: now, color: '#8ef0b3' });
    if (game.hintTarget === hit.id) game.hintTarget = null;
    playFound(game.combo);
    announce(`Found: ${hit.label}. ${remaining()} left.`);
    if (remaining() === 0) clearScene();
  } else {
    game.combo = 0;
    game.mistakes += 1;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.misses.push({ x: px, y: py, at: now });
    game.shakeUntil = now + 220;
    game.popups.push({ x: px, y: py - 26, text: '−5s', at: now, color: '#ff9d9d' });
    playWrong();
    announce(`Not there. Five seconds lost, ${remaining()} still hiding.`);
    if (game.timeLeft <= 0) gameOver();
  }
}

function clearScene() {
  const bonus = Math.ceil(game.timeLeft) * 5;
  game.sceneScore += bonus;
  const firstClear = !game.clearedScenes.has(game.sceneIndex);
  if (firstClear) game.score += game.sceneScore;
  game.clearedScenes.add(game.sceneIndex);
  game.unlocked = Math.max(game.unlocked, Math.min(SCENES.length, game.sceneIndex + 2));
  game.clearBonus = bonus;
  game.clearFirst = firstClear;
  game.state = game.sceneIndex === SCENES.length - 1 ? 'won' : 'clear';
  playSceneClear();
  announce(`${scene().title} complete. Time bonus ${bonus}.`);
}

function gameOver() {
  game.state = 'over';
  playGameOver();
  announce(`Time is up in ${scene().title}. ${remaining()} differences stayed hidden.`);
}

function useHint() {
  if (game.state !== 'playing' || game.hintsLeft <= 0) return;
  const hidden = scene().diffs.filter((d) => !game.found.has(d.id));
  if (!hidden.length) return;
  const pick = hidden[Math.floor(Math.random() * hidden.length)];
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.sceneScore = Math.max(0, game.sceneScore - 150);
  game.hintTarget = pick.id;
  game.hintUntil = performance.now() + 2600;
  playHint();
  announce('A hint glimmers around one hiding place.');
}

/* ------------------------------------------------------------- rendering */
function draw(now) {
  const t = shot ? 2.4 : now / 1000;
  ctx.save();
  if (now < game.shakeUntil) {
    const s = (game.shakeUntil - now) / 220;
    ctx.translate(Math.sin(now / 18) * 4 * s, Math.cos(now / 23) * 3 * s);
  }
  drawBackdrop(t);
  drawHud(now);
  drawPanel(LEFT_X, new Set(), now, t);
  drawPanel(RIGHT_X, new Set(scene().diffs.map((d) => d.id)), now, t);
  drawFooter(now);
  if (game.state === 'title') drawTitle(now, t);
  if (game.state === 'paused') drawOverlay('Paused', 'The moth waits with you.', [['Resume', 'resume'], ['Restart scene', 'restart']]);
  if (game.state === 'clear') drawClearOverlay();
  if (game.state === 'over') drawOverlay('The light faded…', `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden in ${scene().title}.`, [['Try this scene again', 'restart'], ['Back to scene 1', 'first']]);
  if (game.state === 'won') drawWonOverlay();
  ctx.restore();
}

function drawBackdrop(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1d1533');
  g.addColorStop(0.6, '#241a42');
  g.addColorStop(1, '#171126');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  glow(ctx, 1120, 40, 260, 'rgba(255,200,110,0.10)');
  glow(ctx, 120, 690, 240, 'rgba(140,120,255,0.10)');
  moth(ctx, 1216 + Math.sin(t * 0.9) * 8, 52 + Math.cos(t * 1.3) * 5, t);
}

function drawHud(now) {
  text(ctx, 'Moth & Moonlight', 40, 40, 34, '#ffe9c4', 'left');
  sans(ctx, 'SPOT THE SEVEN', 42, 70, 14, '#b9a8e8', 'left', '800');
  // Scene name + progress dots, centre.
  text(ctx, scene().title, W / 2, 34, 27, '#fff4e0');
  sans(ctx, scene().subtitle, W / 2, 60, 14.5, '#b9a8e8', 'center', '600');
  SCENES.forEach((s, i) => {
    const x = W / 2 - 66 + i * 44;
    const done = game.clearedScenes.has(i);
    const current = i === game.sceneIndex;
    circle(ctx, x, 88, current ? 11 : 9, done ? '#5da862' : current ? scene().accent : 'rgba(255,255,255,0.16)');
    sans(ctx, done ? '✓' : String(i + 1), x, 89, 13, done || current ? '#1d1533' : '#cfc4f2', 'center', '800');
  });
  // Remaining counter — the number the whole hunt hangs on.
  const left = remaining();
  fillRR(ctx, W / 2 - 292, 22, 148, 52, 26, left <= 2 && game.state === 'playing' ? '#c92a42' : '#33265c');
  ctx.strokeStyle = scene().accent;
  ctx.lineWidth = 2;
  rr(ctx, W / 2 - 292, 22, 148, 52, 26);
  ctx.stroke();
  sans(ctx, `${left} LEFT`, W / 2 - 218, 49, 27, '#fff4e0', 'center', '800');
  // Found pips under the counter.
  scene().diffs.forEach((d, i) => {
    circle(ctx, W / 2 - 262 + i * 20, 90, 6.5, game.found.has(d.id) ? '#8ef0b3' : 'rgba(255,255,255,0.18)');
  });
  // Score, clock, hints on the right.
  const secs = Math.max(0, Math.ceil(game.timeLeft));
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  const urgent = game.state === 'playing' && secs <= 20;
  sans(ctx, 'SCORE', 1036, 28, 12.5, '#b9a8e8', 'right', '800');
  sans(ctx, String(game.score + (game.state === 'playing' ? game.sceneScore : 0)), 1036, 54, 27, '#fff4e0', 'right', '800');
  sans(ctx, 'TIME', 1148, 28, 12.5, '#b9a8e8', 'right', '800');
  const pulse = urgent ? 1 + Math.sin(now / 120) * 0.06 : 1;
  ctx.save();
  ctx.translate(1148, 54);
  ctx.scale(pulse, pulse);
  sans(ctx, clock, 0, 0, 27, urgent ? '#ff8fa3' : '#fff4e0', 'right', '800');
  ctx.restore();
  // Time bar.
  fillRR(ctx, 1036, 80, 112, 8, 4, 'rgba(255,255,255,0.14)');
  const frac = Math.max(0, Math.min(1, game.timeLeft / scene().time));
  if (frac > 0) fillRR(ctx, 1036, 80, 112 * frac, 8, 4, urgent ? '#ff5e7a' : scene().accent);
  sans(ctx, `✦ hints ${game.hintsLeft}`, 1148, 104, 14, game.hintsLeft ? '#ffd166' : '#8a7fb8', 'right', '700');
  if (game.combo >= 2 && game.state === 'playing') {
    sans(ctx, `combo ×${game.combo}`, 42, 104, 16, '#8ef0b3', 'left', '800');
  }
}

function drawPanel(x, alt, now, t) {
  ctx.save();
  // Frame with a soft shadow and the scene accent.
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  fillRR(ctx, x - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 16, '#0f0a22');
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  rr(ctx, x, PANEL_Y, PANEL_W, PANEL_H, 12);
  ctx.clip();
  ctx.translate(x, PANEL_Y);
  scene().paint(ctx, alt, t);
  drawMarkers(now, t);
  ctx.restore();
  ctx.strokeStyle = scene().accent;
  ctx.lineWidth = 2.4;
  rr(ctx, x - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 16);
  ctx.stroke();
}

function drawMarkers(now, t) {
  // Hint glimmer: shrinking rings around one hiding place.
  if (game.hintTarget && now < game.hintUntil) {
    const d = scene().diffs.find((v) => v.id === game.hintTarget);
    if (d && !game.found.has(d.id)) {
      for (let i = 0; i < 3; i++) {
        const f = ((now / 700) + i / 3) % 1;
        ctx.strokeStyle = `rgba(255,209,102,${0.85 * (1 - f)})`;
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r + 34 - f * 30, 0, Math.PI * 2);
        ctx.stroke();
      }
      sans(ctx, '✦', d.x, d.y - d.r - 22, 22, '#ffd166');
    }
  }
  // Found rings on both panels, with a check badge.
  for (const d of scene().diffs) {
    if (!game.found.has(d.id)) continue;
    const age = now - (game.foundAt.get(d.id) || 0);
    const pop = age < 380 ? 1 + Math.sin((age / 380) * Math.PI) * 0.22 : 1;
    const r = (d.r + 6) * pop;
    ctx.strokeStyle = 'rgba(20,16,40,0.75)';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#8ef0b3';
    ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    const bx = d.x + r * 0.72;
    const by = d.y - r * 0.72;
    circle(ctx, bx, by, 12, '#2e9e5b');
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2); ctx.stroke();
    sans(ctx, '✓', bx, by + 1, 15, '#ffffff', 'center', '800');
  }
  // Wrong-tap crosses fade out.
  game.misses = game.misses.filter((m) => now - m.at < 650);
  for (const m of game.misses) {
    const f = 1 - (now - m.at) / 650;
    ctx.strokeStyle = `rgba(255,94,122,${f})`;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    const s = 13;
    line(ctx, m.x - s, m.y - s, m.x + s, m.y + s, `rgba(255,94,122,${f})`, 4);
    line(ctx, m.x + s, m.y - s, m.x - s, m.y + s, `rgba(255,94,122,${f})`, 4);
  }
  // Keyboard crosshair, mirrored on both pictures.
  if (game.crosshair.shown && game.state === 'playing') {
    const { x, y } = game.crosshair;
    ctx.strokeStyle = 'rgba(255,244,224,0.95)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
    line(ctx, x - 26, y, x - 9, y, 'rgba(255,244,224,0.95)', 2.4);
    line(ctx, x + 9, y, x + 26, y, 'rgba(255,244,224,0.95)', 2.4);
    line(ctx, x, y - 26, x, y - 9, 'rgba(255,244,224,0.95)', 2.4);
    line(ctx, x, y + 9, x, y + 26, 'rgba(255,244,224,0.95)', 2.4);
    circle(ctx, x, y, 2.6, '#ffd166');
  }
  // Floating score popups (drawn in both panels, like the markers).
  game.popups = game.popups.filter((p) => now - p.at < 1100);
  for (const p of game.popups) {
    const f = (now - p.at) / 1100;
    ctx.globalAlpha = 1 - f * f;
    sans(ctx, p.text, p.x, p.y - f * 42, 24, p.color, 'center', '800');
    ctx.globalAlpha = 1;
  }
}

const BUTTONS = [
  { id: 'hint', label: '✦ Hint (−150)', x: 880, y: 612, w: 168, h: 46 },
  { id: 'pause', label: '❚❚ Pause', x: 1062, y: 612, w: 118, h: 46 },
  { id: 'mute', label: '♪ Sound', x: 1062, y: 612, w: 0, h: 0 },
];

function drawFooter(now) {
  const y = PANEL_Y + PANEL_H + 44;
  if (game.lastFoundLabel && game.state === 'playing') {
    sans(ctx, `Found: ${game.lastFoundLabel}`, 40, y - 14, 19, '#8ef0b3', 'left', '700');
  } else {
    sans(ctx, 'Click a difference in either picture — seven are hiding.', 40, y - 14, 19, '#cfc4f2', 'left', '600');
  }
  sans(ctx, 'Arrows + Enter to mark · H hint · P pause · M mute · R restart · wrong tap −5s', 40, y + 18, 15, '#8a7fb8', 'left', '600');
  for (const b of BUTTONS.slice(0, 2)) {
    const dim = b.id === 'hint' && (game.hintsLeft <= 0 || game.state !== 'playing');
    fillRR(ctx, b.x, b.y, b.w, b.h, 23, dim ? 'rgba(255,255,255,0.07)' : '#33265c');
    ctx.strokeStyle = dim ? 'rgba(255,255,255,0.15)' : scene().accent;
    ctx.lineWidth = 2;
    rr(ctx, b.x, b.y, b.w, b.h, 23);
    ctx.stroke();
    sans(ctx, b.id === 'pause' && game.state === 'paused' ? '▶ Resume' : b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 18, dim ? '#8a7fb8' : '#fff4e0', 'center', '700');
  }
  sans(ctx, isMuted() ? '♪ muted (M)' : '♪ sound on (M)', 856, y + 18, 14, '#8a7fb8', 'right', '600');
}

function dimPanels() {
  ctx.fillStyle = 'rgba(13,9,30,0.62)';
  ctx.fillRect(0, 0, W, H);
}

let overlayButtons = [];

function drawOverlay(title, sub, buttons) {
  dimPanels();
  const bw = 560;
  const bh = 250 + buttons.length * 8;
  const bx = (W - bw) / 2;
  const by = (H - bh) / 2;
  fillRR(ctx, bx, by, bw, bh, 24, '#241a42');
  ctx.strokeStyle = scene().accent;
  ctx.lineWidth = 2.6;
  rr(ctx, bx, by, bw, bh, 24);
  ctx.stroke();
  text(ctx, title, W / 2, by + 62, 42, '#ffe9c4');
  sans(ctx, sub, W / 2, by + 108, 19, '#cfc4f2', 'center', '600');
  overlayButtons = buttons.map(([label, id], i) => {
    const w = 330;
    const x = (W - w) / 2;
    const y = by + 140 + i * 62;
    fillRR(ctx, x, y, w, 50, 25, i === 0 ? scene().accent : '#33265c');
    sans(ctx, label, W / 2, y + 26, 20, i === 0 ? '#1d1533' : '#fff4e0', 'center', '800');
    return { id, x, y, w, h: 50 };
  });
}

function drawTitle(now, t) {
  dimPanels();
  text(ctx, 'Moth & Moonlight', W / 2, 196, 72, '#ffe9c4');
  sans(ctx, 'S P O T   T H E   S E V E N', W / 2, 248, 22, '#ffd166', 'center', '800');
  moth(ctx, W / 2, 306 + Math.sin(t * 1.6) * 6, t);
  sans(ctx, 'Four lamplit scenes. Seven differences hiding in each.', W / 2, 362, 23, '#fff4e0', 'center', '600');
  sans(ctx, 'Click either picture to mark one. Wrong taps cost 5 seconds —', W / 2, 396, 19, '#cfc4f2', 'center', '600');
  sans(ctx, 'hints glimmer for 150 points, and combos pay extra.', W / 2, 424, 19, '#cfc4f2', 'center', '600');
  const w = 300;
  const x = (W - w) / 2;
  const y = 470;
  const glowPulse = 0.5 + 0.5 * Math.sin(now / 420);
  ctx.shadowColor = `rgba(255,209,102,${0.35 + glowPulse * 0.4})`;
  ctx.shadowBlur = 26;
  fillRR(ctx, x, y, w, 60, 30, '#ffd166');
  ctx.shadowBlur = 0;
  sans(ctx, '▶  Begin the hunt', W / 2, y + 31, 24, '#1d1533', 'center', '800');
  overlayButtons = [{ id: 'play', x, y, w, h: 60 }];
  sans(ctx, 'mouse or arrows + Enter · H hint · P pause · M mute', W / 2, 572, 16, '#8a7fb8', 'center', '600');
}

function drawClearOverlay() {
  const next = SCENES[game.sceneIndex + 1];
  drawOverlay(
    `${scene().title} — solved!`,
    `All seven found · time bonus +${game.clearBonus}${game.clearFirst ? '' : ' · practice replay, score kept'}`,
    [[`Next: ${next.title} →`, 'next'], ['Replay this scene', 'restart']],
  );
}

function drawWonOverlay() {
  const grade = game.score >= 5200 ? 'S — moth-eyed master'
    : game.score >= 4200 ? 'A — sharp as moonlight'
      : game.score >= 3200 ? 'B — a fine hunt'
        : 'C — the moth believes in you';
  drawOverlay(
    'Every difference found!',
    `Final score ${game.score} · ${game.mistakes} wrong taps · ${game.hintsUsed} hints · grade ${grade}`,
    [['Hunt again from scene 1', 'first']],
  );
}

/* ----------------------------------------------------------------- input */
function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

function activate(id) {
  playClick();
  if (id === 'play') { game.score = 0; game.mistakes = 0; game.hintsUsed = 0; startScene(0, false); }
  else if (id === 'next') startScene(game.sceneIndex + 1);
  else if (id === 'restart') startScene(game.sceneIndex);
  else if (id === 'first') { game.score = 0; game.mistakes = 0; game.hintsUsed = 0; game.clearedScenes.clear(); game.unlocked = 1; startScene(0, false); }
  else if (id === 'resume') game.state = 'playing';
}

canvas.addEventListener('pointerdown', (event) => {
  unlockAudio();
  const { x, y } = toLogical(event);
  if (game.state !== 'playing') {
    const b = overlayButtons.find((v) => x >= v.x && x <= v.x + v.w && y >= v.y && y <= v.y + v.h);
    if (b) activate(b.id);
    return;
  }
  for (const b of BUTTONS.slice(0, 2)) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (b.id === 'hint') useHint();
      if (b.id === 'pause') game.state = 'paused';
      return;
    }
  }
  // Scene dots: jump to any unlocked scene.
  for (let i = 0; i < SCENES.length; i++) {
    const dx = W / 2 - 66 + i * 44;
    if (Math.hypot(x - dx, y - 88) <= 16 && i < game.unlocked && i !== game.sceneIndex) {
      startScene(i);
      return;
    }
  }
  const inPanel = (px) => x >= px && x <= px + PANEL_W && y >= PANEL_Y && y <= PANEL_Y + PANEL_H;
  if (inPanel(LEFT_X)) guess(x - LEFT_X, y - PANEL_Y);
  else if (inPanel(RIGHT_X)) guess(x - RIGHT_X, y - PANEL_Y);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  unlockAudio();
  if (game.state === 'title' && (key === 'enter' || key === ' ')) { activate('play'); return; }
  if ((game.state === 'clear' || game.state === 'won' || game.state === 'over') && key === 'enter') {
    activate(overlayButtons[0]?.id || 'restart');
    return;
  }
  if (key === 'm') { setMuted(!isMuted()); return; }
  if (key === 'p') {
    if (game.state === 'playing') game.state = 'paused';
    else if (game.state === 'paused') game.state = 'playing';
    return;
  }
  if (game.state !== 'playing') return;
  const step = event.shiftKey ? 3 : 15;
  const c = game.crosshair;
  if (key.startsWith('arrow')) {
    c.shown = true;
    if (key === 'arrowleft') c.x = Math.max(8, c.x - step);
    if (key === 'arrowright') c.x = Math.min(PANEL_W - 8, c.x + step);
    if (key === 'arrowup') c.y = Math.max(8, c.y - step);
    if (key === 'arrowdown') c.y = Math.min(PANEL_H - 8, c.y + step);
  } else if (key === 'enter' || key === ' ') {
    c.shown = true;
    guess(c.x, c.y);
  } else if (key === 'h') useHint();
  else if (key === 'r') startScene(game.sceneIndex);
  else if (['1', '2', '3', '4'].includes(key)) {
    const i = Number(key) - 1;
    if (i < game.unlocked && i !== game.sceneIndex) startScene(i);
  }
});

/* ------------------------------------------------------------------ loop */
let lastFrame = performance.now();
let lastWholeSecond = -1;
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (game.state === 'playing' && !shot) {
    game.timeLeft -= dt;
    const whole = Math.ceil(game.timeLeft);
    if (whole !== lastWholeSecond) {
      lastWholeSecond = whole;
      if (whole <= 10 && whole > 0) playTick();
    }
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      gameOver();
    }
  }
  draw(now);
  requestAnimationFrame(frame);
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

/* ------------------------------------------------------- screenshot poses */
// ?shot=market|harbor|tea|snow freezes a mid-hunt moment for screenshots:
// some differences ringed, several still hiding, counter showing what's left.
const SHOTS = {
  market: { scene: 0, found: ['moon', 'lantern', 'cat'], time: 107, score: 1450, combo: 3, label: 'the cat lost its red collar' },
  harbor: { scene: 1, found: ['gull', 'sail', 'buoy'], time: 88, score: 2980, combo: 2, label: 'buoy 7 became buoy 1' },
  tea: { scene: 2, found: ['teapot', 'clock'], time: 74, score: 4310, combo: 2, label: 'the clock jumped an hour' },
  snow: { scene: 3, found: ['topper', 'scarf', 'gift', 'win'], time: 63, score: 5640, combo: 4, label: 'the snowman swapped scarves' },
};
if (shot && SHOTS[shot]) {
  const s = SHOTS[shot];
  game.sceneIndex = s.scene;
  game.unlocked = 4;
  game.clearedScenes = new Set([0, 1, 2].slice(0, s.scene));
  game.found = new Set(s.found);
  game.foundAt = new Map(s.found.map((id) => [id, performance.now() - 5000]));
  game.timeLeft = s.time;
  game.score = s.score;
  game.combo = s.combo;
  game.lastFoundLabel = s.label;
  game.state = 'playing';
} else {
  game.sceneIndex = 0;
  game.timeLeft = SCENES[0].time;
  game.state = 'title';
}
requestAnimationFrame(frame);
