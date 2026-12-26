import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Moon,
  Music,
  Sun,
  Upload,
  Wrench,
} from 'lucide-react';
import { BUILT_IN_SONGS } from './data/songs';
import { THEORY_ARTICLES } from './data/theory';
import type { PracticeRecord, Song } from './types';
import {
  loadCustomSongs,
  loadPracticeRecords,
  loadTheme,
  saveCustomSongs,
  savePracticeRecords,
  saveTheme,
} from './lib/storage';
import { SongShelf } from './components/SongShelf';
import { SongViewer } from './components/SongViewer';
import { TheoryLibrary } from './components/TheoryLibrary';
import { PracticeToolsView } from './components/PracticeToolsView';
import { UploadNotebookView } from './components/UploadNotebookView';

type NavTab = 'songs' | 'theory' | 'tools' | 'upload';

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [activeNav, setActiveNav] = useState<NavTab>('songs');
  const [selectedSongId, setSelectedSongId] = useState<string | null>(null);
  const [selectedTheoryId, setSelectedTheoryId] = useState<string | null>(null);

  const [customSongs, setCustomSongs] = useState<Song[]>(() => loadCustomSongs());
  const [practiceMap, setPracticeMap] = useState<Record<string, PracticeRecord>>(() =>
    loadPracticeRecords()
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  const allSongs = useMemo(() => [...BUILT_IN_SONGS, ...customSongs], [customSongs]);

  const selectedSong = useMemo(
    () => (selectedSongId ? allSongs.find((s) => s.id === selectedSongId) ?? null : null),
    [allSongs, selectedSongId]
  );

  const getPracticeRecord = (song: Song): PracticeRecord => {
    return (
      practiceMap[song.id] ?? {
        songId: song.id,
        status: 'learning',
        currentBpm: song.bpm,
        notes: '',
        practiceCount: 0,
      }
    );
  };

  const handleUpdateRecord = (next: PracticeRecord) => {
    setPracticeMap((prev) => {
      const updated = { ...prev, [next.songId]: next };
      savePracticeRecords(updated);
      return updated;
    });
  };

  const handleCreateCustomSong = (song: Song) => {
    setCustomSongs((prev) => {
      const updated = [song, ...prev];
      saveCustomSongs(updated);
      return updated;
    });
    setSelectedSongId(song.id);
    setActiveNav('songs');
  };

  const handleDeleteCustomSong = (songId: string) => {
    setCustomSongs((prev) => {
      const updated = prev.filter((s) => s.id !== songId);
      saveCustomSongs(updated);
      return updated;
    });
    setSelectedSongId(null);
  };

  const handleDataImported = () => {
    setCustomSongs(loadCustomSongs());
    setPracticeMap(loadPracticeRecords());
  };

  const handleOpenSong = (songId: string) => {
    setSelectedSongId(songId);
    setActiveNav('songs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenTheory = (theoryId: string) => {
    setSelectedTheoryId(theoryId);
    setSelectedSongId(null);
    setActiveNav('theory');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: { id: NavTab; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'songs', label: '曲谱书架', Icon: Music },
    { id: 'theory', label: '乐理笔记', Icon: BookOpen },
    { id: 'tools', label: '练琴工具', Icon: Wrench },
    { id: 'upload', label: '拍谱上传', Icon: Upload },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-30 border-b paper-border backdrop-blur-md bg-[#FAF6F0]/90 dark:bg-[#171411]/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => {
              setSelectedSongId(null);
              setActiveNav('songs');
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-700 text-white dark:bg-amber-500 dark:text-stone-950 shadow-sm">
              <Music className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm sm:text-base font-bold leading-tight">乐尧的音乐小屋</div>
              <div className="text-[11px] muted-text hidden sm:block">Guitar · Vocal · Piano</div>
            </div>
          </button>

          <nav className="flex items-center gap-1 sm:gap-1.5">
            {navItems.map(({ id, label, Icon }) => {
              const isActive = activeNav === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setActiveNav(id);
                    if (id !== 'songs') setSelectedSongId(null);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-amber-700 text-white dark:bg-amber-500 dark:text-stone-950'
                      : 'muted-text hover:bg-amber-500/10 hover:text-amber-700 dark:hover:text-amber-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              className="ml-1 rounded-xl border paper-border p-2 muted-text hover:border-amber-500/70 hover:text-amber-700 dark:hover:text-amber-300 transition-colors cursor-pointer"
              title={theme === 'light' ? '切换到夜间护眼模式' : '切换到暖纸日间模式'}
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </nav>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        {activeNav === 'songs' && selectedSong ? (
          <SongViewer
            song={selectedSong}
            record={getPracticeRecord(selectedSong)}
            onUpdateRecord={handleUpdateRecord}
            onBack={() => setSelectedSongId(null)}
            onOpenTheory={handleOpenTheory}
            onDeleteCustomSong={handleDeleteCustomSong}
          />
        ) : activeNav === 'songs' ? (
          <SongShelf
            songs={allSongs}
            practiceMap={practiceMap}
            onSelectSong={handleOpenSong}
            onGoUpload={() => setActiveNav('upload')}
            onGoTheory={() => setActiveNav('theory')}
          />
        ) : activeNav === 'theory' ? (
          <TheoryLibrary
            articles={THEORY_ARTICLES}
            songs={allSongs}
            initialArticleId={selectedTheoryId}
            onOpenSong={handleOpenSong}
          />
        ) : activeNav === 'tools' ? (
          <PracticeToolsView />
        ) : (
          <UploadNotebookView
            onCreateSong={handleCreateCustomSong}
            onDataImported={handleDataImported}
          />
        )}
      </main>

      {/* 简洁页脚 */}
      <footer className="border-t paper-border py-5 text-center text-xs muted-text">
        乐尧的音乐小屋 · 纯前端个人练琴本（GitHub Pages 托管 · 支持本地存谱与 JSON 备份）
      </footer>
    </div>
  );
};

export default App;
