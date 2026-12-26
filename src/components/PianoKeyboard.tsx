import React, { useMemo } from 'react';
import { Volume2, Waves } from 'lucide-react';
import { CHROMATIC_SHARP, getChordMidiNotes, getChordNoteNames, noteToSemitone, parseChord } from '../lib/music';
import { playChord, playMidiNote } from '../lib/audio';

interface PianoKeyboardProps {
  chord?: string;
  startOctave?: number;
  octaves?: number;
  compact?: boolean;
}

const WHITE_KEY_OFFSETS = [0, 2, 4, 5, 7, 9, 11];
const BLACK_KEY_MAP: Record<number, number> = {
  0: 1, // C#
  1: 3, // D#
  3: 6, // F#
  4: 8, // G#
  5: 10, // A#
};

export const PianoKeyboard: React.FC<PianoKeyboardProps> = ({
  chord,
  startOctave = 4,
  octaves = 2,
  compact = false,
}) => {
  const highlightedNotes = useMemo(() => {
    if (!chord) return new Set<number>();
    const notes = getChordMidiNotes(chord, startOctave * 12 + 12);
    return new Set(notes);
  }, [chord, startOctave]);

  const rootPitchClass = useMemo(() => {
    if (!chord) return -1;
    const parsed = parseChord(chord);
    return parsed ? noteToSemitone(parsed.root) : -1;
  }, [chord]);

  const noteNames = useMemo(() => (chord ? getChordNoteNames(chord) : []), [chord]);

  const whiteKeys = useMemo(() => {
    const keys: { midi: number; label: string; whiteIndex: number; pitchClass: number }[] = [];
    let whiteIndex = 0;
    for (let oct = 0; oct < octaves; oct++) {
      const octaveNum = startOctave + oct;
      WHITE_KEY_OFFSETS.forEach((offset) => {
        const midi = (octaveNum + 1) * 12 + offset;
        keys.push({
          midi,
          label: `${CHROMATIC_SHARP[offset]}${octaveNum}`,
          whiteIndex,
          pitchClass: offset,
        });
        whiteIndex++;
      });
    }
    return keys;
  }, [startOctave, octaves]);

  const blackKeys = useMemo(() => {
    const keys: { midi: number; label: string; leftPercent: number; pitchClass: number }[] = [];
    const totalWhite = octaves * 7;
    for (let oct = 0; oct < octaves; oct++) {
      const octaveNum = startOctave + oct;
      Object.entries(BLACK_KEY_MAP).forEach(([whiteLocalStr, semitoneOffset]) => {
        const whiteLocal = Number(whiteLocalStr);
        const globalWhite = oct * 7 + whiteLocal;
        const midi = (octaveNum + 1) * 12 + semitoneOffset;
        keys.push({
          midi,
          label: `${CHROMATIC_SHARP[semitoneOffset]}${octaveNum}`,
          leftPercent: ((globalWhite + 0.68) / totalWhite) * 100,
          pitchClass: semitoneOffset,
        });
      });
    }
    return keys;
  }, [startOctave, octaves]);

  const totalWhite = octaves * 7;
  const keyHeight = compact ? 'h-24' : 'h-36';
  const blackHeight = compact ? 'h-14' : 'h-22';

  return (
    <div className="w-full">
      {chord && (
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-base font-bold wood-text">{chord}</span>
            <span className="text-xs muted-text">组成音：</span>
            <div className="flex flex-wrap gap-1">
              {noteNames.map((n, i) => (
                <span
                  key={`${n}-${i}`}
                  className={`rounded-md px-1.5 py-0.5 text-xs font-medium ${
                    i === 0
                      ? 'bg-amber-600 text-white dark:bg-amber-500 dark:text-stone-950'
                      : 'bg-emerald-700/15 text-emerald-800 dark:bg-emerald-400/20 dark:text-emerald-200'
                  }`}
                >
                  {n}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => playChord(chord, 'block')}
              className="inline-flex items-center gap-1 rounded-lg border paper-border px-2.5 py-1 text-xs font-medium hover:border-amber-500/70 transition-colors cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5 wood-text" />
              柱式和声
            </button>
            <button
              type="button"
              onClick={() => playChord(chord, 'strum')}
              className="inline-flex items-center gap-1 rounded-lg border paper-border px-2.5 py-1 text-xs font-medium hover:border-amber-500/70 transition-colors cursor-pointer"
            >
              <Waves className="h-3.5 w-3.5 sage-text" />
              琶音试听
            </button>
          </div>
        </div>
      )}

      <div className={`relative w-full select-none overflow-hidden rounded-xl border paper-border bg-stone-200/70 dark:bg-stone-900 ${keyHeight}`}>
        {/* 白键 */}
        <div className="flex h-full w-full">
          {whiteKeys.map((k) => {
            const isHighlighted = highlightedNotes.has(k.midi);
            const isRoot = isHighlighted && k.pitchClass === rootPitchClass;
            return (
              <button
                key={k.midi}
                type="button"
                onClick={() => playMidiNote(k.midi, 0.9, 0.25)}
                className={`relative flex flex-1 flex-col items-center justify-end border-r border-stone-300/80 dark:border-stone-700 pb-1.5 transition-colors cursor-pointer last:border-r-0 ${
                  isRoot
                    ? 'bg-amber-400/85 dark:bg-amber-500/85 text-stone-950'
                    : isHighlighted
                      ? 'bg-emerald-300/80 dark:bg-emerald-600/75 text-stone-950 dark:text-white'
                      : 'bg-[#FFFDF9] hover:bg-amber-50 active:bg-amber-100 dark:bg-[#EAE3D9] dark:hover:bg-[#F5EFE6] text-stone-600'
                }`}
                title={k.label}
              >
                <span className="text-[10px] font-medium leading-none">{k.label.replace(/\d+$/, '')}</span>
              </button>
            );
          })}
        </div>

        {/* 黑键 */}
        {blackKeys.map((k) => {
          const isHighlighted = highlightedNotes.has(k.midi);
          const isRoot = isHighlighted && k.pitchClass === rootPitchClass;
          return (
            <button
              key={k.midi}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                playMidiNote(k.midi, 0.9, 0.25);
              }}
              style={{
                left: `${k.leftPercent}%`,
                width: `${(0.64 / totalWhite) * 100}%`,
              }}
              className={`absolute top-0 z-10 flex flex-col items-center justify-end rounded-b-md pb-1 shadow-sm transition-colors cursor-pointer ${blackHeight} ${
                isRoot
                  ? 'bg-amber-600 text-white'
                  : isHighlighted
                    ? 'bg-emerald-600 text-white'
                    : 'bg-stone-800 hover:bg-stone-700 active:bg-stone-600 text-stone-300'
              }`}
              title={k.label}
            >
              {!compact && <span className="text-[8px] font-medium">{k.label.replace(/\d+$/, '')}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
};
