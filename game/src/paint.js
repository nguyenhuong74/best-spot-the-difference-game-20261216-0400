// paint.js — small canvas drawing helpers shared by every scene painter.
// All scenes are drawn with plain vector shapes: no images, no fonts to load.

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  rr(ctx, x, y, w, h, r);
  ctx.fill();
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

export function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function text(ctx, str, x, y, size, color, align = 'center', weight = '700', family = 'Georgia, "Times New Roman", serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function sans(ctx, str, x, y, size, color, align = 'center', weight = '700') {
  text(ctx, str, x, y, size, color, align, weight, '"Segoe UI", system-ui, -apple-system, sans-serif');
}

// Deterministic pseudo-random from a seed, so both panels twinkle identically
// and screenshots are stable frame to frame.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function starField(ctx, w, h, seed, count, t, color = '#ffe9b8') {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = 0.8 + rnd() * 1.7;
    const tw = 0.55 + 0.45 * Math.sin(t * 1.7 + i * 1.93);
    ctx.globalAlpha = tw;
    circle(ctx, x, y, r, color);
    if (r > 2.1) {
      line(ctx, x - r * 2.6, y, x + r * 2.6, y, color, 1);
      line(ctx, x, y - r * 2.6, x, y + r * 2.6, color, 1);
    }
  }
  ctx.globalAlpha = 1;
}

export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function verticalSky(ctx, w, h, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

// A hanging paper lantern with ribs and a tassel.
export function lantern(ctx, x, y, r, body, trim) {
  glow(ctx, x, y, r * 2.5, 'rgba(255,190,90,0.20)');
  ellipse(ctx, x, y, r, r * 0.86, body);
  ctx.strokeStyle = trim;
  ctx.lineWidth = 1.4;
  for (const f of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(r * Math.cos(f * 1.4)) * 0.98, r * 0.86, 0, 0, Math.PI * 2);
    ctx.globalAlpha = 0.35;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  fillRR(ctx, x - r * 0.42, y - r * 0.98, r * 0.84, r * 0.22, 3, trim);
  fillRR(ctx, x - r * 0.42, y + r * 0.78, r * 0.84, r * 0.2, 3, trim);
  line(ctx, x, y + r * 0.98, x, y + r * 1.45, trim, 2);
  circle(ctx, x, y + r * 1.52, r * 0.14, trim);
}

// A simple seated cat silhouette with ears, tail and closed happy eyes.
export function cat(ctx, x, y, s, fur, opts = {}) {
  ctx.fillStyle = fur;
  ctx.beginPath(); // body
  ctx.ellipse(x, y, 26 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, x - 16 * s, y - 20 * s, 15 * s, fur); // head
  poly(ctx, [[x - 29 * s, y - 28 * s], [x - 27 * s, y - 44 * s], [x - 17 * s, y - 33 * s]], fur);
  poly(ctx, [[x - 13 * s, y - 34 * s], [x - 5 * s, y - 46 * s], [x - 2 * s, y - 30 * s]], fur);
  if (opts.tail !== false) {
    ctx.strokeStyle = fur;
    ctx.lineWidth = 7 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 22 * s, y + 10 * s);
    ctx.quadraticCurveTo(x + 44 * s, y + 6 * s, x + 40 * s, y - 20 * s);
    ctx.stroke();
    circle(ctx, x + 40 * s, y - 22 * s, 5 * s, opts.tailTip || fur);
  }
  // closed eyes + nose
  ctx.strokeStyle = 'rgba(30,18,40,0.85)';
  ctx.lineWidth = 2 * s;
  for (const dx of [-22, -10]) {
    ctx.beginPath();
    ctx.arc(x + dx * s, y - 20 * s, 3.4 * s, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  poly(ctx, [[x - 18 * s, y - 14 * s], [x - 14 * s, y - 14 * s], [x - 16 * s, y - 11 * s]], '#e88ca0');
  if (opts.collar) {
    ctx.strokeStyle = opts.collar;
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.arc(x - 14 * s, y - 8 * s, 12 * s, Math.PI * 0.1, Math.PI * 0.75);
    ctx.stroke();
    circle(ctx, x - 8 * s, y + 3 * s, 3.4 * s, '#ffd166');
  }
}

// A leafy potted plant: pot, stems and a fan of leaves.
export function pottedPlant(ctx, x, y, s, pot, leaf, leafDark, leaves = 7) {
  poly(ctx, [[x - 20 * s, y], [x + 20 * s, y], [x + 15 * s, y + 30 * s], [x - 15 * s, y + 30 * s]], pot);
  fillRR(ctx, x - 23 * s, y - 7 * s, 46 * s, 10 * s, 3 * s, pot);
  for (let i = 0; i < leaves; i++) {
    const a = -Math.PI / 2 + (i - (leaves - 1) / 2) * 0.34;
    const len = (44 + (i % 3) * 13) * s;
    const tipX = x + Math.cos(a) * len;
    const tipY = y - 6 * s + Math.sin(a) * len;
    line(ctx, x, y - 6 * s, tipX, tipY, leafDark, 2.4 * s);
    ellipse(ctx, tipX, tipY, 13 * s, 6 * s, i % 2 ? leaf : leafDark, a);
  }
}
