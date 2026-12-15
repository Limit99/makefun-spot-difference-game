// Deterministic screenshot scenes (?shot=cover|reef|library|win).
// The cover is gameplay in action, never a menu: both pictures, three
// differences already ringed, several still hiding, counter and timer
// readable at a glance. main.js applies these to the real game state.

export const SHOTS = {
  cover: {
    level: 0,
    found: ['moon', 'lantern', 'cat'],
    score: 1450,
    time: 73,
    mistakes: 1,
    combo: 3,
    toast: 'Found: The market cat vanished  +175',
    lens: { panel: 1, x: 436, y: 202 },
  },
  reef: {
    level: 1,
    found: ['turtle', 'chest'],
    score: 2900,
    time: 81,
    mistakes: 0,
    combo: 2,
    toast: 'Found: The treasure chest snapped shut  +150',
    lens: { panel: 0, x: 402, y: 108 },
  },
  library: {
    level: 4,
    found: ['potion', 'hat', 'crystal'],
    score: 6850,
    time: 54,
    mistakes: 2,
    combo: 3,
    toast: 'Hint: look where a book should float…',
    hint: 'floatbook',
    lens: { panel: 1, x: 186, y: 244 },
  },
  win: {
    level: 5,
    found: 'all',
    score: 9840,
    time: 41,
    mistakes: 3,
    combo: 5,
    champion: true,
    stars: [3, 3, 2, 3, 2, 3],
  },
};

export function shotFromUrl() {
  const q = new URLSearchParams(location.search);
  const name = q.get('shot');
  return name && SHOTS[name] ? { name, ...SHOTS[name] } : null;
}
