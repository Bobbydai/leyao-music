import type { Song } from '../../types';

export const aiAiAiSong: Song = {
  id: 'ai-ai-ai',
  title: '爱爱爱',
  artist: '方大同',
  album: '爱爱爱 This Love',
  year: 2006,
  originalKey: 'A',
  playKey: 'G',
  capo: 2,
  bpm: 96,
  timeSignature: '4/4',
  difficulty: '进阶',
  instruments: ['guitar', 'vocal', 'piano'],
  tags: ['R&B', 'Neo-Soul', '七和弦', '切分律动', '方大同'],
  summary: '原调 A 大调，推荐使用 G 调指法 + Capo 2 弹唱。全曲大量运用 maj7 / m7 / add9 和弦与轻快切分拍，是学习 R&B 和声走向与右手闷音律动的绝佳曲目。',
  strummingPattern: '↓  ↓↑  ×↑  ↓↑（第2、4拍轻拍弦/切音，带一点 Swing 摇摆感）',
  pickingPattern: '拇指拨低音 + 食中无名指同时勾弦，第2、4拍右手掌轻叩琴弦制造反拍律动',
  sections: [
    {
      id: 'intro',
      label: '前奏 Intro',
      subtitle: '轻快 R&B 律动铺底，突出 Maj7 与 m7 的温暖色彩',
      rhythmHint: '每小节 4 拍，反拍轻切音',
      measures: [
        { chords: ['Gmaj7'], cue: '前奏进入' },
        { chords: ['Em7'], cue: '轻拍反拍' },
        { chords: ['Cmaj7'], cue: '顺滑推进' },
        { chords: ['Am7', 'D7sus4'], cue: '挂留回属' },
      ],
      tab: `e|---2---2---x---2---|---0---0---x---0---|---0---0---x---0---|---0---0---x---3---|
B|---0---0---x---0---|---3---3---x---3---|---0---0---x---0---|---1---1---x---1---|
G|---0---0---x---0---|---0---0---x---0---|---0---0---x---0---|---0---0---x---2---|
D|---0-------x-------|---2-------x-------|---2-------x-------|---2-------x---0---|
A|-------------------|---2-------x-------|---3-------x-------|---0-------x-------|
E|---3-------x-------|---0-------x-------|-------------------|-------------------|
     Gmaj7               Em7                 Cmaj7               Am7         D7sus4`,
    },
    {
      id: 'verse',
      label: '主歌 Verse',
      subtitle: '叙事感弹唱，低音顺阶下行 + 七和弦交替',
      rhythmHint: '右手以抓弦+拍弦为主，给声音留出呼吸空间',
      measures: [
        { chords: ['Gadd9'], cue: '主歌起句（弱起切入）' },
        { chords: ['Bm7'], cue: '三级小七柔和过渡' },
        { chords: ['Cmaj7'], cue: '大七和弦打开色彩' },
        { chords: ['Am7', 'D7'], cue: '二五回主' },
        { chords: ['Gmaj7', 'D/F#'], cue: '低音 G → F# 下行' },
        { chords: ['Em7', 'Am7'], cue: '六级接二级' },
        { chords: ['Cmaj7'], cue: '情绪蓄力' },
        { chords: ['D7sus4', 'D7'], cue: '进入副歌前推进' },
      ],
    },
    {
      id: 'chorus',
      label: '副歌 Chorus',
      subtitle: '经典 4-5-3-6-2-5-1 流行/R&B 黄金循环',
      rhythmHint: '可切换轻快扫弦 + 第2/4拍制音，副歌更有弹性',
      measures: [
        { chords: ['Cmaj7'], cue: '副歌起唱（4级）' },
        { chords: ['D7'], cue: '推进（5级）' },
        { chords: ['Bm7'], cue: '柔和承接（3级）' },
        { chords: ['Em7'], cue: '落点（6级）' },
        { chords: ['Am7'], cue: '温暖推进（2级）' },
        { chords: ['D7'], cue: '属七解决（5级）' },
        { chords: ['Gmaj7'], cue: '回到主和弦（1级）' },
        { chords: ['Dm7', 'G7'], cue: '离调 II-V 再次回到 4 级' },
      ],
    },
    {
      id: 'bridge',
      label: '桥段 Bridge',
      subtitle: '加入半减七与离调属七，制造爵士感张力',
      rhythmHint: '可放慢或改为柱式长音，凸显和声变化',
      measures: [
        { chords: ['Fmaj7'], cue: '降七级大七色彩借用' },
        { chords: ['Em7'], cue: '平稳下行' },
        { chords: ['Bm7b5', 'E7'], cue: '指向 Am 的小调 II-V' },
        { chords: ['Am7'], cue: '落到二级小七' },
        { chords: ['Cmaj7'], cue: '推回副歌准备' },
        { chords: ['D7sus4', 'D7'], cue: '渐强回副歌' },
      ],
    },
  ],
  theory: {
    scaleSummary: 'G 大调指法（实际音高 A 大调）：G - A - B - C - D - E - F#',
    keyInsight: '整首歌几乎把所有基础三和弦都“升级”成了七和弦（Gmaj7、Bm7、Cmaj7、Em7、Am7），这正是方大同 Neo-Soul 风格丝滑、不生硬的核心秘诀。',
    progressions: [
      {
        name: '副歌核心：4-5-3-6-2-5-1 黄金进行',
        chords: ['Cmaj7', 'D7', 'Bm7', 'Em7', 'Am7', 'D7', 'Gmaj7'],
        roman: ['IVmaj7', 'V7', 'iiim7', 'vim7', 'iim7', 'V7', 'Imaj7'],
        explanation: '华语流行与 R&B 最百搭的和声循环之一。全部使用七和弦后，相邻和弦之间有大量共同音，声部连接极其顺滑。',
      },
      {
        name: '副歌衔接：离调 II-V 指向四级',
        chords: ['Dm7', 'G7', 'Cmaj7'],
        roman: ['ii/IV', 'V7/IV', 'IVmaj7'],
        explanation: '在第二遍副歌前短暂把 Cmaj7 当作“临时主和弦”，用 C 调的 II-V（Dm7 → G7）把听觉自然牵引到下一段副歌起点。',
      },
      {
        name: '桥段张力：小调 II-V 解决到 Am7',
        chords: ['Bm7b5', 'E7', 'Am7'],
        roman: ['iiø/ii', 'V7/ii', 'iim7'],
        explanation: 'Bm7b5（半减七）配 E7（离调属七）带来非常典型的爵士 R&B 忧郁与释放感。',
      },
    ],
    specialChords: [
      {
        chord: 'Gmaj7',
        role: '主和弦大七（Imaj7）',
        tip: '吉他只需按 6 弦 3 品 + 1 弦 2 品，比普通 G 和弦更松弛温柔。',
      },
      {
        chord: 'D7sus4',
        role: '属七挂四和弦',
        tip: '保留 4 音 G 制造悬浮感，再解决到 D7 的 3 音 F#，推动感很强。',
      },
      {
        chord: 'Bm7b5',
        role: '半减七和弦（过渡桥段）',
        tip: '构成音 B-D-F-A，作为 E7 前的准备和弦非常高级，钢琴上按起来很顺手。',
      },
    ],
    guitarTips: [
      '初学者如果 Bm7 横按吃力，可先用简化按法（不弹 1 弦），等手指力量上来再全横按。',
      '右手不要死板地全扫到底，第 2、4 拍加上轻微拍弦（x）立刻就有 R&B 律动。',
      '想唱低一点可以把变调夹拿掉（直接 G 调）或夹 1 品（Ab 调），随时用上方移调功能核对。',
    ],
    vocalTips: [
      '方大同的唱法偏向气声与轻机能，副歌不要硬喊，保持口腔松弛和句尾微微滑音。',
      '注意很多乐句是“反拍/弱起”进唱，建议先开节拍器 85 BPM 边拍手边找进唱点。',
    ],
    pianoTips: [
      '左手弹根音（八度或单音），右手采用“无根音七和弦”或紧邻转位（例如 Gmaj7 右手弹 B-D-F#），声部几乎不动，听感非常像 Rhodes 电钢。',
      '右手可以在第 2、4 拍做短促的切分柱式伴奏，模拟吉他反拍切音。',
    ],
    relatedTheoryIds: ['seventh-chords', 'pop-rnb-progressions', 'guitar-rnb-groove'],
  },
  source: 'builtin',
};
