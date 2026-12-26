import React, { useMemo, useState } from 'react';
import { BookOpen, Clock, Music, Sparkles } from 'lucide-react';
import type { Song, TheoryArticle } from '../types';
import { playChord } from '../lib/audio';
import { GuitarChordDiagram } from './GuitarChordDiagram';
import { PianoKeyboard } from './PianoKeyboard';

interface TheoryLibraryProps {
  articles: TheoryArticle[];
  songs: Song[];
  initialArticleId?: string | null;
  onOpenSong: (songId: string) => void;
}

const CATEGORIES = ['全部', '基础乐理', '和声进行', '吉他实战', '钢琴与弹唱'] as const;

export const TheoryLibrary: React.FC<TheoryLibraryProps> = ({
  articles,
  songs,
  initialArticleId,
  onOpenSong,
}) => {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('全部');
  const [selectedId, setSelectedId] = useState<string>(initialArticleId || articles[0]?.id || '');
  const [previewChord, setPreviewChord] = useState<string>('Cmaj7');

  const filtered = useMemo(() => {
    if (category === '全部') return articles;
    return articles.filter((a) => a.category === category);
  }, [articles, category]);

  const currentArticle = useMemo(() => {
    return articles.find((a) => a.id === selectedId) || filtered[0] || articles[0];
  }, [articles, filtered, selectedId]);

  const relatedSongs = useMemo(() => {
    if (!currentArticle) return [];
    return songs.filter((s) => currentArticle.relatedSongIds.includes(s.id));
  }, [currentArticle, songs]);

  const handleTryChord = (chord: string) => {
    setPreviewChord(chord);
    playChord(chord, 'strum');
  };

  return (
    <div className="space-y-6">
      {/* 顶部标题与分类 */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BookOpen className="h-6 w-6 wood-text" />
            实用乐理笔记
          </h1>
          <p className="text-xs sm:text-sm muted-text mt-1">
            结合吉他、弹唱与钢琴一起学，所有和弦示例都可以直接点击听声音、看指法与琴键。
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-amber-700 text-white dark:bg-amber-500 dark:text-stone-950'
                  : 'paper-card muted-text hover:text-amber-700 dark:hover:text-amber-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 左右分栏：目录 + 正文 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <aside className="lg:col-span-4 space-y-2.5">
          {filtered.map((art) => {
            const active = art.id === currentArticle?.id;
            return (
              <button
                key={art.id}
                type="button"
                onClick={() => setSelectedId(art.id)}
                className={`w-full rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-amber-600 bg-amber-50/80 dark:border-amber-400 dark:bg-amber-950/30 shadow-sm'
                    : 'paper-card hover:border-amber-500/60'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] muted-text mb-1">
                  <span className="font-medium wood-text">{art.category}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {art.readTime}
                  </span>
                </div>
                <div className="font-bold text-sm leading-snug">{art.title}</div>
                <p className="text-xs muted-text mt-1 line-clamp-2">{art.summary}</p>
              </button>
            );
          })}
        </aside>

        {currentArticle && (
          <article className="lg:col-span-8 space-y-5">
            <div className="rounded-3xl paper-card p-6 space-y-5">
              <div className="space-y-2 border-b paper-border pb-4">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-medium wood-text">
                    {currentArticle.category}
                  </span>
                  <span className="rounded-full paper-subtle px-2.5 py-0.5 muted-text">
                    {currentArticle.level}
                  </span>
                  <span className="muted-text">{currentArticle.readTime}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold">{currentArticle.title}</h2>
                <p className="text-sm muted-text">{currentArticle.subtitle}</p>
              </div>

              {currentArticle.sections.map((sec, idx) => (
                <div key={idx} className="space-y-3">
                  <h3 className="text-base font-bold wood-text">{sec.heading}</h3>
                  {sec.paragraphs.map((p, pIdx) => (
                    <p key={pIdx} className="text-sm leading-relaxed">
                      {p}
                    </p>
                  ))}

                  {sec.bullets && (
                    <ul className="space-y-1.5 rounded-xl paper-subtle p-4 text-xs sm:text-sm list-disc pl-8 leading-relaxed">
                      {sec.bullets.map((b, bIdx) => (
                        <li key={bIdx}>{b}</li>
                      ))}
                    </ul>
                  )}

                  {sec.chordExamples && sec.chordExamples.length > 0 && (
                    <div className="space-y-2.5 pt-1">
                      {sec.chordExamples.map((ex, eIdx) => (
                        <div key={eIdx} className="rounded-xl border paper-border p-3.5 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold">{ex.label}</span>
                            {ex.note && <span className="text-[11px] muted-text">{ex.note}</span>}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {ex.chords.map((c, cIdx) => (
                              <button
                                key={`${c}-${cIdx}`}
                                type="button"
                                onClick={() => handleTryChord(c)}
                                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                                  previewChord === c
                                    ? 'bg-amber-700 text-white dark:bg-amber-500 dark:text-stone-950'
                                    : 'paper-subtle wood-text hover:bg-amber-500/20'
                                }`}
                              >
                                {c}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* 关联曲目 */}
              {relatedSongs.length > 0 && (
                <div className="border-t paper-border pt-4 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold muted-text">
                    <Music className="h-3.5 w-3.5 wood-text" />
                    在你的曲库中实战练习：
                  </span>
                  {relatedSongs.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onOpenSong(s.id)}
                      className="rounded-xl paper-subtle px-3 py-1 text-xs font-semibold wood-text hover:border-amber-500 cursor-pointer"
                    >
                      《{s.title}》({s.artist}) →
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 底部实时互动和弦演示台 */}
            <div className="rounded-2xl paper-card p-5 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold sage-text">
                <Sparkles className="h-3.5 w-3.5" />
                实时和弦对照（吉他指法 + 钢琴键盘）
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-5">
                <div className="shrink-0">
                  <GuitarChordDiagram chord={previewChord} size="md" active />
                </div>
                <div className="flex-1 w-full">
                  <PianoKeyboard chord={previewChord} startOctave={4} octaves={2} compact />
                </div>
              </div>
            </div>
          </article>
        )}
      </div>
    </div>
  );
};
