// Glasshouse Twins — static configuration: canvas geometry, the six glasshouse
// wings (levels), their palettes and the item vocabulary each wing grows.

export const W = 1280;
export const H = 800;

// The two picture panels. Item coordinates live in panel space (0..560, 0..560)
// and are translated by these origins when drawn or hit-tested.
export const PANEL = { w: 560, h: 560, y: 116, leftX: 36, rightX: 684 };
export const HIT_R = 46;          // click radius that counts as finding a difference
export const HINTS_PER_LEVEL = 3;
export const WRONG_PENALTY = 25;  // score points lost per wrong click
export const HINT_PENALTY = 30;
export const FIND_POINTS = 100;

// Every drawable kind. `detail` kinds visibly change when their detail flag
// flips (a lit lantern, a clock's hands, a sign's letter, stripes, dots).
export const KINDS = {
  pot:      { label: 'potted plant', detail: true },
  flower:   { label: 'flower',       detail: true },
  fern:     { label: 'fern',         detail: false },
  lantern:  { label: 'lantern',      detail: true },
  butterfly:{ label: 'butterfly',    detail: true },
  bird:     { label: 'little bird',  detail: false },
  clock:    { label: 'wall clock',   detail: true },
  sign:     { label: 'plant label',  detail: true },
  mushroom: { label: 'mushrooms',    detail: true },
  cactus:   { label: 'cactus',       detail: true },
  orchid:   { label: 'orchid',       detail: false },
  lily:     { label: 'lily pad',     detail: true },
  herb:     { label: 'herb sprig',   detail: false },
  jar:      { label: 'seed jar',     detail: true },
  palm:     { label: 'palm frond',   detail: false },
  can:      { label: 'watering can', detail: true },
  book:     { label: 'field guide',  detail: true },
  teapot:   { label: 'teapot',       detail: false },
  key:      { label: 'brass key',    detail: false },
  bee:      { label: 'bee',          detail: true },
};

// Six wings of the glasshouse at dusk. `pool` is the weighted kind mix the
// wing grows; `diffs` is how many differences hide in the right-hand twin.
export const LEVELS = [
  {
    name: 'Palm Court', wing: 'Wing I', diffs: 5, par: 90, backdrop: 'arches',
    blurb: 'First light through the palms. Five things have wandered.',
    pool: ['pot','flower','fern','palm','butterfly','lantern','sign','bird','can','pot','flower','fern'],
    sky: ['#2b4a6f', '#7fb2c9', '#f6d9a0'], glass: 'rgba(190,230,240,0.16)',
    floor: '#5d7a52', floorAlt: '#4c6844', shelf: '#6b4a2f', accent: '#ffb454',
    leaf: ['#3e8e4f', '#57a75a', '#2f7040', '#7cb95c'],
    bloom: ['#ff7d9c', '#ffd166', '#f4f1de', '#e07a5f', '#c77dff'],
    pot: ['#b56545', '#8d5a97', '#4f772d', '#bc6c25'],
  },
  {
    name: 'Orchid Gallery', wing: 'Wing II', diffs: 6, par: 110, backdrop: 'arches',
    blurb: 'Violet dusk, careful labels, one very smug bird.',
    pool: ['orchid','flower','pot','lantern','butterfly','sign','jar','bird','orchid','fern','book','flower'],
    sky: ['#3a2b5c', '#7a5fa8', '#f2c6de'], glass: 'rgba(220,200,255,0.15)',
    floor: '#4a5d6b', floorAlt: '#3d4f5c', shelf: '#54402e', accent: '#ff9ecb',
    leaf: ['#3f7d5a', '#5aa06b', '#2e6347', '#86c06c'],
    bloom: ['#ff8fab', '#e0aaff', '#ffd6ff', '#ffc8dd', '#b8f2e6'],
    pot: ['#7f5539', '#9d4edd', '#5a189a', '#bc6c25'],
  },
  {
    name: 'Cactus Wing', wing: 'Wing III', diffs: 7, par: 130, backdrop: 'sun',
    blurb: 'Desert heat behind glass. Mind the spines, count the flowers.',
    pool: ['cactus','pot','sign','lantern','bee','jar','cactus','flower','can','bird','mushroom','cactus'],
    sky: ['#7a3b2e', '#e08a4c', '#ffe3a3'], glass: 'rgba(255,220,170,0.14)',
    floor: '#a97c50', floorAlt: '#966e45', shelf: '#6e4525', accent: '#ffe066',
    leaf: ['#4c956c', '#6a994e', '#386641', '#a7c957'],
    bloom: ['#ff5964', '#ffe74c', '#ffffff', '#ff9f1c', '#f15bb5'],
    pot: ['#bc6c25', '#9c6644', '#606c38', '#ae2012'],
  },
  {
    name: 'Lotus Pool', wing: 'Wing IV', diffs: 8, par: 150, backdrop: 'pool',
    blurb: 'Still water, drifting pads, reflections that lie a little.',
    pool: ['lily','flower','lantern','butterfly','bird','jar','fern','lily','sign','bee','pot','orchid'],
    sky: ['#173a4d', '#3d7ea6', '#cdeac0'], glass: 'rgba(180,235,225,0.15)',
    floor: '#2e6f73', floorAlt: '#265e62', shelf: '#4e3b2a', accent: '#ffd97d',
    leaf: ['#40916c', '#74c69d', '#2d6a4f', '#95d5b2'],
    bloom: ['#ffb7c5', '#ffffff', '#ffd166', '#ff8fab', '#caf0f8'],
    pot: ['#52796f', '#84a98c', '#354f52', '#bc6c25'],
  },
  {
    name: 'Herb Library', wing: 'Wing V', diffs: 9, par: 175, backdrop: 'shelves',
    blurb: 'Seed jars, field guides and labels in a careful hand.',
    pool: ['herb','jar','book','sign','pot','lantern','clock','key','teapot','herb','flower','mushroom'],
    sky: ['#2e4038', '#5f8575', '#e9e4b8'], glass: 'rgba(220,240,210,0.14)',
    floor: '#6b5138', floorAlt: '#5d4630', shelf: '#4a3421', accent: '#f2cc8f',
    leaf: ['#588157', '#7fb069', '#3a5a40', '#a3b18a'],
    bloom: ['#e07a5f', '#f2cc8f', '#f4f1de', '#81b29a', '#e5989b'],
    pot: ['#9c6644', '#7f5539', '#606c38', '#b56545'],
  },
  {
    name: 'Observatory Glass', wing: 'Wing VI', diffs: 10, par: 200, backdrop: 'dome',
    blurb: 'Night under the dome. Ten differences among the stars.',
    pool: ['lantern','clock','butterfly','pot','flower','key','book','bird','jar','fern','sign','bee'],
    sky: ['#10162e', '#2c3a6e', '#7f8fc9'], glass: 'rgba(190,205,255,0.13)',
    floor: '#33415c', floorAlt: '#2b3850', shelf: '#3d2f45', accent: '#ffe9a3',
    leaf: ['#2f6f5e', '#4c956c', '#24584a', '#74c69d'],
    bloom: ['#ffd6ff', '#ffe9a3', '#a3c9ff', '#ffb7c5', '#ffffff'],
    pot: ['#5a4a7a', '#7f5539', '#355070', '#9d4edd'],
  },
];

// High-contrast colours a "colour changed" difference can swap in.
export const DIFF_COLORS = ['#ff3355', '#00c2ff', '#ffe600', '#ff7b00', '#b26bff', '#00e08a', '#ff4fd8'];

export const DIFF_TYPES = ['color', 'missing', 'extra', 'size', 'moved', 'detail'];
