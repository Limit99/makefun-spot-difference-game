// MIRROR MARKET — Spot the Difference.
// Six hand-painted scenes, two near-identical pictures side by side.
// Click a difference in either picture (or steer the magnifier with the
// keyboard and press Enter). Wrong clicks cost 5 seconds; hints pulse
// around a hiding difference; combos reward quick eyes. Clear all six
// scenes before their clocks run out to become Mirror Market champion.

import { LEVELS, PANEL_W, PANEL_H, TOTAL_DIFFS } from './levels.js';
import { drawScene } from './scenes.js';
import { rr, circ, ell, line, poly, grad, text, textShadow, star, heart, sparkle, glow, hash01 } from './draw.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { shotFromUrl } from './shots.js';

const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const statusEl = document.getElementById('status');
const debugEl = document.getElementById('debug-state');
const VW = 1280;
const VH = 720;
const PANEL_Y = 142;
const PANEL_X = [26, 678];
const ALL_IDS = (lvl) => new Set(lvl.diffs.map((d) => d.id));

// Offscreen picture buffers: the lens magnifies these, markers go on top.
const buffers = [document.createElement('canvas'), document.createElement('canvas')];
for (const b of buffers) { b.width = PANEL_W; b.height = PANEL_H; }

const shot = shotFromUrl();

const S = {
  phase: 'title', // title | playing | paused | how | levelwin | gameover | champion
  howFrom: 'title',
  level: 0,
  found: new Set(),
  score: 0,
  levelStartScore: 0,
  time: LEVELS[0].time,
  mistakes: 0,
  totalMistakes: 0,
  hints: LEVELS[0].hints,
  hintsUsed: 0,
  combo: 0,
  lastFind: -99,
  stars: [0, 0, 0, 0, 0, 0],
  unlocked: 0,
  toast: '',
  toastUntil: 0,
  hintId: null,
  hintUntil: 0,
  wrong: [], // {panel,x,y,until}
  particles: [],
  mouse: { x: -99, y: -99, panel: -1 },
  cursor: { panel: 0, x: 288, y: 226, show: false },
  shakeUntil: 0,
  winAt: 0,
  lastTickSecond: -1,
  frozen: !!shot,
  t: shot ? 2.4 : 0,
};

let buttons = [];

function level() { return LEVELS[S.level]; }
function remaining() { return level().diffs.length - S.found.size; }

function say(msg) { statusEl.textContent = msg; }
function toast(msg, secs = 2.6) {
  S.toast = msg;
  S.toastUntil = S.t + secs;
  say(msg);
}

function startLevel(idx, keepScore = true) {
  S.level = idx;
  S.found = new Set();
  S.time = LEVELS[idx].time;
  S.mistakes = 0;
  S.hints = LEVELS[idx].hints;
  S.hintsUsed = 0;
  S.combo = 0;
  S.hintId = null;
  S.wrong = [];
  S.particles = [];
  if (!keepScore) S.score = 0;
  S.levelStartScore = S.score;
  S.phase = 'playing';
  S.lastTickSecond = -1;
  toast(`${LEVELS[idx].place} — find ${LEVELS[idx].diffs.length} differences!`, 3);
}

function startCampaign() {
  S.stars = [0, 0, 0, 0, 0, 0];
  S.totalMistakes = 0;
  S.score = 0;
  startLevel(0, false);
}

function burst(panel, x, y) {
  for (let i = 0; i < 22; i++) {
    const a = hash01(i, Math.floor(S.t * 10) + panel) * Math.PI * 2;
    const sp = 40 + hash01(i, 99) * 130;
    S.particles.push({
      x: PANEL_X[panel] + x, y: PANEL_Y + y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 46,
      born: S.t, life: 0.75 + hash01(i, 77) * 0.4,
      col: ['#ffd166', '#35f0c8', '#ff8fab', '#ffffff'][i % 4],
      r: 2.4 + hash01(i, 55) * 3.4,
    });
  }
}

