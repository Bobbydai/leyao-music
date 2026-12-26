import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ImagePlus,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type { DifficultyLevel, InstrumentTag, Song } from '../types';
import {
  exportAllUserData,
  fileToDataUrl,
  importAllUserData,
  saveImageToDB,
  type BackupPayload,
} from '../lib/storage';

interface UploadNotebookViewProps {
  onCreateSong: (song: Song) => void;
  onDataImported: () => void;
}

const KEYS = ['C', 'G', 'D', 'A', 'E', 'F', 'Bb', 'Eb', 'Ab', 'Db', 'Am', 'Em'];

export const UploadNotebookView: React.FC<UploadNotebookViewProps> = ({
  onCreateSong,
  onDataImported,
}) => {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [playKey, setPlayKey] = useState('C');
  const [capo, setCapo] = useState(0);
  const [bpm, setBpm] = useState(90);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('入门');
  const [instruments, setInstruments] = useState<InstrumentTag[]>(['guitar', 'vocal']);
  const [strummingPattern, setStrummingPattern] = useState('');
  const [rawText, setRawText] = useState('');
  const [pendingImages, setPendingImages] = useState<{ name: string; dataUrl: string }[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const toggleInstrument = (inst: InstrumentTag) => {
    setInstruments((prev) =>
      prev.includes(inst) ? (prev.length > 1 ? prev.filter((x) => x !== inst) : prev) : [...prev, inst]
    );
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const loaded: { name: string; dataUrl: string }[] = [];
    for (const file of Array.from(files)) {
      const dataUrl = await fileToDataUrl(file);
      loaded.push({ name: file.name, dataUrl });
    }
    setPendingImages((prev) => [...prev, ...loaded]);
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const imageIds: string[] = [];
    for (const img of pendingImages) {
      const id = `img_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      await saveImageToDB({
        id,
        name: img.name,
        dataUrl: img.dataUrl,
        createdAt: new Date().toISOString(),
      });
      imageIds.push(id);
    }

    const lines = rawText
      .split('\n')
      .map((l) => l.trimEnd())
      .filter((l) => l.length > 0);

    const newSong: Song = {
      id: `custom_${Date.now()}`,
      title: title.trim(),
      artist: artist.trim() || '个人收藏',
      originalKey: playKey,
      playKey,
      capo,
      bpm,
      timeSignature: '4/4',
      difficulty,
      instruments,
      tags: ['我的上传', ...(imageIds.length > 0 ? ['拍谱照片'] : [])],
      summary:
        lines.length > 0
          ? '自定义录入的和弦谱，支持一键移调、变调夹与和弦点击试听。'
          : '通过拍照/上传保存的乐谱图片，支持缩放看谱与节拍器同步练习。',
      strummingPattern: strummingPattern.trim() || '自由节奏 / 见谱面标注',
      sections:
        lines.length > 0
          ? [
              {
                id: 'custom-body',
                label: '曲谱正文',
                measures: [],
                rawLines: lines,
              },
            ]
          : [],
      theory: {
        scaleSummary: `${playKey} 调指法（Capo ${capo}）`,
        keyInsight: '这是你本地上传的个人曲谱。如果需要我帮你补充完整的和声级数拆解与六线谱，直接把歌名或谱图发给我即可！',
        progressions: [],
        specialChords: [],
        guitarTips: ['点击看谱页顶部可随时调整变调夹与自动滚谱。'],
        vocalTips: ['先用节拍器慢速稳拍，再逐步加速到目标 BPM。'],
        pianoTips: ['点击任意和弦即可在下方钢琴键盘查看高亮组成音。'],
        relatedTheoryIds: ['scales-and-intervals', 'capo-and-transpose'],
      },
      source: 'custom',
      imageIds,
      createdAt: new Date().toISOString(),
    };

    onCreateSong(newSong);
    setTitle('');
    setArtist('');
    setRawText('');
    setStrummingPattern('');
    setPendingImages([]);
    setNotice(`已保存《${newSong.title}》到你的曲谱书架！`);
  };

  const handleExportBackup = async () => {
    const payload = await exportAllUserData();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leyao-music-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice('已导出全部本地曲谱、照片与练琴笔记备份！');
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const payload = JSON.parse(text) as BackupPayload;
      await importAllUserData(payload);
      onDataImported();
      setNotice('备份已成功恢复！');
    } catch {
      setNotice('导入失败：请选择有效的 JSON 备份文件。');
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Upload className="h-6 w-6 wood-text" />
          上传谱图 / 新建曲谱
        </h1>
        <p className="text-xs sm:text-sm muted-text mt-1">
          支持直接拍照或上传谱子图片，也支持输入 <code className="rounded paper-subtle px-1">[C]</code> 格式和弦谱（自动支持移调和点击试听）。
        </p>
      </div>

      {notice && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {notice}
          </span>
          <button type="button" onClick={() => setNotice(null)} className="cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 双轨提示 */}
      <div className="rounded-2xl paper-subtle p-4 flex items-start gap-3 text-xs leading-relaxed">
        <Sparkles className="h-4 w-4 wood-text shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold">两种加歌方式：</span>
          在这里上传的内容会即时保存在当前浏览器里（手机/电脑随时可导出备份）；如果你想把一首歌整理成带完整乐理拆解、六线谱并永久同步到 GitHub 网站，直接在对话里把歌名或拍好的谱图发给我，我帮你写进仓库并推送！
        </div>
      </div>

      <form onSubmit={handleSubmit} className="rounded-3xl paper-card p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">歌名 *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：普通朋友 / 晴天"
              className="w-full rounded-xl paper-subtle px-3.5 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">歌手 / 作者</label>
            <input
              type="text"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder="例如：陶喆 / 周杰伦"
              className="w-full rounded-xl paper-subtle px-3.5 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1.5">指法调性</label>
            <select
              value={playKey}
              onChange={(e) => setPlayKey(e.target.value)}
              className="w-full rounded-xl paper-subtle px-3 py-2 text-sm outline-none"
            >
              {KEYS.map((k) => (
                <option key={k} value={k}>
                  {k} 调
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">变调夹 (Capo)</label>
            <input
              type="number"
              min={0}
              max={7}
              value={capo}
              onChange={(e) => setCapo(Number(e.target.value))}
              className="w-full rounded-xl paper-subtle px-3 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">速度 (BPM)</label>
            <input
              type="number"
              min={40}
              max={220}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-full rounded-xl paper-subtle px-3 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">难度</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
              className="w-full rounded-xl paper-subtle px-3 py-2 text-sm outline-none"
            >
              <option value="入门">入门</option>
              <option value="进阶">进阶</option>
              <option value="挑战">挑战</option>
            </select>
          </div>
        </div>

        {/* 乐器选择 + 节奏备注 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">适用乐器</label>
            <div className="flex gap-2">
              {(
                [
                  ['guitar', '吉他'],
                  ['vocal', '弹唱'],
                  ['piano', '钢琴'],
                ] as const
              ).map(([inst, label]) => (
                <button
                  key={inst}
                  type="button"
                  onClick={() => toggleInstrument(inst)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                    instruments.includes(inst)
                      ? 'border-amber-600 bg-amber-500/15 wood-text'
                      : 'paper-border muted-text'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">节奏型备注（可选）</label>
            <input
              type="text"
              value={strummingPattern}
              onChange={(e) => setStrummingPattern(e.target.value)}
              placeholder="如：↓ ↓↑ ↑↓↑ 或 T-3-2-3-1-3-2-3"
              className="w-full rounded-xl paper-subtle px-3.5 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>
        </div>

        {/* 拍谱上传 */}
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold">上传乐谱照片 / 截图（支持多张）</label>
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed paper-border py-6 text-sm muted-text hover:border-amber-500/70 hover:text-amber-700 dark:hover:text-amber-300 transition-colors cursor-pointer"
          >
            <ImagePlus className="h-5 w-5" />
            点击拍照或选择乐谱图片
          </button>
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFilesSelected}
            className="hidden"
          />

          {pendingImages.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              {pendingImages.map((img, idx) => (
                <div key={idx} className="relative rounded-xl paper-subtle p-1.5">
                  <img src={img.dataUrl} alt={img.name} className="h-28 w-full object-cover rounded-lg" />
                  <button
                    type="button"
                    onClick={() => setPendingImages((prev) => prev.filter((_, i) => i !== idx))}
                    className="absolute right-2.5 top-2.5 rounded-full bg-black/65 p-1 text-white cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 文本和弦谱 */}
        <div>
          <label className="block text-xs font-semibold mb-1.5">
            文本和弦谱（可选，用方括号标出和弦即可自动移调和试听）
          </label>
          <textarea
            rows={5}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={`示例：\n[Cmaj7] 第一句提示  [Am7] 换和弦位置\n[Dm7] 下一句  [G7] 回到主和弦`}
            className="w-full rounded-xl paper-subtle p-3.5 text-sm outline-none focus:border-amber-600"
          />
        </div>

        <button
          type="submit"
          className="rounded-xl bg-amber-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-amber-800 dark:bg-amber-500 dark:text-stone-950 transition-colors cursor-pointer"
        >
          保存到曲谱书架
        </button>
      </form>

      {/* 数据备份与恢复 */}
      <section className="rounded-2xl paper-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold">本地数据备份与迁移</h2>
          <p className="text-xs muted-text mt-0.5">
            换设备或清理浏览器前，可一键导出所有本地上传的谱图、自建曲谱与练琴笔记。
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-1.5 rounded-xl border paper-border px-3.5 py-2 text-xs font-medium hover:border-amber-500/70 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 wood-text" />
            导出 JSON 备份
          </button>
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border paper-border px-3.5 py-2 text-xs font-medium hover:border-amber-500/70 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5 sage-text" />
            导入备份恢复
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportBackup}
            className="hidden"
          />
        </div>
      </section>
    </div>
  );
};
