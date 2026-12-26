import type { Song } from '../../types';

export const jiFenZhiJiSong: Song = {
  id: 'ji-fen-zhi-ji',
  title: '几分之几',
  artist: '卢广仲',
  album: '花甲大人转男孩 电影主题曲',
  year: 2018,
  originalKey: 'Db',
  playKey: 'C',
  capo: 1,
  bpm: 76,
  timeSignature: '4/4',
  difficulty: '入门',
  instruments: ['guitar', 'vocal', 'piano'],
  tags: ['民谣弹唱', '顺阶低音', '四级小和弦', '卢广仲'],
  summary: '原调 Db 大调，采用 C 调指法 + Capo 1 是最顺手、最接近原曲温暖质感的配置。主歌有流畅的顺阶下行低音，副歌则藏着堪称教科书级的离调与 Fm 借用和弦。',
  strummingPattern: '主歌用轻柔分解（T-3-2-3-1-3-2-3）；副歌转舒缓扫弦：↓  ↓  ↓↑  ↑↓↑',
  pickingPattern: '右手拇指负责 4/5/6 弦根音走向，食中无名指柔和拨响 3/2/1 弦',
  sections: [
    {
      id: 'intro',
      label: '前奏 Intro',
      subtitle: '清澈民谣分解，顺阶低音娓娓道来',
      rhythmHint: '76 BPM 舒缓分解，注意每小节根音清晰连贯',
      measures: [
        { chords: ['C'], cue: '温暖开场' },
        { chords: ['G/B'], cue: '低音从 C 滑到 B' },
        { chords: ['Am7'], cue: '低音落到 A' },
        { chords: ['Fmaj7', 'G7sus4'], cue: '柔和停顿引入主歌' },
      ],
      tab: `e|-------0-------|-------3-------|-------0-------|-------0-------|
B|-----1---1-----|-----3---3-----|-----1---1-----|-----1---1-----|
G|---0-------0---|---0-------0---|---0-------0---|---2-------2---|
D|---------------|---------------|---------------|---3-----------|
A|---3-----------|---2-----------|---0-----------|---------------|
E|---------------|---------------|---------------|---------------|
     C               G/B             Am7             Fmaj7`,
    },
    {
      id: 'verse',
      label: '主歌 Verse',
      subtitle: 'C → G/B → Am7 → Am/G → F 经典下行低音线',
      rhythmHint: '保持颗粒感与叙事感，音量克制',
      measures: [
        { chords: ['C'], cue: '主歌起句' },
        { chords: ['G/B'], cue: 'B 音过渡' },
        { chords: ['Am7'], cue: '六级温和落脚' },
        { chords: ['Am/G'], cue: '低音继续下行到 G' },
        { chords: ['Fmaj7'], cue: '四级大七展开' },
        { chords: ['C/E'], cue: '低音 E 承接' },
        { chords: ['Dm7'], cue: '二级小七' },
        { chords: ['G7sus4', 'G'], cue: '情绪微抬' },
      ],
    },
    {
      id: 'chorus',
      label: '副歌 Chorus',
      subtitle: '全曲最催泪的和声设计：E7 离调 + Gm7→C7→F→Fm',
      rhythmHint: '副歌可从分解逐渐过渡到轻扫，突出 Fm 时的情绪转折',
      measures: [
        { chords: ['C'], cue: '副歌第一句' },
        { chords: ['E7'], cue: '离调属七（直指 Am）' },
        { chords: ['Am7'], cue: '情感释放点' },
        { chords: ['Gm7', 'C7'], cue: '离调 II-V 推向 F' },
        { chords: ['F'], cue: '温暖高点（4级）' },
        { chords: ['Fm'], cue: '点睛之笔：四级小和弦借用' },
        { chords: ['Em7', 'Am7'], cue: '温柔回落' },
        { chords: ['Dm7', 'G'], cue: '收束并准备下一轮' },
      ],
    },
    {
      id: 'outro',
      label: '尾奏 Outro',
      subtitle: '回到主歌低音线条，渐慢收尾',
      rhythmHint: '最后一遍放慢速度（rit.），单音拨响 Cmaj7 留白',
      measures: [
        { chords: ['Fmaj7'], cue: '余韵推进' },
        { chords: ['Fm'], cue: '再次回味酸甜色彩' },
        { chords: ['Em7', 'Am7'], cue: '柔和收束' },
        { chords: ['Dm7', 'G7sus4'], cue: '准备结束' },
        { chords: ['C'], cue: '慢扫长音结束' },
      ],
    },
  ],
  theory: {
    scaleSummary: 'C 大调指法（实际音高 Db 大调）：C - D - E - F - G - A - B',
    keyInsight: '这首歌是“温柔民谣如何用 3 个外调和弦瞬间拉满催泪感”的教科书：E7、Gm7-C7 和 Fm，每一个都精准踩在歌词情绪转折点上。',
    progressions: [
      {
        name: '主歌低音线条（Bass Line Cliché）',
        chords: ['C', 'G/B', 'Am7', 'Am/G', 'Fmaj7', 'C/E', 'Dm7', 'G'],
        roman: ['I', 'V/7', 'vim7', 'vi/b7', 'IVmaj7', 'I/3', 'iim7', 'V'],
        explanation: '把每个和弦的最低音连起来看，是完整的下行音阶 C → B → A → G → F → E → D → G，听起来像电影镜头缓缓推进。',
      },
      {
        name: '副歌泪点：离调属七与四级小和弦借用',
        chords: ['C', 'E7', 'Am7', 'Gm7', 'C7', 'F', 'Fm'],
        roman: ['I', 'V7/vi', 'vim7', 'ii/IV', 'V7/IV', 'IV', 'iv'],
        explanation: 'E7 借用了升 G 音强烈牵引到 Am7；随后的 Gm7→C7 把听众推向明亮的 F 大和弦，紧接着立刻变成 Fm（A 降半音到 Ab），产生无可替代的酸甜怀旧感。',
      },
    ],
    specialChords: [
      {
        chord: 'G/B',
        role: '转位和弦（以 3 音 B 为低音）',
        tip: '只需中指按 5 弦 2 品、无名指按 2 弦 3 品即可，不要拨响 6 弦。',
      },
      {
        chord: 'Gm7 → C7',
        role: '指向 F 的离调 II-V',
        tip: 'Gm7 是 3 品大横按，练熟后切换回 C7（只需在 C 基础上加小指按 3 弦 3 品）会非常顺畅。',
      },
      {
        chord: 'Fm',
        role: '同主音小调借用和弦（iv）',
        tip: '从 F 大横按抬起中指就是 Fm！这一指之差就是全曲最动人的半音下行（A → Ab → G）。',
      },
    ],
    guitarTips: [
      'Capo 夹 1 品后弦距更低、按 F/Fm/Gm7 大横按会比空弦轻松不少。',
      '如果 Fm 大横按暂时按不实，可以只按 4 弦 3 品 + 1/2/3 弦 1 品小横按，避开 5/6 弦。',
      '主歌重点听自己拇指弹出的“C-B-A-G-F-E-D”低音是否清晰连贯。',
    ],
    vocalTips: [
      '主歌像聊天一样轻声叙述，副歌再打开共鸣；卢广仲版本在真假音切换处很自然，不追求过度用力。',
      '如果觉得原调（Capo 1）偏高，可以直接拿下变调夹用 C 调唱，降半音会轻松很多。',
    ],
    pianoTips: [
      '主歌左手单音稳稳走出 C-B-A-G-F-E-D-G 下行线，右手弹简单的 8 分音符分解就极有电影配乐感。',
      '弹到 F → Fm → Em7 时，注意右手保留高亮声部 A → Ab → G 的半音走向。',
    ],
    relatedTheoryIds: ['scales-and-intervals', 'pop-rnb-progressions', 'capo-and-transpose', 'piano-comping-basics'],
  },
  source: 'builtin',
};
