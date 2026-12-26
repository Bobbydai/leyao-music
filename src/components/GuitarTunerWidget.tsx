import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { GUITAR_TUNING_STRINGS } from '../lib/music';
import { playTone } from '../lib/audio';

export const GuitarTunerWidget: React.FC = () => {
  const [activeString, setActiveString] = useState<number | null>(null);

  const handlePluck = (stringNum: number, freq: number) => {
    setActiveString(stringNum);
    playTone(freq, 2.2, 0.28);
    window.setTimeout(() => {
      setActiveString((prev) => (prev === stringNum ? null : prev));
    }, 1500);
  };

  return (
    <div className="rounded-2xl paper-card p-5">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold">吉他标准调音参考音（EADGBe）</h3>
          <p className="text-xs muted-text mt-0.5">点击任意琴弦播放标准音高（A4 = 440Hz），听音校弦</p>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
        {GUITAR_TUNING_STRINGS.map((s) => {
          const isPlaying = activeString === s.stringNum;
          return (
            <button
              key={s.stringNum}
              type="button"
              onClick={() => handlePluck(s.stringNum, s.freq)}
              className={`flex flex-col items-center justify-center rounded-xl border py-3 px-2 transition-all cursor-pointer ${
                isPlaying
                  ? 'border-amber-600 bg-amber-500/15 scale-[1.02]'
                  : 'paper-subtle hover:border-amber-500/60'
              }`}
            >
              <Volume2 className={`h-4 w-4 mb-1 ${isPlaying ? 'wood-text' : 'muted-text'}`} />
              <span className="text-base font-bold wood-text">{s.note}</span>
              <span className="text-[11px] muted-text">{s.label}</span>
              <span className="text-[10px] muted-text tabular-nums">{s.freq.toFixed(1)} Hz</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
