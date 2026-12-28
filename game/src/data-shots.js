// The 6 shot calls on the hotbar (keys 1-6). Picking one honestly retargets the aim
// assist: `target` says where the guide line wants the stone to finish, `weight` and
// `spin` are the suggested delivery, and the player can still override everything.
export const SHOT_CALLS = [
  { id: 'draw', name: 'DRAW', key: '1', weight: 52, spin: 1, target: 'button', blurb: 'Ride the bend and settle on the button.' },
  { id: 'guard', name: 'GUARD', key: '2', weight: 44, spin: 1, target: 'guard', blurb: 'Stop in front of the house and block the lane.' },
  { id: 'takeout', name: 'TAKEOUT', key: '3', weight: 74, spin: 1, target: 'shot-stone', blurb: 'Full weight through their best stone.' },
  { id: 'hitroll', name: 'HIT+ROLL', key: '4', weight: 68, spin: 2, target: 'shot-stone', blurb: 'Clip it thin and roll behind cover.' },
  { id: 'freeze', name: 'FREEZE', key: '5', weight: 54, spin: 1, target: 'freeze', blurb: 'Creep up and rest touching their stone.' },
  { id: 'raise', name: 'RAISE', key: '6', weight: 62, spin: 1, target: 'own-stone', blurb: 'Promote your own guard into the house.' },
];
export const MATCH = { ends: 10, stonesPerTeam: 8 };
