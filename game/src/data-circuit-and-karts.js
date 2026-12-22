// SUNSET GRAND PRIX — circuit, grid and item data.
// One hand-laid sunset circuit, eight karts on the grid, five rows of
// item boxes, three laps, one chequered finish you can cross first.
// Everything visual is placed by hand here so the whole lap, every kart
// and every item box read at a glance in a single 1280x480 frame.

export const W = 1280;
export const H = 480;
export const LAPS = 3;
export const HALF_WIDTH = 36;

// Sunset palette: warm light from the top of the frame cooling into
// dusk-green at the bottom, so the circuit reads as golden hour rather
// than midday. The HUD keeps its own dark navy so text stays legible
// over the warm wash.
export const SUNSET = {
  grassTop: '#8fd45a',
  grassMid: '#5cb844',
  grassLow: '#3d9440',
  washTop: 'rgba(255,138,61,0.20)',
  washMid: 'rgba(255,92,92,0.06)',
  washLow: 'rgba(35,42,74,0.16)',
  sun: '#ffd23f',
  sunCore: '#fff3b0',
};

// Centreline control points, clockwise from the start straight (bottom).
export const CONTROL = [
  [570, 406], [830, 394], [1046, 364], [1156, 302],
  [1128, 216], [982, 176], [1014, 112], [862, 84], [642, 108],
  [432, 84], [262, 106], [152, 162], [182, 252], [142, 332], [202, 386],
  [300, 398],
];

// The grid: you start P4, with three karts to hunt down. Each kart
// carries a big racing number on its flank so the field stays
// identifiable even when the name plates bunch up on the grid.
export const RACERS = [
  { name: 'ZARA', num: 7, colour: '#e63b7a', helmet: '#ffd23f', skill: 0.985 },
  { name: 'BOLT', num: 3, colour: '#2e9be6', helmet: '#ffffff', skill: 0.975 },
  { name: 'MIMI', num: 9, colour: '#37c978', helmet: '#ff8a3d', skill: 0.965 },
  { name: 'YOU', num: 1, colour: '#ffb400', helmet: '#e63b3b', skill: 1.0, player: true },
  { name: 'OTTO', num: 5, colour: '#8a5cf6', helmet: '#37e0c8', skill: 0.955 },
  { name: 'LUNA', num: 8, colour: '#f2f2f2', helmet: '#8a5cf6', skill: 0.945 },
  { name: 'REX', num: 4, colour: '#e65c2e', helmet: '#2e9be6', skill: 0.935 },
  { name: 'PIP', num: 6, colour: '#37e0c8', helmet: '#e63b7a', skill: 0.925 },
];

export const ITEMS = {
  boost: { label: 'TURBO', icon: '»', colour: '#ff8a3d' },
  star: { label: 'STAR', icon: '★', colour: '#ffd23f' },
  shell: { label: 'SHELL', icon: '◎', colour: '#37c978' },
  banana: { label: 'BANANA', icon: '◠', colour: '#ffe14d' },
};
export const ITEM_CYCLE = ['boost', 'shell', 'star', 'banana', 'boost', 'shell'];

// Five rows of three item boxes around the lap.
export const BOX_ROWS = [0.16, 0.36, 0.55, 0.74, 0.92];
export const BOX_LATS = [-19, 0, 19];

// Trackside dressing, placed by hand so every frame reads at a glance.
export const TREES = [
  [330, 300], [470, 250], [620, 300], [760, 250], [900, 300], [520, 160],
  [720, 170], [330, 170], [920, 140], [240, 300], [1060, 250], [640, 215],
];
export const TYRE_STACKS = [
  [1188, 330], [1160, 180], [1046, 84], [120, 130], [110, 300], [1052, 404],
];
