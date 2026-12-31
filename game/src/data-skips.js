// data-skips.js — the 24 named AI skips you can challenge.
// Each skip: name, hometown, and four tendencies 0..100 that drive the AI planner
// (aggression = appetite for takeouts, draw = touch weight, takeout = hitting power,
// sweep = how hard their sweepers work) plus a line they say at the hack.
window.BEND = window.BEND || {};
BEND.SKIPS = [
  { name: 'Mara Voss',     town: 'Trondheim',   aggression: 62, draw: 88, takeout: 71, sweep: 80, line: 'Soft hands. Hard house.' },
  { name: 'Dario Fenwick', town: 'Duluth',      aggression: 91, draw: 54, takeout: 96, sweep: 66, line: 'Everything in the house is leaving.' },
  { name: 'Ines Kowal',    town: 'Gdansk',      aggression: 48, draw: 93, takeout: 58, sweep: 88, line: 'I freeze it. Then I own it.' },
  { name: 'Tomas Reber',   town: 'Bern',        aggression: 70, draw: 76, takeout: 82, sweep: 74, line: 'The bend owes me money.' },
  { name: 'Aiko Tanabe',   town: 'Sapporo',     aggression: 55, draw: 95, takeout: 63, sweep: 92, line: 'Patience is a weapon.' },
  { name: 'Rurik Halden',  town: 'Tromso',      aggression: 97, draw: 41, takeout: 99, sweep: 58, line: 'Guards are just targets.' },
  { name: 'Clara Beaumont',town: 'Annecy',      aggression: 66, draw: 84, takeout: 77, sweep: 81, line: 'Elegance, then the hammer.' },
  { name: 'Jonas Lindqvist',town:'Ostersund',   aggression: 73, draw: 79, takeout: 85, sweep: 77, line: 'Ride the camber. Trust it.' },
  { name: 'Priya Nair',    town: 'Kelowna',     aggression: 58, draw: 90, takeout: 69, sweep: 85, line: 'Two stones. One plan.' },
  { name: 'Viktor Szabo',  town: 'Budapest',    aggression: 88, draw: 60, takeout: 93, sweep: 63, line: 'Hit it. Roll. Smile.' },
  { name: 'Freya Nilsen',  town: 'Bergen',      aggression: 52, draw: 92, takeout: 66, sweep: 90, line: 'The button is mine.' },
  { name: 'Marcus Doyle',  town: 'Winnipeg',    aggression: 84, draw: 68, takeout: 90, sweep: 71, line: 'Prairie rules: hit first.' },
  { name: 'Sana Iqbal',    town: 'Edinburgh',   aggression: 64, draw: 87, takeout: 74, sweep: 83, line: 'Every end is a chess problem.' },
  { name: 'Piotr Zielinski',town:'Torun',       aggression: 76, draw: 72, takeout: 88, sweep: 69, line: 'Weight is courage.' },
  { name: 'Lena Hoffmann',  town: 'Fussen',      aggression: 59, draw: 89, takeout: 70, sweep: 86, line: 'Draw around. Always around.' },
  { name: 'Oskar Brandt',   town: 'Innsbruck',   aggression: 93, draw: 47, takeout: 95, sweep: 61, line: 'The house is too crowded.' },
  { name: 'Yuki Mori',      town: 'Nagano',      aggression: 51, draw: 94, takeout: 61, sweep: 94, line: 'Brushes decide championships.' },
  { name: 'Anders Vik',     town: 'Lillehammer', aggression: 68, draw: 81, takeout: 80, sweep: 78, line: 'Home ice. My corner.' },
  { name: 'Rosa Delgado',   town: 'Jaca',        aggression: 79, draw: 74, takeout: 86, sweep: 73, line: 'Raise it in. Watch it count.' },
  { name: 'Henrik Aas',     town: 'Hamar',       aggression: 45, draw: 91, takeout: 57, sweep: 89, line: 'Blank ends build empires.' },
  { name: 'Mila Horvat',    town: 'Zagreb',      aggression: 82, draw: 65, takeout: 91, sweep: 68, line: 'Peel, peel, then pounce.' },
  { name: 'Felix Wagner',   town: 'Oberstdorf',  aggression: 71, draw: 78, takeout: 83, sweep: 75, line: 'The corner is a slingshot.' },
  { name: 'Nadia Petrova',  town: 'Sochi',       aggression: 87, draw: 63, takeout: 92, sweep: 70, line: 'No stone survives my end.' },
  { name: 'Elin Strand',    town: 'Karlstad',    aggression: 56, draw: 90, takeout: 67, sweep: 87, line: 'Quiet ice. Loud scoreboard.' },
];
BEND.skipCount = function () { return BEND.SKIPS.length; };