function mark(panel, x, y) {
  if (S.phase !== 'playing') return;
  const lvl = level();
  let best = null;
  let bestDist = Infinity;
  for (const d of lvl.diffs) {
    if (S.found.has(d.id)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best) {
    S.found.add(best.id);
    S.combo = S.t - S.lastFind < 7 ? S.combo + 1 : 1;
    S.lastFind = S.t;
    const pts = 100 + (S.combo - 1) * 25;
    S.score += pts;
    if (S.hintId === best.id) S.hintId = null;
    burst(0, best.x, best.y);
    burst(1, best.x, best.y);
    sfx.found(S.combo);
    toast(`Found: ${best.name}  +${pts}${S.combo > 1 ? `  ·  combo x${S.combo}` : ''}`);
    if (remaining() === 0) levelCleared();
  } else {
    // Clicking an already-found ring is not a mistake.
    const already = lvl.diffs.some((d) => S.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= d.r);
    if (already) return;
    S.mistakes++;
    S.totalMistakes++;
    S.combo = 0;
    S.time = Math.max(0, S.time - 5);
    S.wrong.push({ panel, x, y, until: S.t + 0.9 });
    S.shakeUntil = S.t + 0.28;
    sfx.wrong();
    toast('Not a difference — 5 seconds gone!', 1.6);
    if (S.time <= 0) gameOver();
  }
}

function levelCleared() {
  const bonus = Math.ceil(S.time) * 10;
  S.score += bonus;
  let stars = 1;
  if (S.mistakes <= 3) stars++;
  if (S.mistakes <= 1 && S.hintsUsed === 0) stars++;
  S.stars[S.level] = Math.max(S.stars[S.level], stars);
  S.unlocked = Math.max(S.unlocked, Math.min(LEVELS.length - 1, S.level + 1));
  S.winAt = S.t;
  if (S.level === LEVELS.length - 1) {
    S.phase = 'champion';
    sfx.champion();
    say(`Champion! Final score ${S.score}.`);
  } else {
    S.phase = 'levelwin';
    sfx.levelWin();
    say(`Scene cleared with ${stars} stars. Time bonus ${bonus}.`);
  }
}

function gameOver() {
  S.phase = 'gameover';
  sfx.lose();
  say(`Time up. ${remaining()} differences were still hiding.`);
}

function useHint() {
  if (S.phase !== 'playing') return;
  const left = level().diffs.filter((d) => !S.found.has(d.id));
  if (!left.length) return;
  if (S.hints <= 0) { toast('No hints left in this scene!', 1.6); sfx.wrong(); return; }
  S.hints--;
  S.hintsUsed++;
  S.score = Math.max(S.levelStartScore, S.score - 150);
  S.hintId = left[0].id;
  S.hintUntil = S.t + 3;
  sfx.hint();
  toast('Hint: watch the pulsing ring…  −150', 2.2);
}

// ---------- input ----------

function toGame(e) {
  const r = cv.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * VW,
    y: ((e.clientY - r.top) / r.height) * VH,
  };
}

function panelAt(x, y) {
  for (let p = 0; p < 2; p++) {
    if (x >= PANEL_X[p] && x < PANEL_X[p] + PANEL_W && y >= PANEL_Y && y < PANEL_Y + PANEL_H) {
      return { panel: p, x: x - PANEL_X[p], y: y - PANEL_Y };
    }
  }
  return null;
}

cv.addEventListener('pointermove', (e) => {
  const { x, y } = toGame(e);
  S.mouse.x = x;
  S.mouse.y = y;
  const hit = panelAt(x, y);
  S.mouse.panel = hit ? hit.panel : -1;
  if (hit) { S.cursor.panel = hit.panel; S.cursor.x = hit.x; S.cursor.y = hit.y; }
});

cv.addEventListener('pointerdown', (e) => {
  const { x, y } = toGame(e);
  for (const b of buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      sfx.click();
      b.fn();
      return;
    }
  }
  const hit = panelAt(x, y);
  if (hit) mark(hit.panel, hit.x, hit.y);
});

