export type InstrumentTag = 'guitar' | 'vocal' | 'piano';

export type PracticeStatus = 'learning' | 'polishing' | 'mastered';

export type DifficultyLevel = '入门' | '进阶' | '挑战';

export interface MeasureItem {
  /** 该小节内的和弦列表（1个表示占满一小节，2个表示各占两拍，以此类推） */
  chords: string[];
  /** 对应的歌词切入提示或节奏备注（简洁 Cue，方便跟唱定位） */
  cue?: string;
}

export interface SongSection {
  id: string;
  label: string; // 如 "前奏 Intro"、"主歌 Verse 1"、"副歌 Chorus"
  subtitle?: string;
  rhythmHint?: string; // 本段节奏或织体提示
  /** 小节网格，每行通常排 4 小节 */
  measures: MeasureItem[];
  /** 可选吉他六线谱片段（ASCII TAB） */
  tab?: string;
  /** 可选自由行内和弦谱（用于用户自定义文本谱） */
  rawLines?: string[];
}

export interface ProgressionHighlight {
  name: string;
  chords: string[];
  roman: string[];
  explanation: string;
}

export interface SongTheoryAnalysis {
  scaleSummary: string;
  keyInsight: string;
  progressions: ProgressionHighlight[];
  specialChords: {
    chord: string;
    role: string;
    tip: string;
  }[];
  guitarTips: string[];
  vocalTips: string[];
  pianoTips: string[];
  relatedTheoryIds: string[];
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  album?: string;
  year?: number;
  /** 原曲调性，如 "A"、"Db"、"F" */
  originalKey: string;
  /** 曲谱默认采用的吉他指法调，如 "G"、"C" */
  playKey: string;
  /** 默认变调夹品位 */
  capo: number;
  bpm: number;
  timeSignature: '4/4' | '3/4' | '6/8';
  difficulty: DifficultyLevel;
  instruments: InstrumentTag[];
  tags: string[];
  summary: string;
  strummingPattern: string;
  pickingPattern?: string;
  sections: SongSection[];
  theory: SongTheoryAnalysis;
  /** 区分仓库内置曲目与用户本地创建的曲目 */
  source?: 'builtin' | 'custom';
  /** 本地上传的谱图 ID（存在 IndexedDB 中） */
  imageIds?: string[];
  createdAt?: string;
}

export interface PracticeRecord {
  songId: string;
  status: PracticeStatus;
  currentBpm: number;
  notes: string;
  practiceCount: number;
  lastPracticed?: string;
  /** 用户在看谱页额外附加的个人谱图 ID 列表 */
  attachedImageIds?: string[];
}

export interface TheoryArticle {
  id: string;
  category: '基础乐理' | '和声进行' | '吉他实战' | '钢琴与弹唱';
  title: string;
  subtitle: string;
  level: DifficultyLevel;
  readTime: string;
  summary: string;
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
    /** 可点击试听与高亮的和弦示例 */
    chordExamples?: {
      label: string;
      chords: string[];
      note?: string;
    }[];
  }[];
  relatedSongIds: string[];
}

export interface ChordVoicing {
  /** 6弦到1弦的品位：-1 表示不弹(X)，0 表示空弦(O)，>0 表示品位 */
  frets: [number, number, number, number, number, number];
  /** 可选手指编号（1食指 2中指 3无名指 4小指） */
  fingers?: [number, number, number, number, number, number];
  /** 起始品位（默认 1） */
  baseFret?: number;
  /** 可选大横按信息 */
  barre?: {
    fret: number;
    fromString: number; // 1-6 (6为最粗弦)
    toString: number;
  };
  label?: string;
}
