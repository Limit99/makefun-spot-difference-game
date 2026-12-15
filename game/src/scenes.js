// The six Mirror Market scenes, painted in code on a 576x452 picture.
// drawScene(c, id, altered, t): `altered` is the set of difference ids
// flipped in this panel (empty for the left picture, every id for the
// right one). Anything not named in levels.js is drawn identically in
// both panels: scatter comes from hash01(index), never from a shared
// random stream a difference branch could disturb.

import { TAU, rr, circ, ell, line, poly, grad, text, hash01, star, heart, sparkle, glow, cat, bird, pine, bookRow } from './draw.js';

const W = 576;
const H = 452;

function stars(c, n, salt, ymax = 180, col = 'rgba(255,246,214,') {
  for (let i = 0; i < n; i++) {
    const x = hash01(i, salt) * W;
    const y = hash01(i, salt + 31) * ymax;
    const r = 0.9 + hash01(i, salt + 57) * 1.7;
    circ(c, x, y, r, col + (0.45 + hash01(i, salt + 71) * 0.55) + ')');
  }
}

function lantern(c, x, y, s, body, cap = '#7a3b2e') {
  glow(c, x, y, 34 * s, 'rgba(255,190,90,0.20)');
  ell(c, x, y, 15 * s, 18 * s, body);
  ell(c, x, y, 9 * s, 18 * s, 'rgba(255,255,255,0.20)');
  ell(c, x, y, 3.5 * s, 18 * s, 'rgba(255,255,255,0.28)');
  c.fillStyle = cap;
  c.fillRect(x - 7 * s, y - 21 * s, 14 * s, 5 * s);
  c.fillRect(x - 7 * s, y + 16 * s, 14 * s, 5 * s);
  line(c, x, y + 21 * s, x, y + 30 * s, '#ffd166', 2.4 * s);
  circ(c, x, y + 32 * s, 2.6 * s, '#ffd166');
}

function stall(c, x, y, w, awning, trim) {
  // posts + counter
  c.fillStyle = '#5d3a2a';
  c.fillRect(x + 8, y, 9, 150);
  c.fillRect(x + w - 17, y, 9, 150);
  rr(c, x, y + 96, w, 58, 6);
  c.fillStyle = '#7c4a33';
  c.fill();
  c.fillStyle = 'rgba(255,220,170,0.16)';
  for (let i = 0; i < 5; i++) c.fillRect(x + 8, y + 106 + i * 10, w - 16, 3);
  // striped awning with scalloped edge
  for (let i = 0; i < 8; i++) {
    c.fillStyle = i % 2 ? trim : awning;
    const sx = x - 8 + (i * (w + 16)) / 8;
    poly(c, [[sx, y + 6], [sx + (w + 16) / 8, y + 6], [sx + (w + 16) / 8 - 5, y - 30], [sx + 5, y - 30]], c.fillStyle);
    circ(c, sx + (w + 16) / 16, y + 7, (w + 16) / 22, i % 2 ? trim : awning);
  }
  c.fillStyle = 'rgba(40,16,50,0.25)';
  c.fillRect(x - 8, y + 12, w + 16, 5);
}

function crate(c, x, y, w, h) {
  rr(c, x, y, w, h, 4);
  c.fillStyle = '#9a683f';
  c.fill();
  c.strokeStyle = '#6f4827';
  c.lineWidth = 3;
  c.stroke();
  line(c, x + 3, y + h / 2, x + w - 3, y + h / 2, '#6f4827', 3);
  line(c, x + w / 2, y + 3, x + w / 2, y + h - 3, 'rgba(111,72,39,0.6)', 2.5);
}

function drawMarket(c, alt, t) {
  grad(c, 0, 0, W, H, [[0, '#2b1b52'], [0.45, '#6d2a63'], [0.75, '#c94f5e'], [1, '#3a2140']]);
  stars(c, 70, 11, 170);
  // moon (difference: crescent <-> full face)
  glow(c, 492, 56, 62, 'rgba(255,236,180,0.35)');
  circ(c, 492, 56, 30, '#ffeeb8');
  if (!alt.has('moon')) {
    circ(c, 478, 48, 26, '#3a2260');
  } else {
    circ(c, 482, 48, 4, 'rgba(214,178,110,0.7)');
    circ(c, 503, 66, 5, 'rgba(214,178,110,0.7)');
    circ(c, 498, 42, 3, 'rgba(214,178,110,0.7)');
  }
  // rooftops
  c.fillStyle = '#241539';
  const roofs = [[0, 150, 120], [104, 128, 130], [220, 158, 110], [318, 132, 128], [432, 156, 144]];
  for (const [x, y, w] of roofs) {
    c.fillRect(x, y, w, 210);
    poly(c, [[x - 6, y], [x + w / 2, y - 34], [x + w + 6, y]], '#1a0f2e');
  }
  // lit windows (one is a difference)
  for (let i = 0; i < 26; i++) {
    const x = 16 + hash01(i, 101) * 540;
    const y = 150 + hash01(i, 103) * 120;
    if (Math.abs(x - 172) < 26 && Math.abs(y - 150) < 26) continue;
    rr(c, x, y, 13, 17, 2);
    c.fillStyle = hash01(i, 107) > 0.3 ? 'rgba(255,205,110,0.92)' : 'rgba(90,70,140,0.8)';
    c.fill();
  }
  rr(c, 165, 141, 15, 19, 2);
  c.fillStyle = alt.has('window') ? '#2c1e4d' : '#ffd166';
  c.fill();
  line(c, 172, 141, 172, 160, 'rgba(60,30,60,0.6)', 2);
  // lantern strings
  for (const [y0, sag, n, salt] of [[64, 34, 7, 201], [118, 26, 9, 211]]) {
    c.beginPath();
    c.moveTo(-10, y0);
    c.quadraticCurveTo(W / 2, y0 + sag * 2, W + 10, y0);
    c.strokeStyle = 'rgba(20,10,35,0.75)';
    c.lineWidth = 2.4;
    c.stroke();
    const cols = ['#ff9e57', '#ffd166', '#ff6b8a', '#4fd8c8', '#ffb340', '#ff8fab', '#ffe29a'];
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      const x = -10 + u * (W + 20);
      const y = y0 + sag * 2 * 2 * u * (1 - u) + 16;
      let col = cols[(i + salt) % cols.length];
      if (y0 === 64 && i === 3) col = alt.has('lantern') ? '#ff5d9e' : '#35d0ba';
      lantern(c, x, y, y0 === 64 ? 1.02 : 0.72, col);
    }
  }
  // ground
  grad(c, 0, 352, W, 100, [[0, '#4a2b4d'], [1, '#2c1836']]);
  ell(c, 288, 448, 300, 42, 'rgba(255,170,90,0.10)');
  for (let i = 0; i < 18; i++) {
    ell(c, hash01(i, 301) * W, 372 + hash01(i, 303) * 70, 22 + hash01(i, 307) * 26, 5, 'rgba(255,210,160,0.07)');
  }
  // balloons (difference: one slips away)
  const balloons = [[44, 196, '#ff6b8a'], [76, 168, '#4fd8c8'], [58, 232, '#ffd166']];
  balloons.forEach(([x, y, col], i) => {
    if (i === 1 && alt.has('balloon')) return;
    const bob = Math.sin(t * 1.4 + i * 2) * 3;
    line(c, x, y + 24 + bob, 66, 300, 'rgba(255,240,220,0.55)', 1.6);
    ell(c, x, y + bob, 19, 24, col);
    ell(c, x - 6, y - 8 + bob, 6, 9, 'rgba(255,255,255,0.45)');
    poly(c, [[x - 4, y + 23 + bob], [x + 4, y + 23 + bob], [x, y + 30 + bob]], col);
  });
  // stalls
  stall(c, 34, 252, 196, '#e84a6f', '#ffe3ec');
  stall(c, 348, 252, 196, '#1fa8a0', '#d8fff6');
  // left stall goods: jars + fruit piles
  for (let i = 0; i < 5; i++) {
    const x = 58 + i * 34;
    rr(c, x, 316, 22, 30, 5);
    c.fillStyle = ['#ffb340', '#ff6b8a', '#8be06e', '#b79cff', '#4fd8c8'][i];
    c.fill();
    c.fillStyle = '#5d3a2a';
    c.fillRect(x + 3, 310, 16, 7);
    circ(c, x + 11, 330, 6, 'rgba(255,255,255,0.35)');
  }
  // right stall goods: fabric rolls + sign (difference: star <-> heart)
  for (let i = 0; i < 5; i++) {
    const x = 372 + i * 32;
    rr(c, x, 300, 20, 46, 8);
    c.fillStyle = ['#7c5cff', '#ff8fab', '#ffd166', '#35d0ba', '#ff9e57'][i];
    c.fill();
    ell(c, x + 10, 302, 10, 5, 'rgba(255,255,255,0.5)');
  }
  line(c, 436, 236, 436, 252, '#3a2140', 3);
  rr(c, 404, 178, 64, 48, 9);
  c.fillStyle = '#fff3d6';
  c.fill();
  c.strokeStyle = '#b06a35';
  c.lineWidth = 4;
  c.stroke();
  if (alt.has('sign')) heart(c, 436, 202, 15, '#ff4d7e');
  else star(c, 436, 202, 17, '#ffb340');
  // apple crate (difference: one apple green)
  crate(c, 66, 356, 92, 46);
  const appleCols = ['#ff4d5e', '#ff4d5e', '#ff7a59', '#ff4d5e', '#ff7a59', '#ff4d5e'];
  appleCols.forEach((col, i) => {
    const x = 84 + (i % 3) * 28;
    const y = 344 + Math.floor(i / 3) * 20;
    circ(c, x, y, 13, i === 1 && alt.has('apples') ? '#7ed957' : col);
    ell(c, x - 4, y - 5, 4, 3, 'rgba(255,255,255,0.55)');
    line(c, x, y - 12, x + 3, y - 19, '#5d3a2a', 2.6);
    ell(c, x + 8, y - 17, 6, 3.4, '#58b368', -0.5);
  });
  // pumpkin + bread crate right
  crate(c, 424, 366, 96, 40);
  ell(c, 452, 356, 24, 19, '#ff8c42');
  ell(c, 452, 356, 13, 19, 'rgba(255,255,255,0.14)');
  line(c, 452, 338, 456, 328, '#4e7a3a', 5);
  ell(c, 498, 360, 17, 13, '#f2c078');
  line(c, 488, 354, 508, 354, '#c98d4e', 3);
  // centre rug + cat (difference: cat vanishes)
  ell(c, 288, 412, 92, 24, '#8a3b5e');
  ell(c, 288, 412, 70, 17, '#a84a6e');
  ell(c, 288, 412, 46, 11, '#c95f7e');
  if (!alt.has('cat')) cat(c, 288, 384, 1.25, '#f4f1ea', 1, true);
  // vendor silhouettes behind stalls
  for (const [x, col] of [[132, '#3b2a63'], [446, '#274b5c']]) {
    circ(c, x, 282, 17, '#f2c49b');
    poly(c, [[x - 20, 282], [x + 20, 282], [x, 252]], col);
    ell(c, x, 282, 23, 6, col);
    rr(c, x - 19, 298, 38, 34, 9);
    c.fillStyle = col;
    c.fill();
    circ(c, x - 6, 280, 2.2, '#33241f');
    circ(c, x + 6, 280, 2.2, '#33241f');
    c.beginPath();
    c.arc(x, 286, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    c.strokeStyle = '#33241f';
    c.lineWidth = 2.2;
    c.stroke();
  }
}

