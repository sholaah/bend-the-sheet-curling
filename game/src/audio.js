// Synthesized WebAudio: granite rumble while a stone slides, the clack of a takeout,
// brush noise while sweeping, and a low crowd murmur under it all. No audio files.
let ctx = null, master = null, rumbleGain = null, brushGain = null, muted = false;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.55; master.connect(ctx.destination);
    rumbleGain = loopNoise(90, 'lowpass', 0.0);
    brushGain = loopNoise(2600, 'bandpass', 0.0);
    loopNoise(420, 'lowpass', 0.012); // crowd murmur bed
  } catch { ctx = null; }
}
function loopNoise(freq, type, gain) {
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.04 * w) / 1.04; data[i] = type === 'lowpass' ? last * 3.2 : w * 0.5; }
  const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = type; filter.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter); filter.connect(g); g.connect(master); src.start();
  return g;
}
export function setSlideAudio(speedNorm, sweeping) {
  if (!ctx) return;
  const t = ctx.currentTime;
  rumbleGain.gain.setTargetAtTime(Math.min(0.22, speedNorm * 0.24), t, 0.08);
  brushGain.gain.setTargetAtTime(sweeping * 0.1, t, 0.05);
}
export function clack(strength) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator(); osc.type = 'triangle';
  osc.frequency.setValueAtTime(1900 + strength * 900, t);
  osc.frequency.exponentialRampToValueAtTime(640, t + 0.07);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.05 + strength * 0.3, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
  osc.connect(g); g.connect(master); osc.start(t); osc.stop(t + 0.12);
}
export function boardThud(strength) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator(); osc.type = 'sine';
  osc.frequency.setValueAtTime(150, t);
  osc.frequency.exponentialRampToValueAtTime(62, t + 0.16);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.04 + strength * 0.22, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  osc.connect(g); g.connect(master); osc.start(t); osc.stop(t + 0.22);
}
export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.55;
  return muted;
}
export function isMuted() { return muted; }
