// Shared canvas helpers for Mirror Market. Every scene is painted in code:
// gradients, shapes and deterministic scatter, no image assets at all.

export const TAU = Math.PI * 2;

export function rr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function circ(c, x, y, r, fill) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.strokeStyle = stroke;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.stroke();
}

export function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function grad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [t, col] of stops) g.addColorStop(t, col);
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}

export function text(c, s, x, y, size, fill, align = 'center', weight = 800, font = '"Trebuchet MS","Segoe UI",system-ui,sans-serif') {
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillStyle = fill;
  c.fillText(s, x, y);
}

export function textShadow(c, s, x, y, size, fill, align = 'center', weight = 900) {
  c.save();
  c.shadowColor = 'rgba(10,4,30,0.55)';
  c.shadowBlur = 0;
  c.shadowOffsetY = 3;
  text(c, s, x, y, size, fill, align, weight);
  c.restore();
}

// Deterministic hash scatter: the same index always lands in the same place,
// in both panels, whatever a difference branch does around it.
export function hash01(i, salt = 0) {
  let n = (i + 1) * 374761393 + salt * 668265263;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967296;
}

export function star(c, x, y, r, fill, rot = -Math.PI / 2) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.46;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

export function heart(c, x, y, s, fill) {
  c.beginPath();
  c.moveTo(x, y + s * 0.85);
  c.bezierCurveTo(x - s * 1.25, y + s * 0.1, x - s * 0.72, y - s * 0.95, x, y - s * 0.32);
  c.bezierCurveTo(x + s * 0.72, y - s * 0.95, x + s * 1.25, y + s * 0.1, x, y + s * 0.85);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

export function sparkle(c, x, y, r, fill, rot = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  poly(c, [[0, -r], [r * 0.22, -r * 0.22], [r, 0], [r * 0.22, r * 0.22], [0, r], [-r * 0.22, r * 0.22], [-r, 0], [-r * 0.22, -r * 0.22]], fill);
  c.restore();
}

export function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

// A little round cat, used in two scenes. `tail` flips the tail side.
export function cat(c, x, y, s, body, tail = 1, eyeOpen = true) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  // tail
  c.beginPath();
  c.moveTo(tail * 16, 14);
  c.quadraticCurveTo(tail * 34, 10, tail * 30, -14);
  c.strokeStyle = body;
  c.lineWidth = 7;
  c.lineCap = 'round';
  c.stroke();
  ell(c, 0, 8, 20, 15, body);            // body
  circ(c, -4, -12, 14, body);            // head
  poly(c, [[-16, -20], [-14, -32], [-5, -23]], body);   // ears
  poly(c, [[2, -24], [8, -34], [11, -21]], body);
  poly(c, [[-13.5, -22], [-12.5, -28], [-8, -23]], '#ffb7c9');
  poly(c, [[5, -25], [7.5, -30], [9, -23]], '#ffb7c9');
  ell(c, 2, 12, 11, 9, 'rgba(255,255,255,0.85)');       // chest
  if (eyeOpen) {
    circ(c, -9, -13, 2.2, '#221733');
    circ(c, 2, -13, 2.2, '#221733');
  } else {
    line(c, -12, -13, -6, -13, '#221733', 2);
    line(c, -1, -13, 5, -13, '#221733', 2);
  }
  poly(c, [[-5, -8], [-2, -8], [-3.5, -5.5]], '#ff7d9c'); // nose
  line(c, -18, -7, -11, -8, 'rgba(34,23,51,0.5)', 1.2);   // whiskers
  line(c, 5, -8, 12, -7, 'rgba(34,23,51,0.5)', 1.2);
  ell(c, -12, 21, 7, 3.6, body);
  ell(c, 8, 21, 7, 3.6, body);
  c.restore();
}

export function bird(c, x, y, s, body, wing, flip = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s * flip, s);
  ell(c, 0, 0, 15, 10, body);
  circ(c, 12, -7, 7.5, body);
  poly(c, [[18, -8], [27, -5], [18, -2]], '#ffb340');
  circ(c, 14, -9, 1.8, '#221733');
  ell(c, -2, 1, 10, 6, wing, -0.35);
  poly(c, [[-13, -2], [-26, -8], [-24, 3], [-13, 4]], wing);
  c.restore();
}

export function pine(c, x, y, s, dark, light) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = '#6b4632';
  c.fillRect(-4, -14, 8, 16);
  poly(c, [[-26, -8], [26, -8], [0, -52]], dark);
  poly(c, [[-21, -34], [21, -34], [0, -74]], dark);
  poly(c, [[-15, -58], [15, -58], [0, -92]], light);
  c.restore();
}

export function bookRow(c, x, y, w, h, salt, palette) {
  let bx = x;
  let i = 0;
  while (bx < x + w - 10) {
    const bw = 11 + hash01(i, salt) * 9;
    const bh = h * (0.82 + hash01(i, salt + 7) * 0.18);
    const col = palette[Math.floor(hash01(i, salt + 13) * palette.length)];
    rr(c, bx, y + h - bh, bw, bh, 2);
    c.fillStyle = col;
    c.fill();
    c.fillStyle = 'rgba(255,235,190,0.85)';
    c.fillRect(bx + 2, y + h - bh + 6, bw - 4, 2.5);
    c.fillRect(bx + 2, y + h - 9, bw - 4, 2.5);
    bx += bw + 2.5;
    i++;
  }
}
