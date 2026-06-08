/**
 * Pitchy — Web Audio tone generator for pitch training.
 * Uses equal temperament (A4 = 440 Hz) across 3 octaves (C3–B5).
 * No external dependencies.
 */

/** Map of natural note names to their chromatic index (C=0, C#=1, … B=11) */
const NOTE_SEMITONES = {
  C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3,
  E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8,
  A: 9, 'A#': 10, Bb: 10, B: 11,
};

/** Colour per natural note for UI theming */
export const noteColorMap = {
  C: '#FF4444',
  D: '#FF8C00',
  E: '#FFD700',
  F: '#44CC44',
  G: '#4488FF',
  A: '#9944FF',
  B: '#FF69B4',
};

/** Mnemonic personality per note */
export const notePersonality = {
  C: { emoji: '😌', tag: 'Calm' },
  D: { emoji: '☀️', tag: 'Bright' },
  E: { emoji: '🌻', tag: 'Sunny' },
  F: { emoji: '⛰️', tag: 'Stable' },
  G: { emoji: '🌊', tag: 'Open' },
  A: { emoji: '🌅', tag: 'Warm' },
  B: { emoji: '⚡', tag: 'Tense' },
};

// ── Private state ────────────────────────────────────────────────

/** @type {AudioContext|null} Created once on first user gesture. */
let audioCtx = null;

/** @type {Map<string, OscillatorNode>} Active oscillators keyed by note-name. */
const activeOscillators = new Map();

/** @type {GainNode|null} Master volume gain. */
let masterGain = null;

/** @type {OscillatorType} Current waveform shape. */
let currentWaveform = 'sine';

/** Current master volume (0–1). */
let currentVolume = 0.8;

// ── Initialisation ───────────────────────────────────────────────

/**
 * Create (or return) the shared AudioContext.
 * Must be called inside a user-gesture handler (click, touch, keydown).
 */
export function initAudio() {
  if (audioCtx) return audioCtx;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();

  // Master gain node
  masterGain = audioCtx.createGain();
  masterGain.gain.value = currentVolume;
  masterGain.connect(audioCtx.destination);

  return audioCtx;
}

// ── Helpers ──────────────────────────────────────────────────────

/**
 * Compute the frequency (Hz) for a note string like 'C4', 'F#5', 'Bb3'.
 * Equal temperament: f = 440 * 2^((n – 69) / 12)  where A4 (MIDI 69) = 440.
 */
function noteNameToFrequency(noteName) {
  // Match letter, optional accidental, octave
  const match = noteName.match(/^([A-G])([#b])?(\d)$/);
  if (!match) throw new Error(`Invalid note name: "${noteName}"`);

  const [, letter, accidental, octaveStr] = match;
  const semitoneKey = letter + (accidental || '');
  const semitone = NOTE_SEMITONES[semitoneKey];
  if (semitone === undefined) throw new Error(`Unknown note: "${noteName}"`);

  const octave = parseInt(octaveStr, 10);
  // MIDI note = octave * 12 + semitone  (C0 = 12)
  const midiNote = (octave + 1) * 12 + semitone;
  return 440 * Math.pow(2, (midiNote - 69) / 12);
}

/**
 * Build the gain envelope for a single note: attack – sustain – release.
 * Returns a GainNode that should be connected to masterGain.
 */
function createEnvelope(duration = 0.6) {
  const now = audioCtx.currentTime;
  const attack = 0.02;   // seconds
  const release = 0.1;
  const sustainTime = duration - attack - release;

  const env = audioCtx.createGain();
  env.gain.setValueAtTime(0, now);
  env.gain.linearRampToValueAtTime(1, now + attack);
  env.gain.setValueAtTime(1, now + attack + sustainTime);
  env.gain.linearRampToValueAtTime(0, now + duration);

  return env;
}

// ── Public API ───────────────────────────────────────────────────

/**
 * Play a single note by name (e.g. 'C4', 'F#5', 'Bb3').
 * The note sustains for ~600 ms with a soft attack/release envelope.
 */
export function playNote(noteName) {
  const ctx = initAudio();

  // Stop any existing playback of the same note
  stopNote(noteName);

  const freq = noteNameToFrequency(noteName);

  const osc = ctx.createOscillator();
  osc.type = currentWaveform;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);

  const env = createEnvelope(0.6);
  osc.connect(env);
  env.connect(masterGain);

  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.6 + 0.05); // +50ms safety margin

  activeOscillators.set(noteName, osc);

  // Clean up when the oscillator naturally stops
  osc.onended = () => {
    if (activeOscillators.get(noteName) === osc) {
      activeOscillators.delete(noteName);
    }
  };
}

/**
 * Stop playback of a specific note.
 */
export function stopNote(noteName) {
  const osc = activeOscillators.get(noteName);
  if (osc) {
    try { osc.stop(); } catch (_) { /* already stopped */ }
    activeOscillators.delete(noteName);
  }
}

/**
 * Stop all currently playing notes.
 */
export function stopAll() {
  for (const [name, osc] of activeOscillators) {
    try { osc.stop(); } catch (_) { /* already stopped */ }
  }
  activeOscillators.clear();
}

/**
 * Set the master volume (0 = silent, 1 = max).
 */
export function setVolume(vol) {
  currentVolume = Math.max(0, Math.min(1, vol));
  if (masterGain) {
    masterGain.gain.setValueAtTime(currentVolume, audioCtx.currentTime);
  }
}

/**
 * Set the oscillator waveform type.
 */
export function setWaveform(waveform) {
  currentWaveform = waveform;
}

/**
 * Get current volume level.
 */
export function getVolume() {
  return currentVolume;
}
