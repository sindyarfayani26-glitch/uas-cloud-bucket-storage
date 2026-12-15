export type FileCategory = 'pdf' | 'docx' | 'xlsx' | 'image' | 'text' | 'archive' | 'other';

export interface StoredFile {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  extension: string;
  category: FileCategory;
  uploadedAt: string;
  bucketId: string;
  folderId: string | null; // null means root of bucket
}

export interface FolderItem {
  id: string;
  name: string;
  bucketId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Bucket {
  id: string;
  name: string;
  purpose: string; // Fungsi Bucket
  createdAt: string;
  lastAccessedAt: string;
}

export interface StorageData {
  buckets: Bucket[];
  folders: FolderItem[];
  files: StoredFile[];
}

export interface BucketStats {
  folderCount: number;
  fileCount: number;
  totalBytes: number;
}

export interface FolderStats {
  fileCount: number;
  totalBytes: number;
}

export interface TotalStorageStats {
  totalBytes: number;
  bucketCount: number;
  totalFiles: number;
  quotaBytes: number;
  usagePercent: number;
}

export type SearchResultItem =
  | {
      type: 'folder';
      id: string;
      name: string;
      bucketId: string;
      bucketName: string;
      folderId: string;
      fileCount: number;
      totalBytes: number;
    }
  | {
      type: 'file';
      id: string;
      name: string;
      bucketId: string;
      bucketName: string;
      folderId: string | null;
      folderName: string | null;
      size: number;
      category: FileCategory;
      extension: string;
      uploadedAt: string;
      file: StoredFile;
    };
