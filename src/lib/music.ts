import type { ChordVoicing } from '../types';

export const CHROMATIC_SHARP = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
] as const;

export const CHROMATIC_FLAT = [
  'C',
  'Db',
  'D',
  'Eb',
  'E',
  'F',
  'Gb',
  'G',
  'Ab',
  'A',
  'Bb',
  'B',
] as const;

const NOTE_TO_INDEX: Record<string, number> = {
  C: 0,
  'B#': 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  Fb: 4,
  F: 5,
  'E#': 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
  Cb: 11,
};

const FLAT_KEYS = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm']);

export function noteToSemitone(note: string): number {
  const idx = NOTE_TO_INDEX[note];
  return typeof idx === 'number' ? idx : 0;
}

export function semitoneToNote(semitone: number, preferFlat = false): string {
  const normalized = ((semitone % 12) + 12) % 12;
  return preferFlat ? CHROMATIC_FLAT[normalized] : CHROMATIC_SHARP[normalized];
}

export function shouldPreferFlat(keyName: string): boolean {
  return FLAT_KEYS.has(keyName) || keyName.includes('b');
}

export interface ParsedChord {
  root: string;
  quality: string;
  bass?: string;
}

export function parseChord(raw: string): ParsedChord | null {
  const trimmed = raw.trim();
  const match = trimmed.match(/^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/);
  if (!match) return null;
  return {
    root: match[1],
    quality: match[2] || '',
    bass: match[3],
  };
}

export function transposeNote(note: string, semitones: number, preferFlat = false): string {
  const base = NOTE_TO_INDEX[note];
  if (base === undefined) return note;
  return semitoneToNote(base + semitones, preferFlat);
}

export function transposeChord(chord: string, semitones: number, preferFlat = false): string {
  if (semitones === 0) return chord;
  const parsed = parseChord(chord);
  if (!parsed) return chord;
  const nextRoot = transposeNote(parsed.root, semitones, preferFlat);
  const nextBass = parsed.bass ? transposeNote(parsed.bass, semitones, preferFlat) : undefined;
  return `${nextRoot}${parsed.quality}${nextBass ? `/${nextBass}` : ''}`;
}

export function getSoundingKey(playKey: string, capo: number): string {
  const preferFlat = shouldPreferFlat(playKey) || [1, 3, 5, 8, 10].includes((noteToSemitone(playKey) + capo) % 12);
  return transposeNote(playKey, capo, preferFlat);
}

/** 返回和弦的组成音音程（相对根音的半音数） */
export function getChordIntervals(quality: string): number[] {
  const q = quality.trim();
  switch (q) {
    case '':
    case 'maj':
      return [0, 4, 7];
    case 'm':
    case 'min':
      return [0, 3, 7];
    case '7':
      return [0, 4, 7, 10];
    case 'maj7':
    case 'M7':
      return [0, 4, 7, 11];
    case 'm7':
    case 'min7':
      return [0, 3, 7, 10];
    case 'm7b5':
    case 'm7-5':
    case 'ø':
      return [0, 3, 6, 10];
    case 'dim':
      return [0, 3, 6];
    case 'dim7':
      return [0, 3, 6, 9];
    case 'aug':
    case '+':
      return [0, 4, 8];
    case 'sus2':
      return [0, 2, 7];
    case 'sus4':
    case 'sus':
      return [0, 5, 7];
    case '7sus4':
      return [0, 5, 7, 10];
    case 'add9':
      return [0, 4, 7, 14];
    case 'madd9':
      return [0, 3, 7, 14];
    case '6':
      return [0, 4, 7, 9];
    case 'm6':
      return [0, 3, 7, 9];
    case '9':
      return [0, 4, 7, 10, 14];
    case 'maj9':
      return [0, 4, 7, 11, 14];
    case 'm9':
      return [0, 3, 7, 10, 14];
    case '11':
      return [0, 4, 7, 10, 14, 17];
    case '13':
      return [0, 4, 7, 10, 14, 21];
    default:
      if (q.startsWith('m7')) return [0, 3, 7, 10];
      if (q.startsWith('maj7')) return [0, 4, 7, 11];
      if (q.startsWith('m')) return [0, 3, 7];
      if (q.includes('7')) return [0, 4, 7, 10];
      return [0, 4, 7];
  }
}

