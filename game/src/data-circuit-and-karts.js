// SUNSET GRAND PRIX — circuit, grid and item data.
// One hand-laid sunset circuit, eight karts on the grid, five rows of
// item boxes, three laps, one chequered finish you can cross first.

export const W = 1280;
export const H = 480;
export const LAPS = 3;
export const HALF_WIDTH = 36;

// Centreline control points, clockwise from the start straight (bottom).
export const CONTROL = [
  [570, 406], [830, 394], [1046, 364], [1156, 302],
  [1128, 216], [982, 176], [1014, 112], [862, 84], [642, 108],
  [432, 84], [262, 106], [152, 162], [182, 252], [142, 332], [202, 386],
  [300, 398],
];

// The grid: you start P4, with three karts to hunt down.
export const RACERS = [
  { name: 'ZARA', colour: '#e63b7a', helmet: '#ffd23f', skill: 0.985 },
  { name: 'BOLT', colour: '#2e9be6', helmet: '#ffffff', skill: 0.975 },
  { name: 'MIMI', colour: '#37c978', helmet: '#ff8a3d', skill: 0.965 },
  { name: 'YOU', colour: '#ffb400', helmet: '#e63b3b', skill: 1.0, player: true },
  { name: 'OTTO', colour: '#8a5cf6', helmet: '#37e0c8', skill: 0.955 },
  { name: 'LUNA', colour: '#f2f2f2', helmet: '#8a5cf6', skill: 0.945 },
  { name: 'REX', colour: '#e65c2e', helmet: '#2e9be6', skill: 0.935 },
  { name: 'PIP', colour: '#37e0c8', helmet: '#e63b7a', skill: 0.925 },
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
