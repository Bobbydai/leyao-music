import type { TheoryArticle } from '../types';

export const THEORY_ARTICLES: TheoryArticle[] = [
  {
    id: 'scales-and-intervals',
    category: '基础乐理',
    title: '音程、大调音阶与级数（1-7）',
    subtitle: '把吉他指板、钢琴黑白键和唱歌音高打通的第一步',
    level: '入门',
    readTime: '4 分钟',
    summary: '掌握“全全半全全全半”与顺阶和弦（1-6-4-5 是怎么来的），从此不管换什么调看谱都能一眼看穿和声结构。',
    sections: [
      {
        heading: '1. 大调音阶口诀：全-全-半-全-全-全-半',
        paragraphs: [
          '钢琴上相邻两个琴键（含黑键）、吉他上同一根弦相邻两个品格，距离都是 1 个半音；隔开一个键/品就是 1 个全音（2 个半音）。',
          '任意找一个音作为主音（Do / 1 级），按「全-全-半-全-全-全-半」推算，就能得到该大调的全部 7 个音。比如 C 大调刚好全是白键：C - D - E - F - G - A - B（其中 E-F 和 B-C 是天然半音）。',
        ],
      },
      {
        heading: '2. 顺阶三和弦：大、小、小、大、大、小、减',
        paragraphs: [
          '把大调音阶上的每个音隔一个音叠三度，就得到该调最常用的 7 个“顺阶和弦”。记牢规律：1、4、5 级是大三和弦，2、3、6 级是小三和弦，7 级是减三和弦。',
        ],
        bullets: [
          'C 大调顺阶和弦：C (I) · Dm (ii) · Em (iii) · F (IV) · G (V) · Am (vi) · Bdim (vii°)',
          'G 大调顺阶和弦：G (I) · Am (ii) · Bm (iii) · C (IV) · D (V) · Em (vi) · F#dim (vii°)',
        ],
        chordExamples: [
          {
            label: 'C 大调核心四和弦（1-6-4-5）',
            chords: ['C', 'Am', 'F', 'G'],
            note: '点击任意和弦试听并查看吉他与钢琴键位',
          },
          {
            label: 'G 大调核心四和弦（1-6-4-5）',
            chords: ['G', 'Em', 'C', 'D'],
          },
        ],
      },
    ],
    relatedSongIds: ['ji-fen-zhi-ji', 'ai-ai-ai'],
  },
  {
    id: 'seventh-chords',
    category: '基础乐理',
    title: '三和弦 vs 七和弦：R&B 温柔感的秘密',
    subtitle: '为什么方大同和陶喆的歌听起来那么丝滑高级？',
    level: '入门',
    readTime: '5 分钟',
    summary: '在三和弦上方再叠一个三度音（七音），就成了七和弦。学会分辨 Maj7、m7 和 7（属七），你的吉他和钢琴伴奏质感立刻升级。',
    sections: [
      {
        heading: '1. 三种最常用的七和弦听感对比',
        paragraphs: [
          '三和弦（1-3-5）稳定、明亮、直白，适合民谣和摇滚；而七和弦多了一个 7 音，听感更丰富、有空气感和都市感。',
        ],
        bullets: [
          '大七和弦（Maj7，1-3-5-7）：梦幻、温柔、像夕阳和咖啡馆（如 Cmaj7、Gmaj7、Fmaj7）。',
          '小七和弦（m7，1-b3-5-b7）：松弛、略带忧郁但很顺滑，是 R&B 主力（如 Am7、Dm7、Em7、Bm7）。',
          '属七和弦（7，1-3-5-b7）：带有强烈的“想回到主和弦”的推进张力（如 G7 → C、D7 → G）。',
        ],
        chordExamples: [
          {
            label: '对比 C 三和弦与三种 C 七和弦',
            chords: ['C', 'Cmaj7', 'C7', 'Cm7'],
            note: '轮流点一下，用耳朵感受 7 音带来的情绪差异',
          },
          {
            label: 'R&B 丝滑升级版 1-6-2-5（《二十二》同款）',
            chords: ['Cmaj7', 'Am7', 'Dm7', 'G7'],
          },
        ],
      },
      {
        heading: '2. 吉他与钢琴上的偷懒小技巧',
        paragraphs: [
          '在吉他上，很多七和弦甚至比普通三和弦更好按！比如 Cmaj7 只要在 C 和弦上抬起食指；Am7 在 Am 上抬起无名指；Em7 甚至只按一两根弦。',
          '在钢琴上，左手弹根音，右手弹 3-5-7-9 音（省略根音），就能瞬间弹出爵士电钢的味道。',
        ],
      },
    ],
    relatedSongIds: ['ai-ai-ai', 'er-shi-er'],
  },
  {
    id: 'pop-rnb-progressions',
    category: '和声进行',
    title: '流行与 R&B 必会和声套路（含离调与小调借用）',
    subtitle: '拆解《爱爱爱》《几分之几》《二十二》背后的共同密码',
    level: '进阶',
    readTime: '6 分钟',
    summary: '掌握 4-5-3-6-2-5-1、离调属七（V7/vi、V7/IV）和催泪神器“四级小和弦（iv）”，以后扒歌、即兴伴奏效率翻倍。',
    sections: [
      {
        heading: '1. 万能黄金进行：4 - 5 - 3 - 6 - 2 - 5 - 1',
        paragraphs: [
          '华语流行与 R&B 出现频率最高的副歌套路之一，在《爱爱爱》副歌（G 调指法）和《二十二》副歌（C 调指法）里都有完整体现。',
        ],
        chordExamples: [
          {
            label: 'G 调版本（《爱爱爱》副歌）',
            chords: ['Cmaj7', 'D7', 'Bm7', 'Em7', 'Am7', 'D7', 'Gmaj7'],
          },
          {
            label: 'C 调版本（《二十二》副歌）',
            chords: ['Fmaj7', 'G7', 'Em7', 'Am7', 'Dm7', 'G7', 'Cmaj7'],
          },
        ],
      },
      {
        heading: '2. 离调属七与“四级小和弦（Fm）”催泪密码',
        paragraphs: [
          '如果你觉得纯顺阶和弦太“白开水”，试试在去往 6 级（Am）之前插一个大三/属七和弦 E7，或在去往 4 级（F）前插一组 Gm7 → C7。',
          '更经典的是在 4 级大和弦（F）之后紧接 4 级小和弦（Fm）——它借用了同主音小调的降 6 音（Ab），在《几分之几》副歌里堪称一击必中。',
        ],
        chordExamples: [
          {
            label: '《几分之几》副歌神仙走向',
            chords: ['C', 'E7', 'Am7', 'Gm7', 'C7', 'F', 'Fm'],
            note: '注意听 F 到 Fm 时那一下半音下行的酸甜感',
          },
        ],
      },
    ],
    relatedSongIds: ['ai-ai-ai', 'ji-fen-zhi-ji', 'er-shi-er'],
  },
  {
    id: 'capo-and-transpose',
    category: '吉他实战',
    title: '变调夹（Capo）与移调速算指南',
    subtitle: '轻松把任何歌调到最舒服的吉他指法和嗓音音域',
    level: '入门',
    readTime: '3 分钟',
    summary: '搞懂“原调、选调指法、变调夹品位”三者之间的半音加法公式，唱歌不再扯嗓子，弹吉他不再被满屏横按劝退。',
    sections: [
      {
        heading: '1. 核心公式：实际音高 = 指法调 + 变调夹品位（半音）',
        paragraphs: [
          '吉他每往琴身方向夹高 1 品，所有弦整体升高 1 个半音。所以我们可以用最顺手的 C 调或 G 调开放和弦，配合变调夹弹出任何原调！',
        ],
        bullets: [
          '《爱爱爱》：G 调指法 + Capo 2 = A 大调（G → G# → A，升 2 半音）。',
          '《几分之几》：C 调指法 + Capo 1 = Db 大调（C → Db，升 1 半音）。',
          '《二十二》：C 调指法 + Capo 5 = F 大调（C → C# → D → Eb → E → F，升 5 半音）。',
        ],
      },
      {
        heading: '2. 怎么给自己的嗓音定调？',
        paragraphs: [
          '如果按原调唱副歌最高音发紧，就往低降 1~3 个半音（把变调夹往下移 1~3 品）；如果低音下不去，就往上夹 1~2 品。本站每首歌的看谱页顶部都内置了实时移调和 Capo 计算器，可以随时试调。',
        ],
      },
    ],
    relatedSongIds: ['ai-ai-ai', 'ji-fen-zhi-ji', 'er-shi-er'],
  },
  {
    id: 'guitar-rnb-groove',
    category: '吉他实战',
    title: '吉他扫弦、分解与 R&B 拍弦律动',
    subtitle: '让伴奏从“机械节拍”变成“想跟着点头”的关键技巧',
    level: '进阶',
    readTime: '5 分钟',
    summary: '学会区分强弱拍、切音/拍弦（Slap）和反拍重音，弹《爱爱爱》和《二十二》立刻有灵魂。',
    sections: [
      {
        heading: '1. 4/4 拍的律动核心：重音在第 2、4 拍（Backbeat）',
        paragraphs: [
          '民谣分解讲究平稳连贯（如《几分之几》主歌），而 R&B 和流行律动的灵魂在于第 2、4 拍的“小军鼓位置”。在吉他上，我们用右手大拇指侧轻拍 6/5 弦制造清脆的“哒（x）”声来模拟小军鼓。',
        ],
        bullets: [
          '步骤 1：打开节拍器 75 BPM，先不按左手和弦，练习「抓(1) - 拍(2) - 抓(3) - 拍(4)」。',
          '步骤 2：在 2 拍半（“2-and”）加一次提前抢拍的轻抓弦，瞬间就有 R&B 切分感。',
          '步骤 3：左手在拍弦瞬间稍微放松（不离开琴弦），让余音干脆刹住，律动会更干净。',
        ],
      },
    ],
    relatedSongIds: ['ai-ai-ai', 'er-shi-er'],
  },
  {
    id: 'piano-comping-basics',
    category: '钢琴与弹唱',
    title: '钢琴弹唱伴奏织体：从柱式到电钢七和弦',
    subtitle: '会弹钢琴又会唱歌时，怎样把吉他谱直接搬到琴键上？',
    level: '入门',
    readTime: '4 分钟',
    summary: '不需要五线谱也能看着和弦谱用钢琴流畅弹唱：掌握左手低音支撑 + 右手就近转位（Voice Leading），换和弦手掌几乎不用大跳。',
    sections: [
      {
        heading: '1. 黄金原则：左手管低音，右手就近找和弦',
        paragraphs: [
          '看和弦谱弹钢琴最容易犯的错是右手每次都从原位（1-3-5）跳来跳去。其实只要保持右手停留在中央 C（C4）附近，把下一个和弦转位到离当前手指最近的位置，声音就会立刻变得圆润连贯。',
          '例如 C（C-E-G）换到 G/B 时，左手只需从 C 挪到 B，右手只需把 E 挪到 D、C 挪到 B（或保留 G 音弹 B-D-G），听感极其自然。',
        ],
        chordExamples: [
          {
            label: '练手组合：C → G/B → Am7 → Fmaj7',
            chords: ['C', 'G/B', 'Am7', 'Fmaj7'],
            note: '在上方钢琴键盘点一点，观察哪些音是相邻和弦的共同音',
          },
        ],
      },
      {
        heading: '2. 三种最实用的弹唱织体',
        paragraphs: [
          '根据歌曲速度切换织体，就能一首歌弹出层次感：',
        ],
        bullets: [
          '抒情主歌（如《几分之几》）：左手长音八度或五度，右手每拍轻弹 1 次柱式，或 8 分音符温柔分解。',
          'R&B 律动（如《爱爱爱》《二十二》）：左手点状切分低音，右手用七和弦在第 2、4 拍做轻快短促的柱式伴奏。',
          '副歌高潮：左手八度加厚，右手高八度重复旋律音或加大跨度琶音推进。',
        ],
      },
    ],
    relatedSongIds: ['ji-fen-zhi-ji', 'ai-ai-ai', 'er-shi-er'],
  },
];
