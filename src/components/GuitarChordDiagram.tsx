import React from 'react';
import { Volume2 } from 'lucide-react';
import { lookupGuitarVoicing } from '../lib/music';
import { playChord } from '../lib/audio';

interface GuitarChordDiagramProps {
  chord: string;
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  onSelect?: (chord: string) => void;
  showPlayButton?: boolean;
}

export const GuitarChordDiagram: React.FC<GuitarChordDiagramProps> = ({
  chord,
  size = 'md',
  active = false,
  onSelect,
  showPlayButton = true,
}) => {
  const voicing = lookupGuitarVoicing(chord);

  const dims =
    size === 'sm'
      ? { w: 96, h: 112, padX: 16, padTop: 22, padBottom: 12 }
      : size === 'lg'
        ? { w: 160, h: 184, padX: 28, padTop: 32, padBottom: 18 }
        : { w: 124, h: 142, padX: 22, padTop: 26, padBottom: 14 };

  const gridW = dims.w - dims.padX * 2;
  const gridH = dims.h - dims.padTop - dims.padBottom;
  const stringGap = gridW / 5;
  const fretCount = 4;
  const fretGap = gridH / fretCount;

  // 计算显示起始品位
  let startFret = voicing?.baseFret ?? 1;
  if (voicing) {
    const pressed = voicing.frets.filter((f) => f > 0);
    const maxFret = pressed.length ? Math.max(...pressed) : 1;
    const minFret = pressed.length ? Math.min(...pressed) : 1;
    if (maxFret > 4 && !voicing.baseFret) {
      startFret = minFret;
    }
  }

  const handleClick = () => {
    playChord(chord, 'strum');
    onSelect?.(chord);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`group flex flex-col items-center rounded-xl border p-2.5 transition-all text-left cursor-pointer ${
        active
          ? 'border-amber-600 bg-amber-50/80 dark:border-amber-400 dark:bg-amber-950/35 shadow-sm'
          : 'paper-card hover:border-amber-500/60 dark:hover:border-amber-400/50'
      }`}
      title={`点击试听并查看 ${chord} 和弦`}
    >
      <div className="flex w-full items-center justify-between gap-1 px-0.5 mb-0.5">
        <span className="font-bold tracking-tight text-sm wood-text">{chord}</span>
        {showPlayButton && (
          <Volume2 className="h-3.5 w-3.5 muted-text opacity-60 group-hover:opacity-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-opacity" />
        )}
      </div>

      {voicing ? (
        <svg width={dims.w} height={dims.h} viewBox={`0 0 ${dims.w} ${dims.h}`} className="overflow-visible">
          {/* 起始品位提示（非第1品时显示，如 3fr） */}
          {startFret > 1 && (
            <text
              x={dims.padX - 6}
              y={dims.padTop + fretGap * 0.65}
              textAnchor="end"
              className="fill-current muted-text"
              fontSize={size === 'sm' ? 9 : 10}
              fontWeight={600}
            >
              {startFret}fr
            </text>
          )}

          {/* 弦枕（第1品时加粗） */}
          <line
            x1={dims.padX}
            y1={dims.padTop}
            x2={dims.padX + gridW}
            y2={dims.padTop}
            stroke="currentColor"
            strokeWidth={startFret === 1 ? 3.2 : 1.2}
            className="ink-text"
          />

          {/* 横向品丝 */}
          {Array.from({ length: fretCount }).map((_, idx) => {
            const y = dims.padTop + (idx + 1) * fretGap;
            return (
              <line
                key={`fret-${idx}`}
                x1={dims.padX}
                y1={y}
                x2={dims.padX + gridW}
                y2={y}
                stroke="currentColor"
                strokeWidth={1}
                opacity={0.35}
              />
            );
          })}

          {/* 6条竖向琴弦（左到右：6弦到1弦） */}
          {Array.from({ length: 6 }).map((_, idx) => {
            const x = dims.padX + idx * stringGap;
            return (
              <line
                key={`str-${idx}`}
                x1={x}
                y1={dims.padTop}
                x2={x}
                y2={dims.padTop + gridH}
                stroke="currentColor"
                strokeWidth={1.3 - idx * 0.1}
                opacity={0.55}
              />
            );
          })}

          {/* 大横按横条 */}
          {voicing.barre && (() => {
            const relFret = voicing.barre.fret - startFret + 1;
            if (relFret < 1 || relFret > fretCount) return null;
            const leftIdx = 6 - voicing.barre.fromString;
            const rightIdx = 6 - voicing.barre.toString;
            const x1 = dims.padX + leftIdx * stringGap;
            const x2 = dims.padX + rightIdx * stringGap;
            const y = dims.padTop + (relFret - 0.5) * fretGap;
            return (
              <line
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                stroke="var(--accent-wood)"
                strokeWidth={size === 'sm' ? 8 : 10}
                strokeLinecap="round"
                opacity={0.9}
              />
            );
          })()}

          {/* 每根弦的空弦 / 不弹 / 按弦圆点 */}
          {voicing.frets.map((fret, idx) => {
            const x = dims.padX + idx * stringGap;
            if (fret === -1) {
              return (
                <text
                  key={`m-${idx}`}
                  x={x}
                  y={dims.padTop - 7}
                  textAnchor="middle"
                  fontSize={size === 'sm' ? 9 : 11}
                  className="fill-current muted-text"
                >
                  ×
                </text>
              );
            }
            if (fret === 0) {
              return (
                <circle
                  key={`o-${idx}`}
                  cx={x}
                  cy={dims.padTop - 10}
                  r={size === 'sm' ? 3 : 3.6}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.3}
                  className="ink-text"
                  opacity={0.75}
                />
              );
            }

            const relFret = fret - startFret + 1;
            if (relFret < 1 || relFret > fretCount) return null;
            const y = dims.padTop + (relFret - 0.5) * fretGap;
            const finger = voicing.fingers?.[idx];

            return (
              <g key={`dot-${idx}`}>
                <circle
                  cx={x}
                  cy={y}
                  r={size === 'sm' ? 4.8 : size === 'lg' ? 7 : 5.8}
                  fill="var(--accent-wood)"
                />
                {finger && finger > 0 && size !== 'sm' ? (
                  <text
                    x={x}
                    y={y + 3}
                    textAnchor="middle"
                    fontSize={size === 'lg' ? 9.5 : 8.5}
                    fontWeight={700}
                    fill="#FFFDF9"
                  >
                    {finger}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      ) : (
        <div className="flex h-24 w-24 items-center justify-center text-xs muted-text">暂无指法</div>
      )}

      {voicing?.label && (
        <span className="mt-0.5 text-[10px] muted-text">{voicing.label}</span>
      )}
    </button>
  );
};
