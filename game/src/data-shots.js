// data-shots.js — the 8 shot calls on the hotbar. weight/spin are the delivery the
// call presets (W/S and A/D still trim them); target says where the guide marker sits.
window.BEND = window.BEND || {};
BEND.SHOTS = [
  { id: 'draw',     name: 'DRAW',      key: '1', weight: 0.36, spin: 0.30,  target: 'button', blurb: 'Ride the bend, die on the button' },
  { id: 'guard',    name: 'GUARD',     key: '2', weight: 0.23, spin: 0.25,  target: 'guard',  blurb: 'Park a shield at the bend exit' },
  { id: 'takeout',  name: 'TAKEOUT',   key: '3', weight: 0.78, spin: 0.05,  target: 'enemy',  blurb: 'Blast their shot stone out' },
  { id: 'hitroll',  name: 'HIT + ROLL',key: '4', weight: 0.62, spin: 0.60,  target: 'enemy',  blurb: 'Hit, then roll behind cover' },
  { id: 'freeze',   name: 'FREEZE',    key: '5', weight: 0.38, spin: 0.30,  target: 'enemy',  blurb: 'Stop dead against their stone' },
  { id: 'raise',    name: 'RAISE',     key: '6', weight: 0.50, spin: 0.15,  target: 'own',    blurb: 'Tap your guard into the house' },
  { id: 'peel',     name: 'PEEL',      key: '7', weight: 0.85, spin: -0.05, target: 'guard',  blurb: 'Remove their guard, roll away' },
  { id: 'wick',     name: 'WICK IN',   key: '8', weight: 0.55, spin: -0.50, target: 'own',    blurb: 'Deflect off a stone into the rings' },
];
BEND.shotCount = function () { return BEND.SHOTS.length; };
BEND.TOTAL_ENDS = 10;
BEND.STONES_PER_END = 8;
