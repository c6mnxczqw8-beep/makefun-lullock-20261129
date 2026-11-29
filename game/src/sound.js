// Lullock: Moon Dial — the sound: one soft sine pad, started by the player's first touch
// (browsers will not start audio before one), whose volume follows the session's calm: as
// tiles settle and the light falls, the pad sinks with it, until the breathing cue is nearly
// silent. A tile settling answers with a single low chime at the pad's own quiet level.
let ctx = null;
let padGain = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    padGain = ctx.createGain();
    padGain.gain.value = 0.05;
    padGain.connect(ctx.destination);
    for (const freq of [196, 294]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(padGain);
      osc.start();
    }
  } catch {
    ctx = null; // No audio available: the session is silent, and still complete.
  }
}

/** Follow the light: brightness 1 is the pad at its softest full level; dimmer is quieter. */
export function setCalm(brightness) {
  if (!ctx || !padGain) return;
  const target = 0.008 + 0.045 * brightness;
  padGain.gain.setTargetAtTime(target, ctx.currentTime, 1.5);
}

/** One low, slow chime when a tile settles. */
export function chime() {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = 392;
  gain.gain.setValueAtTime(0.06, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.4);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 2.5);
}