function fish(c, x, y, s, body, stripe, flip = 1, stripeCount = 3) {
  c.save();
  c.translate(x, y);
  c.scale(s * flip, s);
  poly(c, [[-22, 0], [-40, -15], [-40, 15]], body);
  ell(c, 0, 0, 28, 17, body);
  c.save();
  c.beginPath();
  c.ellipse(0, 0, 28, 17, 0, 0, TAU);
  c.clip();
  c.fillStyle = stripe;
  for (let i = 0; i < stripeCount; i++) c.fillRect(-12 + i * 13, -18, 7, 36);
  c.restore();
  poly(c, [[-2, -14], [10, -26], [14, -12]], stripe);
  ell(c, 2, 6, 10, 6, stripe, 0.5);
  circ(c, 17, -4, 3.4, '#ffffff');
  circ(c, 18, -4, 2, '#17304a');
  c.beginPath();
  c.arc(24, 4, 4, -0.4, 1.6);
  c.strokeStyle = '#17304a';
  c.lineWidth = 2;
  c.stroke();
  c.restore();
}

function coral(c, x, y, s, col, tip) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.strokeStyle = col;
  c.lineCap = 'round';
  const branches = [[0, 0, -4, -44, 11], [-2, -22, -24, -48, 8], [0, -30, 20, -56, 8], [-14, -36, -30, -62, 6], [12, -42, 28, -66, 6]];
  for (const [x1, y1, x2, y2, w] of branches) {
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(x1, y1);
    c.quadraticCurveTo((x1 + x2) / 2 + 4, (y1 + y2) / 2, x2, y2);
    c.stroke();
    circ(c, x2, y2, w * 0.42, tip);
  }
  c.restore();
}

function seaweed(c, x, y, h, col, sway) {
  c.beginPath();
  c.moveTo(x, y);
  c.bezierCurveTo(x - 14, y - h * 0.35, x + 16 + sway, y - h * 0.65, x + sway, y - h);
  c.strokeStyle = col;
  c.lineWidth = 9;
  c.lineCap = 'round';
  c.stroke();
}

