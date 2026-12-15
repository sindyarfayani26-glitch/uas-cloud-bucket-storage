import React, { useRef, useState } from 'react';
import {
  Download,
  Eye,
  File,
  FileArchive,
  FileImage,
  FileSpreadsheet,
  FileText,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import type { FileCategory, StoredFile } from '../types/storage';
import { formatBytes, formatUploadDate } from '../utils/storageLogic';

interface FileSectionProps {
  files: StoredFile[];
  locationLabel: string;
  highlightedFileId: string | null;
  onTriggerUpload: () => void;
  onFilesDropped: (fileList: FileList) => void;
  onPreviewFile: (file: StoredFile) => void;
  onDownloadFile: (file: StoredFile) => void;
  onRequestDeleteFile: (file: StoredFile) => void;
}

function renderFileIcon(category: FileCategory) {
  switch (category) {
    case 'pdf':
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
          <FileText className="h-4 w-4" aria-hidden="true" />
        </div>
      );
    case 'docx':
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2B6CB0]">
          <FileText className="h-4 w-4" aria-hidden="true" />
        </div>
      );
    case 'xlsx':
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
          <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
        </div>
      );
    case 'image':
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <FileImage className="h-4 w-4" aria-hidden="true" />
        </div>
      );
    case 'archive':
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
          <FileArchive className="h-4 w-4" aria-hidden="true" />
        </div>
      );
    default:
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
          <File className="h-4 w-4" aria-hidden="true" />
        </div>
      );
  }
}

export const FileSection: React.FC<FileSectionProps> = ({
  files,
  locationLabel,
  highlightedFileId,
  onTriggerUpload,
  onFilesDropped,
  onPreviewFile,
  onDownloadFile,
  onRequestDeleteFile,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const dragDepthRef = useRef(0);

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current += 1;
    setIsDragging(true);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    if (!isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = 0;
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesDropped(e.dataTransfer.files);
    }
  };

  return (
    <section aria-labelledby="file-section-heading">
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <h2
          id="file-section-heading"
          className="text-base font-bold text-[#0F2942] sm:text-lg"
        >
          Daftar File ({files.length})
        </h2>
      </div>

      {/* Dropzone Wrapper (always active for drag & drop) */}
      <div
        data-testid="file-dropzone"
        data-dragging={isDragging ? 'true' : 'false'}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-xl shadow-sm transition-all duration-150 ${
          isDragging
            ? 'border-2 border-dashed border-[#0F2942] bg-[#EBF8FF] ring-4 ring-[#2B6CB0]/15'
            : files.length === 0
              ? 'border-2 border-dashed border-slate-300 bg-white'
              : 'border border-slate-200/80 bg-white'
        }`}
      >
        {files.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-full transition-colors ${
                isDragging
                  ? 'bg-[#0F2942] text-white'
                  : 'bg-[#EBF4FF] text-[#2B6CB0]'
              }`}
            >
              <UploadCloud className="h-6 w-6" aria-hidden="true" />
            </div>

            <h3 className="mt-3.5 text-sm font-bold text-[#0F2942] sm:text-base">
              {isDragging
                ? `Lepaskan file untuk mengunggah ke ${locationLabel}`
                : 'Belum ada file di sini'}
            </h3>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Seret &amp; lepas file ke sini atau klik tombol di bawah
            </p>

            <button
              type="button"
              onClick={onTriggerUpload}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0F2942] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1A365D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B6CB0] whitespace-nowrap"
            >
              <span>+ Unggah File</span>
            </button>
          </div>
        ) : (
          <div>
            {/* Compact Dashed Dropzone Strip */}
            <div
              className={`flex flex-wrap items-center justify-between gap-3 rounded-t-xl border-b-2 border-dashed px-4 py-2.5 transition-colors ${
                isDragging
                  ? 'border-[#0F2942] bg-[#EBF8FF]'
                  : 'border-slate-200 bg-[#F8FAFC]'
              }`}
            >
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <UploadCloud
                  className={`h-4 w-4 ${isDragging ? 'text-[#0F2942]' : 'text-[#2B6CB0]'}`}
                  aria-hidden="true"
                />
                <span>
                  {isDragging ? (
                    <strong className="font-bold text-[#0F2942]">
                      Lepaskan file ke {locationLabel}
                    </strong>
                  ) : (
                    'Seret & lepas file ke sini'
                  )}
                </span>
              </div>
              <button
                type="button"
                onClick={onTriggerUpload}
                className="text-xs font-semibold text-[#2B6CB0] hover:text-[#0F2942] hover:underline whitespace-nowrap"
              >
                + Tambah File
              </button>
            </div>

            {/* Mobile File Cards */}
            <ul className="divide-y divide-slate-100 sm:hidden" role="list">
              {files.map((file) => {
                const isHighlighted = file.id === highlightedFileId;
                return (
                  <li
                    key={file.id}
                    className={`p-4 ${isHighlighted ? 'bg-[#EBF4FF]/80' : ''}`}
                  >
                    <div className="flex items-start gap-3">
                      {renderFileIcon(file.category)}
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-[#0F2942]">
                          {file.name}
                        </div>
                        <div className="mt-1 text-xs text-slate-500 tabular-nums">
                          <span className="font-mono-tabular uppercase">
                            {file.extension || 'FILE'}
                          </span>{' '}
                          · {formatBytes(file.size)} · {formatUploadDate(file.uploadedAt)}
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onPreviewFile(file)}
                            aria-label={`Lihat ${file.name}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[#2B6CB0] hover:text-[#0F2942]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Lihat</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDownloadFile(file)}
                            aria-label={`Download ${file.name}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#0F2942] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1A365D]"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Download</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDeleteFile(file)}
                            aria-label={`Hapus ${file.name}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#E53E3E] hover:border-red-200 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Desktop File Table */}
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    <th scope="col" className="px-4 py-3">
                      Nama File
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Format
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Ukuran
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Tanggal Unggah
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {files.map((file) => {
                    const isHighlighted = file.id === highlightedFileId;
                    return (
                      <tr
                        key={file.id}
                        className={`transition-colors hover:bg-[#F8FAFC] ${
                          isHighlighted ? 'bg-[#EBF4FF]/80' : ''
                        }`}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {renderFileIcon(file.category)}
                            <span className="max-w-xs truncate font-medium text-[#0F2942] sm:max-w-sm">
                              {file.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-mono-tabular text-xs font-medium text-slate-600 uppercase">
                            {file.extension || 'FILE'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono-tabular text-xs font-medium text-slate-700">
                          {formatBytes(file.size)}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                          {formatUploadDate(file.uploadedAt)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => onPreviewFile(file)}
                              aria-label={`Lihat ${file.name}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#2B6CB0] hover:text-[#0F2942] whitespace-nowrap"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Lihat</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDownloadFile(file)}
                              aria-label={`Download ${file.name}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#0F2942] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1A365D] whitespace-nowrap"
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Download</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onRequestDeleteFile(file)}
                              aria-label={`Hapus ${file.name}`}
                              className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-[#E53E3E]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
