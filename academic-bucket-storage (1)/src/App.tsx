import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Plus } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { StatsStrip } from './components/StatsStrip';
import { FolderGrid } from './components/FolderGrid';
import { FileSection } from './components/FileSection';
import { SearchResultsSection } from './components/SearchResultsSection';
import {
  BucketSettingsModal,
  ConfirmDeleteModal,
  CreateBucketModal,
  FilePreviewModal,
  FolderModal,
  type DeleteTarget,
} from './components/Modals';
import type {
  Bucket,
  FolderItem,
  SearchResultItem,
  StorageData,
  StoredFile,
} from './types/storage';
import {
  ACTIVE_STATE_KEY,
  STORAGE_KEY,
  addBucketToState,
  addFilesToState,
  addFolderToState,
  createInitialStorageData,
  deleteBucketFromState,
  deleteFileFromState,
  deleteFolderFromState,
  generateId,
  getBucketStats,
  getFilesInCurrentLocation,
  getTotalStorageStats,
  renameFolderInState,
  searchStorageItems,
  validateBucketInput,
  validateFolderName,
} from './utils/storageLogic';
import {
  clearAllFileBlobsFromIdb,
  deleteFileBlobsFromIdb,
  getFileBlobFromIdb,
  saveFileBlobToIdb,
} from './utils/indexedDbStorage';

function loadInitialData(): StorageData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StorageData;
      if (
        parsed &&
        Array.isArray(parsed.buckets) &&
        Array.isArray(parsed.folders) &&
        Array.isArray(parsed.files)
      ) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seeded academic buckets
  }
  return createInitialStorageData();
}

function loadActiveSelection(data: StorageData): {
  bucketId: string | null;
  folderId: string | null;
} {
  try {
    const raw = localStorage.getItem(ACTIVE_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { bucketId?: string | null; folderId?: string | null };
      const bucketExists = parsed.bucketId
        ? data.buckets.some((b) => b.id === parsed.bucketId)
        : false;
      if (bucketExists && parsed.bucketId) {
        const folderExists = parsed.folderId
          ? data.folders.some(
              (f) => f.id === parsed.folderId && f.bucketId === parsed.bucketId
            )
          : false;
        return {
          bucketId: parsed.bucketId,
          folderId: folderExists ? parsed.folderId ?? null : null,
        };
      }
    }
  } catch {
    // Ignore storage read issues
  }
  return {
    bucketId: data.buckets[0]?.id ?? null,
    folderId: null,
  };
}