function drawReef(c, alt, t) {
  grad(c, 0, 0, W, H, [[0, '#7fe3e0'], [0.4, '#2fb3c9'], [0.78, '#17779e'], [1, '#0d5a80']]);
  // god rays
  c.save();
  c.globalAlpha = 0.16;
  for (let i = 0; i < 5; i++) {
    poly(c, [[40 + i * 118, 0], [96 + i * 118, 0], [150 + i * 118, H], [60 + i * 118, H]], '#ffffff');
  }
  c.restore();
  ell(c, 288, -26, 330, 60, 'rgba(255,255,255,0.35)');
  // distant reef silhouettes + small fish school
  c.fillStyle = 'rgba(13,90,128,0.45)';
  ell(c, 60, 420, 150, 90, 'rgba(13,90,128,0.45)');
  ell(c, 530, 430, 160, 100, 'rgba(13,90,128,0.45)');
  for (let i = 0; i < 9; i++) {
    const x = 60 + hash01(i, 401) * 450;
    const y = 60 + hash01(i, 403) * 150;
    if (Math.abs(x - 402) < 70 && Math.abs(y - 108) < 50) continue;
    fish(c, x, y, 0.42, 'rgba(255,209,102,0.85)', 'rgba(255,140,66,0.85)', hash01(i, 407) > 0.5 ? 1 : -1, 2);
  }
  // sand
  c.beginPath();
  c.moveTo(0, 392);
  c.quadraticCurveTo(150, 368, 300, 390);
  c.quadraticCurveTo(450, 410, W, 388);
  c.lineTo(W, H);
  c.lineTo(0, H);
  c.closePath();
  const sg = c.createLinearGradient(0, 380, 0, H);
  sg.addColorStop(0, '#ffe3ae');
  sg.addColorStop(1, '#f2c078');
  c.fillStyle = sg;
  c.fill();
  for (let i = 0; i < 22; i++) {
    ell(c, hash01(i, 411) * W, 404 + hash01(i, 413) * 40, 9 + hash01(i, 417) * 14, 3, 'rgba(190,140,80,0.35)');
  }
  // rocks, coral, seaweed
  ell(c, 70, 398, 74, 34, '#5b7d8c');
  ell(c, 512, 404, 82, 38, '#52758a');
  ell(c, 288, 424, 120, 30, '#64889b');
  coral(c, 66, 404, 1.05, '#ff6b8a', '#ffd1dc');
  coral(c, 540, 410, 0.9, '#ff9e57', '#ffe3b3');
  coral(c, 356, 428, 0.62, '#b79cff', '#e3d8ff');
  const sway = Math.sin(t * 1.2) * 5;
  seaweed(c, 128, 420, 120, '#1e9e6a', sway);
  seaweed(c, 148, 424, 88, '#27b57c', -sway);
  seaweed(c, 478, 424, 104, '#1e9e6a', sway * 0.7);
  seaweed(c, 34, 428, 76, '#27b57c', -sway * 0.6);
  // turtle (difference: a shell spot)
  c.save();
  c.translate(148, 126 + Math.sin(t * 0.9) * 4);
  ell(c, -34, 18, 20, 9, '#58b368', 0.7);
  ell(c, 30, 20, 20, 9, '#58b368', -0.6);
  ell(c, 0, 0, 52, 36, '#2e8b57');
  ell(c, 0, -3, 44, 29, '#3fae6d');
  for (const [x, y, r] of [[-22, -12, 10], [4, -18, 12], [24, -4, 9], [-6, 8, 11], [-30, 8, 8]]) {
    if (alt.has('turtle') && x === 4) continue;
    circ(c, x, y, r, '#27794a');
    circ(c, x, y, r * 0.55, '#57c47e');
  }
  circ(c, 58, -8, 15, '#7ed957');
  circ(c, 63, -12, 3, '#17304a');
  c.beginPath();
  c.arc(64, -2, 5, 0.2, 1.8);
  c.strokeStyle = '#27794a';
  c.lineWidth = 2.4;
  c.stroke();
  ell(c, 44, 8, 6, 4, '#ffb7c9');
  c.restore();
  // clownfish pair (difference: stripe count on the big one)
  fish(c, 402, 108 + Math.sin(t * 1.6) * 4, 1.15, '#ff8c42', '#ffffff', 1, alt.has('clownfish') ? 2 : 3);
  fish(c, 452, 152 + Math.cos(t * 1.4) * 4, 0.72, '#ffb340', '#ffffff', -1, 3);
  fish(c, 96, 232 + Math.sin(t * 1.3 + 2) * 4, 0.85, '#4fd8c8', '#17779e', 1, 2);
  fish(c, 300, 196 + Math.cos(t * 1.1) * 4, 0.66, '#ff6b8a', '#ffe3ec', -1, 2);
  // bubbles (difference: three pop)
  const bubbleAt = [[508, 150], [524, 182], [496, 214], [516, 240], [488, 262]];
  bubbleAt.forEach(([x, y], i) => {
    if (alt.has('bubbles') && i < 3) return;
    const r = 7 + (i % 3) * 3;
    circ(c, x, y, r, 'rgba(255,255,255,0.28)');
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.strokeStyle = 'rgba(255,255,255,0.8)';
    c.lineWidth = 2;
    c.stroke();
    circ(c, x - r * 0.35, y - r * 0.35, r * 0.28, 'rgba(255,255,255,0.9)');
  });
  for (let i = 0; i < 14; i++) {
    const x = hash01(i, 421) * W;
    const y = 40 + hash01(i, 423) * 320;
    circ(c, x, y, 2.4 + hash01(i, 427) * 3.4, 'rgba(255,255,255,0.4)');
  }
  // pearl shell (difference: pearl gone)
  c.save();
  c.translate(212, 352);
  poly(c, [[-38, 18], [38, 18], [26, -6], [-26, -6]], '#ff9eb5');
  for (let i = -3; i <= 3; i++) line(c, i * 10, 16, i * 7, -4, 'rgba(190,90,120,0.55)', 2.4);
  c.beginPath();
  c.moveTo(-38, 14);
  c.quadraticCurveTo(-30, -34, 0, -38);
  c.quadraticCurveTo(32, -34, 38, 14);
  c.quadraticCurveTo(0, -2, -38, 14);
  c.fillStyle = '#ffc2d1';
  c.fill();
  if (!alt.has('pearl')) {
    glow(c, 0, 2, 30, 'rgba(255,255,255,0.5)');
    circ(c, 0, 2, 13, '#ffffff');
    ell(c, -4, -3, 5, 3.6, '#ffe9f2');
  }
  c.restore();
  // treasure chest (difference: lid open with gems <-> shut)
  c.save();
  c.translate(454, 366);
  if (!alt.has('chest')) {
    const gems = [['#ff4d7e', -26, -34], ['#35d0ba', -4, -42], ['#ffd166', 20, -36], ['#b79cff', 8, -28]];
    for (const [col, x, y] of gems) {
      poly(c, [[x, y - 11], [x + 9, y], [x, y + 11], [x - 9, y]], col);
      poly(c, [[x, y - 11], [x + 9, y], [x, y]], 'rgba(255,255,255,0.55)');
    }
    rr(c, -46, -58, 92, 30, 12);
    c.fillStyle = '#8a5a33';
    c.fill();
    c.fillStyle = '#6f4827';
    c.fillRect(-46, -34, 92, 6);
  } else {
    rr(c, -46, -40, 92, 26, 12);
    c.fillStyle = '#8a5a33';
    c.fill();
  }
  rr(c, -46, -16, 92, 46, 6);
  c.fillStyle = '#a06a3b';
  c.fill();
  c.fillStyle = '#6f4827';
  c.fillRect(-46, -16, 92, 7);
  c.fillRect(-8, -16, 16, 46);
  rr(c, -11, -12, 22, 24, 5);
  c.fillStyle = '#ffd166';
  c.fill();
  circ(c, 0, -2, 4.5, '#7a4a12');
  c.fillStyle = '#7a4a12';
  c.fillRect(-2, -2, 4, 8);
  for (const x of [-58, 52, -38, 36]) circ(c, x, 34, 8, '#ffd166');
  c.restore();
  // starfish (difference: colour)
  star(c, 92, 388, 27, alt.has('starfish') ? '#9b6bff' : '#ff9e57', -Math.PI / 2 + 0.3);
  for (let i = 0; i < 6; i++) circ(c, 80 + hash01(i, 431) * 24, 378 + hash01(i, 433) * 20, 2.6, 'rgba(255,255,255,0.75)');
  circ(c, 92, 388, 4, '#ffffff');
  // crab (difference: one claw grows)
  c.save();
  c.translate(316, 406);
  for (const s of [-1, 1]) {
    line(c, s * 24, 8, s * 46, 20, '#e85d4a', 6);
    line(c, s * 26, 0, s * 50, 6, '#e85d4a', 6);
  }
  const bigClaw = alt.has('crab') ? 1.55 : 1;
  for (const s of [-1, 1]) {
    const sc = s === 1 ? bigClaw : 1;
    circ(c, s * 40, -16, 15 * sc, '#ff7a59');
    poly(c, [[s * 40, -16], [s * (40 + 16 * sc), -30 * sc], [s * (40 + 6 * sc), -8]], '#ff9e7a');
  }
  ell(c, 0, 2, 34, 22, '#ff6b4a');
  ell(c, 0, -4, 26, 15, '#ff8a66');
  line(c, -10, -18, -12, -30, '#e85d4a', 4);
  line(c, 10, -18, 12, -30, '#e85d4a', 4);
  circ(c, -12, -33, 6, '#ffffff');
  circ(c, 12, -33, 6, '#ffffff');
  circ(c, -12, -33, 3, '#17304a');
  circ(c, 12, -33, 3, '#17304a');
  ell(c, -16, 2, 6, 4, '#ffb7c9');
  ell(c, 16, 2, 6, 4, '#ffb7c9');
  c.restore();
  // shells on sand
  for (let i = 0; i < 7; i++) {
    const x = 40 + hash01(i, 441) * 500;
    const y = 418 + hash01(i, 443) * 24;
    ell(c, x, y, 10, 7, ['#ffd1dc', '#ffe3b3', '#d8fff6'][i % 3]);
    line(c, x - 7, y + 3, x + 7, y + 3, 'rgba(160,110,90,0.5)', 2);
  }
}

