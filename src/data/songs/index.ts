import type { Song } from '../../types';
import { aiAiAiSong } from './ai-ai-ai';
import { jiFenZhiJiSong } from './ji-fen-zhi-ji';
import { erShiErSong } from './er-shi-er';

/** 仓库内置曲谱列表（以后发给我新歌，我就在这里新增文件并注册） */
export const BUILT_IN_SONGS: Song[] = [
  aiAiAiSong,
  jiFenZhiJiSong,
  erShiErSong,
];