window.addEventListener('keydown', (e) => {
  const k = e.key;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(k)) e.preventDefault();
  if (k === 'm' || k === 'M') { setMuted(!isMuted()); toast(isMuted() ? 'Sound off' : 'Sound on', 1.2); return; }
  if (S.phase === 'title') {
    if (k === ' ' || k === 'Enter') startCampaign();
    if (k >= '1' && k <= '6') {
      const idx = Number(k) - 1;
      if (idx <= S.unlocked) { S.score = 0; startLevel(idx, false); }
    }
    return;
  }
  if (S.phase === 'levelwin') {
    if (k === ' ' || k === 'Enter') startLevel(S.level + 1);
    return;
  }
  if (S.phase === 'gameover') {
    if (k === ' ' || k === 'Enter' || k === 'r' || k === 'R') { S.score = S.levelStartScore; startLevel(S.level); }
    return;
  }
  if (S.phase === 'champion') {
    if (k === ' ' || k === 'Enter') startCampaign();
    return;
  }
  if (k === 'p' || k === 'P' || k === 'Escape') {
    if (S.phase === 'playing') S.phase = 'paused';
    else if (S.phase === 'paused') S.phase = 'playing';
    else if (S.phase === 'how') S.phase = S.howFrom;
    return;
  }
  if (S.phase !== 'playing') return;
  const step = e.shiftKey ? 42 : 17;
  if (k === 'ArrowLeft' || k === 'a' || k === 'A') { S.cursor.x = Math.max(8, S.cursor.x - step); S.cursor.show = true; }
  else if (k === 'ArrowRight' || k === 'd' || k === 'D') { S.cursor.x = Math.min(PANEL_W - 8, S.cursor.x + step); S.cursor.show = true; }
  else if (k === 'ArrowUp' || k === 'w' || k === 'W') { S.cursor.y = Math.max(8, S.cursor.y - step); S.cursor.show = true; }
  else if (k === 'ArrowDown' || k === 's' || k === 'S') { S.cursor.y = Math.min(PANEL_H - 8, S.cursor.y + step); S.cursor.show = true; }
  else if (k === 'Tab') { e.preventDefault(); S.cursor.panel = 1 - S.cursor.panel; S.cursor.show = true; }
  else if (k === 'Enter' || k === ' ') mark(S.cursor.panel, S.cursor.x, S.cursor.y);
  else if (k === 'h' || k === 'H') useHint();
  else if (k === 'r' || k === 'R') { S.score = S.levelStartScore; startLevel(S.level); }
});

// ---------- rendering ----------

function button(x, y, w, h, label, fn, opts = {}) {
  const hover = S.mouse.x >= x && S.mouse.x <= x + w && S.mouse.y >= y && S.mouse.y <= y + h;
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = opts.fill || (hover ? '#ffd166' : '#3a2a63');
  ctx.fill();
  ctx.strokeStyle = opts.stroke || 'rgba(255,220,160,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 19, opts.color || (hover ? '#33204d' : '#ffe9c9'), 'center', 900);
  buttons.push({ x, y, w, h, fn });
}

function drawBackground() {
  grad(ctx, 0, 0, VW, VH, [[0, '#241547'], [0.55, '#31195c'], [1, '#1a0f33']]);
  for (let i = 0; i < 46; i++) {
    sparkle(ctx, hash01(i, 901) * VW, hash01(i, 903) * VH, 3 + hash01(i, 907) * 5, 'rgba(255,225,170,0.16)', i * 0.7);
  }
  glow(ctx, 640, 60, 420, 'rgba(255,150,90,0.13)');
}

function drawHeader() {
  const lvl = level();
  textShadow(ctx, 'MIRROR MARKET', 28, 40, 44, '#ffd166', 'left', 900);
  text(ctx, 'SPOT THE DIFFERENCE', 30, 76, 17, '#ffb7c9', 'left', 900);
  // scene name centre
  textShadow(ctx, lvl.name.toUpperCase(), 640, 36, 34, '#ffffff', 'center', 900);
  text(ctx, lvl.place, 640, 68, 17, '#cfc4ff', 'center', 700);
  // score + timer right
  rr(ctx, 1022, 14, 230, 76, 16);
  ctx.fillStyle = 'rgba(20,10,42,0.66)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'SCORE', 1044, 36, 15, '#cfc4ff', 'left', 900);
  textShadow(ctx, String(S.score), 1232, 38, 32, '#ffd166', 'right', 900);
  const secs = Math.max(0, Math.ceil(S.time));
  const mm = Math.floor(secs / 60);
  const ss = String(secs % 60).padStart(2, '0');
  text(ctx, 'TIME', 1044, 70, 15, '#cfc4ff', 'left', 900);
  text(ctx, `${mm}:${ss}`, 1232, 70, 27, S.time <= 15 && S.phase === 'playing' ? '#ff5d7e' : '#ffffff', 'right', 900);
  // timer bar with a centred found-counter pill riding on it
  const frac = Math.max(0, Math.min(1, S.time / lvl.time));
  rr(ctx, 26, 102, VW - 52, 22, 11);
  ctx.fillStyle = 'rgba(12,6,30,0.75)';
  ctx.fill();
  if (frac > 0) {
    rr(ctx, 29, 105, (VW - 58) * frac, 16, 8);
    ctx.fillStyle = frac < 0.18 ? '#ff5d7e' : frac < 0.4 ? '#ffb340' : '#35f0c8';
    ctx.fill();
  }
  rr(ctx, 500, 98, 280, 30, 15);
  ctx.fillStyle = '#1d1038';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, `FOUND ${S.found.size} / ${lvl.diffs.length}   ·   ${remaining()} TO GO`, 640, 114, 17, '#ffd166', 'center', 900);
}