function drawBakery(c, alt, t) {
  grad(c, 0, 0, W, H, [[0, '#fff1dc'], [0.7, '#ffe3c2'], [1, '#f7cf9f']]);
  // wallpaper dots + wainscot
  for (let i = 0; i < 60; i++) {
    circ(c, hash01(i, 501) * W, hash01(i, 503) * 330, 3, 'rgba(240,170,120,0.35)');
  }
  c.fillStyle = '#e8a87c';
  c.fillRect(0, 352, W, 100);
  c.fillStyle = '#d98f5f';
  for (let x = 0; x < W; x += 48) c.fillRect(x, 352, 3, 100);
  c.fillStyle = '#c97b4a';
  c.fillRect(0, 346, W, 8);
  // bunting
  c.beginPath();
  c.moveTo(-6, 26);
  c.quadraticCurveTo(W / 2, 86, W + 6, 26);
  c.strokeStyle = '#b06a35';
  c.lineWidth = 2.4;
  c.stroke();
  const bunt = ['#ff6b8a', '#ffd166', '#4fd8c8', '#ff9e57', '#b79cff'];
  for (let i = 0; i < 11; i++) {
    const u = (i + 0.5) / 11;
    const x = -6 + u * (W + 12);
    const y = 26 + 60 * 2 * u * (1 - u);
    poly(c, [[x - 15, y], [x + 15, y], [x, y + 30]], bunt[i % bunt.length]);
  }
  // hanging sign (difference: sun <-> moon)
  line(c, 72, 44, 72, 84, '#8a5a33', 3.4);
  circ(c, 72, 116, 31, '#fffaf0');
  c.beginPath();
  c.arc(72, 116, 31, 0, TAU);
  c.strokeStyle = '#b06a35';
  c.lineWidth = 5;
  c.stroke();
  if (!alt.has('sign')) {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      line(c, 72 + Math.cos(a) * 17, 116 + Math.sin(a) * 17, 72 + Math.cos(a) * 24, 116 + Math.sin(a) * 24, '#ffb340', 3.6);
    }
    circ(c, 72, 116, 13, '#ffd166');
    circ(c, 68, 114, 2, '#8a5a12');
    circ(c, 76, 114, 2, '#8a5a12');
  } else {
    circ(c, 72, 116, 16, '#7c5cff');
    circ(c, 82, 108, 13, '#fffaf0');
    star(c, 60, 128, 5, '#ffd166');
  }
  // clock (difference: hands jump)
  circ(c, 288, 82, 37, '#ffffff');
  c.beginPath();
  c.arc(288, 82, 37, 0, TAU);
  c.strokeStyle = '#8a5a33';
  c.lineWidth = 6;
  c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    circ(c, 288 + Math.cos(a) * 29, 82 + Math.sin(a) * 29, i % 3 === 0 ? 3 : 1.8, '#b06a35');
  }
  const hourA = alt.has('clock') ? -0.5 : -2.2;
  line(c, 288, 82, 288 + Math.cos(hourA) * 19, 82 + Math.sin(hourA) * 19, '#4a2f22', 5);
  line(c, 288, 82, 288 + Math.cos(-1.15) * 27, 82 + Math.sin(-1.15) * 27, '#4a2f22', 3.6);
  circ(c, 288, 82, 4.5, '#ff6b8a');
  // window with morning sky (right)
  rr(c, 468, 44, 84, 104, 10);
  c.fillStyle = '#bfe8ff';
  c.fill();
  c.save();
  rr(c, 468, 44, 84, 104, 10);
  c.clip();
  circ(c, 528, 70, 17, '#ffd166');
  ell(c, 492, 84, 24, 11, '#ffffff');
  ell(c, 530, 116, 28, 12, '#ffffff');
  ell(c, 510, 150, 52, 20, '#8be06e');
  c.restore();
  c.strokeStyle = '#8a5a33';
  c.lineWidth = 6;
  rr(c, 468, 44, 84, 104, 10);
  c.stroke();
  line(c, 510, 44, 510, 148, '#8a5a33', 4);
  // shelves
  for (const y of [222, 158]) {
    c.fillStyle = '#a06a3b';
    c.fillRect(28, y, 520, 10);
    c.fillStyle = 'rgba(255,255,255,0.25)';
    c.fillRect(28, y, 520, 3);
  }
  // bread shelf (difference: a loaf taken)
  const loaves = [[66, 196], [118, 198], [170, 196], [222, 198]];
  loaves.forEach(([x, y], i) => {
    if (i === 1 && alt.has('bread')) return;
    ell(c, x, y, 27, 19, '#e8a558');
    ell(c, x, y - 6, 24, 14, '#f2bc77');
    for (let k = -1; k <= 1; k++) line(c, x + k * 13 - 5, y - 15, x + k * 13 + 4, y - 8, '#c97b4a', 3.4);
  });
  // croissants + pretzels on lower shelf left-of-centre
  for (let i = 0; i < 3; i++) {
    const x = 262 + i * 44;
    ell(c, x, 206, 19, 12, '#d98f3f', 0.25);
    ell(c, x, 206, 11, 9, '#e8a558', 0.25);
    line(c, x - 8, 198, x - 5, 213, '#b06a35', 3);
    line(c, x + 6, 197, x + 9, 212, '#b06a35', 3);
  }
  // jam jars (difference: one flavour colour)
  const jarCols = ['#ff4d7e', '#ffb340', '#7ed957', '#b79cff'];
  jarCols.forEach((col, i) => {
    const x = 404 + i * 36;
    rr(c, x, 128, 27, 30, 6);
    c.fillStyle = i === 1 && alt.has('jars') ? '#35d0ba' : col;
    c.fill();
    c.fillStyle = '#8a5a33';
    c.fillRect(x + 2, 121, 23, 8);
    ell(c, x + 8, 140, 4.5, 8, 'rgba(255,255,255,0.5)');
  });
  // teapot + cups centre shelf
  ell(c, 330, 140, 26, 19, '#4fd8c8');
  poly(c, [[352, 134], [374, 124], [356, 146]], '#4fd8c8');
  c.beginPath();
  c.arc(306, 140, 12, Math.PI * 0.6, Math.PI * 1.5);
  c.strokeStyle = '#2a9d8f';
  c.lineWidth = 5;
  c.stroke();
  circ(c, 330, 120, 6, '#2a9d8f');
  // counter
  rr(c, 30, 330, 516, 26, 8);
  c.fillStyle = '#8a5a33';
  c.fill();
  rr(c, 42, 356, 492, 66, 8);
  c.fillStyle = '#fff6e8';
  c.fill();
  c.strokeStyle = '#d9b48c';
  c.lineWidth = 3;
  c.stroke();
  for (let i = 0; i < 6; i++) {
    rr(c, 62 + i * 82, 368, 62, 42, 6);
    c.fillStyle = i % 2 ? '#ffe9f2' : '#e6f7f4';
    c.fill();
  }
  // cupcake stand (difference: cherry)
  line(c, 142, 330, 142, 312, '#b06a35', 5);
  ell(c, 142, 314, 52, 9, '#ffd1dc');
  for (const [x, col] of [[104, '#ff8fab'], [142, '#b79cff'], [180, '#4fd8c8']]) {
    poly(c, [[x - 17, 306], [x + 17, 306], [x + 12, 282], [x - 12, 282]], '#f2c078');
    for (let k = -1; k <= 1; k++) line(c, x + k * 9, 304, x + k * 7, 284, '#d98f3f', 2.4);
    circ(c, x - 10, 282, 11, col);
    circ(c, x + 10, 282, 11, col);
    circ(c, x, 272, 12, col);
    if (!(x === 142 && alt.has('cherry'))) {
      circ(c, x, 258, 6.5, '#e81f4d');
      line(c, x, 252, x + 5, 244, '#4e7a3a', 2.2);
    }
    for (let sIdx = 0; sIdx < 5; sIdx++) {
      circ(c, x - 12 + hash01(sIdx, x) * 24, 268 + hash01(sIdx, x + 9) * 16, 1.9, '#ffffff');
    }
  }
  // layer cake with candles (difference: one flame out)
  ell(c, 428, 332, 64, 10, '#d8fff6');
  rr(c, 378, 292, 100, 38, 8);
  c.fillStyle = '#ff8fab';
  c.fill();
  rr(c, 390, 262, 76, 34, 8);
  c.fillStyle = '#fff1f6';
  c.fill();
  for (let i = 0; i < 7; i++) circ(c, 390 + i * 13, 292, 7, '#fff1f6');
  for (let i = 0; i < 6; i++) circ(c, 398 + i * 13, 264, 6, '#ff8fab');
  [404, 428, 452].forEach((x, i) => {
    c.fillStyle = ['#ffd166', '#4fd8c8', '#b79cff'][i];
    c.fillRect(x - 4, 232, 8, 30);
    if (!(i === 1 && alt.has('candles'))) {
      const flick = Math.sin(t * 9 + i * 2.4) * 1.6;
      glow(c, x + flick, 222, 20, 'rgba(255,190,80,0.4)');
      ell(c, x + flick, 222, 5, 9, '#ffb340');
      ell(c, x + flick, 225, 2.6, 5, '#ffe29a');
    }
  });
  // rolling pin + flour sack + mixing bowl centre
  c.save();
  c.translate(282, 322);
  c.rotate(-0.12);
  rr(c, -52, -9, 104, 18, 9);
  c.fillStyle = '#e8c39a';
  c.fill();
  c.fillStyle = '#b06a35';
  c.fillRect(-66, -4, 15, 8);
  c.fillRect(51, -4, 15, 8);
  c.restore();
  ell(c, 282, 300, 34, 16, '#7c5cff');
  ell(c, 282, 292, 34, 10, '#fff6e8');
  circ(c, 268, 290, 5, '#ffffff');
  circ(c, 292, 288, 6, '#ffffff');
  // bakery cat on a cushion (difference: bow)
  ell(c, 502, 420, 52, 17, '#ff8fab');
  ell(c, 502, 416, 44, 13, '#ffb7c9');
  cat(c, 502, 386, 1.18, '#8a6a52', -1, false);
  if (!alt.has('catbow')) {
    poly(c, [[486, 344], [470, 334], [472, 352]], '#ff4d7e');
    poly(c, [[486, 344], [502, 334], [500, 352]], '#ff4d7e');
    circ(c, 486, 344, 5, '#e81f4d');
  }
  // hanging utensils left wall
  for (const [x, kind] of [[44, 0], [44, 1]]) {
    const y = 250 + kind * 44;
    line(c, x, y, x, y + 26, '#8a5a33', 4);
    if (kind === 0) ell(c, x, y + 36, 10, 13, '#c9ced6');
    else { rr(c, x - 9, y + 26, 18, 20, 4); c.fillStyle = '#c9ced6'; c.fill(); }
  }
  text(c, 'Crumb & Co.', 288, 428, 21, '#8a5a33', 'center', 900);
}

