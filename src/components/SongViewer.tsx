import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Flame,
  Guitar,
  ImagePlus,
  Mic2,
  Music2,
  Pause,
  Piano,
  Play,
  RotateCcw,
  Sliders,
  StickyNote,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { PracticeRecord, PracticeStatus, Song } from '../types';
import {
  getSoundingKey,
  shouldPreferFlat,
  transposeChord,
  transposeNote,
} from '../lib/music';
import { playChord } from '../lib/audio';
import {
  deleteImageFromDB,
  fileToDataUrl,
  getImageFromDB,
  saveImageToDB,
  type StoredImage,
} from '../lib/storage';
import { GuitarChordDiagram } from './GuitarChordDiagram';
import { PianoKeyboard } from './PianoKeyboard';
import { MetronomeWidget } from './MetronomeWidget';

interface SongViewerProps {
  song: Song;
  record: PracticeRecord;
  onUpdateRecord: (next: PracticeRecord) => void;
  onBack: () => void;
  onOpenTheory: (theoryId: string) => void;
  onDeleteCustomSong?: (songId: string) => void;
}

const STATUS_OPTIONS: { value: PracticeStatus; label: string }[] = [
  { value: 'learning', label: '在学' },
  { value: 'polishing', label: '巩固中' },
  { value: 'mastered', label: '已掌握' },
];

