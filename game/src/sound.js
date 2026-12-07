// Little sounds, made with the Web Audio oscillator — no audio files, no
// network. Created lazily on the first click, so the browser never complains.
// One file, one job.
let ctx = null;

function audio() {
  if (ctx === null) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, seconds, type, gain, when = 0) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start(t);
  osc.stop(t + seconds + 0.05);
}

/** A soft click when Wren is told to walk. */
export function clickSound() {
  tone(620, 0.07, 'triangle', 0.08);
}

/** A bright chime when something is picked up. */
export function pickupSound() {
  tone(880, 0.12, 'sine', 0.12);
  tone(1318, 0.18, 'sine', 0.1, 0.09);
}

/** The warning bell, low and slow. */
export function bellSound() {
  tone(196, 1.4, 'sine', 0.16);
  tone(392, 1.1, 'sine', 0.06);
}

/** A rising arpeggio when the lamp catches. */
export function winSound() {
  const notes = [523, 659, 784, 1046];
  notes.forEach((n, i) => tone(n, 0.5, 'triangle', 0.12, i * 0.13));
}