function drawCamp(c, alt, t) {
  grad(c, 0, 0, W, H, [[0, '#101c3f'], [0.5, '#1d3260'], [0.82, '#2c4a6e'], [1, '#16283f']]);
  stars(c, 110, 601, 250);
  // milky way band
  c.save();
  c.globalAlpha = 0.13;
  c.translate(288, 110);
  c.rotate(-0.42);
  ell(c, 0, 0, 380, 44, '#cfe4ff');
  ell(c, 0, 0, 380, 22, '#ffffff');
  c.restore();
  circ(c, 70, 62, 25, '#f4f1de');
  circ(c, 60, 54, 21, '#16264c');
  // shooting star (difference)
  if (alt.has('shooting')) {
    const g = c.createLinearGradient(84, 92, 168, 42);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(1, '#ffffff');
    c.beginPath();
    c.moveTo(84, 92);
    c.lineTo(168, 42);
    c.strokeStyle = g;
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.stroke();
    sparkle(c, 170, 41, 13, '#ffffff', 0.4);
  }
  // mountains
  poly(c, [[-20, 330], [110, 168], [230, 330]], '#24365e');
  poly(c, [[150, 330], [310, 140], [470, 330]], '#1c2c50');
  poly(c, [[380, 330], [500, 190], [600, 330]], '#24365e');
  poly(c, [[282, 176], [310, 140], [340, 178], [322, 168], [308, 182], [296, 166]], '#eaf4ff');
  poly(c, [[88, 196], [110, 168], [134, 198], [118, 188], [106, 200]], '#dbeafe');
  // pine forest rows
  for (let i = 0; i < 12; i++) {
    const x = 18 + i * 50 + hash01(i, 611) * 16;
    pine(c, x, 348, 0.72 + hash01(i, 613) * 0.3, '#173d33', '#1e5240');
  }
  // ground
  grad(c, 0, 336, W, 116, [[0, '#1e4638'], [1, '#12291f']]);
  ell(c, 326, 402, 190, 40, 'rgba(255,170,80,0.13)');
  for (let i = 0; i < 26; i++) {
    const x = hash01(i, 621) * W;
    const y = 356 + hash01(i, 623) * 88;
    line(c, x, y, x - 3, y - 9, 'rgba(110,220,150,0.5)', 2.2);
    line(c, x + 4, y, x + 7, y - 8, 'rgba(110,220,150,0.4)', 2.2);
  }
  // big pines framing (right one can gain snow)
  pine(c, 30, 420, 1.7, '#123528', '#1a4a38');
  pine(c, 528, 428, 1.85, '#123528', '#1a4a38');
  if (alt.has('snowpine')) {
    poly(c, [[512, 300], [544, 300], [528, 262]], '#eaf4ff');
    poly(c, [[506, 348], [550, 348], [528, 306]], 'rgba(234,244,255,0.92)');
    ell(c, 528, 386, 34, 9, 'rgba(234,244,255,0.85)');
  }
  // owl on branch (difference: eyes open)
  c.beginPath();
  c.moveTo(404, 158);
  c.quadraticCurveTo(472, 142, 552, 156);
  c.strokeStyle = '#4a3226';
  c.lineWidth = 10;
  c.lineCap = 'round';
  c.stroke();
  for (let i = 0; i < 6; i++) ell(c, 420 + i * 24, 140 - (i % 2) * 8, 13, 7, '#1e5240', -0.4);
  c.save();
  c.translate(472, 118);
  ell(c, 0, 8, 24, 30, '#8a6a52');
  ell(c, 0, 16, 16, 20, '#e8d3ae');
  poly(c, [[-20, -16], [-14, -34], [-4, -20]], '#8a6a52');
  poly(c, [[20, -16], [14, -34], [4, -20]], '#8a6a52');
  circ(c, -10, -8, 10, '#f4e8cf');
  circ(c, 10, -8, 10, '#f4e8cf');
  if (alt.has('owl')) {
    circ(c, -10, -8, 4.6, '#221733');
    circ(c, 10, -8, 4.6, '#221733');
    circ(c, -8.4, -10, 1.6, '#ffffff');
    circ(c, 11.6, -10, 1.6, '#ffffff');
  } else {
    c.beginPath(); c.arc(-10, -8, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    c.strokeStyle = '#4a3226'; c.lineWidth = 2.6; c.stroke();
    c.beginPath(); c.arc(10, -8, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    c.stroke();
  }
  poly(c, [[-4, 0], [4, 0], [0, 7]], '#ffb340');
  ell(c, -22, 10, 8, 18, '#75573f', 0.25);
  ell(c, 22, 10, 8, 18, '#75573f', -0.25);
  c.restore();
  // tent (difference: door colour)
  c.save();
  c.translate(156, 330);
  poly(c, [[-96, 66], [0, -78], [96, 66]], '#e86a4a');
  poly(c, [[-96, 66], [0, -78], [0, 66]], '#f27d55');
  poly(c, [[-96, 66], [0, -78], [-30, 66]], 'rgba(255,255,255,0.10)');
  poly(c, [[-34, 66], [0, -30], [34, 66]], alt.has('tent') ? '#2a9d8f' : '#7c3f2a');
  poly(c, [[-34, 66], [0, -30], [0, 66]], 'rgba(255,220,160,0.28)');
  line(c, 0, -30, 0, 66, 'rgba(60,25,20,0.55)', 3);
  line(c, -96, 66, -122, 84, 'rgba(255,240,220,0.6)', 2.2);
  line(c, 96, 66, 122, 84, 'rgba(255,240,220,0.6)', 2.2);
  circ(c, 0, -82, 5, '#ffd166');
  poly(c, [[0, -82], [30, -74], [0, -64]], '#ffd166');
  // string lights on tent
  for (let i = 0; i < 7; i++) {
    const u = i / 6;
    const x = -84 + u * 168;
    const y = 40 - Math.sin(u * Math.PI) * 66 + Math.sin(u * Math.PI * 3) * 5;
    circ(c, x, y, 4.6, ['#ffd166', '#ff8fab', '#4fd8c8'][i % 3]);
  }
  c.restore();
  // hanging lantern on a post (difference: lit <-> dark)
  line(c, 72, 330, 72, 196, '#4a3226', 7);
  line(c, 72, 198, 96, 198, '#4a3226', 6);
  line(c, 94, 198, 94, 210, '#4a3226', 3);
  if (!alt.has('lantern')) glow(c, 94, 228, 52, 'rgba(255,190,90,0.4)');
  rr(c, 80, 210, 28, 36, 7);
  c.fillStyle = alt.has('lantern') ? '#3d4a63' : '#ffd98a';
  c.fill();
  c.strokeStyle = '#2c2118';
  c.lineWidth = 3.4;
  c.stroke();
  line(c, 94, 210, 94, 246, '#2c2118', 2.6);
  if (!alt.has('lantern')) ell(c, 94, 230, 5, 9, '#ff9e57');
  // campfire (difference: marshmallow aflame)
  glow(c, 326, 376, 92, 'rgba(255,150,60,0.34)');
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    ell(c, 326 + Math.cos(a) * 52, 404 + Math.sin(a) * 13, 13, 9, '#6b7a8c');
  }
  c.save();
  c.translate(326, 398);
  c.rotate(0.5);
  rr(c, -44, -7, 88, 14, 7);
  c.fillStyle = '#6f4827';
  c.fill();
  c.rotate(-1);
  rr(c, -44, -7, 88, 14, 7);
  c.fillStyle = '#7c5230';
  c.fill();
  c.restore();
  const fl = Math.sin(t * 7) * 3;
  poly(c, [[326 - 30, 398], [326 + fl, 330], [326 + 30, 398]], '#ff7a2f');
  poly(c, [[326 - 20, 398], [326 - fl, 348], [326 + 20, 398]], '#ffb340');
  poly(c, [[326 - 10, 398], [326 + fl * 0.6, 366], [326 + 10, 398]], '#ffe29a');
  for (let i = 0; i < 9; i++) {
    const y = 340 - ((t * 26 + i * 17) % 70);
    circ(c, 326 + Math.sin(i * 7 + t * 3) * 22, y, 2.2, 'rgba(255,200,110,0.85)');
  }
  // marshmallow stick
  line(c, 252, 424, 306, 372, '#8a6a52', 3.4);
  rr(c, 298, 352, 20, 17, 6);
  c.fillStyle = alt.has('fire') ? '#5a3a2a' : '#ffffff';
  c.fill();
  if (alt.has('fire')) {
    poly(c, [[302, 354], [308, 330], [316, 354]], '#ff7a2f');
    poly(c, [[305, 354], [309, 340], [314, 354]], '#ffd166');
  }
  // log seat + mug (difference: steam)
  rr(c, 196, 412, 92, 24, 11);
  c.fillStyle = '#7c5230';
  c.fill();
  ell(c, 202, 424, 9, 12, '#c9a06a');
  ell(c, 202, 424, 4.5, 6, '#a87c4a');
  rr(c, 228, 390, 24, 22, 5);
  c.fillStyle = '#ff6b8a';
  c.fill();
  c.beginPath();
  c.arc(256, 401, 8, -1.2, 1.2);
  c.strokeStyle = '#ff6b8a';
  c.lineWidth = 4.4;
  c.stroke();
  ell(c, 240, 391, 12, 3.6, '#6f3b22');
  heart(c, 240, 402, 5.5, '#ffffff');
  if (!alt.has('mug')) {
    for (const dx of [-6, 5]) {
      c.beginPath();
      c.moveTo(240 + dx, 384);
      c.bezierCurveTo(234 + dx, 374, 246 + dx, 368, 240 + dx, 356);
      c.strokeStyle = 'rgba(255,255,255,0.75)';
      c.lineWidth = 3;
      c.lineCap = 'round';
      c.stroke();
    }
  }
  // backpack (difference: star patch)
  rr(c, 424, 316, 68, 80, 20);
  c.fillStyle = '#2a9d8f';
  c.fill();
  rr(c, 438, 352, 40, 34, 10);
  c.fillStyle = '#1f7a6e';
  c.fill();
  rr(c, 440, 300, 36, 24, 10);
  c.fillStyle = '#35b5a5';
  c.fill();
  line(c, 424, 340, 492, 340, 'rgba(10,50,45,0.45)', 4);
  circ(c, 458, 340, 6, '#ffd166');
  if (alt.has('backpack')) star(c, 458, 369, 12, '#ffd166');
  else circ(c, 458, 369, 7, '#ffd166');
  // guitar leaning on log right
  c.save();
  c.translate(512, 396);
  c.rotate(0.5);
  ell(c, 0, 16, 24, 27, '#c98d4e');
  ell(c, 0, -8, 18, 19, '#d9a05e');
  circ(c, 0, 2, 8, '#4a2f22');
  c.fillStyle = '#7c5230';
  c.fillRect(-5, -58, 10, 42);
  c.restore();
}

function drawLibrary(c, alt, t) {
  grad(c, 0, 0, W, H, [[0, '#2a1e4a'], [0.75, '#3a2a5e'], [1, '#241839']]);
  for (let i = 0; i < 40; i++) {
    sparkle(c, hash01(i, 701) * W, hash01(i, 703) * 300, 3 + hash01(i, 707) * 4, 'rgba(255,230,170,0.28)', i);
  }
  // stone arch window (difference: moon phase)
  rr(c, 452, 26, 96, 132, 46);
  c.fillStyle = '#141c3f';
  c.fill();
  c.save();
  rr(c, 452, 26, 96, 132, 46);
  c.clip();
  stars(c, 26, 711, 150);
  glow(c, 500, 80, 48, 'rgba(255,236,180,0.35)');
  circ(c, 500, 80, 24, '#ffeeb8');
  if (alt.has('windowmoon')) circ(c, 488, 72, 20, '#141c3f');
  else {
    circ(c, 492, 72, 3.4, 'rgba(214,178,110,0.7)');
    circ(c, 508, 90, 4.2, 'rgba(214,178,110,0.7)');
  }
  poly(c, [[452, 158], [492, 112], [528, 158]], '#1d3260');
  poly(c, [[500, 158], [536, 122], [560, 158]], '#16264c');
  c.restore();
  c.strokeStyle = '#5a4a7a';
  c.lineWidth = 7;
  rr(c, 452, 26, 96, 132, 46);
  c.stroke();
  line(c, 500, 30, 500, 156, '#5a4a7a', 4);
  // bookshelves left + centre
  const palette = ['#8a4a6e', '#3f6ea5', '#2a9d8f', '#c97b4a', '#7c5cff', '#b84a5e', '#4a7a4f', '#d9a05e'];
  for (const [sx, sw] of [[22, 196], [238, 196]]) {
    rr(c, sx - 8, 34, sw + 16, 236, 8);
    c.fillStyle = '#4a3226';
    c.fill();
    for (let row = 0; row < 3; row++) {
      const y = 48 + row * 74;
      bookRow(c, sx, y, sw, 58, 720 + sx + row * 17, palette);
      c.fillStyle = '#5d4030';
      c.fillRect(sx - 4, y + 58, sw + 8, 8);
    }
  }
  // one book swaps cover (difference) — drawn over its shelf slot
  rr(c, 380, 64, 24, 56, 3);
  c.fillStyle = alt.has('redbook') ? '#2a9d8f' : '#e03a4a';
  c.fill();
  c.fillStyle = 'rgba(255,235,190,0.9)';
  c.fillRect(384, 74, 16, 3);
  c.fillRect(384, 108, 16, 3);
  star(c, 392, 94, 6, '#ffd166');
  // potion shelf (difference: bottle colour)
  c.fillStyle = '#5d4030';
  c.fillRect(36, 196, 120, 8);
  const potions = [[58, '#35d0ba', 34], [96, '#ff5d9e', 42], [132, '#ffd166', 30]];
  potions.forEach(([x, col, h], i) => {
    const body = i === 1 ? (alt.has('potion') ? '#35d0ba' : '#ff5d9e') : col;
    glow(c, x, 196 - h / 2, 30, 'rgba(140,255,230,0.16)');
    ell(c, x, 196 - h * 0.36, 15, h * 0.4, body);
    c.fillStyle = body;
    c.fillRect(x - 5, 196 - h, 10, h * 0.4);
    c.fillStyle = '#c9a06a';
    c.fillRect(x - 6, 196 - h - 7, 12, 8);
    ell(c, x - 5, 196 - h * 0.48, 4, 8, 'rgba(255,255,255,0.55)');
    circ(c, x + 4, 196 - h * 0.3, 3, 'rgba(255,255,255,0.7)');
    circ(c, x - 2, 196 - h * 0.18, 2.2, 'rgba(255,255,255,0.7)');
  });
  // floating book (difference: it flies off)
  if (!alt.has('floatbook')) {
    const bob = Math.sin(t * 1.5) * 5;
    glow(c, 186, 244 + bob, 52, 'rgba(183,156,255,0.3)');
    c.save();
    c.translate(186, 244 + bob);
    c.rotate(-0.14);
    poly(c, [[0, -2], [-44, -14], [-44, 24], [0, 36]], '#7c5cff');
    poly(c, [[0, -2], [44, -14], [44, 24], [0, 36]], '#6a4ae0');
    poly(c, [[0, -6], [-40, -18], [-40, 20], [0, 30]], '#fff6e0');
    poly(c, [[0, -6], [40, -18], [40, 20], [0, 30]], '#ffedc9');
    line(c, 0, -6, 0, 30, 'rgba(90,70,140,0.7)', 2.6);
    for (let i = 0; i < 4; i++) {
      line(c, -32, -8 + i * 9, -8, -2 + i * 9, 'rgba(90,70,140,0.65)', 2.4);
      line(c, 8, -2 + i * 9, 32, -8 + i * 9, 'rgba(90,70,140,0.65)', 2.4);
    }
    sparkle(c, -34, -30, 8, '#ffd166', 0.4);
    sparkle(c, 36, -24, 6, '#ffd166', 1);
    c.restore();
  }
  // wizard hat on stand (difference: star)
  line(c, 472, 268, 472, 216, '#4a3226', 7);
  ell(c, 472, 272, 30, 8, '#4a3226');
  c.save();
  c.translate(472, 196);
  c.rotate(-0.1);
  poly(c, [[-30, 22], [6, -64], [16, -30], [34, 22]], '#5a3fae');
  poly(c, [[-30, 22], [6, -64], [2, 22]], '#6a4fc0');
  ell(c, 0, 24, 52, 13, '#4a3390');
  ell(c, 0, 21, 52, 12, '#5a3fae');
  c.fillStyle = '#ffb340';
  c.fillRect(-26, 8, 58, 11);
  if (!alt.has('hat')) star(c, 2, -34, 11, '#ffd166');
  circ(c, -12, -8, 3.4, '#ffe29a');
  circ(c, 16, -16, 2.8, '#ffe29a');
  c.restore();
  // floor + rug (difference: centre diamond)
  grad(c, 0, 356, W, 96, [[0, '#3d2c22'], [1, '#2a1e18']]);
  for (let x = 0; x < W; x += 64) line(c, x, 356, x - 30, H, 'rgba(0,0,0,0.28)', 3);
  ell(c, 292, 408, 168, 38, '#6e2a4a');
  ell(c, 292, 408, 140, 30, '#8a3560');
  ell(c, 292, 408, 108, 22, '#6e2a4a');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    circ(c, 292 + Math.cos(a) * 124, 408 + Math.sin(a) * 26, 3.4, '#ffd166');
  }
  if (!alt.has('rug')) {
    poly(c, [[292, 388], [318, 408], [292, 428], [266, 408]], '#ffd166');
    poly(c, [[292, 396], [306, 408], [292, 420], [278, 408]], '#ff8fab');
  }
  // table + crystal ball (difference: star inside)
  rr(c, 196, 316, 192, 18, 7);
  c.fillStyle = '#5d4030';
  c.fill();
  c.fillStyle = '#4a3226';
  c.fillRect(214, 334, 14, 52);
  c.fillRect(356, 334, 14, 52);
  glow(c, 292, 256, 86, 'rgba(150,190,255,0.32)');
  circ(c, 292, 256, 46, 'rgba(170,205,255,0.5)');
  circ(c, 292, 256, 46, 'rgba(120,160,255,0.18)');
  c.beginPath();
  c.arc(292, 256, 46, 0, TAU);
  c.strokeStyle = 'rgba(220,238,255,0.85)';
  c.lineWidth = 3;
  c.stroke();
  ell(c, 274, 236, 13, 8, 'rgba(255,255,255,0.75)', -0.6);
  for (let i = 0; i < 7; i++) {
    sparkle(c, 262 + hash01(i, 751) * 60, 228 + hash01(i, 753) * 54, 4 + hash01(i, 757) * 4, 'rgba(255,255,255,0.8)', i * 0.7);
  }
  if (alt.has('crystal')) star(c, 292, 256, 17, '#ffd166');
  poly(c, [[262, 316], [322, 316], [308, 296], [276, 296]], '#8a6a2f');
  ell(c, 292, 318, 42, 8, '#a87c2f');
  // open spellbook + quill on table
  c.save();
  c.translate(222, 306);
  poly(c, [[0, 0], [-30, -8], [-30, 12], [0, 18]], '#fff6e0');
  poly(c, [[0, 0], [30, -8], [30, 12], [0, 18]], '#ffedc9');
  for (let i = 0; i < 3; i++) {
    line(c, -24, -2 + i * 6, -6, 2 + i * 6, 'rgba(90,70,140,0.6)', 2);
    line(c, 6, 2 + i * 6, 24, -2 + i * 6, 'rgba(90,70,140,0.6)', 2);
  }
  c.restore();
  // candles (difference: an extra one lights)
  const candleAt = [[104, 356, 44], [132, 362, 58], [160, 356, 38]];
  candleAt.forEach(([x, y, h], i) => {
    if (i === 2 && !alt.has('candles')) {
      // unlit stub still stands there, shorter and dark
      rr(c, x - 9, y - 20, 18, 20, 5);
      c.fillStyle = '#d9cfc0';
      c.fill();
      return;
    }
    rr(c, x - 10, y - h, 20, h, 6);
    c.fillStyle = '#fff3d6';
    c.fill();
    ell(c, x, y - h + 4, 10, 5, '#ffe3ae');
    const flick = Math.sin(t * 8 + i * 2.1) * 1.8;
    glow(c, x + flick, y - h - 12, 34, 'rgba(255,190,80,0.42)');
    ell(c, x + flick, y - h - 12, 6, 11, '#ffb340');
    ell(c, x + flick, y - h - 9, 3, 6, '#ffe29a');
  });
  ell(c, 132, 366, 52, 9, '#8a6a2f');
  // ladder + stacked books right
  c.save();
  c.translate(404, 300);
  c.rotate(0.16);
  line(c, -16, -120, -16, 88, '#7c5230', 7);
  line(c, 16, -120, 16, 88, '#7c5230', 7);
  for (let i = 0; i < 6; i++) line(c, -16, -96 + i * 34, 16, -96 + i * 34, '#9a683f', 6);
  c.restore();
  const stack = [['#3f6ea5', 74], ['#b84a5e', 62], ['#2a9d8f', 52]];
  stack.forEach(([col, w], i) => {
    rr(c, 478 - w / 2, 392 - i * 24, w, 22, 4);
    c.fillStyle = col;
    c.fill();
    c.fillStyle = '#fff6e0';
    c.fillRect(478 - w / 2 + 5, 396 - i * 24, w - 14, 14);
  });
  // sleeping cat on books
  cat(c, 478, 306, 0.95, '#3d3654', 1, false);
  text(c, 'z', 512, 272, 20, '#cfc4ff', 'center', 900);
  text(c, 'z', 526, 254, 15, '#cfc4ff', 'center', 900);
}

