// audio-synth.js — every sound synthesized with WebAudio, no audio files:
// granite rumble while a stone slides, stone clack, board thud, brush swish,
// crowd swell when an end is scored. M mutes.
window.BEND = window.BEND || {};
BEND.Audio = {
  ctx: null, muted: false, rumbleGain: null, brushGain: null,
  ensure: function () {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    var len = this.ctx.sampleRate * 2;
    var buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noise = buffer;
    this.rumbleGain = this.loopNoise(90, 'lowpass', 0);
    this.brushGain = this.loopNoise(2600, 'bandpass', 0);
  },
  loopNoise: function (freq, type, gain) {
    var src = this.ctx.createBufferSource();
    src.buffer = this.noise; src.loop = true;
    var filter = this.ctx.createBiquadFilter();
    filter.type = type; filter.frequency.value = freq;
    var g = this.ctx.createGain(); g.gain.value = gain;
    src.connect(filter); filter.connect(g); g.connect(this.ctx.destination);
    src.start();
    return g;
  },
  setRumble: function (level) {
    if (!this.ctx) return;
    var v = this.muted ? 0 : Math.min(0.22, level);
    this.rumbleGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.08);
  },
  setBrush: function (level) {
    if (!this.ctx) return;
    var v = this.muted ? 0 : Math.min(0.16, level);
    this.brushGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
  },
  burst: function (freq, type, dur, gain) {
    if (!this.ctx || this.muted) return;
    var src = this.ctx.createBufferSource(); src.buffer = this.noise;
    var filter = this.ctx.createBiquadFilter();
    filter.type = type; filter.frequency.value = freq;
    var g = this.ctx.createGain();
    var t = this.ctx.currentTime;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter); filter.connect(g); g.connect(this.ctx.destination);
    src.start(); src.stop(t + dur + 0.05);
  },
  clack: function (power) { this.burst(1900, 'bandpass', 0.09, 0.12 + power * 0.5); },
  thud: function (power) { this.burst(160, 'lowpass', 0.22, 0.15 + power * 0.45); },
  release: function () { this.burst(700, 'bandpass', 0.14, 0.12); },
  crowd: function (big) {
    this.burst(900, 'bandpass', big ? 1.6 : 0.9, big ? 0.30 : 0.18);
    this.burst(1400, 'bandpass', 1.1, 0.12);
  },
  toggleMute: function () {
    this.muted = !this.muted;
    if (this.muted) { this.setRumble(0); this.setBrush(0); }
    return this.muted;
  },
};
