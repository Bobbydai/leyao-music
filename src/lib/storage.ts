import type { PracticeRecord, Song } from '../types';

const PRACTICE_KEY = 'leyao_music_practice_v1';
const CUSTOM_SONGS_KEY = 'leyao_music_custom_songs_v1';
const THEME_KEY = 'leyao_music_theme_v1';

const DB_NAME = 'leyao_music_media_db';
const DB_VERSION = 1;
const IMAGE_STORE = 'images';

export interface StoredImage {
  id: string;
  name: string;
  dataUrl: string;
  createdAt: string;
}

// ---------- LocalStorage: 主题 / 练琴记录 / 自定义曲谱 ----------

export function loadTheme(): 'light' | 'dark' {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'dark' || saved === 'light') return saved;
  return 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  localStorage.setItem(THEME_KEY, theme);
}

export function loadPracticeRecords(): Record<string, PracticeRecord> {
  try {
    const raw = localStorage.getItem(PRACTICE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, PracticeRecord>) : {};
  } catch {
    return {};
  }
}

export function savePracticeRecords(records: Record<string, PracticeRecord>): void {
  localStorage.setItem(PRACTICE_KEY, JSON.stringify(records));
}

export function loadCustomSongs(): Song[] {
  try {
    const raw = localStorage.getItem(CUSTOM_SONGS_KEY);
    return raw ? (JSON.parse(raw) as Song[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomSongs(songs: Song[]): void {
  localStorage.setItem(CUSTOM_SONGS_KEY, JSON.stringify(songs));
}

// ---------- IndexedDB: 拍谱照片 / 高清图片存储 ----------

function openMediaDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IMAGE_STORE)) {
        db.createObjectStore(IMAGE_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveImageToDB(image: StoredImage): Promise<void> {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE, 'readwrite');
    tx.objectStore(IMAGE_STORE).put(image);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getImageFromDB(id: string): Promise<StoredImage | undefined> {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE, 'readonly');
    const req = tx.objectStore(IMAGE_STORE).get(id);
    req.onsuccess = () => resolve(req.result as StoredImage | undefined);
    req.onerror = () => reject(req.error);
  });
}

export async function getAllImagesFromDB(): Promise<StoredImage[]> {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE, 'readonly');
    const req = tx.objectStore(IMAGE_STORE).getAll();
    req.onsuccess = () => resolve((req.result as StoredImage[]) || []);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteImageFromDB(id: string): Promise<void> {
  const db = await openMediaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE, 'readwrite');
    tx.objectStore(IMAGE_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/** 将上传的 File 读取为压缩后的 DataURL（节省空间且加载流畅） */
export function fileToDataUrl(file: File, maxWidth = 1800): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const result = reader.result as string;
      if (!file.type.startsWith('image/')) {
        resolve(result);
        return;
      }
      const img = new Image();
      img.onload = () => {
        if (img.width <= maxWidth) {
          resolve(result);
          return;
        }
        const scale = maxWidth / img.width;
        const canvas = document.createElement('canvas');
        canvas.width = maxWidth;
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  practiceRecords: Record<string, PracticeRecord>;
  customSongs: Song[];
  images: StoredImage[];
}

export async function exportAllUserData(): Promise<BackupPayload> {
  const images = await getAllImagesFromDB();
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    practiceRecords: loadPracticeRecords(),
    customSongs: loadCustomSongs(),
    images,
  };
}

export async function importAllUserData(payload: BackupPayload): Promise<void> {
  if (payload.practiceRecords) {
    savePracticeRecords(payload.practiceRecords);
  }
  if (payload.customSongs) {
    saveCustomSongs(payload.customSongs);
  }
  if (Array.isArray(payload.images)) {
    for (const img of payload.images) {
      await saveImageToDB(img);
    }
  }
}
