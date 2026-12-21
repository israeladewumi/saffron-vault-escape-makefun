// The 24-spice collection: every jar on the shelves is one of these,
// and the scent dial is ringed with eight of them at a time.
export const SPICES = [
  { name: 'Saffron', colour: '#e8a812', note: 'honey and hay' },
  { name: 'Smoked Paprika', colour: '#b23a1e', note: 'woodsmoke' },
  { name: 'Green Cardamom', colour: '#7a9a3a', note: 'eucalyptus' },
  { name: 'Cinnamon Bark', colour: '#8a4a26', note: 'warm bark' },
  { name: 'Star Anise', colour: '#5e3a5e', note: 'liquorice' },
  { name: 'Turmeric', colour: '#e0b400', note: 'earth and citrus' },
  { name: 'Black Pepper', colour: '#33302e', note: 'sharp heat' },
  { name: 'Rose Petal', colour: '#d96a8a', note: 'garden rose' },
  { name: 'Clove', colour: '#4a2c1a', note: 'numbing sweet' },
  { name: 'Cumin Seed', colour: '#a87a3a', note: 'toasted earth' },
  { name: 'Nutmeg', colour: '#9a6a44', note: 'warm dust' },
  { name: 'Dried Lime', colour: '#b8b04a', note: 'sour peel' },
  { name: 'Fenugreek', colour: '#c49a2e', note: 'maple seed' },
  { name: 'Hibiscus', colour: '#a81e3e', note: 'tart berry' },
  { name: 'Grains of Paradise', colour: '#6e4a2e', note: 'peppery citrus' },
  { name: 'Alligator Pepper', colour: '#7a5a30', note: 'hot ginger' },
  { name: 'Uziza Leaf', colour: '#3e6e2e', note: 'green pepper' },
  { name: 'Calabash Nutmeg', colour: '#8a6a3e', note: 'smoky nutmeg' },
  { name: 'Vanilla Pod', colour: '#3a2a20', note: 'dark vanilla' },
  { name: 'Mace Blade', colour: '#d97a2e', note: 'bright mace' },
  { name: 'Bay Leaf', colour: '#4a7a44', note: 'laurel' },
  { name: 'Mustard Seed', colour: '#c9a83a', note: 'hot seed' },
  { name: 'Coriander', colour: '#b89a5a', note: 'lemon seed' },
  { name: 'Bird Chilli', colour: '#c41e1e', note: 'clean fire' },
];

export function spiceByName(name) {
  return SPICES.find(s => s.name === name) || SPICES[0];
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