function drawSkyHarbor(c, alt, t) {
  grad(c, 0, 0, W, H, [[0, '#8fd8ff'], [0.45, '#c9ecff'], [0.78, '#ffe9c9'], [1, '#ffd9a8']]);
  // sun (difference: eyes open)
  glow(c, 68, 60, 84, 'rgba(255,220,120,0.55)');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + t * 0.04;
    line(c, 68 + Math.cos(a) * 38, 60 + Math.sin(a) * 38, 68 + Math.cos(a) * 50, 60 + Math.sin(a) * 50, '#ffb340', 5);
  }
  circ(c, 68, 60, 34, '#ffd166');
  circ(c, 68, 60, 28, '#ffe29a');
  if (alt.has('sun')) {
    circ(c, 58, 56, 3.6, '#8a5a12');
    circ(c, 78, 56, 3.6, '#8a5a12');
  } else {
    c.beginPath(); c.arc(58, 56, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    c.strokeStyle = '#8a5a12'; c.lineWidth = 2.8; c.stroke();
    c.beginPath(); c.arc(78, 56, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    c.stroke();
  }
  c.beginPath();
  c.arc(68, 64, 10, 0.15 * Math.PI, 0.85 * Math.PI);
  c.strokeStyle = '#8a5a12';
  c.lineWidth = 3;
  c.stroke();
  ell(c, 50, 68, 6, 4, 'rgba(255,140,120,0.65)');
  ell(c, 86, 68, 6, 4, 'rgba(255,140,120,0.65)');
  // clouds
  const cloud = (x, y, s, col = '#ffffff') => {
    ell(c, x, y, 44 * s, 19 * s, col);
    ell(c, x - 28 * s, y + 5 * s, 30 * s, 15 * s, col);
    ell(c, x + 30 * s, y + 5 * s, 32 * s, 16 * s, col);
    ell(c, x + 2 * s, y - 13 * s, 28 * s, 17 * s, col);
  };
  cloud(170, 84, 0.85, 'rgba(255,255,255,0.92)');
  cloud(486, 150, 0.95, 'rgba(255,255,255,0.92)');
  cloud(96, 300, 1.05);
  cloud(500, 330, 1.1);
  cloud(292, 428, 1.5);
  cloud(60, 430, 1.2);
  cloud(540, 436, 1.25);
  // rainbow (difference: a band fades)
  c.save();
  c.globalAlpha = 0.75;
  const bands = ['#ff6b8a', '#ffb340', '#ffd166', '#7ed957', '#4fd8c8', '#7c9cff'];
  bands.forEach((col, i) => {
    if (alt.has('rainbow') && i === 3) return;
    c.beginPath();
    c.arc(158, 300, 108 - i * 11, Math.PI * 1.02, Math.PI * 1.98);
    c.strokeStyle = col;
    c.lineWidth = 10;
    c.stroke();
  });
  c.restore();
  cloud(58, 300, 0.8);
  cloud(258, 300, 0.8);
  // small sky balloon (difference: drifts off)
  if (!alt.has('balloon')) {
    const bob = Math.sin(t * 1.1) * 4;
    c.save();
    c.translate(104, 150 + bob);
    for (let i = -2; i <= 2; i++) {
      ell(c, i * 11, -18, 12, 30, ['#ff6b8a', '#ffd166', '#4fd8c8', '#ffd166', '#ff6b8a'][i + 2]);
    }
    line(c, -18, 8, -10, 34, '#8a5a33', 2.4);
    line(c, 18, 8, 10, 34, '#8a5a33', 2.4);
    rr(c, -13, 34, 26, 19, 4);
    c.fillStyle = '#a06a3b';
    c.fill();
    c.restore();
  }
  // birds (difference: one turns scarlet)
  const birds = [[392, 66, '#3f6ea5'], [428, 78, '#3f6ea5'], [462, 60, '#5a86b8'], [356, 92, '#5a86b8']];
  birds.forEach(([x, y, col], i) => {
    const flap = Math.sin(t * 6 + i * 1.7) * 4;
    bird(c, x, y + flap * 0.4, 0.72, i === 1 && alt.has('redbird') ? '#e81f4d' : col, i === 1 && alt.has('redbird') ? '#ff6b8a' : '#2c4a6e', -1);
  });
  // the great airship (difference: stripe colour)
  c.save();
  c.translate(292, 118 + Math.sin(t * 0.8) * 4);
  ell(c, 0, 0, 128, 52, '#fff3d6');
  c.save();
  c.beginPath();
  c.ellipse(0, 0, 128, 52, 0, 0, TAU);
  c.clip();
  const stripeCols = ['#ff6b8a', '#ffd166', alt.has('airship') ? '#2a9d8f' : '#ff9e57', '#4fd8c8', '#b79cff'];
  stripeCols.forEach((col, i) => {
    c.fillStyle = col;
    c.fillRect(-128 + i * 52, -54, 30, 108);
  });
  ell(c, 0, 34, 128, 30, 'rgba(180,110,60,0.18)');
  c.restore();
  ell(c, -52, -24, 52, 17, 'rgba(255,255,255,0.55)', -0.18);
  poly(c, [[118, -6], [158, -40], [152, 4]], '#e84a6f');
  poly(c, [[118, 10], [156, 38], [150, -2]], '#c93a5c');
  // gondola ship
  line(c, -62, 44, -40, 76, '#8a5a33', 3);
  line(c, 62, 44, 40, 76, '#8a5a33', 3);
  line(c, 0, 52, 0, 76, '#8a5a33', 3);
  poly(c, [[-78, 76], [78, 76], [52, 112], [-52, 112]], '#a06a3b');
  poly(c, [[-78, 76], [78, 76], [70, 90], [-70, 90]], '#c98d4e');
  for (let i = 0; i < 5; i++) circ(c, -44 + i * 22, 96, 6.5, '#ffe9a8');
  rr(c, -20, 50, 40, 28, 6);
  c.fillStyle = '#7c5230';
  c.fill();
  rr(c, -14, 56, 12, 13, 3);
  c.fillStyle = '#bfe8ff';
  c.fill();
  rr(c, 4, 56, 12, 13, 3);
  c.fillStyle = '#bfe8ff';
  c.fill();
  // mast + pennant (difference: colours)
  line(c, 0, 76, 0, 22, '#7c5230', 4.4);
  if (alt.has('pennant')) {
    poly(c, [[0, 22], [44, 31], [0, 42]], '#2a9d8f');
    poly(c, [[0, 22], [22, 27], [0, 42]], '#ffd166');
  } else {
    poly(c, [[0, 22], [44, 31], [0, 42]], '#e84a6f');
    poly(c, [[0, 22], [22, 27], [0, 42]], '#ffffff');
  }
  c.restore();
  // floating island left with crate (difference: crate star)
  ell(c, 122, 420, 104, 30, '#58b368');
  poly(c, [[40, 428], [204, 428], [150, 478], [96, 478]], '#8a6a52');
  pine(c, 62, 414, 0.85, '#1e6e4a', '#27a05e');
  crate(c, 86, 364, 72, 48);
  if (!alt.has('crate')) star(c, 122, 388, 15, '#ffd166');
  else circ(c, 122, 388, 8, '#8a5a33');
  ell(c, 176, 398, 20, 15, '#ff8c42');
  line(c, 176, 384, 180, 374, '#4e7a3a', 4.4);
  // lighthouse island right (difference: lamp colour)
  ell(c, 486, 428, 108, 30, '#7a9e7e');
  poly(c, [[410, 436], [562, 436], [516, 484], [458, 484]], '#7c6a5e');
  c.save();
  c.translate(506, 300);
  poly(c, [[-26, 118], [-17, 8], [17, 8], [26, 118]], '#ffffff');
  c.save();
  c.beginPath();
  c.moveTo(-26, 118);
  c.lineTo(-17, 8);
  c.lineTo(17, 8);
  c.lineTo(26, 118);
  c.closePath();
  c.clip();
  c.fillStyle = '#e84a6f';
  c.fillRect(-28, 34, 56, 24);
  c.fillRect(-28, 82, 56, 24);
  c.restore();
  rr(c, -9, 62, 18, 26, 8);
  c.fillStyle = '#3a4a63';
  c.fill();
  c.fillStyle = '#3a4a63';
  c.fillRect(-24, -4, 48, 12);
  rr(c, -16, -36, 32, 32, 6);
  c.fillStyle = alt.has('lighthouse') ? '#7dffb0' : '#ffe9a8';
  c.fill();
  c.strokeStyle = '#3a4a63';
  c.lineWidth = 4;
  c.stroke();
  glow(c, 0, -20, 54, alt.has('lighthouse') ? 'rgba(110,255,170,0.4)' : 'rgba(255,225,150,0.45)');
  poly(c, [[-24, -36], [24, -36], [0, -60]], '#e84a6f');
  circ(c, 0, -62, 5, '#ffd166');
  c.restore();
  // gull on a post (difference: tiny hat)
  line(c, 466, 452, 466, 414, '#7c5230', 8);
  bird(c, 466, 402, 1.05, '#ffffff', '#c9d6e3', 1);
  line(c, 462, 412, 462, 420, '#ffb340', 3);
  line(c, 472, 412, 472, 420, '#ffb340', 3);
  if (alt.has('gull')) {
    c.save();
    c.translate(478, 388);
    c.rotate(0.18);
    ell(c, 0, 4, 17, 5, '#3a2a63');
    rr(c, -10, -16, 20, 20, 4);
    c.fillStyle = '#4a3a7a';
    c.fill();
    c.fillStyle = '#ffd166';
    c.fillRect(-10, -3, 20, 6);
    c.restore();
  }
  // drifting sparkles + tiny distant balloons
  for (let i = 0; i < 10; i++) {
    sparkle(c, hash01(i, 801) * W, 40 + hash01(i, 803) * 300, 4 + hash01(i, 807) * 4, 'rgba(255,255,255,0.65)', i * 0.8);
  }
  for (const [x, y, col] of [[196, 176, '#b79cff'], [392, 210, '#ff8fab']]) {
    ell(c, x, y, 13, 16, col);
    rr(c, x - 7, y + 20, 14, 11, 3);
    c.fillStyle = '#a06a3b';
    c.fill();
  }
}

const PAINTERS = {
  market: drawMarket,
  reef: drawReef,
  bakery: drawBakery,
  camp: drawCamp,
  library: drawLibrary,
  skyharbor: drawSkyHarbor,
};

export function drawScene(c, levelId, altered, t = 0) {
  const painter = PAINTERS[levelId] || drawMarket;
  c.save();
  c.beginPath();
  c.rect(0, 0, W, H);
  c.clip();
  painter(c, altered, t);
  c.restore();
}
