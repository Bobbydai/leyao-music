import React, { useState } from 'react';
import { Wrench } from 'lucide-react';
import { MetronomeWidget } from './MetronomeWidget';
import { PianoKeyboard } from './PianoKeyboard';
import { GuitarChordDiagram } from './GuitarChordDiagram';
import { GuitarTunerWidget } from './GuitarTunerWidget';
import { playChord } from '../lib/audio';

const QUICK_CHORDS = [
  'C',
  'Cmaj7',
  'G',
  'Gmaj7',
  'Am7',
  'Em7',
  'Dm7',
  'Fmaj7',
  'Fm',
  'D7',
  'E7',
  'Bm7',
  'Bm7b5',
  'Gm7',
  'Bbmaj7',
  'G/B',
];

export const PracticeToolsView: React.FC = () => {
  const [chordInput, setChordInput] = useState('Cmaj7');
  const [activeChord, setActiveChord] = useState('Cmaj7');

  const handleSelectChord = (c: string) => {
    setChordInput(c);
    setActiveChord(c);
    playChord(c, 'strum');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Wrench className="h-6 w-6 wood-text" />
          练琴工具箱
        </h1>
        <p className="text-xs sm:text-sm muted-text mt-1">
          纯浏览器 Web Audio 驱动，无需外网音频，打开就能调音、打拍子、查和弦。
        </p>
      </div>

      {/* 节拍器 */}
      <MetronomeWidget initialBpm={92} initialTimeSignature="4/4" />

      {/* 互动钢琴键盘 + 吉他和弦查询 */}
      <section className="rounded-2xl paper-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold">和弦查询器（吉他指法 × 钢琴键盘同步高亮）</h2>
            <p className="text-xs muted-text mt-0.5">
              输入任意和弦（如 Gmaj7、Am7、D/F#、Bbmaj7）或点击下方常用和弦立即听音看位
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (chordInput.trim()) handleSelectChord(chordInput.trim());
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={chordInput}
              onChange={(e) => setChordInput(e.target.value)}
              placeholder="如 Cmaj7 / Bm7"
              className="w-36 rounded-xl paper-subtle px-3 py-1.5 text-sm font-medium outline-none focus:border-amber-600"
            />
            <button
              type="submit"
              className="rounded-xl bg-amber-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-800 dark:bg-amber-500 dark:text-stone-950 cursor-pointer"
            >
              查询试听
            </button>
          </form>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_CHORDS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => handleSelectChord(c)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                activeChord === c
                  ? 'bg-amber-700 text-white dark:bg-amber-500 dark:text-stone-950'
                  : 'paper-subtle muted-text hover:text-amber-700 dark:hover:text-amber-300'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex flex-col md:flex-row items-center gap-6 pt-2">
          <div className="shrink-0">
            <GuitarChordDiagram chord={activeChord} size="lg" active />
          </div>
          <div className="flex-1 w-full">
            <PianoKeyboard chord={activeChord} startOctave={4} octaves={2} />
          </div>
        </div>
      </section>

      {/* 吉他标准调音参考音 */}
      <GuitarTunerWidget />
    </div>
  );
};
