import type {
  Bucket,
  BucketStats,
  FileCategory,
  FolderItem,
  FolderStats,
  SearchResultItem,
  StorageData,
  StoredFile,
  TotalStorageStats,
} from '../types/storage';

export const STORAGE_KEY = 'academic_bucket_storage_v2';
export const LEGACY_STORAGE_KEY = 'academic_bucket_storage_v1';
export const ACTIVE_STATE_KEY = 'academic_bucket_active_v2';
export const DEFAULT_QUOTA_BYTES = 100 * 1024 * 1024; // 100 MB IndexedDB simulation quota

let idCounter = 0;

export function generateId(prefix: string): string {
  idCounter = (idCounter + 1) % 100000;
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${idCounter.toString(36)}_${randomPart}`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B';
  }
  const units = ['B', 'KB', 'MB', 'GB'];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, exponent);
  if (exponent === 0) {
    return `${Math.round(value)} B`;
  }
  return `${value >= 10 || Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1)} ${units[exponent]}`;
}

export function formatRelativeTime(isoDate: string, nowMs: number = Date.now()): string {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) {
    return 'baru saja';
  }
  const diffSec = Math.max(0, Math.floor((nowMs - timestamp) / 1000));
  if (diffSec < 60) {
    return 'baru saja';
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return `${diffMin} menit lalu`;
  }
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) {
    return `${diffHour} jam lalu`;
  }
  const date = new Date(timestamp);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatUploadDate(isoDate: string): string {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) {
    return '-';
  }
  const date = new Date(timestamp);
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function extractExtension(fileName: string): string {
  const parts = fileName.trim().split('.');
  if (parts.length < 2) {
    return '';
  }
  return parts[parts.length - 1].toLowerCase();
}

export function getFileCategory(fileName: string, mimeType: string = ''): FileCategory {
  const ext = extractExtension(fileName);
  const mime = mimeType.toLowerCase();

  if (ext === 'pdf' || mime === 'application/pdf') {
    return 'pdf';
  }
  if (
    ext === 'doc' ||
    ext === 'docx' ||
    mime.includes('wordprocessingml') ||
    mime === 'application/msword'
  ) {
    return 'docx';
  }
  if (
    ext === 'xls' ||
    ext === 'xlsx' ||
    ext === 'csv' ||
    mime.includes('spreadsheetml') ||
    mime === 'application/vnd.ms-excel'
  ) {
    return 'xlsx';
  }
  if (
    ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'].includes(ext) ||
    mime.startsWith('image/')
  ) {
    return 'image';
  }
  if (['txt', 'md', 'json', 'log', 'xml', 'yaml', 'yml'].includes(ext) || mime.startsWith('text/')) {
    return 'text';
  }
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext) || mime.includes('zip') || mime.includes('compressed')) {
    return 'archive';
  }
  return 'other';
}

export function sanitizeBucketName(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-_]/g, '');
}

export function validateBucketInput(
  rawName: string,
  rawPurpose: string,
  existingBuckets: Bucket[],
  excludeBucketId?: string
): { valid: boolean; sanitizedName: string; cleanedPurpose: string; error?: string } {
  const sanitizedName = sanitizeBucketName(rawName);
  if (sanitizedName.length < 3) {
    return {
      valid: false,
      sanitizedName,
      cleanedPurpose: rawPurpose.trim(),
      error: 'Nama bucket minimal 3 karakter (huruf, angka, tanda hubung).',
    };
  }
  const duplicate = existingBuckets.some(
    (b) => b.name.toLowerCase() === sanitizedName.toLowerCase() && b.id !== excludeBucketId
  );
  if (duplicate) {
    return {
      valid: false,
      sanitizedName,
      cleanedPurpose: rawPurpose.trim(),
      error: `Bucket "${sanitizedName}" sudah ada.`,
    };
  }
  const cleanedPurpose = rawPurpose.trim();
  if (cleanedPurpose.length < 3) {
    return {
      valid: false,
      sanitizedName,
      cleanedPurpose,
      error: 'Fungsi bucket wajib diisi (minimal 3 karakter).',
    };
  }
  return { valid: true, sanitizedName, cleanedPurpose };
}

export function validateFolderName(
  raw: string,
  bucketFolders: FolderItem[],
  excludeFolderId?: string
): { valid: boolean; cleaned: string; error?: string } {
  const cleaned = raw.trim().replace(/[\\/]/g, '_');
  if (!cleaned) {
    return {
      valid: false,
      cleaned,
      error: 'Nama folder tidak boleh kosong.',
    };
  }
  const duplicate = bucketFolders.some(
    (f) => f.name.toLowerCase() === cleaned.toLowerCase() && f.id !== excludeFolderId
  );
  if (duplicate) {
    return {
      valid: false,
      cleaned,
      error: `Folder "${cleaned}" sudah ada di bucket ini.`,
    };
  }
  return { valid: true, cleaned };
}

export function getBucketStats(data: StorageData, bucketId: string): BucketStats {
  const folderCount = data.folders.filter((f) => f.bucketId === bucketId).length;
  const bucketFiles = data.files.filter((file) => file.bucketId === bucketId);
  const totalBytes = bucketFiles.reduce((acc, file) => acc + file.size, 0);
  return {
    folderCount,
    fileCount: bucketFiles.length,
    totalBytes,
  };
}

export function getFolderStats(data: StorageData, folderId: string): FolderStats {
  const folderFiles = data.files.filter((file) => file.folderId === folderId);
  const totalBytes = folderFiles.reduce((acc, file) => acc + file.size, 0);
  return {
    fileCount: folderFiles.length,
    totalBytes,
  };
}

export function getTotalStorageStats(
  data: StorageData,
  quotaBytes: number = DEFAULT_QUOTA_BYTES
): TotalStorageStats {
  const totalBytes = data.files.reduce((acc, file) => acc + file.size, 0);
  const rawPercent = quotaBytes > 0 ? (totalBytes / quotaBytes) * 100 : 0;
  const usagePercent = totalBytes > 0 ? Math.min(100, Math.max(3, Math.round(rawPercent))) : 0;
  return {
    totalBytes,
    bucketCount: data.buckets.length,
    totalFiles: data.files.length,
    quotaBytes,
    usagePercent,
  };
}

export function getFilesInCurrentLocation(
  data: StorageData,
  bucketId: string,
  folderId: string | null
): StoredFile[] {
  return data.files.filter(
    (file) => file.bucketId === bucketId && file.folderId === folderId
  );
}

export function searchStorageItems(
  data: StorageData,
  query: string,
  activeBucketId?: string | null
): SearchResultItem[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return [];
  }

  const bucketMap = new Map<string, Bucket>(data.buckets.map((b) => [b.id, b]));
  const folderMap = new Map<string, FolderItem>(data.folders.map((f) => [f.id, f]));

  const results: SearchResultItem[] = [];

  for (const folder of data.folders) {
    if (folder.name.toLowerCase().includes(q)) {
      const bucket = bucketMap.get(folder.bucketId);
      if (!bucket) continue;
      const stats = getFolderStats(data, folder.id);
      results.push({
        type: 'folder',
        id: folder.id,
        name: folder.name,
        bucketId: bucket.id,
        bucketName: bucket.name,
        folderId: folder.id,
        fileCount: stats.fileCount,
        totalBytes: stats.totalBytes,
      });
    }
  }

  for (const file of data.files) {
    if (file.name.toLowerCase().includes(q)) {
      const bucket = bucketMap.get(file.bucketId);
      if (!bucket) continue;
      const folder = file.folderId ? folderMap.get(file.folderId) : null;
      results.push({
        type: 'file',
        id: file.id,
        name: file.name,
        bucketId: bucket.id,
        bucketName: bucket.name,
        folderId: file.folderId,
        folderName: folder ? folder.name : null,
        size: file.size,
        category: file.category,
        extension: file.extension,
        uploadedAt: file.uploadedAt,
        file,
      });
    }
  }

  return results.sort((a, b) => {
    const aActive = a.bucketId === activeBucketId ? 0 : 1;
    const bActive = b.bucketId === activeBucketId ? 0 : 1;
    if (aActive !== bActive) return aActive - bActive;
    if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

export function createInitialStorageData(nowIso: string = new Date().toISOString()): StorageData {
  const academicBucketId = 'bucket_akademik_default';
  const facultyBucketId = 'bucket_fakultas_default';

  const buckets: Bucket[] = [
    {
      id: academicBucketId,
      name: 'bucket-akademik',
      purpose: 'Penyimpanan dokumen akademik, data mahasiswa, skripsi, dan administrasi prodi',
      createdAt: nowIso,
      lastAccessedAt: nowIso,
    },
    {
      id: facultyBucketId,
      name: 'arsip-fakultas',
      purpose: 'Arsip dokumen akreditasi fakultas dan surat keputusan resmi',
      createdAt: nowIso,
      lastAccessedAt: nowIso,
    },
  ];

  const folders: FolderItem[] = [
    {
      id: 'folder_data_mahasiswa',
      name: 'Data_Mahasiswa',
      bucketId: academicBucketId,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'folder_skripsi_ta',
      name: 'Skripsi_TA',
      bucketId: academicBucketId,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'folder_jurnal_penelitian',
      name: 'Jurnal_Penelitian',
      bucketId: academicBucketId,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'folder_administrasi_prodi',
      name: 'Administrasi_Prodi',
      bucketId: academicBucketId,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'folder_akreditasi_banpt',
      name: 'Akreditasi_BANPT',
      bucketId: facultyBucketId,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'folder_sk_dekan',
      name: 'SK_Dekan_2026',
      bucketId: facultyBucketId,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  return {
    buckets,
    folders,
    files: [],
  };
}

export function addBucketToState(
  data: StorageData,
  name: string,
  purpose: string,
  nowIso: string = new Date().toISOString()
): { data: StorageData; bucket: Bucket } {
  const newBucket: Bucket = {
    id: generateId('bucket'),
    name,
    purpose,
    createdAt: nowIso,
    lastAccessedAt: nowIso,
  };
  return {
    bucket: newBucket,
    data: {
      ...data,
      buckets: [...data.buckets, newBucket],
    },
  };
}

export function deleteBucketFromState(
  data: StorageData,
  bucketId: string
): { data: StorageData; removedFileIds: string[] } {
  const removedFileIds = data.files
    .filter((file) => file.bucketId === bucketId)
    .map((file) => file.id);

  return {
    removedFileIds,
    data: {
      buckets: data.buckets.filter((b) => b.id !== bucketId),
      folders: data.folders.filter((f) => f.bucketId !== bucketId),
      files: data.files.filter((file) => file.bucketId !== bucketId),
    },
  };
}

export function addFolderToState(
  data: StorageData,
  bucketId: string,
  name: string,
  nowIso: string = new Date().toISOString()
): { data: StorageData; folder: FolderItem } {
  const newFolder: FolderItem = {
    id: generateId('folder'),
    name,
    bucketId,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  return {
    folder: newFolder,
    data: {
      ...data,
      buckets: data.buckets.map((b) =>
        b.id === bucketId ? { ...b, lastAccessedAt: nowIso } : b
      ),
      folders: [...data.folders, newFolder],
    },
  };
}

export function renameFolderInState(
  data: StorageData,
  folderId: string,
  newName: string,
  nowIso: string = new Date().toISOString()
): StorageData {
  return {
    ...data,
    folders: data.folders.map((f) =>
      f.id === folderId ? { ...f, name: newName, updatedAt: nowIso } : f
    ),
  };
}

export function deleteFolderFromState(
  data: StorageData,
  folderId: string
): { data: StorageData; removedFileIds: string[] } {
  const removedFileIds = data.files
    .filter((file) => file.folderId === folderId)
    .map((file) => file.id);

  return {
    removedFileIds,
    data: {
      ...data,
      folders: data.folders.filter((f) => f.id !== folderId),
      files: data.files.filter((file) => file.folderId !== folderId),
    },
  };
}

export function addFilesToState(
  data: StorageData,
  bucketId: string,
  folderId: string | null,
  newFiles: Array<{
    id?: string;
    name: string;
    size: number;
    mimeType: string;
  }>,
  nowIso: string = new Date().toISOString()
): { data: StorageData; createdFiles: StoredFile[] } {
  const createdFiles: StoredFile[] = newFiles.map((item) => ({
    id: item.id ?? generateId('file'),
    name: item.name,
    size: item.size,
    mimeType: item.mimeType || 'application/octet-stream',
    extension: extractExtension(item.name),
    category: getFileCategory(item.name, item.mimeType),
    uploadedAt: nowIso,
    bucketId,
    folderId,
  }));

  return {
    createdFiles,
    data: {
      ...data,
      buckets: data.buckets.map((b) =>
        b.id === bucketId ? { ...b, lastAccessedAt: nowIso } : b
      ),
      folders: folderId
        ? data.folders.map((f) => (f.id === folderId ? { ...f, updatedAt: nowIso } : f))
        : data.folders,
      files: [...createdFiles, ...data.files],
    },
  };
}

export function deleteFileFromState(data: StorageData, fileId: string): StorageData {
  return {
    ...data,
    files: data.files.filter((file) => file.id !== fileId),
  };
}
