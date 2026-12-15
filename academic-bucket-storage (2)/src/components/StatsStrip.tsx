import React from 'react';
import { Database, FileText, Folder } from 'lucide-react';
import type { Bucket, BucketStats, TotalStorageStats } from '../types/storage';
import { formatBytes } from '../utils/storageLogic';

interface StatsStripProps {
  activeBucket: Bucket;
  bucketStats: BucketStats;
  totalStats: TotalStorageStats;
}

export const StatsStrip: React.FC<StatsStripProps> = ({
  activeBucket,
  bucketStats,
  totalStats,
}) => {
  return (
    <section
      aria-label="Ringkasan statistik penyimpanan"
      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
    >
      <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">Total Bucket</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-[#0F2942]">
            {totalStats.bucketCount}
          </p>
          <p className="mt-0.5 truncate text-xs text-slate-500 tabular-nums">
            {formatBytes(totalStats.totalBytes)} total tersimpan
          </p>
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EBF4FF] text-[#0F2942]">
          <Database className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">Total Folder di Bucket Aktif</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-[#0F2942]">
            {bucketStats.folderCount}
          </p>
          <p className="mt-0.5 truncate text-xs text-slate-500">{activeBucket.name}</p>
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EBF4FF] text-[#2B6CB0]">
          <Folder className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">Total File di Bucket Aktif</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-[#0F2942]">
            {bucketStats.fileCount}
          </p>
          <p className="mt-0.5 truncate text-xs text-slate-500 tabular-nums">
            {formatBytes(bucketStats.totalBytes)} terpakai di bucket ini
          </p>
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EBF4FF] text-[#1A365D]">
          <FileText className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
};
