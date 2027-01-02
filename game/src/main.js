/* BEND THE SHEET — main loop, input, turn flow.
   Player aims along the L, throws, sweeps; the AI skip plans NEXT /
   THEN on the scoreboard and delivers with the same physics. */
(function () {
  "use strict";
  var BTS = (window.BTS = window.BTS || {});
  var G = BTS.GEO;
  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");

  var S = BTS.DEMO.fromQuery() || freshTitle();
  var keys = {};
  var mouse = { x: 640, y: 360, wiggle: 0 };
  var aiTimer = 0, bannerTimer = 0, phase0 = performance.now();

  function freshTitle() {
    var m = BTS.RULES.newMatch(2, 0);
    m.stones = [
      BTS.PHYS.makeStone(0, G.sHouse - 14, -34),
      BTS.PHYS.makeStone(1, G.sHouse + 26, 30),
      BTS.PHYS.makeStone(1, G.sHouse - 215, -26)
    ];
    var hero = BTS.PHYS.makeStone(0, G.sApex, -20);
    hero.trail = G.pathPoints(30, G.sApex, function (s) {
      var t = s / G.sApex; return 26 - 46 * t * t;
    }, 11).map(function (p) { return { x: p.x, y: p.y }; });
    return {
      screen: "title", match: m, active: hero, sweeping: true,
      aim: { weight: 0.59, spin: 0.4, callIdx: 0, aimLat: -18 },
      aiPlan: null, banner: null, message: "", help: false, paused: false,
      selSkip: 2, selRink: 0, camera: null, demo: false, showAim: false
    };
  }

  function startMatch() {
    S.match = BTS.RULES.newMatch(S.selSkip, S.selRink);
    S.screen = "play";
    S.active = null; S.banner = null; S.countingMarks = null;
    S.aim = { weight: 0.59, spin: 0.25, callIdx: 0, aimLat: -10 };
    S.match.turn = BTS.RULES.nextTurn(S.match);
    S.message = "End 1. " + (S.match.turn === 0 ? "You open — draw one around the bend."
      : BTS.SKIPS[S.selSkip].name + " opens the end.");
    refreshPlan();
    if (S.match.turn === 1) scheduleAI();
  }

  function refreshPlan() {
    try { S.aiPlan = BTS.AI.plan(S.match); } catch (e) { S.aiPlan = null; }
  }

  function rink() { return BTS.RINKS[S.match.rinkIdx]; }

  function throwStone(team, weight, spin, aimLat) {
    var st = BTS.PHYS.makeStone(team, 0, aimLat * 0.35);
    st.v = BTS.PHYS.releaseSpeed(weight);
    st.spin = spin;
    st.vl = aimLat * 0.55;
    st.moving = true; st.settled = false;
    S.match.stones.push(st);
    S.match.thrown[team]++;
    S.match.phase = "sliding";
    S.active = st;
    S.showAim = false;
    BTS.AUDIO.unlock();
    BTS.AUDIO.release();
  }

  function scheduleAI() {
    S.match.phase = "ai-think";
    refreshPlan();
    aiTimer = performance.now() + 1100;
  }

  function aiThrow() {
    var planned = S.aiPlan ? S.aiPlan.delivery : { weight: 0.59, spin: 0.2, aimLat: 0 };
    var d = BTS.AI.deliveryFor(S.match, planned);
    S.message = BTS.SKIPS[S.match.skipIdx].name + " throws the " +
      (S.aiPlan ? S.aiPlan.next.name : "Draw") + ".";
    throwStone(1, d.weight, d.spin, d.aimLat);
  }

  function resolveTurn() {
    var m = S.match;
    S.active = null;
    BTS.AUDIO.setLevels(0, false);
    if (BTS.RULES.endComplete(m)) {
      var r = BTS.RULES.finishEnd(m);
      BTS.AUDIO.score();
      if (m.phase === "match-done") {
        S.banner = null;
        S.message = "Match over.";
        return;
      }
      S.banner = {
        text: r.team === -1 ? "BLANK END" :
          (r.team === 0 ? "YOU SCORE " : BTS.SKIPS[m.skipIdx].name.split(" ")[0].toUpperCase() + " SCORES ") + r.points,
        sub: "END " + (m.end - 1) + " COUNTED · " + m.score[0] + "–" + m.score[1] +
          (m.extraEnd ? " · EXTRA END" : ""),
        color: r.team === 0 ? "#1d7a4c" : r.team === 1 ? "#9a6d14" : "#33415e"
      };
      bannerTimer = performance.now() + 3600;
      S.message = "End " + m.end + ". Hammer: " + (m.hammer === 0 ? "you." : "the skip.");
      refreshPlan();
      if (m.turn === 1) scheduleAI();
      return;
    }
    m.turn = BTS.RULES.nextTurn(m);
    m.phase = "aim";
    refreshPlan();
    if (m.turn === 1) scheduleAI();
    else S.message = "Your stone. " + BTS.RULES.stonesLeft(m, 0) + " left this end.";
  }

  function update(now, dt) {
    if (S.demo || S.paused || S.help) return;
    if (S.banner && bannerTimer && now > bannerTimer) { S.banner = null; bannerTimer = 0; }
    if (S.screen !== "play") return;
    var m = S.match;
    if (m.phase === "ai-think" && now >= aiTimer) aiThrow();

    /* held-key aim adjustments */
    if (m.phase === "aim" && m.turn === 0) {
      if (keys.KeyW) S.aim.weight = Math.min(1, S.aim.weight + dt * 0.35);
      if (keys.KeyS) S.aim.weight = Math.max(0.05, S.aim.weight - dt * 0.35);
      if (keys.KeyA) S.aim.spin = Math.max(-1, S.aim.spin - dt * 1.4);
      if (keys.KeyD) S.aim.spin = Math.min(1, S.aim.spin + dt * 1.4);
    }

    var moving = m.stones.filter(function (st) { return st.moving; });
    if (moving.length) {
      var sweepPower = 0;
      if (S.active && S.active.team === 0 && keys.Space) {
        sweepPower = Math.min(1, 0.35 + mouse.wiggle / 260);
      }
      if (S.active && S.active.team === 1) sweepPower = 0.55;
      S.sweeping = sweepPower > 0.05;
      S.hardSweep = sweepPower > 0.75;
      mouse.wiggle *= Math.exp(-6 * dt);

      var sub = 3, sdt = dt / sub;
      for (var i = 0; i < sub; i++) {
        moving.forEach(function (st) {
          BTS.PHYS.step(st, sdt, {
            rink: rink(),
            sweeping: st === S.active ? sweepPower : 0,
            onEvent: function (name) {
              if (name === "board") BTS.AUDIO.board();
              if (name === "out" || name === "through") {
                S.message = "Off the sheet — greedy weight meets the boards.";
              }
            }
          });
        });
        for (var a = 0; a < m.stones.length; a++) {
          for (var b = a + 1; b < m.stones.length; b++) {
            BTS.PHYS.collide(m.stones[a], m.stones[b], {
              onEvent: function () { BTS.AUDIO.clack(true); }
            });
          }
        }
      }
      if (S.active) BTS.AUDIO.setLevels(S.active.v, S.sweeping);
      if (!m.stones.some(function (st) { return st.moving; }) && m.phase === "sliding") {
        resolveTurn();
      }
    } else {
      S.sweeping = false; S.hardSweep = false;
    }
  }

  function render(now) {
    var phase = (now - phase0) / 140;
    BTS.RENDER_SHEET.drawArena(ctx);
    ctx.save();
    if (S.camera) {
      ctx.translate(S.camera.tx, S.camera.ty);
      ctx.scale(S.camera.k, S.camera.k);
    }
    BTS.RENDER_SHEET.drawIce(ctx, rink());
    if (S.showAim && S.screen === "play") {
      BTS.RENDER_SHEET.drawAimLine(ctx, S.aim.aimLat, S.aim.spin, S.aim.callIdx);
    }
    S.match.stones.forEach(function (st) {
      if (!st.out) BTS.RENDER_ACTORS.drawTrail(ctx, st, st === S.active && S.hardSweep);
    });
    if (S.active && S.active.trail && S.match.stones.indexOf(S.active) === -1) {
      BTS.RENDER_ACTORS.drawTrail(ctx, S.active, S.hardSweep);
    }
    if (S.hardSweep && S.active) BTS.RENDER_ACTORS.drawStreaks(ctx, S.active);
    S.match.stones.forEach(function (st) {
      if (!st.out) BTS.RENDER_ACTORS.drawStone(ctx, st, { glow: st === S.active });
    });
    if (S.active && S.match.stones.indexOf(S.active) === -1 && !S.active.out) {
      BTS.RENDER_ACTORS.drawStone(ctx, S.active, { glow: true });
    }
    if (S.screen === "play" && S.match.phase === "aim" && S.match.turn === 0 && !S.demo) {
      BTS.RENDER_ACTORS.drawThrower(ctx, 0);
      var ready = BTS.PHYS.makeStone(0, 0, S.aim.aimLat * 0.35);
      BTS.RENDER_ACTORS.drawStone(ctx, ready, { glow: true });
    }
    if (S.demo && S.showAim) BTS.RENDER_ACTORS.drawThrower(ctx, 0);
    if (S.sweeping && S.active && !S.active.out) {
      BTS.RENDER_ACTORS.drawSweepers(ctx, S.active, phase, S.hardSweep);
    }
    if (S.countingMarks) BTS.RENDER_ACTORS.drawCountingMarks(ctx, S.countingMarks);
    ctx.restore();

    BTS.RENDER_HUD.drawMeters(ctx, S);
    BTS.RENDER_HUD.drawTopStrip(ctx, S);
    if (S.screen === "title") {
      BTS.RENDER_SCREENS.drawTitle(ctx, S);
    } else {
      BTS.RENDER_HUD.drawScoreboard(ctx, S);
      BTS.RENDER_HUD.drawHotbar(ctx, S);
      BTS.RENDER_HUD.drawMessage(ctx, S);
      if (S.match.phase === "match-done") BTS.RENDER_SCREENS.drawMatchDone(ctx, S);
    }
    BTS.RENDER_HUD.drawBanner(ctx, S.banner);
    BTS.RENDER_HUD.drawFooter(ctx, S);
    if (S.help) BTS.RENDER_SCREENS.drawHelp(ctx);
    if (S.paused) BTS.RENDER_SCREENS.drawPause(ctx);
  }

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(now, dt);
    render(now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- input ---------- */
  function canvasPos(ev) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) * G.W / r.width,
      y: (ev.clientY - r.top) * G.H / r.height
    };
  }

  canvas.addEventListener("mousemove", function (ev) {
    var p = canvasPos(ev);
    mouse.wiggle += Math.abs(p.x - mouse.x) + Math.abs(p.y - mouse.y);
    mouse.x = p.x; mouse.y = p.y;
    if (S.screen === "play" && S.match.phase === "aim" && S.match.turn === 0) {
      if (p.x > 360 && p.y < 345) S.aim.aimLat = clamp(p.y - G.house.y, -82, 82);
      else if (p.x <= 360) S.aim.aimLat = clamp(p.x - G.hack.x, -82, 82);
    }
  });

  canvas.addEventListener("click", function (ev) {
    BTS.AUDIO.unlock();
    var p = canvasPos(ev);
    if (S.screen === "title") {
      var L = BTS.RENDER_SCREENS.LAYOUT;
      if (inRect(p, L.startBtn)) { startMatch(); return; }
      pickFromList(p, L.skipList, BTS.SKIPS.length, function (i) { S.selSkip = i; syncTitle(); });
      pickFromList(p, L.rinkList, BTS.RINKS.length, function (i) { S.selRink = i; syncTitle(); });
      return;
    }
    if (p.y >= 590 && p.y <= 652 && p.x >= 372) {
      var i = Math.floor((p.x - 372) / 111.5);
      if (i >= 0 && i < BTS.CALLS.length) selectCall(i);
    }
  });

  function inRect(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }
  function pickFromList(p, rect, total, set) {
    if (p.x < rect.x || p.x > rect.x + rect.w) return;
    var row = Math.floor((p.y - rect.y) / rect.rowH);
    if (row < 0 || row >= rect.rows) return;
    var sel = rect === BTS.RENDER_SCREENS.LAYOUT.skipList ? S.selSkip : S.selRink;
    var start = Math.max(0, Math.min(sel - 3, total - rect.rows));
    set(Math.min(total - 1, start + row));
  }
  function syncTitle() {
    S.match.skipIdx = S.selSkip;
    S.match.rinkIdx = S.selRink;
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function selectCall(i) {
    S.aim.callIdx = i;
    var call = BTS.CALLS[i];
    S.aim.weight = (call.wLo + call.wHi) / 2;
    S.aim.spin = call.spin;
    S.message = call.name + ": " + call.blurb;
  }

  window.addEventListener("keydown", function (ev) {
    if (ev.code === "Space") ev.preventDefault();
    BTS.AUDIO.unlock();
    var first = !keys[ev.code];
    keys[ev.code] = true;
    if (!first) return;

    if (ev.code === "KeyH") { S.help = !S.help; return; }
    if (ev.code === "KeyP") { S.paused = !S.paused; return; }
    if (ev.code === "KeyM") {
      S.message = BTS.AUDIO.toggleMute() ? "Muted." : "Sound on.";
      return;
    }
    if (S.screen === "title") {
      if (ev.code === "ArrowDown") S.selSkip = (S.selSkip + 1) % BTS.SKIPS.length;
      if (ev.code === "ArrowUp") S.selSkip = (S.selSkip + BTS.SKIPS.length - 1) % BTS.SKIPS.length;
      if (ev.code === "ArrowRight") S.selRink = (S.selRink + 1) % BTS.RINKS.length;
      if (ev.code === "ArrowLeft") S.selRink = (S.selRink + BTS.RINKS.length - 1) % BTS.RINKS.length;
      syncTitle();
      if (ev.code === "Enter" || ev.code === "Space") startMatch();
      return;
    }
    if (S.match.phase === "match-done") {
      if (ev.code === "Enter") startMatch();
      if (ev.code === "KeyT") S = freshTitle();
      return;
    }
    if (/^Digit[1-8]$/.test(ev.code)) selectCall(Number(ev.code.slice(5)) - 1);
    if (ev.code === "Space" && S.match.phase === "aim" && S.match.turn === 0 && !S.demo) {
      throwStone(0, S.aim.weight, S.aim.spin, S.aim.aimLat);
      S.message = BTS.CALLS[S.aim.callIdx].name + " away — hold SPACE and wiggle to sweep.";
    }
  });
  window.addEventListener("keyup", function (ev) { keys[ev.code] = false; });
})();