export const SongViewer: React.FC<SongViewerProps> = ({
  song,
  record,
  onUpdateRecord,
  onBack,
  onOpenTheory,
  onDeleteCustomSong,
}) => {
  const [activeTab, setActiveTab] = useState<'sheet' | 'theory' | 'notes'>('sheet');
  const [transpose, setTranspose] = useState(0);
  const [capo, setCapo] = useState(song.capo);
  const [showMetronome, setShowMetronome] = useState(false);
  const [showChordStrip, setShowChordStrip] = useState(true);
  const [selectedChord, setSelectedChord] = useState<string>('');
  const [autoScroll, setAutoScroll] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(2); // 1-5
  const [images, setImages] = useState<StoredImage[]>([]);
  const [imgZoom, setImgZoom] = useState(100);
  const [checkJustAdded, setCheckJustAdded] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // 切歌时重置移调与变调夹
  useEffect(() => {
    setTranspose(0);
    setCapo(song.capo);
    setAutoScroll(false);
  }, [song.id, song.capo]);

  // 加载本曲自带谱图 + 个人附加谱图
  const allImageIds = useMemo(
    () => [...(song.imageIds ?? []), ...(record.attachedImageIds ?? [])],
    [song.imageIds, record.attachedImageIds]
  );

  useEffect(() => {
    let active = true;
    Promise.all(allImageIds.map((id) => getImageFromDB(id))).then((loaded) => {
      if (!active) return;
      setImages(loaded.filter((x): x is StoredImage => Boolean(x)));
    });
    return () => {
      active = false;
    };
  }, [allImageIds]);

  // 自动滚谱
  useEffect(() => {
    if (!autoScroll) return;
    const interval = window.setInterval(() => {
      window.scrollBy({ top: scrollSpeed * 0.85, behavior: 'auto' });
    }, 35);
    return () => window.clearInterval(interval);
  }, [autoScroll, scrollSpeed]);

  const effectivePlayKey = useMemo(() => {
    const preferFlat = shouldPreferFlat(song.playKey);
    return transposeNote(song.playKey, transpose, preferFlat);
  }, [song.playKey, transpose]);

  const preferFlat = useMemo(() => shouldPreferFlat(effectivePlayKey), [effectivePlayKey]);
  const soundingKey = useMemo(() => getSoundingKey(effectivePlayKey, capo), [effectivePlayKey, capo]);

  const tx = (chord: string) => transposeChord(chord, transpose, preferFlat);

  // 提取本曲全部去重和弦（按出现顺序）
  const uniqueChords = useMemo(() => {
    const set = new Set<string>();
    song.sections.forEach((sec) => {
      sec.measures.forEach((m) => {
        m.chords.forEach((c) => set.add(transposeChord(c, transpose, preferFlat)));
      });
      sec.rawLines?.forEach((line) => {
        const matches = line.match(/\[([^\]]+)\]/g);
        matches?.forEach((m) => {
          const clean = m.slice(1, -1).trim();
          if (clean) set.add(transposeChord(clean, transpose, preferFlat));
        });
      });
    });
    return Array.from(set);
  }, [song.sections, transpose, preferFlat]);

  useEffect(() => {
    if (uniqueChords.length > 0 && !uniqueChords.includes(selectedChord)) {
      setSelectedChord(uniqueChords[0]);
    }
  }, [uniqueChords, selectedChord]);

  const handleChordClick = (chord: string) => {
    setSelectedChord(chord);
    playChord(chord, 'strum');
  };

  const handleCheckIn = () => {
    onUpdateRecord({
      ...record,
      practiceCount: (record.practiceCount ?? 0) + 1,
      lastPracticed: new Date().toISOString().slice(0, 10),
    });
    setCheckJustAdded(true);
    window.setTimeout(() => setCheckJustAdded(false), 1600);
  };

  const handleAttachPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const newIds: string[] = [];
    for (const file of Array.from(files)) {
      const dataUrl = await fileToDataUrl(file);
      const id = `img_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      await saveImageToDB({
        id,
        name: file.name,
        dataUrl,
        createdAt: new Date().toISOString(),
      });
      newIds.push(id);
    }
    onUpdateRecord({
      ...record,
      attachedImageIds: [...(record.attachedImageIds ?? []), ...newIds],
    });
    e.target.value = '';
  };

  const handleRemoveAttachedImage = async (imgId: string) => {
    await deleteImageFromDB(imgId);
    onUpdateRecord({
      ...record,
      attachedImageIds: (record.attachedImageIds ?? []).filter((id) => id !== imgId),
    });
  };

  return (
    <div className="space-y-5 pb-14">
      {/* 顶部返回与歌名信息 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl border paper-border px-3 py-1.5 text-sm font-medium hover:border-amber-500/70 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          返回曲谱书架
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl paper-card p-1 text-xs">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onUpdateRecord({ ...record, status: opt.value })}
                className={`rounded-lg px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                  record.status === opt.value
                    ? 'bg-emerald-700 text-white dark:bg-emerald-500 dark:text-stone-950'
                    : 'muted-text hover:text-emerald-700 dark:hover:text-emerald-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCheckIn}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              checkJustAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-amber-700 text-white hover:bg-amber-800 dark:bg-amber-500 dark:text-stone-950'
            }`}
          >
            {checkJustAdded ? <Check className="h-3.5 w-3.5" /> : <Flame className="h-3.5 w-3.5" />}
            {checkJustAdded ? '打卡成功！' : `练琴打卡 (${record.practiceCount})`}
          </button>

          {song.source === 'custom' && onDeleteCustomSong && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm(`确定删除本地曲谱《${song.title}》吗？`)) {
                  onDeleteCustomSong(song.id);
                }
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-rose-500/40 px-2.5 py-1.5 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              删除
            </button>
          )}
        </div>
      </div>

      {/* 歌曲头卡 + 实时移调/变调夹/滚谱控制条 */}
      <section className="rounded-3xl paper-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold">《{song.title}》</h1>
              <span className="rounded-full paper-subtle px-2.5 py-0.5 text-xs font-medium muted-text">
                {song.artist}
              </span>
              <span className="rounded-full bg-amber-500/12 px-2.5 py-0.5 text-xs font-medium wood-text">
                {song.difficulty}
              </span>
            </div>
            <p className="mt-1.5 text-xs sm:text-sm muted-text leading-relaxed">{song.summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs shrink-0">
            <span className="rounded-lg paper-subtle px-2.5 py-1">原调 {song.originalKey}</span>
            <span className="rounded-lg paper-subtle px-2.5 py-1 tabular-nums">
              {song.bpm} BPM · {song.timeSignature}
            </span>
          </div>
        </div>

        {/* 移调 + Capo + 自动滚谱 + 节拍器开关 */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t paper-border pt-4">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {/* 移调 */}
            <div className="flex items-center gap-1.5 rounded-xl paper-subtle px-2.5 py-1.5">
              <Sliders className="h-3.5 w-3.5 wood-text" />
              <span className="muted-text">指法调:</span>
              <button
                type="button"
                onClick={() => setTranspose((t) => Math.max(-6, t - 1))}
                className="h-5 w-5 rounded border paper-border hover:bg-amber-500/15 cursor-pointer"
              >
                -
              </button>
              <span className="min-w-[44px] text-center font-bold wood-text">
                {effectivePlayKey}
                {transpose !== 0 ? ` (${transpose > 0 ? `+${transpose}` : transpose})` : ''}
              </span>
              <button
                type="button"
                onClick={() => setTranspose((t) => Math.min(6, t + 1))}
                className="h-5 w-5 rounded border paper-border hover:bg-amber-500/15 cursor-pointer"
              >
                +
              </button>
            </div>

            {/* 变调夹 */}
            <div className="flex items-center gap-1.5 rounded-xl paper-subtle px-2.5 py-1.5">
              <span className="muted-text">Capo:</span>
              <button
                type="button"
                onClick={() => setCapo((c) => Math.max(0, c - 1))}
                className="h-5 w-5 rounded border paper-border hover:bg-amber-500/15 cursor-pointer"
              >
                -
              </button>
              <span className="min-w-[26px] text-center font-bold">{capo}</span>
              <button
                type="button"
                onClick={() => setCapo((c) => Math.min(7, c + 1))}
                className="h-5 w-5 rounded border paper-border hover:bg-amber-500/15 cursor-pointer"
              >
                +
              </button>
              <span className="ml-1 text-[11px] sage-text font-medium">
                实际音高 {soundingKey} 调
              </span>
            </div>

            {(transpose !== 0 || capo !== song.capo) && (
              <button
                type="button"
                onClick={() => {
                  setTranspose(0);
                  setCapo(song.capo);
                }}
                className="inline-flex items-center gap-1 text-xs muted-text hover:text-amber-700 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                还原
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* 自动滚谱 */}
            <div className="flex items-center gap-1.5 rounded-xl paper-subtle px-2.5 py-1">
              <button
                type="button"
                onClick={() => setAutoScroll((s) => !s)}
                className={`inline-flex items-center gap-1 font-medium cursor-pointer ${
                  autoScroll ? 'text-rose-600 dark:text-rose-400' : 'wood-text'
                }`}
              >
                {autoScroll ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {autoScroll ? '停止滚谱' : '自动滚谱'}
              </button>
              <input
                type="range"
                min={1}
                max={5}
                value={scrollSpeed}
                onChange={(e) => setScrollSpeed(Number(e.target.value))}
                className="w-14 accent-amber-700 dark:accent-amber-400 cursor-pointer"
                title="滚动速度"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowMetronome((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                showMetronome
                  ? 'border-amber-600 bg-amber-500/15 wood-text'
                  : 'paper-border hover:border-amber-500/70'
              }`}
            >
              <Music2 className="h-3.5 w-3.5" />
              节拍器
            </button>
          </div>
        </div>

        {showMetronome && (
          <div className="pt-1">
            <MetronomeWidget
              initialBpm={record.currentBpm || song.bpm}
              initialTimeSignature={song.timeSignature}
              compact
              onBpmChange={(nextBpm) => onUpdateRecord({ ...record, currentBpm: nextBpm })}
            />
          </div>
        )}
      </section>

      {/* 子标签切换 */}
      <div className="flex gap-2 border-b paper-border pb-1">
        {(
          [
            ['sheet', '看谱弹唱', Guitar],
            ['theory', '本曲乐理拆解', BookOpen],
            ['notes', '我的练琴笔记 & 拍谱', StickyNote],
          ] as const
        ).map(([tabKey, label, Icon]) => (
          <button
            key={tabKey}
            type="button"
            onClick={() => setActiveTab(tabKey)}
            className={`inline-flex items-center gap-1.5 rounded-t-xl px-4 py-2 text-sm font-medium transition-colors cursor-pointer border-b-2 ${
              activeTab === tabKey
                ? 'border-amber-700 dark:border-amber-400 wood-text'
                : 'border-transparent muted-text hover:text-amber-700 dark:hover:text-amber-300'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: 看谱弹唱 */}
      {activeTab === 'sheet' && (
        <div className="space-y-5">
          {/* 节奏型提示 */}
          {(song.strummingPattern || song.pickingPattern) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {song.strummingPattern && (
                <div className="rounded-2xl paper-subtle p-4">
                  <div className="text-xs font-semibold wood-text mb-1">推荐扫弦 / 律动型</div>
                  <div className="text-sm font-medium">{song.strummingPattern}</div>
                </div>
              )}
              {song.pickingPattern && (
                <div className="rounded-2xl paper-subtle p-4">
                  <div className="text-xs font-semibold sage-text mb-1">分解 / 指弹要点</div>
                  <div className="text-sm">{song.pickingPattern}</div>
                </div>
              )}
            </div>
          )}

          {/* 本曲和弦指法总览（可折叠） */}
          {uniqueChords.length > 0 && (
            <section className="rounded-2xl paper-card p-4">
              <button
                type="button"
                onClick={() => setShowChordStrip((v) => !v)}
                className="flex w-full items-center justify-between text-left cursor-pointer"
              >
                <span className="text-sm font-bold">
                  本曲和弦指法图（共 {uniqueChords.length} 个 · 点击任意和弦试听并查看钢琴键位）
                </span>
                {showChordStrip ? <ChevronUp className="h-4 w-4 muted-text" /> : <ChevronDown className="h-4 w-4 muted-text" />}
              </button>

              {showChordStrip && (
                <div className="mt-3 flex gap-2.5 overflow-x-auto pb-2">
                  {uniqueChords.map((chord) => (
                    <div key={chord} className="shrink-0">
                      <GuitarChordDiagram
                        chord={chord}
                        size="sm"
                        active={selectedChord === chord}
                        onSelect={handleChordClick}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* 当前选中和弦：吉他指法 + 钢琴键盘联动预览 */}
          {selectedChord && (
            <section className="rounded-2xl paper-card p-4 sm:p-5">
              <div className="flex flex-col md:flex-row items-center gap-5">
                <div className="shrink-0">
                  <GuitarChordDiagram chord={selectedChord} size="md" active />
                </div>
                <div className="flex-1 w-full">
                  <PianoKeyboard chord={selectedChord} startOctave={4} octaves={2} compact />
                </div>
              </div>
            </section>
          )}

          {/* 如果有本地上传的谱子图片，展示在这里 */}
          {images.length > 0 && (
            <section className="rounded-2xl paper-card p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">已上传的乐谱照片（{images.length} 张）</h3>
                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setImgZoom((z) => Math.max(50, z - 15))}
                    className="rounded-lg border paper-border p-1 hover:bg-amber-500/10 cursor-pointer"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <span className="tabular-nums w-10 text-center">{imgZoom}%</span>
                  <button
                    type="button"
                    onClick={() => setImgZoom((z) => Math.min(180, z + 15))}
                    className="rounded-lg border paper-border p-1 hover:bg-amber-500/10 cursor-pointer"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="space-y-4 overflow-x-auto">
                {images.map((img) => (
                  <div key={img.id} className="space-y-1">
                    <img
                      src={img.dataUrl}
                      alt={img.name}
                      style={{ width: `${imgZoom}%` }}
                      className="max-w-none rounded-xl border paper-border"
                    />
                    <div className="text-[11px] muted-text">{img.name}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 分段和弦小节谱与六线谱 */}
          <div className="space-y-4">
            {song.sections.map((section) => (
              <section key={section.id} className="rounded-2xl paper-card p-5 space-y-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold wood-text">{section.label}</h3>
                    {section.subtitle && (
                      <p className="text-xs muted-text mt-0.5">{section.subtitle}</p>
                    )}
                  </div>
                  {section.rhythmHint && (
                    <span className="rounded-full paper-subtle px-2.5 py-0.5 text-[11px] muted-text">
                      {section.rhythmHint}
                    </span>
                  )}
                </div>

                {/* 小节网格 */}
                {section.measures.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {section.measures.map((m, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl paper-subtle p-3 flex flex-col justify-between min-h-[76px]"
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] muted-text tabular-nums mr-0.5">
                            {idx + 1}.
                          </span>
                          {m.chords.map((rawChord, cIdx) => {
                            const displayChord = tx(rawChord);
                            const isSelected = selectedChord === displayChord;
                            return (
                              <button
                                key={`${rawChord}-${cIdx}`}
                                type="button"
                                onClick={() => handleChordClick(displayChord)}
                                className={`rounded-lg px-2 py-0.5 text-sm font-bold transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-amber-700 text-white dark:bg-amber-500 dark:text-stone-950'
                                    : 'bg-amber-500/12 wood-text hover:bg-amber-500/25'
                                }`}
                              >
                                {displayChord}
                              </button>
                            );
                          })}
                        </div>
                        {m.cue && (
                          <div className="mt-2 text-xs muted-text leading-snug">{m.cue}</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* 自定义文本行（支持 [C] 标记点击试听） */}
                {section.rawLines && section.rawLines.length > 0 && (
                  <div className="rounded-xl paper-subtle p-4 space-y-2 text-sm leading-relaxed">
                    {section.rawLines.map((line, lIdx) => {
                      const parts = line.split(/(\[[^\]]+\])/g);
                      return (
                        <div key={lIdx} className="flex flex-wrap items-baseline gap-y-1">
                          {parts.map((part, pIdx) => {
                            if (part.startsWith('[') && part.endsWith(']')) {
                              const c = tx(part.slice(1, -1).trim());
                              return (
                                <button
                                  key={pIdx}
                                  type="button"
                                  onClick={() => handleChordClick(c)}
                                  className="mx-0.5 rounded bg-amber-500/18 px-1.5 py-0.5 text-xs font-bold wood-text hover:bg-amber-500/30 cursor-pointer"
                                >
                                  {c}
                                </button>
                              );
                            }
                            return (
                              <span key={pIdx} className="whitespace-pre-wrap">
                                {part}
                              </span>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 六线谱片段 */}
                {section.tab && (
                  <div className="overflow-x-auto rounded-xl bg-stone-900/95 text-amber-100/95 p-3.5 text-xs tab-font leading-relaxed">
                    <pre className="m-0">{section.tab}</pre>
                  </div>
                )}
              </section>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: 本曲乐理拆解 */}
      {activeTab === 'theory' && (
        <div className="space-y-5">
          <section className="rounded-2xl paper-card p-5 space-y-3">
            <h3 className="text-base font-bold wood-text">调性与和声总览</h3>
            <div className="rounded-xl paper-subtle px-3.5 py-2.5 text-sm font-medium">
              {song.theory.scaleSummary}
            </div>
            <p className="text-sm leading-relaxed muted-text">{song.theory.keyInsight}</p>
          </section>

          {/* 核心和声进行 */}
          {song.theory.progressions.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-base font-bold">核心和声进行（点击和弦即可试听）</h3>
              {song.theory.progressions.map((prog, idx) => (
                <div key={idx} className="rounded-2xl paper-card p-5 space-y-3">
                  <div className="font-bold text-sm">{prog.name}</div>
                  <div className="flex flex-wrap gap-2">
                    {prog.chords.map((c, cIdx) => {
                      const displayC = tx(c);
                      return (
                        <button
                          key={`${c}-${cIdx}`}
                          type="button"
                          onClick={() => handleChordClick(displayC)}
                          className="flex flex-col items-center rounded-xl paper-subtle px-3 py-2 hover:border-amber-500/70 transition-colors cursor-pointer"
                        >
                          <span className="text-sm font-bold wood-text">{displayC}</span>
                          <span className="text-[11px] muted-text">{prog.roman[cIdx] ?? ''}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs sm:text-sm muted-text leading-relaxed">{prog.explanation}</p>
                </div>
              ))}
            </section>
          )}

          {/* 特色色彩和弦 */}
          {song.theory.specialChords.length > 0 && (
            <section className="rounded-2xl paper-card p-5 space-y-3">
              <h3 className="text-base font-bold">关键色彩和弦拆解</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {song.theory.specialChords.map((sc, idx) => (
                  <div key={idx} className="rounded-xl paper-subtle p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold wood-text">{sc.chord}</span>
                      <span className="text-[11px] sage-text font-medium">{sc.role}</span>
                    </div>
                    <p className="text-xs muted-text leading-relaxed">{sc.tip}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 吉他 / 弹唱 / 钢琴三合一练琴建议 */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl paper-card p-5 space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-sm wood-text">
                <Guitar className="h-4 w-4" /> 吉他弹奏要点
              </div>
              <ul className="space-y-2 text-xs muted-text list-disc pl-4 leading-relaxed">
                {song.theory.guitarTips.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl paper-card p-5 space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-sm sage-text">
                <Mic2 className="h-4 w-4" /> 演唱与呼吸要点
              </div>
              <ul className="space-y-2 text-xs muted-text list-disc pl-4 leading-relaxed">
                {song.theory.vocalTips.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl paper-card p-5 space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-sm text-sky-600 dark:text-sky-400">
                <Piano className="h-4 w-4" /> 钢琴伴奏思路
              </div>
              <ul className="space-y-2 text-xs muted-text list-disc pl-4 leading-relaxed">
                {song.theory.pianoTips.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* 关联乐理文章 */}
          {song.theory.relatedTheoryIds.length > 0 && (
            <section className="rounded-2xl paper-subtle p-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold muted-text">延伸乐理阅读：</span>
              {song.theory.relatedTheoryIds.map((tid) => (
                <button
                  key={tid}
                  type="button"
                  onClick={() => onOpenTheory(tid)}
                  className="rounded-lg paper-card px-3 py-1 text-xs font-medium wood-text hover:border-amber-500 cursor-pointer"
                >
                  去乐理库查看 →
                </button>
              ))}
            </section>
          )}
        </div>
      )}

      {/* TAB 3: 我的练琴笔记 & 拍谱附件 */}
      {activeTab === 'notes' && (
        <div className="space-y-5">
          <section className="rounded-2xl paper-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold">当前练习速度与难点笔记</h3>
                <p className="text-xs muted-text">自动保存在本机浏览器，可在「上传与管理」中随时导出备份</p>
              </div>
              {record.lastPracticed && (
                <span className="text-xs muted-text">上次练琴：{record.lastPracticed}</span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 rounded-xl paper-subtle p-3.5 text-sm">
              <span className="font-medium">当前稳拍速度：</span>
              <input
                type="range"
                min={40}
                max={Math.max(160, song.bpm + 20)}
                value={record.currentBpm || song.bpm}
                onChange={(e) => onUpdateRecord({ ...record, currentBpm: Number(e.target.value) })}
                className="flex-1 min-w-[160px] accent-amber-700 dark:accent-amber-400 cursor-pointer"
              />
              <span className="font-bold tabular-nums wood-text">
                {record.currentBpm || song.bpm} / {song.bpm} BPM
              </span>
            </div>

            <textarea
              value={record.notes}
              onChange={(e) => onUpdateRecord({ ...record, notes: e.target.value })}
              rows={6}
              placeholder="记下你的练习心得：比如哪几个和弦转换容易卡壳、最舒服的变调夹品位、或者自己想改的扫弦节奏..."
              className="w-full rounded-xl paper-subtle p-3.5 text-sm outline-none focus:border-amber-600 dark:focus:border-amber-400"
            />
          </section>

          <section className="rounded-2xl paper-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold">附加自己拍的乐谱照片</h3>
                <p className="text-xs muted-text">上传后会自动显示在「看谱弹唱」页面中，方便对照纸质谱或截图练琴</p>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-800 dark:bg-amber-500 dark:text-stone-950 cursor-pointer"
              >
                <ImagePlus className="h-4 w-4" />
                拍照 / 选择图片
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleAttachPhoto}
                className="hidden"
              />
            </div>

            {images.length === 0 ? (
              <div className="rounded-xl border border-dashed paper-border p-6 text-center text-xs muted-text">
                还没有附加照片。点击右上角即可上传你拍的吉他谱或钢琴谱。
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {images.map((img) => {
                  const isAttached = record.attachedImageIds?.includes(img.id);
                  return (
                    <div key={img.id} className="rounded-xl paper-subtle p-2.5 space-y-2">
                      <img src={img.dataUrl} alt={img.name} className="w-full max-h-64 object-contain rounded-lg bg-black/5" />
                      <div className="flex items-center justify-between text-xs">
                        <span className="truncate muted-text">{img.name}</span>
                        {isAttached && (
                          <button
                            type="button"
                            onClick={() => handleRemoveAttachedImage(img.id)}
                            className="text-rose-600 dark:text-rose-400 hover:underline cursor-pointer shrink-0 ml-2"
                          >
                            移除
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
