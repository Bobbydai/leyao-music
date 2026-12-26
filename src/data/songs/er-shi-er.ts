import type { Song } from '../../types';

export const erShiErSong: Song = {
  id: 'er-shi-er',
  title: '二十二',
  artist: '陶喆',
  album: '黑色柳丁',
  year: 2002,
  originalKey: 'F',
  playKey: 'C',
  capo: 5,
  bpm: 92,
  timeSignature: '4/4',
  difficulty: '进阶',
  instruments: ['guitar', 'vocal', 'piano'],
  tags: ['R&B', '拍弦律动', '陶喆', '七和弦', '青春回忆'],
  summary: '原调 F 大调，最常用 C 调指法 + Capo 5 弹唱（避开连续低把位横按，同时 5 品清脆的木吉他音色非常贴合原曲）。重点在于右手清脆的抓弦+拍弦律动和七和弦色彩。',
  strummingPattern: '抓弦 + 拍弦律动：抓  x  抓-抓  x（92 BPM，干净利落不拖泥带水）',
  pickingPattern: '类似木吉他 unplugged 风格：拇指低音与三指同时拨响，第2、4拍右手轻拍琴弦制音',
  sections: [
    {
      id: 'intro',
      label: '前奏 Intro',
      subtitle: '标志性木吉他律动，轻松洒脱的 R&B 摇摆',
      rhythmHint: 'Capo 5 音色清亮，注意制音干脆',
      measures: [
        { chords: ['Cmaj7'], cue: '招牌前奏起手' },
        { chords: ['Am7'], cue: '轻快拍弦衔接' },
        { chords: ['Dm7'], cue: '二级小七' },
        { chords: ['G7sus4', 'G7'], cue: '回主前小停顿' },
      ],
      tab: `e|---0-------x---0---|---0-------x---0---|---1-------x---1---|---1-------x---1---|
B|---0---0---x---0---|---1---1---x---1---|---1---1---x---1---|---1---1---x---0---|
G|---0---0---x---0---|---0---0---x---0---|---2---2---x---2---|---0---0---x---0---|
D|---2-------x-------|---2-------x-------|---0-------x-------|---0-------x-------|
A|---3-------x-------|---0-------x-------|-------------------|-------------------|
E|-------------------|-------------------|-------------------|---3-------x-------|
     Cmaj7               Am7                 Dm7                 G7sus4      G7`,
    },
    {
      id: 'verse',
      label: '主歌 Verse',
      subtitle: '1-6-2-5 经典循环中穿插柔和色彩变化',
      rhythmHint: '人声切分与吉他反拍互相咬合',
      measures: [
        { chords: ['Cmaj7'], cue: '主歌开唱' },
        { chords: ['Am7'], cue: '温暖推进' },
        { chords: ['Dm7'], cue: '叙述过渡' },
        { chords: ['G7'], cue: '小节收束' },
        { chords: ['Em7'], cue: '三级代主，听感上扬' },
        { chords: ['Am7'], cue: '回到六级' },
        { chords: ['Dm7'], cue: '进入预副歌准备' },
        { chords: ['G7sus4', 'G7'], cue: '推进情绪' },
      ],
    },
    {
      id: 'chorus',
      label: '副歌 Chorus',
      subtitle: '开阔明亮的副歌和声，穿插 Fm7 与降七级色彩',
      rhythmHint: '右手力度稍加强，可用“扫+切”增强副歌律动',
      measures: [
        { chords: ['Fmaj7'], cue: '副歌四级大七起唱' },
        { chords: ['G7'], cue: '属七推进' },
        { chords: ['Em7'], cue: '三级承接' },
        { chords: ['Am7'], cue: '六级落点' },
        { chords: ['Dm7'], cue: '二级推进' },
        { chords: ['G7'], cue: '属七牵引' },
        { chords: ['Cmaj7'], cue: '回到主和弦' },
        { chords: ['Gm7', 'C7'], cue: '准备进入下一轮副歌' },
      ],
    },
    {
      id: 'bridge',
      label: '桥段 Bridge',
      subtitle: '降七级 Bbmaj7 与四级小七 Fm7 带来回忆感转折',
      rhythmHint: '可改为柔和柱式扫弦，拉宽空间感',
      measures: [
        { chords: ['Bbmaj7'], cue: '降七级大七（惊喜色彩）' },
        { chords: ['Am7'], cue: '半音下行回六级' },
        { chords: ['Dm7'], cue: '温和过渡' },
        { chords: ['Fm7', 'G7sus4'], cue: '小调借用收束回副歌' },
      ],
    },
  ],
  theory: {
    scaleSummary: 'C 大调指法（实际音高 F 大调）：C - D - E - F - G - A - B',
    keyInsight: '《二十二》和《爱爱爱》一样大量使用七和弦，但它的主歌核心是极简的 1-6-2-5（Cmaj7-Am7-Dm7-G7），重点靠“右手拍弦律动 + 人声切分 + 桥段降七级 Bbmaj7”出彩。',
    progressions: [
      {
        name: '主歌基石：1-6-2-5（Doo-wop / R&B 经典）',
        chords: ['Cmaj7', 'Am7', 'Dm7', 'G7'],
        roman: ['Imaj7', 'vim7', 'iim7', 'V7'],
        explanation: '最经典也最好上手的循环进行。换成七和弦之后，从民谣感立刻切换成松弛的都市 R&B 氛围。',
      },
      {
        name: '桥段亮点：降七级 Bbmaj7 与 Fm7 借用',
        chords: ['Bbmaj7', 'Am7', 'Dm7', 'Fm7', 'G7sus4'],
        roman: ['bVIImaj7', 'vim7', 'iim7', 'ivm7', 'V7sus4'],
        explanation: 'bVIImaj7 是 C 调之外借用的和弦（来自 C Mixolydian / 同主音小调色彩），能瞬间营造“回忆泛黄”的画面感。',
      },
    ],
    specialChords: [
      {
        chord: 'Cmaj7',
        role: '主和弦大七',
        tip: '普通 C 和弦抬起食指就是 Cmaj7，干净通透，非常适合 Capo 5 的高把位清脆音色。',
      },
      {
        chord: 'Bbmaj7',
        role: '降七级大七借用和弦',
        tip: '桥段点睛和弦，钢琴上按 Bb-D-F-A 非常好听。',
      },
      {
        chord: 'Fm7',
        role: '四级小七借用',
        tip: '比 Fm 三和弦更柔和，接 G7sus4 回主和弦极具 R&B 质感。',
      },
    ],
    guitarTips: [
      'Capo 夹 5 品时品格变窄，手指按 Dm7、Fmaj7 会很轻松；如果觉得 5 品声音太尖，可尝试夹 3 品（Eb 调）或直接原调 F 指法练习。',
      '拍弦（x）动作要小而轻，不要砸出刺耳打品声，目标是发出类似小军鼓 rimshot 的短促节奏声。',
    ],
    vocalTips: [
      '陶喆的唱腔注重律动与语气感，句尾可以带一点轻微的转音，但切忌抢拍，先把 92 BPM 的稳拍踩准。',
      '主歌放松、副歌稍微打开声区；如果 Capo 5（F 调）偏高，可降到 Capo 3 唱 Eb 调。',
    ],
    pianoTips: [
      '用带有轻微颤音的电钢音色（Rhodes）弹奏 Cmaj7-Am7-Dm7-G7 极有味道。',
      '左手根音可以加入八分音符切分（咚 - 咚哒），和右手第 2、4 拍的柱式和弦形成互动。',
    ],
    relatedTheoryIds: ['seventh-chords', 'guitar-rnb-groove', 'capo-and-transpose', 'piano-comping-basics'],
  },
  source: 'builtin',
};
