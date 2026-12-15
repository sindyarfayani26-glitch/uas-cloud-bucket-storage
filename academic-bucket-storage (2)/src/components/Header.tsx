import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Folder,
  Menu,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import type {
  Bucket,
  BucketStats,
  FolderItem,
  TotalStorageStats,
} from '../types/storage';
import { formatBytes, formatRelativeTime } from '../utils/storageLogic';

interface HeaderProps {
  activeBucket: Bucket | null;
  activeFolder: FolderItem | null;
  bucketStats: BucketStats | null;
  totalStats: TotalStorageStats;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onNavigateRoot: () => void;
  onOpenMobileMenu: () => void;
  onOpenCreateFolder: () => void;
  onTriggerUpload: () => void;
  onRequestDeleteActiveBucket: () => void;
  onResetDemoData: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeBucket,
  activeFolder,
  bucketStats,
  totalStats,
  searchQuery,
  onSearchChange,
  onNavigateRoot,
  onOpenMobileMenu,
  onOpenCreateFolder,
  onTriggerUpload,
  onRequestDeleteActiveBucket,
  onResetDemoData,
}) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const profileContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileContainerRef.current &&
        !profileContainerRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        {/* Left: Bucket Name, Bucket Purpose, Subtext & Interactive Breadcrumb */}
        <div className="flex min-w-0 items-start gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Buka daftar bucket"
            className="mt-1 rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0 flex-1">
            {activeBucket ? (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="truncate text-xl font-bold tracking-tight text-[#0F2942] sm:text-2xl">
                    {activeBucket.name}
                  </h1>
                  {activeFolder && (
                    <button
                      type="button"
                      onClick={onNavigateRoot}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-[#F4F6F9] px-2.5 py-1 text-xs font-semibold text-[#0F2942] transition-colors hover:border-[#2B6CB0] hover:bg-[#EBF4FF] whitespace-nowrap shrink-0"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Kembali ke Bucket</span>
                    </button>
                  )}
                </div>

                {/* Fungsi Bucket displayed clearly below title */}
                <p
                  data-testid="bucket-purpose-text"
                  className="mt-1 text-sm font-medium text-slate-700"
                >
                  {activeBucket.purpose}
                </p>

                {/* Metadata subtext */}
                {bucketStats && (
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {bucketStats.folderCount} Folder · {bucketStats.fileCount} File · Terakhir
                    diakses {formatRelativeTime(activeBucket.lastAccessedAt)}
                  </p>
                )}

                {/* Interactive Breadcrumb */}
                <nav
                  aria-label="Breadcrumb lokasi"
                  className="mt-2 flex flex-wrap items-center gap-1 text-xs sm:text-sm"
                >
                  <button
                    type="button"
                    onClick={onNavigateRoot}
                    className={`rounded px-1.5 py-0.5 font-medium transition-colors whitespace-nowrap ${
                      activeFolder
                        ? 'text-[#2B6CB0] hover:bg-[#EBF4FF] hover:underline'
                        : 'font-semibold text-[#0F2942]'
                    }`}
                  >
                    {activeBucket.name}
                  </button>

                  {activeFolder && (
                    <>
                      <ChevronRight
                        className="h-3.5 w-3.5 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                      <span className="rounded bg-[#EBF4FF] px-2 py-0.5 font-semibold text-[#0F2942]">
                        {activeFolder.name}
                      </span>
                    </>
                  )}
                </nav>
              </>
            ) : (
              <div>
                <h1 className="text-xl font-bold text-[#0F2942] sm:text-2xl">
                  Penyimpanan Dokumen Akademik
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Buat atau pilih bucket di sebelah kiri untuk mulai mengelola dokumen.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Search + Primary Actions + Profile */}
        <div className="flex flex-wrap items-center gap-2 xl:mt-1 xl:flex-nowrap xl:shrink-0">
          {/* Real-Time Search Box */}
          <div className="relative w-full sm:w-56 xl:w-52 2xl:w-64">
            <label htmlFor="storage-search-input" className="sr-only">
              Cari nama file atau folder
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="storage-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari nama file atau folder..."
              className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] py-2 pr-8 pl-9 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#2B6CB0] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Bersihkan pencarian"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {activeBucket && (
            <>
              <button
                type="button"
                onClick={onOpenCreateFolder}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2942] px-3 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1A365D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B6CB0] whitespace-nowrap shrink-0"
              >
                <Folder className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>+ Folder Baru</span>
              </button>

              <button
                type="button"
                onClick={onTriggerUpload}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2942] px-3 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1A365D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B6CB0] whitespace-nowrap shrink-0"
              >
                <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Unggah File</span>
              </button>

              <button
                type="button"
                onClick={onRequestDeleteActiveBucket}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#E53E3E] px-3 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#C53030] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E53E3E] whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Hapus Bucket</span>
              </button>
            </>
          )}

          {/* Profile Icon & Functional Popover */}
          <div ref={profileContainerRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-expanded={profileOpen}
              aria-label="Profil Pengguna dan Ringkasan Penyimpanan"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-[#F4F6F9] text-[#0F2942] transition-colors hover:border-[#2B6CB0] hover:bg-[#EBF4FF] focus-visible:outline-2 focus-visible:outline-[#2B6CB0]"
            >
              <User className="h-4 w-4" aria-hidden="true" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 z-40 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
                <div className="border-b border-slate-100 pb-3">
                  <div className="text-sm font-bold text-[#0F2942]">Admin Akademik</div>
                  <div className="text-xs text-slate-500">
                    Penyimpanan Browser (IndexedDB &amp; LocalStorage)
                  </div>
                </div>
                <dl className="mt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Total Bucket</dt>
                    <dd className="font-semibold text-slate-800 tabular-nums">
                      {totalStats.bucketCount}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Total Dokumen</dt>
                    <dd className="font-semibold text-slate-800 tabular-nums">
                      {totalStats.totalFiles} file
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Total Terpakai</dt>
                    <dd className="font-semibold text-[#0F2942] tabular-nums">
                      {formatBytes(totalStats.totalBytes)}
                    </dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onResetDemoData();
                  }}
                  className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset ke Data Awal</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
