// data-rinks.js — the 16 rinks. Each rink changes the ice under the same L sheet:
// ice = friction multiplier, curl = how hard spin bends the stone,
// bank = strength of the cambered 90-degree corner, bounce = board restitution.
window.BEND = window.BEND || {};
BEND.RINKS = [
  { name: 'Camberdome',        city: 'Lillehammer', ice: 1.00, curl: 1.00, bank: 1.00, bounce: 0.55, hue: 205 },
  { name: 'Aurora Ice Hall',   city: 'Tromso',      ice: 0.92, curl: 1.12, bank: 1.05, bounce: 0.60, hue: 160 },
  { name: 'Fjordbend Arena',   city: 'Bergen',      ice: 0.97, curl: 1.06, bank: 0.95, bounce: 0.52, hue: 195 },
  { name: 'Granite Corner',    city: 'Aberdeen',    ice: 1.06, curl: 0.90, bank: 1.10, bounce: 0.48, hue: 220 },
  { name: 'Prairie Elbow',     city: 'Winnipeg',    ice: 1.10, curl: 0.84, bank: 0.92, bounce: 0.66, hue: 35 },
  { name: 'Alpine Hairpin',    city: 'Innsbruck',   ice: 0.95, curl: 1.08, bank: 1.14, bounce: 0.58, hue: 185 },
  { name: 'Sakura Bend',       city: 'Sapporo',     ice: 0.90, curl: 1.18, bank: 1.02, bounce: 0.50, hue: 330 },
  { name: 'Baltic Bank',       city: 'Gdansk',      ice: 1.03, curl: 0.96, bank: 0.98, bounce: 0.62, hue: 210 },
  { name: 'Midnight Sheet',    city: 'Rovaniemi',   ice: 0.88, curl: 1.22, bank: 1.08, bounce: 0.46, hue: 255 },
  { name: 'Volcano Curl Club', city: 'Reykjavik',   ice: 1.08, curl: 0.88, bank: 0.90, bounce: 0.70, hue: 12 },
  { name: 'Old Town Elbow',    city: 'Torun',       ice: 1.01, curl: 0.99, bank: 1.04, bounce: 0.54, hue: 42 },
  { name: 'Glacier Turn',      city: 'Zermatt',     ice: 0.94, curl: 1.10, bank: 1.16, bounce: 0.57, hue: 175 },
  { name: 'Harbour Hook',      city: 'Halifax',     ice: 1.05, curl: 0.93, bank: 0.94, bounce: 0.64, hue: 200 },
  { name: 'Steppe Swerve',     city: 'Almaty',      ice: 1.12, curl: 0.80, bank: 0.88, bounce: 0.72, hue: 28 },
  { name: 'Neon Ninety',       city: 'Seoul',       ice: 0.91, curl: 1.15, bank: 1.06, bounce: 0.59, hue: 285 },
  { name: 'Champions Corner',  city: 'Karlstad',    ice: 0.98, curl: 1.04, bank: 1.12, bounce: 0.53, hue: 215 },
];
BEND.rinkCount = function () { return BEND.RINKS.length; };
