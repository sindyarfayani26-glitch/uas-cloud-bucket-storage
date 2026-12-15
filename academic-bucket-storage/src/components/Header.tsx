import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  FileText,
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
  SearchResultItem,
  TotalStorageStats,
} from '../types/storage';
import { formatBytes, formatRelativeTime } from '../utils/storageLogic';

interface HeaderProps {
  activeBucket: Bucket | null;
  activeFolder: FolderItem | null;
  bucketStats: BucketStats | null;
  totalStats: TotalStorageStats;
  searchQuery: string;
  searchResults: SearchResultItem[];
  onSearchChange: (value: string) => void;
  onSelectSearchResult: (item: SearchResultItem) => void;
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
  searchResults,
  onSearchChange,
  onSelectSearchResult,
  onNavigateRoot,
  onOpenMobileMenu,
  onOpenCreateFolder,
  onTriggerUpload,
  onRequestDeleteActiveBucket,
  onResetDemoData,
}) => {
  const [searchFocused, setSearchFocused] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const profileContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setSearchFocused(false);
      }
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

  const showSearchDropdown = searchFocused && searchQuery.trim().length > 0;

  return (
    <header className="border-b border-[#E2E8F0] bg-white px-4 py-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        {/* Left: Bucket Name, Subtext & Interactive Breadcrumb */}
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
                  <h1 className="truncate text-xl font-bold tracking-tight text-[#16325C] sm:text-2xl">
                    {activeBucket.name}
                  </h1>
                  {activeFolder && (
                    <button
                      type="button"
                      onClick={onNavigateRoot}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#16325C] transition-colors hover:border-[#2B6CB0] hover:bg-[#EBF4FF] whitespace-nowrap shrink-0"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Kembali ke Bucket</span>
                    </button>
                  )}
                </div>

                {/* Metadata subtext */}
                {bucketStats && (
                  <p className="mt-1 text-xs text-slate-500 sm:text-sm tabular-nums">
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
                        : 'font-semibold text-[#16325C]'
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
                      <span className="rounded bg-[#EBF4FF] px-2 py-0.5 font-semibold text-[#16325C]">
                        {activeFolder.name}
                      </span>
                    </>
                  )}
                </nav>
              </>
            ) : (
              <div>
                <h1 className="text-xl font-bold text-[#16325C] sm:text-2xl">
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
        <div className="flex flex-wrap items-center gap-2 xl:flex-nowrap xl:shrink-0">
          {/* Real-Time Search Box */}
          <div ref={searchContainerRef} className="relative w-full sm:w-56 xl:w-52 2xl:w-64">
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
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Cari nama file atau folder..."
              className="w-full rounded-lg border border-slate-300 bg-[#F9FBFD] py-2 pr-8 pl-9 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#2B6CB0] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/20"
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

            {/* Search Results Dropdown */}
            {showSearchDropdown && (
              <div
                role="region"
                aria-label="Hasil pencarian"
                className="absolute right-0 left-0 z-40 mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg sm:left-auto sm:w-96"
              >
                <div className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                  Hasil Pencarian ({searchResults.length})
                </div>
                {searchResults.length === 0 ? (
                  <div className="px-3 py-5 text-center text-xs text-slate-500">
                    Tidak ada file atau folder yang cocok dengan &ldquo;{searchQuery}&rdquo;.
                  </div>
                ) : (
                  <ul className="space-y-1">
                    {searchResults.map((item) => (
                      <li key={`${item.type}_${item.id}`}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectSearchResult(item);
                            setSearchFocused(false);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[#EBF4FF]"
                        >
                          {item.type === 'folder' ? (
                            <Folder
                              className="h-4 w-4 shrink-0 text-[#2B6CB0]"
                              aria-hidden="true"
                            />
                          ) : (
                            <FileText
                              className="h-4 w-4 shrink-0 text-slate-500"
                              aria-hidden="true"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-semibold text-[#16325C]">
                              {item.name}
                            </div>
                            <div className="truncate text-[11px] text-slate-500 tabular-nums">
                              {item.bucketName}
                              {item.type === 'file' && item.folderName
                                ? ` / ${item.folderName}`
                                : item.type === 'folder'
                                  ? ' (Folder)'
                                  : ' (Root)'}
                              {' · '}
                              {item.type === 'folder'
                                ? `${item.fileCount} file`
                                : formatBytes(item.size)}
                            </div>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {activeBucket && (
            <>
              <button
                type="button"
                onClick={onOpenCreateFolder}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#16325C] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1A365D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B6CB0] whitespace-nowrap shrink-0"
              >
                <Folder className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>+ Folder Baru</span>
              </button>

              <button
                type="button"
                onClick={onTriggerUpload}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#16325C] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1A365D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B6CB0] whitespace-nowrap shrink-0"
              >
                <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Unggah File</span>
              </button>

              <button
                type="button"
                onClick={onRequestDeleteActiveBucket}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#E53E3E] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#C53030] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E53E3E] whitespace-nowrap shrink-0"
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
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-[#F4F7FA] text-[#16325C] transition-colors hover:border-[#2B6CB0] hover:bg-[#EBF4FF] focus-visible:outline-2 focus-visible:outline-[#2B6CB0]"
            >
              <User className="h-4 w-4" aria-hidden="true" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 z-40 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
                <div className="border-b border-slate-100 pb-3">
                  <div className="text-sm font-bold text-[#16325C]">Admin Akademik</div>
                  <div className="text-xs text-slate-500">
                    Penyimpanan Lokal Browser (LocalStorage)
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
                    <dt className="text-slate-500">Kapasitas Terpakai</dt>
                    <dd className="font-semibold text-[#16325C] tabular-nums">
                      {formatBytes(totalStats.totalBytes)} / {formatBytes(totalStats.quotaBytes)}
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
