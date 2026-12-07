// Shared constants for The Last Light of Marrow Bay: canvas size, palette, and
// every hotspot's place in the painted scene. One file, one job: the numbers.
export const W = 1280;
export const H = 720;
export const GROUND_Y = 612; // where Wren's feet stand
export const SEA_Y = 330; // horizon line
export const CLIFF_Y = 540; // top of the foreground cliff

export const PALETTE = {
  skyTop: '#141c33',
  skyMid: '#2b3f5e',
  skyLow: '#7a5a52',
  horizonGlow: '#e08a4c',
  moon: '#f4e3b2',
  seaDeep: '#122e3d',
  seaMid: '#1d4a5c',
  seaFoam: '#bfe3d8',
  cliff: '#232936',
  cliffTop: '#31384a',
  grass: '#4a5a3c',
  towerWhite: '#e8e0cc',
  towerRed: '#a03d2e',
  towerDark: '#3a3230',
  cottageWall: '#8a7a5e',
  cottageRoof: '#5e3a2e',
  windowWarm: '#ffc46b',
  wood: '#6b4a2f',
  woodDark: '#4a3220',
  brass: '#d9a441',
  keeperCoat: '#e8b93b',
  keeperDark: '#2e2a24',
  gullWhite: '#eef0ea',
  dialogueBg: 'rgba(12, 16, 28, 0.92)',
  dialogueEdge: '#d9a441',
  stripBg: '#241a12',
  stripEdge: '#6b4a2f',
};

// Hotspots in the scene, in the order the player meets them. Each one is a circle
// the mouse can find; `r` is its hit radius in canvas pixels.
export const HOTSPOTS = [
  { id: 'gull', label: 'Talk to the gull', x: 1010, y: 398, r: 42 },
  { id: 'bell', label: 'Ring the bell', x: 132, y: 322, r: 36 },
  { id: 'coat', label: 'Coat hook', x: 306, y: 416, r: 36 },
  { id: 'oil', label: 'Oil can', x: 378, y: 452, r: 32 },
  { id: 'matches', label: 'Tin of matches', x: 432, y: 458, r: 28 },
  { id: 'door', label: 'Lighthouse door', x: 640, y: 472, r: 48 },
  { id: 'lamp', label: 'Lamp room', x: 640, y: 142, r: 46 },
];

// The things Wren can carry. `draw` is the name of the inventory icon painter in
// inventory.js; the strip shows them in the order they are picked up.
export const ITEMS = {
  key: { name: 'Brass Key', blurb: 'Still warm from the hook.' },
  oil: { name: 'Oil Can', blurb: 'Heavy, and still half full.' },
  matches: { name: 'Matches', blurb: 'Dry in their tin. One spark.' },
};
