/* BEND THE SHEET — data tables.
   Every count shown on the HUD comes from these tables: 24 AI skips,
   16 rinks, 8 shot calls, 10 ends. Nothing is decorative text. */
(function () {
  "use strict";
  var BTS = (window.BTS = window.BTS || {});

  /* 24 named AI skips. agg = aggression (takeout appetite),
     prec = precision (delivery error), pat = patience (guard play),
     flair = spin extremes. Each has a line spoken when planning. */
  BTS.SKIPS = [
    { name: "Maren Voss", home: "Trondheim", agg: 0.42, prec: 0.92, pat: 0.81, flair: 0.30, line: "Quiet ice, quiet hands. Draw it around the bend." },
    { name: "Dario Fenoglio", home: "Pinerolo", agg: 0.88, prec: 0.74, pat: 0.22, flair: 0.66, line: "Why guard when you can remove? Peel it." },
    { name: "Saskia Lindqvist", home: "Sundbyberg", agg: 0.55, prec: 0.95, pat: 0.64, flair: 0.41, line: "The corner rewards the patient line." },
    { name: "Hamish Cargill", home: "Perth", agg: 0.71, prec: 0.80, pat: 0.38, flair: 0.52, line: "Hit the nose and roll to the button." },
    { name: "Yuki Hamada", home: "Kitami", agg: 0.36, prec: 0.97, pat: 0.88, flair: 0.24, line: "Freeze against it. Make them come to us." },
    { name: "Boris Petrenko", home: "Sochi", agg: 0.93, prec: 0.68, pat: 0.15, flair: 0.78, line: "Boards are just another broom. Bank it hard." },
    { name: "Freya Nilsen", home: "Lillehammer", agg: 0.48, prec: 0.90, pat: 0.72, flair: 0.35, line: "Guard the bend, steal the end." },
    { name: "Tomasz Zielinski", home: "Lodz", agg: 0.64, prec: 0.77, pat: 0.45, flair: 0.58, line: "Wick off the guard, curl in behind." },
    { name: "Ailsa MacRae", home: "Inverness", agg: 0.59, prec: 0.86, pat: 0.57, flair: 0.44, line: "Raise ours in. Soft weight, true line." },
    { name: "Kenji Mori", home: "Karuizawa", agg: 0.31, prec: 0.94, pat: 0.91, flair: 0.20, line: "Two guards. Then we wait." },
    { name: "Ingrid Halvorsen", home: "Oslo", agg: 0.52, prec: 0.89, pat: 0.69, flair: 0.38, line: "Draw weight, top of the four-foot." },
    { name: "Pavel Dvorak", home: "Prague", agg: 0.79, prec: 0.72, pat: 0.28, flair: 0.61, line: "Takeout weight. Clear the house." },
    { name: "Ruth Calder", home: "Dumfries", agg: 0.45, prec: 0.91, pat: 0.76, flair: 0.33, line: "Corner guard first. Always." },
    { name: "Mateo Rossi", home: "Cortina", agg: 0.83, prec: 0.75, pat: 0.25, flair: 0.71, line: "Spin it like a top, bend it like the sheet." },
    { name: "Elin Karlsson", home: "Karlstad", agg: 0.50, prec: 0.93, pat: 0.67, flair: 0.40, line: "Freeze, then force the blank." },
    { name: "Viktor Lindberg", home: "Harnosand", agg: 0.68, prec: 0.82, pat: 0.41, flair: 0.55, line: "Hit and roll behind cover." },
    { name: "Naomi Fraser", home: "Stirling", agg: 0.57, prec: 0.87, pat: 0.60, flair: 0.47, line: "The L is a friend if your weight is honest." },
    { name: "Ondrej Kral", home: "Brno", agg: 0.74, prec: 0.70, pat: 0.33, flair: 0.63, line: "Peel the guard, open the corner." },
    { name: "Sigrid Aas", home: "Hamar", agg: 0.40, prec: 0.96, pat: 0.84, flair: 0.27, line: "Button weight. Nothing more." },
    { name: "Callum Reid", home: "Aberdeen", agg: 0.62, prec: 0.79, pat: 0.49, flair: 0.50, line: "Raise the guard into the house." },
    { name: "Aiko Tanabe", home: "Sapporo", agg: 0.38, prec: 0.95, pat: 0.86, flair: 0.22, line: "Soft spin, long carry, quiet stone." },
    { name: "Lars Ekstrom", home: "Ostersund", agg: 0.66, prec: 0.81, pat: 0.43, flair: 0.54, line: "Take the corner wide, sweep it home." },
    { name: "Marta Kowalczyk", home: "Torun", agg: 0.54, prec: 0.85, pat: 0.62, flair: 0.46, line: "Guard, draw, guard. Build the wall." },
    { name: "Ewan Sinclair", home: "Kirkcaldy", agg: 0.90, prec: 0.66, pat: 0.18, flair: 0.82, line: "Full bank off the boards or nothing." }
  ];

  /* 16 rinks. friction: speed decay per second. curl: lateral accel per
     unit spin. bank: how much speed survives a board bounce.
     bounce: lateral restitution off the boards. */
  BTS.RINKS = [
    { name: "Championship Glass", town: "Trondheim", friction: 0.055, curl: 26, bank: 0.62, bounce: 0.55, tint: "#cfe6f7" },
    { name: "Harbour Ice", town: "Perth", friction: 0.068, curl: 30, bank: 0.58, bounce: 0.50, tint: "#d7ecf9" },
    { name: "Old Mill Rink", town: "Dumfries", friction: 0.082, curl: 34, bank: 0.50, bounce: 0.44, tint: "#e3eef2" },
    { name: "Aurora Hall", town: "Tromso", friction: 0.060, curl: 28, bank: 0.60, bounce: 0.53, tint: "#d2e9fb" },
    { name: "Granite Bowl", town: "Aberdeen", friction: 0.072, curl: 31, bank: 0.56, bounce: 0.48, tint: "#dbe9f4" },
    { name: "Fjordside Sheet", town: "Hamar", friction: 0.064, curl: 27, bank: 0.59, bounce: 0.52, tint: "#cfe8f5" },
    { name: "Volcano Club Ice", town: "Sapporo", friction: 0.058, curl: 25, bank: 0.63, bounce: 0.57, tint: "#e8f2fb" },
    { name: "Community Hall Bumps", town: "Kirkcaldy", friction: 0.095, curl: 38, bank: 0.44, bounce: 0.38, tint: "#e9e7da" },
    { name: "Alpine Arena", town: "Cortina", friction: 0.057, curl: 24, bank: 0.64, bounce: 0.58, tint: "#d9edfd" },
    { name: "Riverbend Rink", town: "Torun", friction: 0.076, curl: 32, bank: 0.53, bounce: 0.46, tint: "#d5e9f0" },
    { name: "Midnight Sun Sheet", town: "Ostersund", friction: 0.062, curl: 29, bank: 0.60, bounce: 0.51, tint: "#d4eaf8" },
    { name: "Castle Moat Ice", town: "Stirling", friction: 0.070, curl: 33, bank: 0.55, bounce: 0.47, tint: "#dcebf6" },
    { name: "Steppe Wind Hall", town: "Lodz", friction: 0.085, curl: 36, bank: 0.48, bounce: 0.42, tint: "#e2ecf3" },
    { name: "Lighthouse Rink", town: "Inverness", friction: 0.066, curl: 28, bank: 0.57, bounce: 0.50, tint: "#d8ecfa" },
    { name: "Sakura Ice Dome", town: "Kitami", friction: 0.059, curl: 26, bank: 0.61, bounce: 0.54, tint: "#f3e9f2" },
    { name: "The Bent Cathedral", town: "Pinerolo", friction: 0.063, curl: 35, bank: 0.66, bounce: 0.60, tint: "#d0e9f9" }
  ];

  /* 8 shot calls. weight: recommended band 0..1 of the weight meter.
     target: where the call wants the stone, as a path description the
     aim guide uses (house / guard / hit). spin: hint -1..1. */
  BTS.CALLS = [
    { key: "1", name: "Draw", short: "DRAW", target: "house", wLo: 0.52, wHi: 0.66, spin: 0.25, blurb: "Slide it around the bend and park in the house." },
    { key: "2", name: "Guard", short: "GUARD", target: "guard", wLo: 0.38, wHi: 0.50, spin: 0.10, blurb: "Stop short, on the corner, shielding the house." },
    { key: "3", name: "Takeout", short: "TAKEOUT", target: "hit", wLo: 0.80, wHi: 0.95, spin: 0.05, blurb: "Full weight. Remove their stone, stay or roll." },
    { key: "4", name: "Hit + Roll", short: "HIT+ROLL", target: "hit", wLo: 0.68, wHi: 0.82, spin: 0.45, blurb: "Strike the nose and roll behind cover." },
    { key: "5", name: "Freeze", short: "FREEZE", target: "freeze", wLo: 0.50, wHi: 0.62, spin: -0.15, blurb: "Kiss their counter and stop dead against it." },
    { key: "6", name: "Raise", short: "RAISE", target: "raise", wLo: 0.58, wHi: 0.74, spin: 0.00, blurb: "Tap our guard forward into the house." },
    { key: "7", name: "Peel", short: "PEEL", target: "hit", wLo: 0.88, wHi: 1.00, spin: -0.05, blurb: "Blast the guard away. Both stones leave." },
    { key: "8", name: "Wick In", short: "WICK IN", target: "wick", wLo: 0.62, wHi: 0.78, spin: 0.70, blurb: "Glance off the guard and curl in behind it." }
  ];

  BTS.MATCH = {
    ends: 10,
    stonesPerTeam: 8,
    teams: [
      { id: "you", name: "YOU", color: "#e33f4e", dark: "#8f1d29", glow: "rgba(227,63,78,0.55)" },
      { id: "ai", name: "AI SKIP", color: "#f2b63c", dark: "#9a6d14", glow: "rgba(242,182,60,0.55)" }
    ]
  };

  BTS.countsLine = function () {
    return BTS.MATCH.ends + " ENDS · " + BTS.SKIPS.length + " AI SKIPS · " +
      BTS.RINKS.length + " RINKS · " + BTS.CALLS.length + " SHOT CALLS · 16 STONES/END";
  };
})();
