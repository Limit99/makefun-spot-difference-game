// Mirror Market campaign: six hand-painted scenes. Every difference is
// placed by hand (x, y in the 576x452 picture space, r = click radius)
// and named, so finding one tells a tiny story in the toast.

export const PANEL_W = 576;
export const PANEL_H = 452;

export const LEVELS = [
  {
    id: 'market',
    name: 'Lantern Market',
    place: 'Scene 1 · Dusk at the night market',
    time: 100,
    hints: 3,
    accent: '#ffb340',
    diffs: [
      { id: 'moon', x: 492, y: 56, r: 40, name: 'The moon changed its face' },
      { id: 'lantern', x: 288, y: 114, r: 34, name: 'One lantern blushes pink' },
      { id: 'balloon', x: 60, y: 176, r: 38, name: 'A balloon slipped away' },
      { id: 'window', x: 172, y: 150, r: 32, name: 'A window went dark' },
      { id: 'sign', x: 436, y: 202, r: 36, name: 'The stall sign swapped its charm' },
      { id: 'apples', x: 112, y: 340, r: 40, name: 'One apple ripened green' },
      { id: 'cat', x: 288, y: 386, r: 44, name: 'The market cat vanished' },
    ],
  },
  {
    id: 'reef',
    name: 'Coral Reef',
    place: 'Scene 2 · Under the lagoon',
    time: 100,
    hints: 3,
    accent: '#3fd9c2',
    diffs: [
      { id: 'turtle', x: 152, y: 108, r: 40, name: 'The turtle lost a shell spot' },
      { id: 'clownfish', x: 402, y: 108, r: 40, name: 'A clownfish stripe went missing' },
      { id: 'bubbles', x: 508, y: 196, r: 38, name: 'Three bubbles popped' },
      { id: 'pearl', x: 212, y: 344, r: 40, name: 'The pearl is gone from its shell' },
      { id: 'chest', x: 454, y: 352, r: 48, name: 'The treasure chest snapped shut' },
      { id: 'starfish', x: 92, y: 388, r: 38, name: 'The starfish turned violet' },
      { id: 'crab', x: 316, y: 402, r: 42, name: 'The crab waves a bigger claw' },
    ],
  },
  {
    id: 'bakery',
    name: 'Cozy Bakery',
    place: 'Scene 3 · Morning at Crumb & Co.',
    time: 95,
    hints: 3,
    accent: '#ff8fab',
    diffs: [
      { id: 'clock', x: 288, y: 82, r: 40, name: 'The clock jumped an hour' },
      { id: 'sign', x: 72, y: 116, r: 36, name: 'The hanging sign trades sun for moon' },
      { id: 'jars', x: 454, y: 152, r: 38, name: 'A jam jar changed flavour' },
      { id: 'bread', x: 118, y: 198, r: 44, name: 'A loaf was taken from the shelf' },
      { id: 'cherry', x: 142, y: 302, r: 38, name: 'Someone ate the cherry' },
      { id: 'candles', x: 428, y: 296, r: 42, name: 'One birthday candle went out' },
      { id: 'catbow', x: 502, y: 386, r: 42, name: 'The bakery cat lost her bow' },
    ],
  },
  {
    id: 'camp',
    name: 'Mountain Camp',
    place: 'Scene 4 · Night above the pines',
    time: 95,
    hints: 2,
    accent: '#8be06e',
    diffs: [
      { id: 'shooting', x: 126, y: 66, r: 44, name: 'A shooting star streaked by' },
      { id: 'owl', x: 472, y: 122, r: 40, name: 'The owl blinked awake' },
      { id: 'lantern', x: 72, y: 214, r: 36, name: 'The camp lantern went out' },
      { id: 'tent', x: 156, y: 322, r: 48, name: 'The tent door changed colour' },
      { id: 'fire', x: 326, y: 362, r: 44, name: 'The marshmallow caught fire' },
      { id: 'backpack', x: 458, y: 354, r: 40, name: 'A star patch appeared' },
      { id: 'mug', x: 240, y: 404, r: 34, name: 'The cocoa stopped steaming' },
      { id: 'snowpine', x: 528, y: 252, r: 40, name: 'Snow settled on the pine' },
    ],
  },
  {
    id: 'library',
    name: 'Wizard Library',
    place: 'Scene 5 · The tower reading room',
    time: 90,
    hints: 2,
    accent: '#b79cff',
    diffs: [
      { id: 'windowmoon', x: 500, y: 80, r: 40, name: 'The window moon waned' },
      { id: 'potion', x: 96, y: 168, r: 38, name: 'A potion turned from teal to rose' },
      { id: 'redbook', x: 392, y: 122, r: 36, name: 'One book swapped its cover' },
      { id: 'hat', x: 472, y: 196, r: 42, name: 'The wizard hat lost its star' },
      { id: 'floatbook', x: 186, y: 244, r: 42, name: 'The floating book flew off' },
      { id: 'crystal', x: 292, y: 256, r: 44, name: 'A star woke inside the crystal' },
      { id: 'candles', x: 132, y: 338, r: 40, name: 'An extra candle lit itself' },
      { id: 'rug', x: 292, y: 404, r: 44, name: 'The rug lost its centre diamond' },
    ],
  },
  {
    id: 'skyharbor',
    name: 'Sky Harbor',
    place: 'Scene 6 · Finale above the clouds',
    time: 90,
    hints: 2,
    accent: '#ffd166',
    diffs: [
      { id: 'sun', x: 68, y: 60, r: 42, name: 'The sun opened its eyes' },
      { id: 'balloon', x: 104, y: 150, r: 40, name: 'A sky balloon drifted off' },
      { id: 'airship', x: 292, y: 118, r: 56, name: 'The airship stripe turned teal' },
      { id: 'redbird', x: 428, y: 78, r: 38, name: 'One bird turned scarlet' },
      { id: 'rainbow', x: 158, y: 238, r: 46, name: 'A rainbow band faded away' },
      { id: 'pennant', x: 292, y: 222, r: 34, name: 'The pennant changed its colours' },
      { id: 'lighthouse', x: 506, y: 292, r: 44, name: 'The lighthouse lamp turned green' },
      { id: 'crate', x: 122, y: 384, r: 42, name: 'The crate star was painted over' },
      { id: 'gull', x: 466, y: 402, r: 40, name: 'The gull borrowed a tiny hat' },
    ],
  },
];

export const TOTAL_DIFFS = LEVELS.reduce((n, l) => n + l.diffs.length, 0);