/** 返回用于钢琴高亮与发声的 MIDI 音高数组（围绕 C4 = 60） */
export function getChordMidiNotes(chord: string, baseOctaveMidi = 60): number[] {
  const parsed = parseChord(chord);
  if (!parsed) return [];
  const rootSemitone = noteToSemitone(parsed.root);
  const rootMidi = baseOctaveMidi + rootSemitone;
  const intervals = getChordIntervals(parsed.quality);
  const notes = intervals.map((i) => rootMidi + i);

  if (parsed.bass) {
    const bassSemitone = noteToSemitone(parsed.bass);
    // 把转位低音放在根音下方八度（C3 = 48 附近）
    const bassMidi = baseOctaveMidi - 12 + bassSemitone;
    return [bassMidi, ...notes];
  }

  return notes;
}

/** 返回可读的和弦组成音名称，如 ["C", "E", "G", "B"] */
export function getChordNoteNames(chord: string): string[] {
  const parsed = parseChord(chord);
  if (!parsed) return [];
  const preferFlat = parsed.root.includes('b') || ['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb'].includes(parsed.root);
  const rootSemi = noteToSemitone(parsed.root);
  const intervals = getChordIntervals(parsed.quality);
  const names = intervals.map((i) => semitoneToNote(rootSemi + i, preferFlat));
  if (parsed.bass && !names.includes(parsed.bass)) {
    return [`${parsed.bass}(低音)`, ...names];
  }
  return names;
}

