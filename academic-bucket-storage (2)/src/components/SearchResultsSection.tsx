import React from 'react';
import { Download, Eye, FileText, Folder, MapPin, SearchX, X } from 'lucide-react';
import type { SearchResultItem, StoredFile } from '../types/storage';
import { formatBytes, formatUploadDate } from '../utils/storageLogic';

interface SearchResultsSectionProps {
  query: string;
  results: SearchResultItem[];
  onClearSearch: () => void;
  onNavigateToResult: (item: SearchResultItem) => void;
  onPreviewFile: (file: StoredFile) => void;
  onDownloadFile: (file: StoredFile) => void;
}

export const SearchResultsSection: React.FC<SearchResultsSectionProps> = ({
  query,
  results,
  onClearSearch,
  onNavigateToResult,
  onPreviewFile,
  onDownloadFile,
}) => {
  return (
    <section
      aria-labelledby="search-results-heading"
      className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 id="search-results-heading" className="text-base font-bold text-[#0F2942] sm:text-lg">
            Hasil Pencarian ({results.length})
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Menampilkan folder dan dokumen yang cocok dengan kata kunci{' '}
            <strong className="font-semibold text-[#0F2942]">&ldquo;{query}&rdquo;</strong> di
            seluruh bucket
          </p>
        </div>

        <button
          type="button"
          onClick={onClearSearch}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Tutup Pencarian</span>
        </button>
      </div>

      {results.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <SearchX className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-700">
            Tidak ditemukan hasil untuk &ldquo;{query}&rdquo;
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Coba kata kunci lain untuk nama file atau nama folder.
          </p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-slate-100" role="list">
          {results.map((item) => (
            <li
              key={`${item.type}_${item.id}`}
              className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    item.type === 'folder'
                      ? 'bg-[#EBF4FF] text-[#2B6CB0]'
                      : 'bg-slate-100 text-[#0F2942]'
                  }`}
                >
                  {item.type === 'folder' ? (
                    <Folder className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-sm font-bold text-[#0F2942]">{item.name}</span>
                    <span className="text-xs font-medium text-slate-400">
                      {item.type === 'folder'
                        ? 'Folder'
                        : (item.extension || 'FILE').toUpperCase()}
                    </span>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 tabular-nums">
                    <span className="inline-flex items-center gap-1 font-medium text-[#2B6CB0]">
                      <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>
                        {item.bucketName}
                        {item.type === 'file'
                          ? item.folderName
                            ? ` / ${item.folderName}`
                            : ' / Root'
                          : ` / ${item.name}`}
                      </span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {item.type === 'folder'
                        ? `${item.fileCount} file · ${formatBytes(item.totalBytes)}`
                        : `${formatBytes(item.size)} · ${formatUploadDate(item.uploadedAt)}`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateToResult(item)}
                  className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2942] transition-colors hover:border-[#2B6CB0] hover:bg-[#EBF4FF] whitespace-nowrap"
                >
                  Buka Lokasi
                </button>

                {item.type === 'file' && (
                  <>
                    <button
                      type="button"
                      onClick={() => onPreviewFile(item.file)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#2B6CB0] hover:text-[#0F2942] whitespace-nowrap"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Lihat</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownloadFile(item.file)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0F2942] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1A365D] whitespace-nowrap"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download</span>
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