function drawPanels() {
  const lvl = level();
  const shake = S.t < S.shakeUntil ? Math.sin(S.t * 90) * 4 : 0;
  for (let p = 0; p < 2; p++) {
    const bctx = buffers[p].getContext('2d');
    bctx.clearRect(0, 0, PANEL_W, PANEL_H);
    drawScene(bctx, lvl.id, p === 1 ? ALL_IDS(lvl) : new Set(), S.t);
    const x = PANEL_X[p] + (p === 0 ? shake : -shake);
    // frame
    rr(ctx, x - 7, PANEL_Y - 7, PANEL_W + 14, PANEL_H + 14, 20);
    ctx.fillStyle = '#120a28';
    ctx.fill();
    ctx.strokeStyle = lvl.accent;
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.save();
    rr(ctx, x, PANEL_Y, PANEL_W, PANEL_H, 14);
    ctx.clip();
    ctx.drawImage(buffers[p], x, PANEL_Y);
    ctx.restore();
    text(ctx, p === 0 ? 'ORIGINAL' : 'MIRROR', x + 62, PANEL_Y + 24, 15, 'rgba(255,255,255,0.92)', 'center', 900);
    // found rings
    for (const d of lvl.diffs) {
      const cx = x + d.x;
      const cy = PANEL_Y + d.y;
      const r = Math.max(27, d.r * 0.84);
      if (S.found.has(d.id)) {
        const pulse = 1 + Math.sin(S.t * 4 + d.x) * 0.035;
        ctx.beginPath();
        ctx.arc(cx, cy, r * pulse, 0, Math.PI * 2);
        ctx.strokeStyle = '#00ffc8';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, r * pulse + 5, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        circ(ctx, cx + r * 0.72, cy - r * 0.72, 13, '#00c896');
        ctx.beginPath();
        ctx.moveTo(cx + r * 0.72 - 6, cy - r * 0.72);
        ctx.lineTo(cx + r * 0.72 - 1.5, cy - r * 0.72 + 5);
        ctx.lineTo(cx + r * 0.72 + 7, cy - r * 0.72 - 5);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.4;
        ctx.lineCap = 'round';
        ctx.stroke();
      } else if (S.phase === 'gameover' || S.phase === 'levelwin' || S.phase === 'champion') {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.setLineDash([8, 7]);
        ctx.strokeStyle = '#ff5d9e';
        ctx.lineWidth = 4.4;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (S.hintId === d.id && S.t < S.hintUntil && !S.found.has(d.id)) {
        for (let i = 0; i < 3; i++) {
          const u = ((S.t * 1.4 + i / 3) % 1);
          ctx.beginPath();
          ctx.arc(cx, cy, 16 + u * 52, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255,209,102,${0.95 - u * 0.8})`;
          ctx.lineWidth = 5 - u * 3;
          ctx.stroke();
        }
        sparkle(ctx, cx, cy, 15, '#ffd166', S.t * 2);
      }
    }
    // wrong marks
    for (const w of S.wrong) {
      if (w.panel !== p || S.t > w.until) continue;
      const cx = x + w.x;
      const cy = PANEL_Y + w.y;
      circ(ctx, cx, cy, 24, 'rgba(255,45,85,0.28)');
      line(ctx, cx - 13, cy - 13, cx + 13, cy + 13, '#ff2d55', 7);
      line(ctx, cx + 13, cy - 13, cx - 13, cy + 13, '#ff2d55', 7);
    }
  }
  // centre counter medallion
  const cx = 640;
  const cy = PANEL_Y + PANEL_H / 2;
  glow(ctx, cx, cy, 78, 'rgba(255,190,90,0.30)');
  circ(ctx, cx, cy, 47, '#2a1a52');
  ctx.beginPath();
  ctx.arc(cx, cy, 47, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 4;
  ctx.stroke();
  textShadow(ctx, `${S.found.size}/${lvl.diffs.length}`, cx, cy - 13, 31, '#ffffff', 'center', 900);
  text(ctx, remaining() === 1 ? '1 TO GO' : `${remaining()} TO GO`, cx, cy + 17, 15, '#35f0c8', 'center', 900);
  // progress pips down the divider
  lvl.diffs.forEach((d, i) => {
    const y = PANEL_Y + 44 + i * ((PANEL_H - 88) / Math.max(1, lvl.diffs.length - 1));
    if (Math.abs(y - cy) < 58) return;
    circ(ctx, cx, y, 8, S.found.has(d.id) ? '#00ffc8' : 'rgba(255,255,255,0.22)');
    if (S.found.has(d.id)) circ(ctx, cx, y, 3.4, '#123c33');
  });
}

function drawLens() {
  if (S.phase !== 'playing' && !shot) return;
  let panel = -1;
  let lx = 0;
  let ly = 0;
  if (S.mouse.panel >= 0) {
    panel = S.mouse.panel;
    lx = S.mouse.x - PANEL_X[panel];
    ly = S.mouse.y - PANEL_Y;
  } else if (S.cursor.show) {
    panel = S.cursor.panel;
    lx = S.cursor.x;
    ly = S.cursor.y;
  } else return;
  const cx = PANEL_X[panel] + lx;
  const cy = PANEL_Y + ly;
  const R = 76;
  const zoom = 1.9;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#120a28';
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  ctx.drawImage(
    buffers[panel],
    lx - R / zoom, ly - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
    cx - R, cy - R, R * 2, R * 2,
  );
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, R + 4, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(30,16,60,0.8)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // handle
  const hx = cx + R * 0.72;
  const hy = cy + R * 0.72;
  line(ctx, hx, hy, hx + 44, hy + 44, '#8a5a33', 15);
  line(ctx, hx, hy, hx + 44, hy + 44, '#b06a35', 9);
  // crosshair
  line(ctx, cx - 13, cy, cx + 13, cy, 'rgba(255,45,85,0.9)', 3);
  line(ctx, cx, cy - 13, cx, cy + 13, 'rgba(255,45,85,0.9)', 3);
  circ(ctx, cx, cy, 3.4, '#ff2d55');
  ell(ctx, cx - 30, cy - 40, 24, 11, 'rgba(255,255,255,0.28)', -0.6);
}

function drawParticles() {
  for (const p of S.particles) {
    const age = S.t - p.born;
    if (age > p.life) continue;
    const x = p.x + p.vx * age;
    const y = p.y + p.vy * age + 150 * age * age;
    sparkle(ctx, x, y, p.r * 2.2 * (1 - age / p.life), p.col, age * 6);
  }
  S.particles = S.particles.filter((p) => S.t - p.born <= p.life);
}

function drawFooter() {
  const lvl = level();
  // scene progress chips
  LEVELS.forEach((l, i) => {
    const x = 28 + i * 54;
    const y = 618;
    circ(ctx, x + 22, y + 22, 22, i === S.level ? lvl.accent : i <= S.unlocked ? '#4a3680' : 'rgba(255,255,255,0.13)');
    text(ctx, String(i + 1), x + 22, y + 23, 20, i === S.level ? '#2a1a10' : '#e8e0ff', 'center', 900);
    if (S.stars[i] > 0) star(ctx, x + 38, y + 6, 9, '#ffd166');
    buttons.push({
      x, y, w: 44, h: 44,
      fn: () => { if (i <= S.unlocked && S.phase !== 'title') { S.score = S.levelStartScore; startLevel(i); } else if (i <= S.unlocked) { S.score = 0; startLevel(i, false); } },
    });
  });
  text(ctx, 'SCENES', 28, 682, 14, '#9d8fd0', 'left', 900);
  // toast / instructions centre
  const showToast = S.t < S.toastUntil && S.toast;
  rr(ctx, 372, 614, 536, 52, 26);
  ctx.fillStyle = showToast ? 'rgba(255,209,102,0.95)' : 'rgba(20,10,42,0.66)';
  ctx.fill();
  text(
    ctx,
    showToast ? S.toast : 'Click a difference in either picture · H hint · P pause',
    640, 641, showToast ? 20 : 18,
    showToast ? '#3a2410' : '#e8e0ff', 'center', 900,
  );
  text(ctx, `Mistakes ${S.mistakes}  ·  Combo x${Math.max(1, S.combo)}`, 640, 690, 16, '#9d8fd0', 'center', 700);
  // action buttons right
  button(928, 614, 150, 52, `HINT ×${S.hints}`, useHint, { fill: S.hints > 0 ? '#0f7a68' : '#4a3680', color: '#ffffff' });
  button(1090, 614, 74, 52, S.phase === 'paused' ? '▶' : '❚❚', () => {
    if (S.phase === 'playing') S.phase = 'paused';
    else if (S.phase === 'paused') S.phase = 'playing';
  }, { size: 20 });
  button(1176, 614, 76, 52, isMuted() ? 'MUTE' : 'SOUND', () => setMuted(!isMuted()), { size: 15 });
  button(928, 676, 150, 36, 'HOW TO PLAY', () => { S.howFrom = S.phase === 'how' ? S.howFrom : S.phase; S.phase = 'how'; }, { size: 15 });
  button(1090, 676, 162, 36, 'RESTART SCENE', () => { S.score = S.levelStartScore; startLevel(S.level); }, { size: 15 });
}

function card(w, h) {
  const x = (VW - w) / 2;
  const y = (VH - h) / 2;
  ctx.fillStyle = 'rgba(10,5,26,0.62)';
  ctx.fillRect(0, 0, VW, VH);
  rr(ctx, x, y, w, h, 28);
  grad(ctx, x, y, w, h, [[0, '#3a2568'], [1, '#241547']]);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3.4;
  rr(ctx, x, y, w, h, 28);
  ctx.stroke();
  return { x, y };
}

function starRow(cx, cy, n, size = 30) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * (size * 2.3);
    const pop = shot ? 1 : Math.min(1, Math.max(0, (S.t - S.winAt - i * 0.22) * 4));
    star(ctx, x, cy, size * (0.4 + pop * 0.6), i < n ? '#ffd166' : 'rgba(255,255,255,0.18)');
    if (i < n) star(ctx, x, cy, size * 0.45 * pop, '#fff3c9');
  }
}

function drawTitle() {
  const { x, y } = card(760, 560);
  textShadow(ctx, 'MIRROR MARKET', 640, y + 74, 66, '#ffd166', 'center', 900);
  text(ctx, 'S P O T   T H E   D I F F E R E N C E', 640, y + 124, 22, '#ffb7c9', 'center', 900);
  text(ctx, 'Six painted scenes. Two near-identical pictures.', 640, y + 168, 22, '#ffffff', 'center', 700);
  text(ctx, `${TOTAL_DIFFS} differences are hiding — find them all before time runs out.`, 640, y + 198, 22, '#ffffff', 'center', 700);
  const rules = [
    ['CLICK', 'a difference in either picture to ring it in both'],
    ['LENS', 'your magnifier follows the mouse · arrows + Enter work too'],
    ['WRONG', 'a bad click costs 5 seconds and breaks your combo'],
    ['HINT', 'press H to pulse a ring around one hiding difference'],
  ];
  rules.forEach(([k, v], i) => {
    const ry = y + 248 + i * 40;
    rr(ctx, x + 92, ry - 16, 104, 32, 16);
    ctx.fillStyle = '#0f7a68';
    ctx.fill();
    text(ctx, k, x + 144, ry + 1, 17, '#ffffff', 'center', 900);
    text(ctx, v, x + 216, ry + 1, 19, '#e8e0ff', 'left', 700);
  });
  button(490, y + 424, 300, 62, '▶  START THE HUNT', startCampaign, { fill: '#ff9e57', color: '#33204d', size: 24 });
  LEVELS.forEach((l, i) => {
    const bx = 640 + (i - 2.5) * 74;
    circ(ctx, bx, y + 524, 26, i <= S.unlocked ? '#4a3680' : 'rgba(255,255,255,0.12)');
    text(ctx, String(i + 1), bx, y + 525, 21, '#ffffff', 'center', 900);
    if (S.stars[i]) star(ctx, bx + 19, y + 506, 10, '#ffd166');
    buttons.push({ x: bx - 26, y: y + 498, w: 52, h: 52, fn: () => { if (i <= S.unlocked) { S.score = 0; startLevel(i, false); } } });
  });
}

function drawHow() {
  const { y } = card(720, 500);
  textShadow(ctx, 'HOW TO PLAY', 640, y + 62, 44, '#ffd166', 'center', 900);
  const lines = [
    'Two pictures, almost the same. One is the original,',
    'the other is its mirror-market twin with changes hidden inside.',
    '',
    '•  Click a difference in EITHER picture — it rings in both.',
    '•  The counter in the middle always shows how many remain.',
    '•  Quick finds build a combo: +100, +125, +150…',
    '•  A wrong click costs 5 seconds. Hints cost 150 points.',
    '•  Clear a scene for a time bonus and up to 3 stars.',
    '•  Keyboard: arrows move the lens, Tab swaps picture,',
    '    Enter marks, H hints, P pauses, M mutes, R restarts.',
    '',
    'Clear all six scenes to become Mirror Market champion.',
  ];
  lines.forEach((s, i) => text(ctx, s, 640, y + 122 + i * 30, 20, '#f2ecff', 'center', 650));
  button(520, y + 424, 240, 54, 'BACK', () => { S.phase = S.howFrom === 'how' ? 'playing' : S.howFrom; }, { fill: '#ff9e57', color: '#33204d', size: 21 });
}

function drawPaused() {
  const { y } = card(520, 330);
  textShadow(ctx, 'PAUSED', 640, y + 78, 52, '#ffd166', 'center', 900);
  text(ctx, 'The market holds its breath…', 640, y + 128, 21, '#e8e0ff', 'center', 700);
  button(500, y + 168, 280, 58, '▶  KEEP LOOKING', () => { S.phase = 'playing'; }, { fill: '#ff9e57', color: '#33204d', size: 22 });
  button(500, y + 240, 280, 50, 'RESTART SCENE', () => { S.score = S.levelStartScore; startLevel(S.level); }, { size: 19 });
}

function drawLevelWin() {
  const lvl = level();
  const { y } = card(640, 440);
  textShadow(ctx, 'SCENE CLEARED!', 640, y + 70, 48, '#35f0c8', 'center', 900);
  text(ctx, `${lvl.name} — every difference found`, 640, y + 116, 22, '#ffffff', 'center', 700);
  starRow(640, y + 178, S.stars[S.level], 34);
  text(ctx, `Score ${S.score}   ·   Mistakes ${S.mistakes}   ·   Hints used ${S.hintsUsed}`, 640, y + 238, 21, '#e8e0ff', 'center', 700);
  text(ctx, `Next: ${LEVELS[S.level + 1].place}`, 640, y + 274, 20, '#cfc4ff', 'center', 700);
  button(480, y + 308, 320, 62, 'NEXT SCENE  ▶', () => startLevel(S.level + 1), { fill: '#ff9e57', color: '#33204d', size: 24 });
  button(540, y + 382, 200, 44, 'REPLAY', () => { S.score = S.levelStartScore; startLevel(S.level); }, { size: 17 });
}

function drawGameOver() {
  const { y } = card(640, 440);
  textShadow(ctx, "TIME'S UP!", 640, y + 70, 52, '#ff5d7e', 'center', 900);
  text(ctx, `${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding in ${level().name}`, 640, y + 120, 22, '#ffffff', 'center', 700);
  text(ctx, 'The pink dashed rings show where they were.', 640, y + 154, 20, '#cfc4ff', 'center', 700);
  text(ctx, `Found ${S.found.size} / ${level().diffs.length}   ·   Score ${S.score}`, 640, y + 204, 23, '#ffd166', 'center', 900);
  button(480, y + 246, 320, 62, '↻  TRY AGAIN', () => { S.score = S.levelStartScore; startLevel(S.level); }, { fill: '#ff9e57', color: '#33204d', size: 24 });
  button(520, y + 326, 240, 50, 'TITLE SCREEN', () => { S.phase = 'title'; }, { size: 18 });
}

function drawChampion() {
  const totalStars = S.stars.reduce((a, b) => a + b, 0);
  const grade = totalStars >= 16 ? 'S' : totalStars >= 13 ? 'A' : totalStars >= 10 ? 'B' : 'C';
  // confetti
  for (let i = 0; i < 90; i++) {
    const x = hash01(i, 1001) * VW;
    const yy = ((hash01(i, 1003) * VH + (shot ? 0 : S.t * (36 + hash01(i, 1007) * 60))) % VH);
    ctx.save();
    ctx.translate(x, yy);
    ctx.rotate(i + (shot ? 0 : S.t * 2));
    ctx.fillStyle = ['#ffd166', '#35f0c8', '#ff8fab', '#b79cff', '#ffffff'][i % 5];
    ctx.fillRect(-6, -3, 12, 6);
    ctx.restore();
  }
  const { y } = card(700, 500);
  circ(ctx, 640, y + 92, 52, '#ffd166');
  star(ctx, 640, y + 92, 38, '#fff3c9');
  textShadow(ctx, 'MIRROR MARKET CHAMPION!', 640, y + 186, 42, '#ffd166', 'center', 900);
  text(ctx, `All six scenes cleared · ${TOTAL_DIFFS} differences found`, 640, y + 230, 22, '#ffffff', 'center', 700);
  starRow(640, y + 282, Math.min(3, Math.round(totalStars / 6)), 28);
  text(ctx, `Stars ${totalStars} / 18    ·    Grade ${grade}    ·    Mistakes ${S.totalMistakes}`, 640, y + 332, 23, '#e8e0ff', 'center', 800);
  textShadow(ctx, `FINAL SCORE  ${S.score}`, 640, y + 378, 34, '#35f0c8', 'center', 900);
  button(490, y + 412, 300, 58, '↻  PLAY AGAIN', startCampaign, { fill: '#ff9e57', color: '#33204d', size: 23 });
}

function draw() {
  buttons = [];
  drawBackground();
  drawHeader();
  drawPanels();
  drawParticles();
  drawFooter();
  drawLens();
  if (S.phase === 'title') drawTitle();
  else if (S.phase === 'how') drawHow();
  else if (S.phase === 'paused') drawPaused();
  else if (S.phase === 'levelwin') drawLevelWin();
  else if (S.phase === 'gameover') drawGameOver();
  else if (S.phase === 'champion') drawChampion();
}

// ---------- shot scenes + main loop ----------

if (shot) {
  S.level = shot.level;
  S.unlocked = 5;
  S.score = shot.score;
  S.levelStartScore = shot.score;
  S.time = shot.time;
  S.mistakes = shot.mistakes;
  S.totalMistakes = shot.mistakes;
  S.combo = shot.combo;
  const lvl = level();
  S.found = new Set(shot.found === 'all' ? lvl.diffs.map((d) => d.id) : shot.found);
  S.hints = lvl.hints;
  if (shot.stars) S.stars = [...shot.stars];
  if (shot.hint) { S.hintId = shot.hint; S.hintUntil = S.t + 99; S.hints--; }
  if (shot.toast) { S.toast = shot.toast; S.toastUntil = S.t + 99; }
  if (shot.lens) {
    S.mouse.panel = shot.lens.panel;
    S.mouse.x = PANEL_X[shot.lens.panel] + shot.lens.x;
    S.mouse.y = PANEL_Y + shot.lens.y;
    S.cursor.panel = shot.lens.panel;
    S.cursor.x = shot.lens.x;
    S.cursor.y = shot.lens.y;
  }
  S.phase = shot.champion ? 'champion' : 'playing';
  S.winAt = S.t - 2;
}

function publishDebug() {
  debugEl.textContent = JSON.stringify({
    phase: S.phase,
    level: S.level,
    levelId: level().id,
    found: S.found.size,
    total: level().diffs.length,
    remaining: remaining(),
    score: S.score,
    time: Math.round(S.time * 10) / 10,
    mistakes: S.mistakes,
    hints: S.hints,
    combo: S.combo,
    stars: S.stars,
    panelX: PANEL_X,
    panelY: PANEL_Y,
    diffs: level().diffs.map((d) => ({ id: d.id, x: d.x, y: d.y, r: d.r, found: S.found.has(d.id) })),
  });
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!S.frozen) {
    S.t += dt;
    if (S.phase === 'playing') {
      S.time -= dt;
      const secs = Math.ceil(S.time);
      if (secs <= 10 && secs >= 1 && secs !== S.lastTickSecond) {
        S.lastTickSecond = secs;
        sfx.tick();
      }
      if (S.time <= 0) { S.time = 0; gameOver(); }
    }
  }
  draw();
  publishDebug();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
say('Mirror Market. Press Space or click Start the Hunt.');