/** 常用吉他和弦指法库（覆盖开放和弦、七和弦、九和弦、挂留与转位和弦） */
export const GUITAR_CHORD_DB: Record<string, ChordVoicing> = {
  // C 系列
  C: { frets: [-1, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0] },
  Cmaj7: { frets: [-1, 3, 2, 0, 0, 0], fingers: [0, 3, 2, 0, 0, 0] },
  Cadd9: { frets: [-1, 3, 2, 0, 3, 0], fingers: [0, 2, 1, 0, 3, 0] },
  C7: { frets: [-1, 3, 2, 3, 1, 0], fingers: [0, 3, 2, 4, 1, 0] },
  C7sus4: { frets: [-1, 3, 3, 3, 1, 1], baseFret: 1, barre: { fret: 1, fromString: 2, toString: 1 } },
  Cm: { frets: [-1, 3, 5, 5, 4, 3], baseFret: 3, barre: { fret: 3, fromString: 5, toString: 1 } },
  Cm7: { frets: [-1, 3, 5, 3, 4, 3], baseFret: 3, barre: { fret: 3, fromString: 5, toString: 1 } },
  'C/E': { frets: [0, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0] },
  'C/G': { frets: [3, 3, 2, 0, 1, 0], fingers: [3, 4, 2, 0, 1, 0] },
  'Cmaj7/G': { frets: [3, 3, 2, 0, 0, 0], fingers: [3, 4, 2, 0, 0, 0] },

  // D 系列
  D: { frets: [-1, -1, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2] },
  Dm: { frets: [-1, -1, 0, 2, 3, 1], fingers: [0, 0, 0, 2, 3, 1] },
  D7: { frets: [-1, -1, 0, 2, 1, 2], fingers: [0, 0, 0, 2, 1, 3] },
  Dm7: { frets: [-1, -1, 0, 2, 1, 1], fingers: [0, 0, 0, 2, 1, 1] },
  Dmaj7: { frets: [-1, -1, 0, 2, 2, 2], fingers: [0, 0, 0, 1, 1, 1] },
  Dsus2: { frets: [-1, -1, 0, 2, 3, 0], fingers: [0, 0, 0, 1, 3, 0] },
  Dsus4: { frets: [-1, -1, 0, 2, 3, 3], fingers: [0, 0, 0, 1, 2, 3] },
  D7sus4: { frets: [-1, -1, 0, 2, 1, 3], fingers: [0, 0, 0, 2, 1, 4] },
  'D/F#': { frets: [2, -1, 0, 2, 3, 2], fingers: [1, 0, 0, 2, 4, 3] },
  'D7/F#': { frets: [2, -1, 0, 2, 1, 2], fingers: [2, 0, 0, 3, 1, 4] },

  // E 系列
  E: { frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0] },
  Em: { frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0] },
  E7: { frets: [0, 2, 0, 1, 0, 0], fingers: [0, 2, 0, 1, 0, 0] },
  Em7: { frets: [0, 2, 2, 0, 3, 0], fingers: [0, 1, 2, 0, 3, 0] },
  Em9: { frets: [0, 2, 0, 0, 0, 2], fingers: [0, 1, 0, 0, 0, 2] },
  Emaj7: { frets: [0, 2, 1, 1, 0, 0], fingers: [0, 3, 1, 2, 0, 0] },
  'E/G#': { frets: [4, -1, 2, 4, 5, 4], baseFret: 2 },

  // F 系列
  F: { frets: [1, 3, 3, 2, 1, 1], baseFret: 1, barre: { fret: 1, fromString: 6, toString: 1 } },
  Fm: { frets: [1, 3, 3, 1, 1, 1], baseFret: 1, barre: { fret: 1, fromString: 6, toString: 1 } },
  Fmaj7: { frets: [-1, -1, 3, 2, 1, 0], fingers: [0, 0, 3, 2, 1, 0] },
  Fm7: { frets: [1, 3, 1, 1, 1, 1], baseFret: 1, barre: { fret: 1, fromString: 6, toString: 1 } },
  F7: { frets: [1, 3, 1, 2, 1, 1], baseFret: 1, barre: { fret: 1, fromString: 6, toString: 1 } },
  'F#m': { frets: [2, 4, 4, 2, 2, 2], baseFret: 2, barre: { fret: 2, fromString: 6, toString: 1 } },
  'F#m7': { frets: [2, 4, 2, 2, 2, 2], baseFret: 2, barre: { fret: 2, fromString: 6, toString: 1 } },
  'F#m7b5': { frets: [2, -1, 2, 2, 1, -1], fingers: [2, 0, 3, 4, 1, 0] },
  'F/G': { frets: [3, -1, 3, 2, 1, 1], fingers: [3, 0, 4, 2, 1, 1] },

  // G 系列
  G: { frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3] },
  Gadd9: { frets: [3, 0, 0, 2, 0, 3], fingers: [2, 0, 0, 1, 0, 3] },
  Gmaj7: { frets: [3, -1, 0, 0, 0, 2], fingers: [2, 0, 0, 0, 0, 1] },
  G7: { frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, 0, 0, 0, 1] },
  G7sus4: { frets: [3, 3, 0, 0, 1, 1], fingers: [3, 4, 0, 0, 1, 1] },
  Gm: { frets: [3, 5, 5, 3, 3, 3], baseFret: 3, barre: { fret: 3, fromString: 6, toString: 1 } },
  Gm7: { frets: [3, 5, 3, 3, 3, 3], baseFret: 3, barre: { fret: 3, fromString: 6, toString: 1 } },
  'G/B': { frets: [-1, 2, 0, 0, 3, 3], fingers: [0, 1, 0, 0, 3, 4] },
  'G/F': { frets: [1, -1, 0, 0, 0, 3], fingers: [1, 0, 0, 0, 0, 4] },
  'G#dim7': { frets: [4, -1, 3, 4, 3, -1], baseFret: 3 },

  // A 系列
  A: { frets: [-1, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0] },
  Am: { frets: [-1, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0] },
  A7: { frets: [-1, 0, 2, 0, 2, 0], fingers: [0, 0, 2, 0, 3, 0] },
  Am7: { frets: [-1, 0, 2, 0, 1, 0], fingers: [0, 0, 2, 0, 1, 0] },
  Am9: { frets: [-1, 0, 2, 4, 1, 3], fingers: [0, 0, 2, 4, 1, 3] },
  Amaj7: { frets: [-1, 0, 2, 1, 2, 0], fingers: [0, 0, 2, 1, 3, 0] },
  Asus2: { frets: [-1, 0, 2, 2, 0, 0], fingers: [0, 0, 1, 2, 0, 0] },
  Asus4: { frets: [-1, 0, 2, 2, 3, 0], fingers: [0, 0, 1, 2, 3, 0] },
  'Am/G': { frets: [3, 0, 2, 2, 1, 0], fingers: [3, 0, 2, 2, 1, 0] },
  'A/C#': { frets: [-1, 4, 2, 2, 2, 0], fingers: [0, 4, 1, 1, 1, 0] },
  Ab: { frets: [4, 6, 6, 5, 4, 4], baseFret: 4, barre: { fret: 4, fromString: 6, toString: 1 } },
  Abmaj7: { frets: [4, -1, 5, 5, 4, -1], baseFret: 4 },

  // B / Bb 系列
  B: { frets: [-1, 2, 4, 4, 4, 2], baseFret: 2, barre: { fret: 2, fromString: 5, toString: 1 } },
  Bm: { frets: [-1, 2, 4, 4, 3, 2], baseFret: 2, barre: { fret: 2, fromString: 5, toString: 1 } },
  B7: { frets: [-1, 2, 1, 2, 0, 2], fingers: [0, 2, 1, 3, 0, 4] },
  Bm7: { frets: [-1, 2, 4, 2, 3, 2], baseFret: 2, barre: { fret: 2, fromString: 5, toString: 1 } },
  Bm7b5: { frets: [-1, 2, 3, 2, 3, -1], fingers: [0, 1, 3, 2, 4, 0] },
  Bb: { frets: [-1, 1, 3, 3, 3, 1], baseFret: 1, barre: { fret: 1, fromString: 5, toString: 1 } },
  Bbmaj7: { frets: [-1, 1, 3, 2, 3, 1], baseFret: 1, barre: { fret: 1, fromString: 5, toString: 1 } },
  Bbm: { frets: [-1, 1, 3, 3, 2, 1], baseFret: 1, barre: { fret: 1, fromString: 5, toString: 1 } },
  Bbm7: { frets: [-1, 1, 3, 1, 2, 1], baseFret: 1, barre: { fret: 1, fromString: 5, toString: 1 } },
};

