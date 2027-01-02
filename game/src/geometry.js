/* BEND THE SHEET — geometry of the L.
   The sheet is a true L: a vertical corridor on the left bends 90 degrees
   at the top-left into a horizontal corridor that holds the house.
   Stones travel by path parameter s (distance along the centreline)
   plus a lateral offset, so the road itself is bent. */
(function () {
  "use strict";
  var BTS = (window.BTS = window.BTS || {});

  var G = {
    W: 1280, H: 720,
    /* L polygon corners, clockwise from top-left. */
    sheet: [
      [90, 90], [1200, 90], [1200, 330],
      [330, 330], [330, 665], [90, 665]
    ],
    corridorHalf: 120,          // half width of each corridor
    stoneR: 17,
    hack: { x: 210, y: 615 },
    house: { x: 1015, y: 210, r: 105 },
    /* centreline segments */
    vTop: 300,                  // vertical run ends (arc begins) at y=300
    arcC: { x: 300, y: 300 },   // arc centre; apex sits on the diagonal
    arcR: 90,
    hEndX: 1120
  };
  G.lenV = G.hack.y - G.vTop;                       // 315
  G.lenArc = Math.PI * G.arcR / 2;                  // ~141.4
  G.lenH = G.hEndX - G.arcC.x;                      // 820
  G.lenTotal = G.lenV + G.lenArc + G.lenH;
  G.sApex = G.lenV + G.lenArc / 2;                  // diagonal of the bend
  G.sHouse = G.lenV + G.lenArc + (G.house.x - G.arcC.x);
  G.latLimit = G.corridorHalf - G.stoneR;           // board contact

  /* Point + heading at path distance s with lateral offset lat.
     Positive lat leans toward the inner corner (the dark void side);
     negative lat leans toward the outer boards. */
  G.pointAt = function (s, lat) {
    lat = lat || 0;
    var x, y, tx, ty;
    if (s <= G.lenV) {
      x = G.hack.x; y = G.hack.y - s; tx = 0; ty = -1;
    } else if (s <= G.lenV + G.lenArc) {
      var t = (s - G.lenV) / G.arcR;                // 0..pi/2
      var a = Math.PI + t;
      x = G.arcC.x + Math.cos(a) * G.arcR;
      y = G.arcC.y + Math.sin(a) * G.arcR;
      tx = -Math.sin(a); ty = Math.cos(a);
    } else {
      x = G.arcC.x + (s - G.lenV - G.lenArc); y = G.house.y; tx = 1; ty = 0;
    }
    var nx = -ty, ny = tx;                          // inner-side normal
    return { x: x + nx * lat, y: y + ny * lat, tx: tx, ty: ty, nx: nx, ny: ny };
  };

  /* Sampled centreline points (for the dashed aim line and brush trail). */
  G.pathPoints = function (s0, s1, latFn, step) {
    var pts = [];
    step = step || 14;
    for (var s = s0; s <= s1; s += step) {
      pts.push(G.pointAt(s, latFn ? latFn(s) : 0));
    }
    pts.push(G.pointAt(s1, latFn ? latFn(s1) : 0));
    return pts;
  };

  G.distToHouse = function (p) {
    var dx = p.x - G.house.x, dy = p.y - G.house.y;
    return Math.sqrt(dx * dx + dy * dy);
  };

  /* Is an xy point on the bright ice of the L (with a margin)? */
  G.onIce = function (x, y, margin) {
    margin = margin || 0;
    var inV = x >= 90 + margin && x <= 330 - margin && y >= 90 + margin && y <= 665 - margin;
    var inH = x >= 90 + margin && x <= 1200 - margin && y >= 90 + margin && y <= 330 - margin;
    return inV || inH;
  };

  BTS.GEO = G;
})();