export default function App() {
  const [initialState] = useState(() => {
    const loadedData = loadInitialData();
    const selection = loadActiveSelection(loadedData);
    return { loadedData, selection };
  });

  const [data, setData] = useState<StorageData>(initialState.loadedData);
  const [activeBucketId, setActiveBucketId] = useState<string | null>(
    initialState.selection.bucketId
  );
  const [activeFolderId, setActiveFolderId] = useState<string | null>(
    initialState.selection.folderId
  );

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedFileId, setHighlightedFileId] = useState<string | null>(null);

  // Modals State
  const [createBucketOpen, setCreateBucketOpen] = useState(false);
  const [settingsBucket, setSettingsBucket] = useState<Bucket | null>(null);
  const [createFolderOpen, setCreateFolderOpen] = useState(false);
  const [renamingFolder, setRenamingFolder] = useState<FolderItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [previewFile, setPreviewFile] = useState<StoredFile | null>(null);

  // Toast Feedback
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Persist StorageData metadata to LocalStorage safely
  const persistData = useCallback(
    (nextData: StorageData): boolean => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData));
        setData(nextData);
        return true;
      } catch {
        showToast('Gagal menyimpan metadata ke LocalStorage browser.', 'error');
        return false;
      }
    },
    [showToast]
  );

  // Ensure initial seed is saved immediately on first visit
  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      }
    } catch {
      // Ignore initial write errors
    }
  }, [data]);

  // Persist active bucket/folder selection
  useEffect(() => {
    try {
      localStorage.setItem(
        ACTIVE_STATE_KEY,
        JSON.stringify({ bucketId: activeBucketId, folderId: activeFolderId })
      );
    } catch {
      // Ignore
    }
  }, [activeBucketId, activeFolderId]);

  const activeBucket = useMemo(
    () => data.buckets.find((b) => b.id === activeBucketId) ?? null,
    [data.buckets, activeBucketId]
  );

  const activeFolder = useMemo(
    () =>
      activeFolderId
        ? data.folders.find(
            (f) => f.id === activeFolderId && f.bucketId === activeBucketId
          ) ?? null
        : null,
    [data.folders, activeFolderId, activeBucketId]
  );

  const activeBucketFolders = useMemo(
    () =>
      activeBucketId
        ? data.folders.filter((f) => f.bucketId === activeBucketId)
        : [],
    [data.folders, activeBucketId]
  );

  const currentFiles = useMemo(
    () =>
      activeBucketId
        ? getFilesInCurrentLocation(data, activeBucketId, activeFolder ? activeFolder.id : null)
        : [],
    [data, activeBucketId, activeFolder]
  );

  const bucketStats = useMemo(
    () => (activeBucketId ? getBucketStats(data, activeBucketId) : null),
    [data, activeBucketId]
  );

  const totalStats = useMemo(() => getTotalStorageStats(data), [data]);

  const searchResults = useMemo(
    () => searchStorageItems(data, searchQuery, activeBucketId),
    [data, searchQuery, activeBucketId]
  );

  // Navigation Handlers
  const handleSelectBucket = (bucketId: string) => {
    setActiveBucketId(bucketId);
    setActiveFolderId(null);
    setHighlightedFileId(null);
    setSearchQuery('');
    const now = new Date().toISOString();
    persistData({
      ...data,
      buckets: data.buckets.map((b) =>
        b.id === bucketId ? { ...b, lastAccessedAt: now } : b
      ),
    });
  };

  const handleOpenFolder = (folderId: string) => {
    setActiveFolderId(folderId);
    setHighlightedFileId(null);
  };

  const handleNavigateRoot = () => {
    setActiveFolderId(null);
    setHighlightedFileId(null);
  };

  // Bucket CRUD
  const handleCreateBucket = (rawName: string, rawPurpose: string): string | null => {
    const check = validateBucketInput(rawName, rawPurpose, data.buckets);
    if (!check.valid) {
      return check.error ?? 'Input bucket tidak valid.';
    }
    const { data: nextData, bucket } = addBucketToState(
      data,
      check.sanitizedName,
      check.cleanedPurpose
    );
    if (persistData(nextData)) {
      setActiveBucketId(bucket.id);
      setActiveFolderId(null);
      setSearchQuery('');
      setCreateBucketOpen(false);
      showToast(`Bucket "${bucket.name}" berhasil dibuat.`);
    }
    return null;
  };

  const handleUpdateBucketSettings = (
    bucketId: string,
    rawName: string,
    rawPurpose: string
  ): string | null => {
    const check = validateBucketInput(rawName, rawPurpose, data.buckets, bucketId);
    if (!check.valid) {
      return check.error ?? 'Input bucket tidak valid.';
    }
    const nextData: StorageData = {
      ...data,
      buckets: data.buckets.map((b) =>
        b.id === bucketId
          ? { ...b, name: check.sanitizedName, purpose: check.cleanedPurpose }
          : b
      ),
    };
    if (persistData(nextData)) {
      setSettingsBucket(null);
      showToast(`Pengaturan bucket "${check.sanitizedName}" diperbarui.`);
    }
    return null;
  };

  // Folder CRUD
  const handleCreateFolder = (rawName: string): string | null => {
    if (!activeBucketId) return 'Tidak ada bucket yang aktif.';
    const check = validateFolderName(rawName, activeBucketFolders);
    if (!check.valid) {
      return check.error ?? 'Nama folder tidak valid.';
    }
    const { data: nextData, folder } = addFolderToState(data, activeBucketId, check.cleaned);
    if (persistData(nextData)) {
      setCreateFolderOpen(false);
      showToast(`Folder "${folder.name}" berhasil dibuat.`);
    }
    return null;
  };

  const handleRenameFolder = (rawName: string): string | null => {
    if (!renamingFolder) return 'Folder tidak ditemukan.';
    const check = validateFolderName(rawName, activeBucketFolders, renamingFolder.id);
    if (!check.valid) {
      return check.error ?? 'Nama folder tidak valid.';
    }
    const nextData = renameFolderInState(data, renamingFolder.id, check.cleaned);
    if (persistData(nextData)) {
      setRenamingFolder(null);
      showToast(`Folder diubah menjadi "${check.cleaned}".`);
    }
    return null;
  };

  // Real File Upload Handler (button & drag-and-drop -> IndexedDB Blob + LocalStorage metadata)
  const handleProcessUploadFiles = async (fileList: FileList) => {
    if (!activeBucketId) {
      showToast('Pilih atau buat bucket terlebih dahulu sebelum mengunggah file.', 'error');
      return;
    }

    const filesArray = Array.from(fileList);
    if (filesArray.length === 0) return;

    const preparedEntries: Array<{
      id: string;
      name: string;
      size: number;
      mimeType: string;
    }> = [];

    try {
      for (const file of filesArray) {
        const uniqueId = generateId('file');
        // Save full authentic binary Blob to IndexedDB (supports duplicate filenames / re-uploads cleanly)
        await saveFileBlobToIdb(uniqueId, file, file.name);
        preparedEntries.push({
          id: uniqueId,
          name: file.name,
          size: file.size,
          mimeType: file.type || 'application/octet-stream',
        });
      }

      const { data: nextData } = addFilesToState(
        data,
        activeBucketId,
        activeFolder ? activeFolder.id : null,
        preparedEntries
      );

      if (persistData(nextData)) {
        const targetLabel = activeFolder ? activeFolder.name : activeBucket?.name ?? 'bucket';
        showToast(`${preparedEntries.length} file berhasil disimpan ke ${targetLabel}.`);
      }
    } catch {
      // Roll back any blobs written during a partial failure
      await deleteFileBlobsFromIdb(preparedEntries.map((item) => item.id)).catch(() => {});
      showToast('Gagal menyimpan konten file ke IndexedDB browser.', 'error');
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      void handleProcessUploadFiles(e.target.files);
      e.target.value = '';
    }
  };

  const handleTriggerUpload = () => {
    fileInputRef.current?.click();
  };

  // Real Binary Blob Download from IndexedDB
  const handleDownloadFile = async (file: StoredFile) => {
    try {
      const storedBlob = await getFileBlobFromIdb(file.id);
      if (!storedBlob) {
        showToast(`Konten asli "${file.name}" tidak ditemukan di IndexedDB.`, 'error');
        return;
      }

      const blobToDownload =
        storedBlob.type || !file.mimeType
          ? storedBlob
          : new Blob([storedBlob], { type: file.mimeType });

      const objectUrl = URL.createObjectURL(blobToDownload);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = file.name;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch {
      showToast(`Gagal mengunduh "${file.name}".`, 'error');
    }
  };

  // Confirm Delete Execution (syncs both LocalStorage and IndexedDB)
  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    if (deleteTarget.type === 'bucket') {
      const removedId = deleteTarget.bucket.id;
      const removedName = deleteTarget.bucket.name;
      const { data: nextData, removedFileIds } = deleteBucketFromState(data, removedId);
      if (persistData(nextData)) {
        void deleteFileBlobsFromIdb(removedFileIds).catch(() => {});
        if (activeBucketId === removedId) {
          setActiveBucketId(nextData.buckets[0]?.id ?? null);
          setActiveFolderId(null);
        }
        setDeleteTarget(null);
        showToast(`Bucket "${removedName}" berhasil dihapus.`);
      }
    } else if (deleteTarget.type === 'folder') {
      const removedId = deleteTarget.folder.id;
      const removedName = deleteTarget.folder.name;
      const { data: nextData, removedFileIds } = deleteFolderFromState(data, removedId);
      if (persistData(nextData)) {
        void deleteFileBlobsFromIdb(removedFileIds).catch(() => {});
        if (activeFolderId === removedId) {
          setActiveFolderId(null);
        }
        setDeleteTarget(null);
        showToast(`Folder "${removedName}" berhasil dihapus.`);
      }
    } else if (deleteTarget.type === 'file') {
      const removedId = deleteTarget.file.id;
      const removedName = deleteTarget.file.name;
      const nextData = deleteFileFromState(data, removedId);
      if (persistData(nextData)) {
        void deleteFileBlobsFromIdb([removedId]).catch(() => {});
        if (previewFile?.id === removedId) {
          setPreviewFile(null);
        }
        setDeleteTarget(null);
        showToast(`File "${removedName}" berhasil dihapus.`);
      }
    }
  };

  // Search Result Navigation
  const handleSelectSearchResult = (item: SearchResultItem) => {
    setActiveBucketId(item.bucketId);
    if (item.type === 'folder') {
      setActiveFolderId(item.folderId);
      setHighlightedFileId(null);
    } else {
      setActiveFolderId(item.folderId);
      setHighlightedFileId(item.id);
    }
    setSearchQuery('');
  };

  // Reset Demo Data
  const handleResetDemoData = () => {
    const fresh = createInitialStorageData();
    if (persistData(fresh)) {
      void clearAllFileBlobsFromIdb().catch(() => {});
      setActiveBucketId(fresh.buckets[0]?.id ?? null);
      setActiveFolderId(null);
      setHighlightedFileId(null);
      setSearchQuery('');
      showToast('Penyimpanan dikembalikan ke data awal.');
    }
  };

  const currentLocationLabel = activeBucket
    ? activeFolder
      ? `${activeBucket.name} / ${activeFolder.name}`
      : `Root ${activeBucket.name}`
    : '';

  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F4F6F9] text-[#0F2942]">
      {/* Hidden Real File Input (accepts ALL file types) */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="*"
        onChange={handleFileInputChange}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      />

      {/* Left Sidebar (260px) */}
      <Sidebar
        data={data}
        activeBucketId={activeBucketId}
        totalStats={totalStats}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectBucket={handleSelectBucket}
        onOpenCreateBucket={() => setCreateBucketOpen(true)}
        onOpenBucketSettings={(bucket) => setSettingsBucket(bucket)}
        onRequestDeleteBucket={(bucket) => setDeleteTarget({ type: 'bucket', bucket })}
      />

      {/* Right Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#F4F6F9]">
        <Header
          activeBucket={activeBucket}
          activeFolder={activeFolder}
          bucketStats={bucketStats}
          totalStats={totalStats}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onNavigateRoot={handleNavigateRoot}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenCreateFolder={() => setCreateFolderOpen(true)}
          onTriggerUpload={handleTriggerUpload}
          onRequestDeleteActiveBucket={() => {
            if (activeBucket) {
              setDeleteTarget({ type: 'bucket', bucket: activeBucket });
            }
          }}
          onResetDemoData={handleResetDemoData}
        />

        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          {!activeBucket ? (
            <div className="mx-auto mt-12 max-w-md rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
              <h2 className="text-lg font-bold text-[#0F2942]">Belum Ada Bucket Tersedia</h2>
              <p className="mt-2 text-sm text-slate-500">
                Buat bucket penyimpanan baru dengan nama dan fungsi bucket untuk mulai
                mengorganisir dokumen Anda.
              </p>
              <button
                type="button"
                onClick={() => setCreateBucketOpen(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0F2942] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1A365D]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Buat Bucket Pertama</span>
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* 3 Concise Summary Stat Cards at Top of Main Area */}
              {bucketStats && (
                <StatsStrip
                  activeBucket={activeBucket}
                  bucketStats={bucketStats}
                  totalStats={totalStats}
                />
              )}

              {/* Live Real-Time Search Results or Standard Bucket/Folder View */}
              {isSearching ? (
                <SearchResultsSection
                  query={searchQuery.trim()}
                  results={searchResults}
                  onClearSearch={() => setSearchQuery('')}
                  onNavigateToResult={handleSelectSearchResult}
                  onPreviewFile={(file) => setPreviewFile(file)}
                  onDownloadFile={(file) => void handleDownloadFile(file)}
                />
              ) : (
                <>
                  {!activeFolder && (
                    <FolderGrid
                      bucketName={activeBucket.name}
                      folders={activeBucketFolders}
                      data={data}
                      onOpenFolder={handleOpenFolder}
                      onOpenCreateFolder={() => setCreateFolderOpen(true)}
                      onRequestRenameFolder={(folder) => setRenamingFolder(folder)}
                      onRequestDeleteFolder={(folder) =>
                        setDeleteTarget({ type: 'folder', folder })
                      }
                    />
                  )}

                  <FileSection
                    files={currentFiles}
                    locationLabel={currentLocationLabel}
                    highlightedFileId={highlightedFileId}
                    onTriggerUpload={handleTriggerUpload}
                    onFilesDropped={(files) => void handleProcessUploadFiles(files)}
                    onPreviewFile={(file) => setPreviewFile(file)}
                    onDownloadFile={(file) => void handleDownloadFile(file)}
                    onRequestDeleteFile={(file) => setDeleteTarget({ type: 'file', file })}
                  />
                </>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      {createBucketOpen && (
        <CreateBucketModal
          onClose={() => setCreateBucketOpen(false)}
          onSubmit={handleCreateBucket}
        />
      )}

      {settingsBucket && (
        <BucketSettingsModal
          bucket={settingsBucket}
          onClose={() => setSettingsBucket(null)}
          onSubmit={handleUpdateBucketSettings}
        />
      )}

      {createFolderOpen && (
        <FolderModal
          mode="create"
          onClose={() => setCreateFolderOpen(false)}
          onSubmit={handleCreateFolder}
        />
      )}

      {renamingFolder && (
        <FolderModal
          mode="rename"
          initialName={renamingFolder.name}
          onClose={() => setRenamingFolder(null)}
          onSubmit={handleRenameFolder}
        />
      )}

      {deleteTarget && (
        <ConfirmDeleteModal
          target={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        />
      )}

      {previewFile && (
        <FilePreviewModal
          file={previewFile}
          onClose={() => setPreviewFile(null)}
          onDownload={(file) => void handleDownloadFile(file)}
        />
      )}

      {/* Non-intrusive Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-5 bottom-5 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold shadow-lg ${
            toast.type === 'error'
              ? 'border-red-200 bg-red-50 text-[#C53030]'
              : 'border-[#BFDBFE] bg-white text-[#0F2942]'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-[#E53E3E]" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2B6CB0]" aria-hidden="true" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