const ENHARMONIC_ALIASES: Record<string, string> = {
  'C#': 'Db',
  'D#': 'Eb',
  'F#': 'Gb',
  'G#': 'Ab',
  'A#': 'Bb',
  Db: 'C#',
  Eb: 'D#',
  Gb: 'F#',
  Ab: 'G#',
  Bb: 'A#',
};

/** 查找吉他和弦指法；如果字典里没有，自动基于 E 型 / A 型大横按动态推算 */
export function lookupGuitarVoicing(chord: string): ChordVoicing | null {
  if (GUITAR_CHORD_DB[chord]) return GUITAR_CHORD_DB[chord];

  const parsed = parseChord(chord);
  if (!parsed) return null;

  // 尝试等音替换（如 A#m7 -> Bbm7）
  const aliasRoot = ENHARMONIC_ALIASES[parsed.root];
  if (aliasRoot) {
    const aliasKey = `${aliasRoot}${parsed.quality}${parsed.bass ? `/${parsed.bass}` : ''}`;
    if (GUITAR_CHORD_DB[aliasKey]) return GUITAR_CHORD_DB[aliasKey];
  }

  // 如果是转位和弦但没收录转位指法，回退到主体和弦
  const baseKey = `${parsed.root}${parsed.quality}`;
  if (GUITAR_CHORD_DB[baseKey]) return GUITAR_CHORD_DB[baseKey];
  if (aliasRoot && GUITAR_CHORD_DB[`${aliasRoot}${parsed.quality}`]) {
    return GUITAR_CHORD_DB[`${aliasRoot}${parsed.quality}`];
  }

  // 动态 E 型大横按推算（6弦空弦 E = 半音 4）
  const rootSemi = noteToSemitone(parsed.root);
  const fret = ((rootSemi - 4) + 12) % 12 || 12;
  const q = parsed.quality;

  if (q === '' || q === 'maj') {
    return {
      frets: [fret, fret + 2, fret + 2, fret + 1, fret, fret],
      baseFret: fret,
      barre: { fret, fromString: 6, toString: 1 },
      label: 'E型横按',
    };
  }
  if (q === 'm' || q === 'min') {
    return {
      frets: [fret, fret + 2, fret + 2, fret, fret, fret],
      baseFret: fret,
      barre: { fret, fromString: 6, toString: 1 },
      label: 'Em型横按',
    };
  }
  if (q === '7') {
    return {
      frets: [fret, fret + 2, fret, fret + 1, fret, fret],
      baseFret: fret,
      barre: { fret, fromString: 6, toString: 1 },
      label: 'E7型横按',
    };
  }
  if (q === 'm7' || q === 'min7') {
    return {
      frets: [fret, fret + 2, fret, fret, fret, fret],
      baseFret: fret,
      barre: { fret, fromString: 6, toString: 1 },
      label: 'Em7型横按',
    };
  }
  if (q === 'maj7' || q === 'M7') {
    return {
      frets: [fret, -1, fret + 1, fret + 1, fret, -1],
      baseFret: fret,
      label: '爵士Maj7按法',
    };
  }

  return {
    frets: [fret, fret + 2, fret + 2, fret + 1, fret, fret],
    baseFret: fret,
    barre: { fret, fromString: 6, toString: 1 },
  };
}

/** 吉他标准调音 6 弦到 1 弦频率（Hz） */
export const GUITAR_TUNING_STRINGS = [
  { stringNum: 6, note: 'E2', label: '6弦 E', freq: 82.41 },
  { stringNum: 5, note: 'A2', label: '5弦 A', freq: 110.0 },
  { stringNum: 4, note: 'D3', label: '4弦 D', freq: 146.83 },
  { stringNum: 3, note: 'G3', label: '3弦 G', freq: 196.0 },
  { stringNum: 2, note: 'B3', label: '2弦 B', freq: 246.94 },
  { stringNum: 1, note: 'E4', label: '1弦 e', freq: 329.63 },
];
