import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Flame,
  Guitar,
  Image as ImageIcon,
  Mic2,
  Music,
  Piano,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import type { InstrumentTag, PracticeRecord, PracticeStatus, Song } from '../types';
import { getSoundingKey } from '../lib/music';

interface SongShelfProps {
  songs: Song[];
  practiceMap: Record<string, PracticeRecord>;
  onSelectSong: (songId: string) => void;
  onGoUpload: () => void;
  onGoTheory: () => void;
}

const STATUS_META: Record<PracticeStatus, { label: string; badgeClass: string }> = {
  learning: {
    label: '在学',
    badgeClass: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
  },
  polishing: {
    label: '巩固中',
    badgeClass: 'bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-500/30',
  },
  mastered: {
    label: '已掌握',
    badgeClass: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30',
  },
};

export const SongShelf: React.FC<SongShelfProps> = ({
  songs,
  practiceMap,
  onSelectSong,
  onGoUpload,
  onGoTheory,
}) => {
  const [query, setQuery] = useState('');
  const [instrumentFilter, setInstrumentFilter] = useState<'all' | InstrumentTag>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | PracticeStatus>('all');

  const stats = useMemo(() => {
    let mastered = 0;
    let totalChecks = 0;
    songs.forEach((s) => {
      const rec = practiceMap[s.id];
      if (rec?.status === 'mastered') mastered += 1;
      totalChecks += rec?.practiceCount ?? 0;
    });
    return { total: songs.length, mastered, totalChecks };
  }, [songs, practiceMap]);

  const filteredSongs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return songs.filter((song) => {
      const recStatus: PracticeStatus = practiceMap[song.id]?.status ?? 'learning';
      if (instrumentFilter !== 'all' && !song.instruments.includes(instrumentFilter)) return false;
      if (statusFilter !== 'all' && recStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        song.title.toLowerCase().includes(q) ||
        song.artist.toLowerCase().includes(q) ||
        song.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [songs, practiceMap, query, instrumentFilter, statusFilter]);

  return (
    <div className="space-y-6">
      {/* 顶部欢迎与练琴统计 */}
      <section className="rounded-3xl paper-card p-6 sm:p-7 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/12 px-3 py-1 text-xs font-medium wood-text">
              <Sparkles className="h-3.5 w-3.5" />
              个人吉他 · 弹唱 · 钢琴练琴本
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              乐尧的音乐小屋
            </h1>
            <p className="text-sm muted-text leading-relaxed">
              随时打开看谱、一键移调夹变调夹、边听钢琴和弦边学乐理。平时有新歌或拍了谱子，既可以直接在这里上传保存，也可以发给我整理入库。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onGoUpload}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              上传谱图 / 新建曲谱
            </button>
            <button
              type="button"
              onClick={onGoTheory}
              className="inline-flex items-center gap-1.5 rounded-xl border paper-border px-4 py-2.5 text-sm font-medium hover:border-amber-500/70 transition-colors cursor-pointer"
            >
              <BookOpen className="h-4 w-4 wood-text" />
              看乐理笔记
            </button>
          </div>
        </div>

        {/* 简洁数据条 */}
        <div className="mt-6 grid grid-cols-3 gap-3 border-t paper-border pt-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl paper-subtle">
              <Music className="h-4 w-4 wood-text" />
            </div>
            <div>
              <div className="text-lg font-bold tabular-nums leading-tight">{stats.total}</div>
              <div className="text-xs muted-text">曲库总数</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl paper-subtle">
              <CheckCircle2 className="h-4 w-4 sage-text" />
            </div>
            <div>
              <div className="text-lg font-bold tabular-nums leading-tight">{stats.mastered}</div>
              <div className="text-xs muted-text">已掌握</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl paper-subtle">
              <Flame className="h-4 w-4 text-rose-500" />
            </div>
            <div>
              <div className="text-lg font-bold tabular-nums leading-tight">{stats.totalChecks}</div>
              <div className="text-xs muted-text">累计练琴打卡</div>
            </div>
          </div>
        </div>
      </section>

      {/* 搜索与筛选 */}
      <section className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 muted-text" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索歌名、歌手、风格（如 R&B、七和弦）..."
            className="w-full rounded-xl paper-card pl-10 pr-4 py-2 text-sm outline-none focus:border-amber-600 dark:focus:border-amber-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl paper-card p-1 text-xs">
            {(
              [
                ['all', '全部乐器'],
                ['guitar', '吉他'],
                ['vocal', '弹唱'],
                ['piano', '钢琴'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setInstrumentFilter(val)}
                className={`rounded-lg px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                  instrumentFilter === val
                    ? 'bg-amber-700 text-white dark:bg-amber-500 dark:text-stone-950'
                    : 'muted-text hover:text-amber-700 dark:hover:text-amber-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex rounded-xl paper-card p-1 text-xs">
            {(
              [
                ['all', '全部状态'],
                ['learning', '在学'],
                ['polishing', '巩固中'],
                ['mastered', '已掌握'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setStatusFilter(val)}
                className={`rounded-lg px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                  statusFilter === val
                    ? 'bg-emerald-700 text-white dark:bg-emerald-500 dark:text-stone-950'
                    : 'muted-text hover:text-emerald-700 dark:hover:text-emerald-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 曲谱卡片网格 */}
      {filteredSongs.length === 0 ? (
        <div className="rounded-2xl paper-card p-10 text-center space-y-3">
          <p className="text-sm muted-text">没有找到符合条件的曲谱</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setInstrumentFilter('all');
              setStatusFilter('all');
            }}
            className="text-xs font-medium wood-text underline cursor-pointer"
          >
            重置筛选条件
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSongs.map((song) => {
            const rec = practiceMap[song.id];
            const status: PracticeStatus = rec?.status ?? 'learning';
            const statusInfo = STATUS_META[status];
            const soundingKey = getSoundingKey(song.playKey, song.capo);
            const hasImages = (song.imageIds?.length ?? 0) > 0 || (rec?.attachedImageIds?.length ?? 0) > 0;

            return (
              <button
                key={song.id}
                type="button"
                onClick={() => onSelectSong(song.id)}
                className="group flex flex-col justify-between rounded-2xl paper-card p-5 text-left transition-all hover:-translate-y-0.5 hover:border-amber-600/60 dark:hover:border-amber-400/60 hover:shadow-md cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-bold group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
                        《{song.title}》
                      </h2>
                      <p className="text-xs muted-text mt-0.5">
                        {song.artist}
                        {song.year ? ` · ${song.year}` : ''}
                        {song.source === 'custom' ? ' · 我的上传' : ''}
                      </p>
                    </div>
                    <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusInfo.badgeClass}`}>
                      {statusInfo.label}
                    </span>
                  </div>

                  {/* 调性 & BPM 速览 */}
                  <div className="mt-3.5 flex flex-wrap gap-1.5 text-[11px]">
                    <span className="rounded-lg paper-subtle px-2 py-0.5 font-medium">
                      指法 {song.playKey} 调
                    </span>
                    {song.capo > 0 && (
                      <span className="rounded-lg paper-subtle px-2 py-0.5 font-medium wood-text">
                        Capo {song.capo}（{soundingKey} 调）
                      </span>
                    )}
                    <span className="rounded-lg paper-subtle px-2 py-0.5 tabular-nums">
                      {song.bpm} BPM
                    </span>
                    <span className="rounded-lg paper-subtle px-2 py-0.5">
                      {song.difficulty}
                    </span>
                  </div>

                  <p className="mt-3 text-xs muted-text line-clamp-2 leading-relaxed">
                    {song.summary}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t paper-border pt-3 text-xs muted-text">
                  <div className="flex items-center gap-2">
                    {song.instruments.includes('guitar') && <Guitar className="h-3.5 w-3.5 wood-text" />}
                    {song.instruments.includes('vocal') && <Mic2 className="h-3.5 w-3.5 sage-text" />}
                    {song.instruments.includes('piano') && <Piano className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />}
                    {hasImages && (
                      <span className="inline-flex items-center gap-0.5 text-[11px] wood-text">
                        <ImageIcon className="h-3 w-3" />含谱图
                      </span>
                    )}
                  </div>
                  <span className="text-[11px]">
                    {rec?.practiceCount ? `已练 ${rec.practiceCount} 次` : '点击开始练琴 →'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
