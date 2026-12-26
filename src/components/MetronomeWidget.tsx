import React, { useEffect, useRef, useState } from 'react';
import { Minus, Play, Plus, Square, Hand } from 'lucide-react';
import { playMetronomeClick } from '../lib/audio';

interface MetronomeWidgetProps {
  initialBpm?: number;
  initialTimeSignature?: '4/4' | '3/4' | '6/8';
  compact?: boolean;
  onBpmChange?: (bpm: number) => void;
}

const BEATS_MAP: Record<'4/4' | '3/4' | '6/8', number> = {
  '4/4': 4,
  '3/4': 3,
  '6/8': 6,
};

export const MetronomeWidget: React.FC<MetronomeWidgetProps> = ({
  initialBpm = 90,
  initialTimeSignature = '4/4',
  compact = false,
  onBpmChange,
}) => {
  const [bpm, setBpm] = useState(initialBpm);
  const [timeSig, setTimeSig] = useState<'4/4' | '3/4' | '6/8'>(initialTimeSignature);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(-1);

  const tapTimesRef = useRef<number[]>([]);
  const timerRef = useRef<number | null>(null);
  const beatRef = useRef(0);

  useEffect(() => {
    setBpm(initialBpm);
  }, [initialBpm]);

  useEffect(() => {
    setTimeSig(initialTimeSignature);
  }, [initialTimeSignature]);

  const beatsPerBar = BEATS_MAP[timeSig];

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setCurrentBeat(-1);
      beatRef.current = 0;
      return;
    }

    const stepMs = (60 / bpm) * 1000;
    const tick = () => {
      const beatIndex = beatRef.current % beatsPerBar;
      playMetronomeClick(beatIndex === 0);
      setCurrentBeat(beatIndex);
      beatRef.current += 1;
    };

    tick();
    timerRef.current = window.setInterval(tick, stepMs);
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPlaying, bpm, beatsPerBar]);

  const updateBpm = (next: number) => {
    const clamped = Math.max(40, Math.min(220, Math.round(next)));
    setBpm(clamped);
    onBpmChange?.(clamped);
  };

  const handleTapTempo = () => {
    const now = Date.now();
    const history = tapTimesRef.current.filter((t) => now - t < 2500);
    history.push(now);
    tapTimesRef.current = history.slice(-5);

    if (history.length >= 2) {
      const diffs = history.slice(1).map((t, i) => t - history[i]);
      const avgMs = diffs.reduce((a, b) => a + b, 0) / diffs.length;
      if (avgMs > 200) {
        updateBpm(60000 / avgMs);
      }
    }
  };

  return (
    <div className={`rounded-2xl paper-card ${compact ? 'p-3.5' : 'p-5'}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
              isPlaying
                ? 'bg-rose-600 text-white hover:bg-rose-700'
                : 'bg-amber-700 text-white hover:bg-amber-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400'
            }`}
          >
            {isPlaying ? <Square className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
            {isPlaying ? '停止' : '节拍器'}
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => updateBpm(bpm - 5)}
              className="rounded-lg border paper-border p-1.5 hover:bg-amber-500/10 cursor-pointer"
              title="-5 BPM"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <div className="min-w-[76px] text-center">
              <span className="text-xl font-bold tabular-nums wood-text">{bpm}</span>
              <span className="ml-1 text-xs muted-text">BPM</span>
            </div>
            <button
              type="button"
              onClick={() => updateBpm(bpm + 5)}
              className="rounded-lg border paper-border p-1.5 hover:bg-amber-500/10 cursor-pointer"
              title="+5 BPM"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* 视觉拍点 */}
        <div className="flex items-center gap-2">
          {Array.from({ length: beatsPerBar }).map((_, idx) => {
            const isActive = isPlaying && currentBeat === idx;
            const isAccent = idx === 0;
            return (
              <div
                key={idx}
                className={`h-3.5 w-3.5 rounded-full transition-all duration-75 ${
                  isActive
                    ? isAccent
                      ? 'scale-125 bg-amber-600 dark:bg-amber-400 shadow-sm'
                      : 'scale-115 bg-emerald-600 dark:bg-emerald-400'
                    : 'bg-stone-300 dark:bg-stone-700'
                }`}
              />
            );
          })}
        </div>

        {/* 拍号 + Tap 测速 */}
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border paper-border overflow-hidden text-xs">
            {(['4/4', '3/4', '6/8'] as const).map((sig) => (
              <button
                key={sig}
                type="button"
                onClick={() => setTimeSig(sig)}
                className={`px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                  timeSig === sig
                    ? 'bg-amber-700 text-white dark:bg-amber-500 dark:text-stone-950'
                    : 'hover:bg-amber-500/10 muted-text'
                }`}
              >
                {sig}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleTapTempo}
            className="inline-flex items-center gap-1 rounded-lg border paper-border px-2.5 py-1 text-xs font-medium hover:border-amber-500/70 transition-colors cursor-pointer"
            title="连续点击测出当前歌曲速度"
          >
            <Hand className="h-3.5 w-3.5 wood-text" />
            Tap 测速
          </button>
        </div>
      </div>

      {!compact && (
        <div className="mt-4">
          <input
            type="range"
            min={40}
            max={220}
            value={bpm}
            onChange={(e) => updateBpm(Number(e.target.value))}
            className="w-full accent-amber-700 dark:accent-amber-400 cursor-pointer"
          />
          <div className="mt-1 flex justify-between text-[11px] muted-text">
            <span>40 (慢练)</span>
            <span>80 (抒情)</span>
            <span>110 (流行/R&amp;B)</span>
            <span>160 (快歌)</span>
            <span>220</span>
          </div>
        </div>
      )}
    </div>
  );
};
