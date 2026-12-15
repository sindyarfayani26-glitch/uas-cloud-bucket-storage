import React from 'react';
import { Database, Settings, Trash2, X } from 'lucide-react';
import type { Bucket, StorageData, TotalStorageStats } from '../types/storage';
import { formatBytes, getBucketStats } from '../utils/storageLogic';

interface SidebarProps {
  data: StorageData;
  activeBucketId: string | null;
  activeBucket: Bucket | null;
  totalStats: TotalStorageStats;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onSelectBucket: (bucketId: string) => void;
  onOpenCreateBucket: () => void;
  onOpenBucketSettings: (bucket: Bucket) => void;
  onRequestDeleteBucket: (bucket: Bucket) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  data,
  activeBucketId,
  activeBucket,
  totalStats,
  isOpenMobile,
  onCloseMobile,
  onSelectBucket,
  onOpenCreateBucket,
  onOpenBucketSettings,
  onRequestDeleteBucket,
}) => {
  const sidebarContent = (
    <aside
      aria-label="Navigasi Bucket"
      className="flex h-full w-[260px] shrink-0 flex-col border-r border-[#E2E8F0] bg-[#F4F7FA]"
    >
      {/* Top Action */}
      <div className="flex items-center justify-between gap-2 p-4 pb-3">
        <button
          type="button"
          onClick={() => {
            onOpenCreateBucket();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-center rounded-lg bg-[#16325C] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1A365D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B6CB0] whitespace-nowrap"
        >
          + Buat Bucket
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Tutup menu samping"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Middle Bucket List */}
      <div className="flex-1 overflow-y-auto px-3 py-2">
        <div className="mb-2 px-2 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
          DAFTAR BUCKET ({data.buckets.length})
        </div>

        {data.buckets.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white/70 p-4 text-center text-xs text-slate-500">
            Belum ada bucket. Klik tombol di atas untuk membuat bucket baru.
          </div>
        ) : (
          <ul className="space-y-1.5" role="list">
            {data.buckets.map((bucket) => {
              const isActive = bucket.id === activeBucketId;
              const stats = getBucketStats(data, bucket.id);

              return (
                <li
                  key={bucket.id}
                  className={`group flex items-center justify-between rounded-lg border transition-colors ${
                    isActive
                      ? 'border-[#BFDBFE] bg-[#EBF4FF]'
                      : 'border-transparent hover:bg-[#EAEFF5]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectBucket(bucket.id);
                      onCloseMobile();
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className="flex min-w-0 flex-1 items-start gap-2 py-2.5 pr-1 pl-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B6CB0]"
                  >
                    <Database
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        isActive ? 'text-[#16325C]' : 'text-[#2B6CB0]'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <div
                        className={`truncate text-[13px] leading-snug ${
                          isActive
                            ? 'font-bold text-[#16325C]'
                            : 'font-medium text-slate-800'
                        }`}
                      >
                        {bucket.name}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-slate-500 tabular-nums">
                        {stats.folderCount} Folder · {stats.fileCount} File
                      </div>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-0.5 pr-1">
                    <button
                      type="button"
                      onClick={() => onOpenBucketSettings(bucket)}
                      aria-label={`Pengaturan bucket ${bucket.name}`}
                      title="Pengaturan Bucket"
                      className={`rounded-md p-1 transition-colors focus-visible:outline-2 focus-visible:outline-[#2B6CB0] ${
                        isActive
                          ? 'text-[#16325C]/70 hover:bg-[#DBEAFE] hover:text-[#16325C]'
                          : 'text-slate-400 hover:bg-slate-200/80 hover:text-slate-700'
                      }`}
                    >
                      <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestDeleteBucket(bucket)}
                      aria-label={`Hapus bucket ${bucket.name}`}
                      title="Hapus Bucket"
                      className={`rounded-md p-1 transition-colors focus-visible:outline-2 focus-visible:outline-[#E53E3E] ${
                        isActive
                          ? 'text-[#16325C]/70 hover:bg-red-100 hover:text-[#E53E3E]'
                          : 'text-slate-400 hover:bg-red-50 hover:text-[#E53E3E]'
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Bottom Pinned Storage Status Box */}
      <div className="mt-auto border-t border-[#E2E8F0] bg-[#EEF3F8] p-4">
        <div className="rounded-lg border border-[#DCE4EE] bg-white p-3.5">
          <p className="text-xs font-medium text-slate-700 tabular-nums">
            Total terpakai:{' '}
            <span className="font-semibold text-[#16325C]">
              {formatBytes(totalStats.totalBytes)}
            </span>{' '}
            dari {totalStats.bucketCount} Bucket
          </p>

          <div
            className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200"
            role="progressbar"
            aria-valuenow={totalStats.usagePercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Persentase penyimpanan terpakai"
          >
            <div
              className="h-full rounded-full bg-[#2B6CB0] transition-all duration-300"
              style={{ width: `${totalStats.usagePercent}%` }}
            />
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-md bg-[#EBF4FF] px-2.5 py-1 text-xs font-semibold text-[#16325C]">
              Status: {activeBucket ? activeBucket.visibility : 'Publik'}
            </span>
            <span className="font-mono-tabular text-[11px] text-slate-500">
              {formatBytes(totalStats.quotaBytes)} maks
            </span>
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Static Sidebar */}
      <div className="hidden h-full lg:block">{sidebarContent}</div>

      {/* Mobile Drawer Overlay */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full shadow-xl">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
