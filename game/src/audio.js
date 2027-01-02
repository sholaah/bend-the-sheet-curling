/* BEND THE SHEET — synthesised sound. No files, no network.
   Stone rumble follows speed, brushes swish while sweeping, stones
   clack on contact, the crowd swells when an end is scored. */
(function () {
  "use strict";
  var BTS = (window.BTS = window.BTS || {});

  var ctx = null, master = null, rumbleGain = null, brushGain = null;
  var muted = false;

  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return true; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);

    /* looping filtered noise: stone rumble + brush, gains driven live */
    var len = ctx.sampleRate * 2;
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    var last = 0;
    for (var i = 0; i < len; i++) {
      var white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    function loop(filterType, freq, q) {
      var src = ctx.createBufferSource();
      src.buffer = buf; src.loop = true;
      var f = ctx.createBiquadFilter();
      f.type = filterType; f.frequency.value = freq; f.Q.value = q;
      var g = ctx.createGain(); g.gain.value = 0;
      src.connect(f); f.connect(g); g.connect(master);
      src.start();
      return g;
    }
    rumbleGain = loop("lowpass", 240, 0.6);
    brushGain = loop("bandpass", 2600, 0.8);
    return true;
  }

  function setLevels(speed, sweeping) {
    if (!ctx) return;
    var t = ctx.currentTime;
    rumbleGain.gain.setTargetAtTime(Math.min(0.5, speed / 900), t, 0.08);
    brushGain.gain.setTargetAtTime(sweeping ? 0.16 : 0, t, 0.05);
  }

  function blip(freq, dur, type, vol, slideTo) {
    if (!ensure()) return;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.2, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g); g.connect(master);
    o.start(); o.stop(ctx.currentTime + dur + 0.02);
  }

  BTS.AUDIO = {
    unlock: ensure,
    setLevels: setLevels,
    release: function () { blip(320, 0.25, "triangle", 0.12, 180); },
    clack: function (hard) { blip(hard ? 1900 : 1400, 0.09, "square", 0.10, 700); },
    board: function () { blip(140, 0.22, "triangle", 0.22, 80); },
    score: function () {
      [523, 659, 784].forEach(function (f, i) {
        setTimeout(function () { blip(f, 0.35, "triangle", 0.16); }, i * 110);
      });
    },
    toggleMute: function () {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    isMuted: function () { return muted; }
  };
})();
