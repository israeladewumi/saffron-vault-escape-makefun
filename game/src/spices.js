// The 36-spice collection: every jar on the shelves is one of these,
// and the scent dial is ringed with eight of them at a time. Each
// spice carries a short dial label, printed on the dial face itself,
// so the trail is read by name and never by colour alone.
export const SPICES = [
  { name: 'Saffron', short: 'SAFFRON', colour: '#e8a812', note: 'honey and hay' },
  { name: 'Smoked Paprika', short: 'PAPRIKA', colour: '#b23a1e', note: 'woodsmoke' },
  { name: 'Green Cardamom', short: 'CARDAMOM', colour: '#7a9a3a', note: 'eucalyptus' },
  { name: 'Cinnamon Bark', short: 'CINNAMON', colour: '#8a4a26', note: 'warm bark' },
  { name: 'Star Anise', short: 'ANISE', colour: '#5e3a5e', note: 'liquorice' },
  { name: 'Turmeric', short: 'TURMERIC', colour: '#e0b400', note: 'earth and citrus' },
  { name: 'Black Pepper', short: 'PEPPER', colour: '#33302e', note: 'sharp heat' },
  { name: 'Rose Petal', short: 'ROSE', colour: '#d96a8a', note: 'garden rose' },
  { name: 'Clove', short: 'CLOVE', colour: '#4a2c1a', note: 'numbing sweet' },
  { name: 'Cumin Seed', short: 'CUMIN', colour: '#a87a3a', note: 'toasted earth' },
  { name: 'Nutmeg', short: 'NUTMEG', colour: '#9a6a44', note: 'warm dust' },
  { name: 'Dried Lime', short: 'LIME', colour: '#b8b04a', note: 'sour peel' },
  { name: 'Fenugreek', short: 'FENUGREEK', colour: '#c49a2e', note: 'maple seed' },
  { name: 'Hibiscus', short: 'HIBISCUS', colour: '#a81e3e', note: 'tart berry' },
  { name: 'Grains of Paradise', short: 'GRAINS', colour: '#6e4a2e', note: 'peppery citrus' },
  { name: 'Alligator Pepper', short: 'ALLIGATOR', colour: '#7a5a30', note: 'hot ginger' },
  { name: 'Uziza Leaf', short: 'UZIZA', colour: '#3e6e2e', note: 'green pepper' },
  { name: 'Calabash Nutmeg', short: 'CALABASH', colour: '#8a6a3e', note: 'smoky nutmeg' },
  { name: 'Vanilla Pod', short: 'VANILLA', colour: '#3a2a20', note: 'dark vanilla' },
  { name: 'Mace Blade', short: 'MACE', colour: '#d97a2e', note: 'bright mace' },
  { name: 'Bay Leaf', short: 'BAY', colour: '#4a7a44', note: 'laurel' },
  { name: 'Mustard Seed', short: 'MUSTARD', colour: '#c9a83a', note: 'hot seed' },
  { name: 'Coriander', short: 'CORIANDER', colour: '#b89a5a', note: 'lemon seed' },
  { name: 'Bird Chilli', short: 'CHILLI', colour: '#c41e1e', note: 'clean fire' },
  { name: 'Ground Ginger', short: 'GINGER', colour: '#d9b878', note: 'warm bite' },
  { name: 'Tamarind', short: 'TAMARIND', colour: '#6e3a26', note: 'sour dark' },
  { name: 'Fennel Seed', short: 'FENNEL', colour: '#8aa85a', note: 'sweet anise' },
  { name: 'Sumac', short: 'SUMAC', colour: '#8a2e3e', note: 'lemon red' },
  { name: 'Harissa', short: 'HARISSA', colour: '#a83a1e', note: 'smoked chilli' },
  { name: 'Berbere', short: 'BERBERE', colour: '#96422a', note: 'slow fire' },
  { name: 'Suya Spice', short: 'SUYA', colour: '#b87a3a', note: 'peanut heat' },
  { name: 'Dawadawa', short: 'DAWADAWA', colour: '#5e4a2e', note: 'deep savoury' },
  { name: 'Sesame Seed', short: 'SESAME', colour: '#e6d9b8', note: 'toasted nut' },
  { name: 'Cocoa Nib', short: 'CACAO', colour: '#4a3226', note: 'bitter dark' },
  { name: 'Coffee Bean', short: 'COFFEE', colour: '#3e2a1e', note: 'roasted' },
  { name: 'Smoked Salt', short: 'SALT', colour: '#e8e2d4', note: 'sea smoke' },
];

export function spiceByName(name) {
  return SPICES.find(s => s.name === name) || SPICES[0];
}

// The name printed on a dial wedge and on the painting's trail plate.
export function dialLabel(name) {
  return spiceByName(name).short;
}

// Eight dial spices for a room: the three of the trail plus five decoys,
// shuffled by the room seed so the dial never looks the same twice.
export function dialSpices(trail, rand) {
  const rest = SPICES.filter(s => !trail.includes(s.name));
  const decoys = [];
  while (decoys.length < 5) {
    const pick = rest[Math.floor(rand() * rest.length)];
    if (!decoys.includes(pick.name)) decoys.push(pick.name);
  }
  const ring = [...trail, ...decoys];
  for (let i = ring.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [ring[i], ring[j]] = [ring[j], ring[i]];
  }
  return ring;
}
