/* BEND THE SHEET — stone physics along the bent path.
   A stone has path distance s, lateral offset lat, forward speed v,
   lateral speed vl and spin. Friction bleeds v; spin curls the stone
   sideways; sweeping cuts friction and holds the line; the boards
   bounce a greedy stone back (or out); stones collide for real. */
(function () {
  "use strict";
  var BTS = (window.BTS = window.BTS || {});
  var G = BTS.GEO;

  function makeStone(team, s, lat) {
    return {
      team: team, s: s || 0, lat: lat || 0, v: 0, vl: 0, spin: 0,
      angle: 0, moving: false, out: false, settled: true,
      trail: [], id: Math.random().toString(36).slice(2, 8)
    };
  }

  /* Release speed for a weight-meter value 0..1. Calibrated so a draw
     (~0.59) reaches the house on championship ice and a peel (~0.94)
     arrives with takeout pace. */
  function releaseSpeed(weight) {
    return 150 + weight * 430;
  }

  /* One physics step. opts: {rink, sweeping 0..1, onEvent(name, stone)}.
     Returns true while the stone is still moving. */
  function step(st, dt, opts) {
    if (!st.moving || st.out) return false;
    var rink = opts.rink;
    var sweep = opts.sweeping || 0;

    /* friction: sweeping warms the ice and carries the stone */
    var fric = rink.friction * (1 - 0.45 * sweep);
    st.v *= Math.exp(-fric * dt * 3.2);
    st.v -= 26 * dt * (1 - 0.4 * sweep);            // pebble drag floor
    if (st.v < 0) st.v = 0;

    /* curl: spin bends the line; sweeping straightens it */
    var curlAccel = st.spin * rink.curl * (1 - 0.55 * sweep) *
      Math.min(1, st.v / 220 + 0.25);
    st.vl += curlAccel * dt;
    st.vl *= Math.exp(-1.15 * dt);
    st.spin *= Math.exp(-0.10 * dt);

    st.s += st.v * dt;
    st.lat += st.vl * dt;
    st.angle += (st.spin * 2.4 + st.v * 0.004) * dt;

    /* boards: bounce back in, or out of play if truly greedy */
    if (Math.abs(st.lat) > G.latLimit) {
      var side = st.lat > 0 ? 1 : -1;
      if (Math.abs(st.vl) > 118 || st.v > 470) {
        st.out = true; st.moving = false; st.settled = true;
        if (opts.onEvent) opts.onEvent("out", st);
        return false;
      }
      st.lat = side * G.latLimit;
      st.vl = -st.vl * rink.bounce;
      st.v *= rink.bank + 0.28;
      st.spin *= 0.55;
      if (opts.onEvent) opts.onEvent("board", st);
    }

    /* ran through the house and off the far end */
    if (st.s > G.lenTotal + 30) {
      st.out = true; st.moving = false; st.settled = true;
      if (opts.onEvent) opts.onEvent("through", st);
      return false;
    }

    /* brush trail: remember where the stone has been (curved, of course) */
    var p = G.pointAt(st.s, st.lat);
    var last = st.trail[st.trail.length - 1];
    if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 9) {
      st.trail.push({ x: p.x, y: p.y });
      if (st.trail.length > 220) st.trail.shift();
    }

    if (st.v < 4 && Math.abs(st.vl) < 3) {
      st.v = 0; st.vl = 0; st.moving = false; st.settled = true;
      return false;
    }
    return true;
  }

  /* Stone-on-stone: elastic-ish exchange along the line of centres,
     expressed back in path coordinates. Both stones move. */
  function collide(a, b, opts) {
    if (a.out || b.out) return false;
    var pa = G.pointAt(a.s, a.lat), pb = G.pointAt(b.s, b.lat);
    var dx = pb.x - pa.x, dy = pb.y - pa.y;
    var d = Math.hypot(dx, dy);
    var minD = G.stoneR * 2;
    if (d >= minD || d === 0) return false;
    var ux = dx / d, uy = dy / d;
    var va = velocityXY(a), vb = velocityXY(b);
    var rel = (va.x - vb.x) * ux + (va.y - vb.y) * uy;
    if (rel <= 0) return false;
    var rest = 0.86;
    var impulse = rel * (1 + rest) / 2;
    va.x -= impulse * ux; va.y -= impulse * uy;
    vb.x += impulse * ux; vb.y += impulse * uy;
    /* separate the overlap */
    var push = (minD - d) / 2 + 0.5;
    setFromXY(a, pa.x - ux * push, pa.y - uy * push, va);
    setFromXY(b, pb.x + ux * push, pb.y + uy * push, vb);
    a.moving = a.v > 3 || Math.abs(a.vl) > 3; a.settled = !a.moving;
    b.moving = true; b.settled = false;
    if (opts && opts.onEvent) opts.onEvent("clack", a, b);
    return true;
  }

  function velocityXY(st) {
    var p = G.pointAt(st.s, st.lat);
    return { x: p.tx * st.v + p.nx * st.vl, y: p.ty * st.v + p.ny * st.vl };
  }

  /* Inverse of pointAt, good enough near the centreline: find s by
     scanning the segment the point belongs to, lat by projection. */
  function xyToPath(x, y) {
    var best = { s: 0, lat: 0, d: 1e9 };
    for (var s = 0; s <= G.lenTotal; s += 6) {
      var p = G.pointAt(s, 0);
      var d = Math.hypot(p.x - x, p.y - y);
      if (d < best.d) {
        var lat = (x - p.x) * p.nx + (y - p.y) * p.ny;
        best = { s: s, lat: lat, d: d };
      }
    }
    return best;
  }

  function setFromXY(st, x, y, vel) {
    var conv = xyToPath(x, y);
    st.s = conv.s; st.lat = conv.lat;
    var p = G.pointAt(st.s, st.lat);
    st.v = Math.max(0, vel.x * p.tx + vel.y * p.ty);
    st.vl = vel.x * p.nx + vel.y * p.ny;
    if (Math.abs(st.lat) > G.latLimit + 26) { st.out = true; st.moving = false; }
  }

  /* Simulate a delivery headlessly (AI planning + aim preview).
     Returns the resting stone and the sampled path. */
  function simulate(weight, spin, aimLat, rink, others) {
    var st = makeStone(0, 0, aimLat * 0.35);
    st.v = releaseSpeed(weight);
    st.spin = spin;
    st.vl = aimLat * 0.55;
    st.moving = true; st.settled = false;
    var ghosts = (others || []).map(function (o) {
      var c = makeStone(o.team, o.s, o.lat);
      c.out = o.out; return c;
    });
    var path = [];
    for (var i = 0; i < 60 * 14 && st.moving; i++) {
      step(st, 1 / 60, { rink: rink, sweeping: 0 });
      for (var j = 0; j < ghosts.length; j++) collide(st, ghosts[j], null);
      for (var k = 0; k < ghosts.length; k++) {
        if (ghosts[k].moving) step(ghosts[k], 1 / 60, { rink: rink, sweeping: 0 });
      }
      if (i % 6 === 0) path.push(G.pointAt(st.s, st.lat));
    }
    return { stone: st, ghosts: ghosts, path: path };
  }

  BTS.PHYS = {
    makeStone: makeStone,
    releaseSpeed: releaseSpeed,
    step: step,
    collide: collide,
    simulate: simulate,
    velocityXY: velocityXY,
    xyToPath: xyToPath
  };
})();
