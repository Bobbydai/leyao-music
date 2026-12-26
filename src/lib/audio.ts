import { getChordMidiNotes } from './music';

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** 播放温暖电钢/原声质感单音 */
export function playTone(freq: number, duration = 1.1, volume = 0.22, delay = 0): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  masterGain.gain.exponentialRampToValueAtTime(volume * 0.45, now + 0.2);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  // 基频正弦 + 柔和二次泛音，模拟温暖电钢/木吉他泛音感
  const osc1 = ctx.createOscillator();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(freq, now);

  const osc2 = ctx.createOscillator();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 2, now);

  const overtoneGain = ctx.createGain();
  overtoneGain.gain.setValueAtTime(0.18, now);
  overtoneGain.gain.exponentialRampToValueAtTime(0.01, now + duration * 0.6);

  osc1.connect(masterGain);
  osc2.connect(overtoneGain);
  overtoneGain.connect(masterGain);
  masterGain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + duration + 0.03);
  osc2.stop(now + duration + 0.03);
}

export function playMidiNote(midi: number, duration = 1.0, volume = 0.22, delay = 0): void {
  playTone(midiToFreq(midi), duration, volume, delay);
}

/** 试听和弦（支持琶音扫弦感或柱式和声） */
export function playChord(chord: string, mode: 'strum' | 'block' = 'strum'): void {
  const notes = getChordMidiNotes(chord, 60);
  if (notes.length === 0) return;
  const vol = Math.min(0.18, 0.55 / notes.length);
  notes.forEach((midi, idx) => {
    const delay = mode === 'strum' ? idx * 0.055 : 0;
    playMidiNote(midi, 1.35, vol, delay);
  });
}

/** 播放节拍器滴答声（accent=true 为强拍） */
export function playMetronomeClick(accent: boolean): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(accent ? 1280 : 880, now);
  osc.frequency.exponentialRampToValueAtTime(accent ? 640 : 440, now + 0.04);

  gain.gain.setValueAtTime(accent ? 0.35 : 0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.06);
}
