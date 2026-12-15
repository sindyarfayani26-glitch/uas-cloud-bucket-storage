import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Download, FileText, Globe, Lock, X } from 'lucide-react';
import type { Bucket, FolderItem, StoredFile, VisibilityStatus } from '../types/storage';
import { formatBytes, formatUploadDate, sanitizeBucketName } from '../utils/storageLogic';

interface ModalBackdropProps {
  title: string;
  onClose: () => void;
  maxWidthClass?: string;
  children: React.ReactNode;
}

const ModalBackdrop: React.FC<ModalBackdropProps> = ({
  title,
  onClose,
  maxWidthClass = 'max-w-md',
  children,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={`w-full ${maxWidthClass} overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-bold text-[#16325C]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};

/* ---------------- Create Bucket Modal ---------------- */

interface CreateBucketModalProps {
  onClose: () => void;
  onSubmit: (name: string, visibility: VisibilityStatus) => string | null;
}

export const CreateBucketModal: React.FC<CreateBucketModalProps> = ({ onClose, onSubmit }) => {
  const [name, setName] = useState('');
  const [visibility, setVisibility] = useState<VisibilityStatus>('Publik');
  const [error, setError] = useState<string | null>(null);

  const sanitizedPreview = sanitizeBucketName(name);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onSubmit(name, visibility);
    if (err) {
      setError(err);
    }
  };

  return (
    <ModalBackdrop title="Buat Bucket Baru" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="bucket-name-input"
            className="block text-xs font-semibold text-slate-700"
          >
            Nama Bucket
          </label>
          <input
            id="bucket-name-input"
            type="text"
            autoFocus
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            placeholder="contoh: arsip-jurusan-ti"
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#2B6CB0] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/20"
          />
          {name.trim() && (
            <p className="mt-1.5 text-xs text-slate-500">
              ID Bucket:{' '}
              <span className="font-mono-tabular font-semibold text-[#16325C]">
                {sanitizedPreview || '-'}
              </span>
            </p>
          )}
          {error && <p className="mt-1.5 text-xs font-medium text-[#E53E3E]">{error}</p>}
        </div>

        <div>
          <span className="block text-xs font-semibold text-slate-700">Akses Bucket</span>
          <div className="mt-1.5 grid grid-cols-2 gap-2.5">
            {(['Publik', 'Privat'] as VisibilityStatus[]).map((option) => {
              const selected = visibility === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setVisibility(option)}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    selected
                      ? 'border-[#2B6CB0] bg-[#EBF4FF] text-[#16325C]'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {option === 'Publik' ? (
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{option}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#16325C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1A365D]"
          >
            Simpan Bucket
          </button>
        </div>
      </form>
    </ModalBackdrop>
  );
};

/* ---------------- Bucket Settings Modal ---------------- */

interface BucketSettingsModalProps {
  bucket: Bucket;
  onClose: () => void;
  onSubmit: (bucketId: string, newName: string, visibility: VisibilityStatus) => string | null;
}

export const BucketSettingsModal: React.FC<BucketSettingsModalProps> = ({
  bucket,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState(bucket.name);
  const [visibility, setVisibility] = useState<VisibilityStatus>(bucket.visibility);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onSubmit(bucket.id, name, visibility);
    if (err) {
      setError(err);
    }
  };

  return (
    <ModalBackdrop title={`Pengaturan Bucket`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="edit-bucket-name-input"
            className="block text-xs font-semibold text-slate-700"
          >
            Nama Bucket
          </label>
          <input
            id="edit-bucket-name-input"
            type="text"
            autoFocus
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#2B6CB0] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/20"
          />
          {error && <p className="mt-1.5 text-xs font-medium text-[#E53E3E]">{error}</p>}
        </div>

        <div>
          <span className="block text-xs font-semibold text-slate-700">Status Akses</span>
          <div className="mt-1.5 grid grid-cols-2 gap-2.5">
            {(['Publik', 'Privat'] as VisibilityStatus[]).map((option) => {
              const selected = visibility === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setVisibility(option)}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    selected
                      ? 'border-[#2B6CB0] bg-[#EBF4FF] text-[#16325C]'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {option === 'Publik' ? (
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{option}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#16325C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1A365D]"
          >
            Simpan Perubahan
          </button>
        </div>
      </form>
    </ModalBackdrop>
  );
};

/* ---------------- Folder Name Modal (Create / Rename) ---------------- */

interface FolderModalProps {
  mode: 'create' | 'rename';
  initialName?: string;
  onClose: () => void;
  onSubmit: (name: string) => string | null;
}

export const FolderModal: React.FC<FolderModalProps> = ({
  mode,
  initialName = '',
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onSubmit(name);
    if (err) {
      setError(err);
    }
  };

  return (
    <ModalBackdrop
      title={mode === 'create' ? 'Buat Folder Baru' : 'Ubah Nama Folder'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="folder-name-input"
            className="block text-xs font-semibold text-slate-700"
          >
            Nama Folder
          </label>
          <input
            id="folder-name-input"
            type="text"
            autoFocus
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            placeholder="contoh: Nilai_Semester_Ganjil"
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#2B6CB0] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/20"
          />
          {error && <p className="mt-1.5 text-xs font-medium text-[#E53E3E]">{error}</p>}
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#16325C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1A365D]"
          >
            {mode === 'create' ? 'Buat Folder' : 'Simpan Nama'}
          </button>
        </div>
      </form>
    </ModalBackdrop>
  );
};

/* ---------------- Confirm Delete Modal ---------------- */

export type DeleteTarget =
  | { type: 'bucket'; bucket: Bucket }
  | { type: 'folder'; folder: FolderItem }
  | { type: 'file'; file: StoredFile };

interface ConfirmDeleteModalProps {
  target: DeleteTarget;
  onClose: () => void;
  onConfirm: () => void;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  target,
  onClose,
  onConfirm,
}) => {
  const title =
    target.type === 'bucket'
      ? 'Hapus Bucket'
      : target.type === 'folder'
        ? 'Hapus Folder'
        : 'Hapus File';

  const message =
    target.type === 'bucket'
      ? `Apakah Anda yakin ingin menghapus bucket "${target.bucket.name}"? Semua folder dan file di dalamnya juga akan dihapus secara permanen.`
      : target.type === 'folder'
        ? `Apakah Anda yakin ingin menghapus folder "${target.folder.name}" beserta seluruh file di dalamnya?`
        : `Apakah Anda yakin ingin menghapus dokumen "${target.file.name}"?`;

  return (
    <ModalBackdrop title={title} onClose={onClose}>
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-[#E53E3E]">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="text-sm leading-relaxed text-slate-600">{message}</p>
      </div>

      <div className="mt-6 flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="rounded-lg bg-[#E53E3E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C53030]"
        >
          Ya, Hapus
        </button>
      </div>
    </ModalBackdrop>
  );
};

/* ---------------- File Preview Modal ---------------- */

interface FilePreviewModalProps {
  file: StoredFile;
  onClose: () => void;
  onDownload: (file: StoredFile) => void;
}

export const FilePreviewModal: React.FC<FilePreviewModalProps> = ({
  file,
  onClose,
  onDownload,
}) => {
  const isTextPreviewable = file.category === 'text' || file.extension === 'csv';

  const decodedText = useMemo(() => {
    if (!isTextPreviewable || !file.dataUrl) {
      return null;
    }
    try {
      const base64Index = file.dataUrl.indexOf('base64,');
      if (base64Index === -1) return null;
      const base64 = file.dataUrl.slice(base64Index + 7);
      const binary = atob(base64);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      return new TextDecoder().decode(bytes);
    } catch {
      return null;
    }
  }, [file, isTextPreviewable]);

  return (
    <ModalBackdrop title={file.name} onClose={onClose} maxWidthClass="max-w-3xl">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F4F7FA] px-3.5 py-2.5 text-xs text-slate-600 tabular-nums">
          <div>
            Format:{' '}
            <strong className="font-semibold text-[#16325C] uppercase">
              {file.extension || 'FILE'}
            </strong>{' '}
            · Ukuran:{' '}
            <strong className="font-semibold text-[#16325C]">{formatBytes(file.size)}</strong> ·
            Diunggah: {formatUploadDate(file.uploadedAt)}
          </div>
          <button
            type="button"
            onClick={() => onDownload(file)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#16325C] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1A365D]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Unduh File</span>
          </button>
        </div>

        {/* Preview Body */}
        {!file.dataUrl ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-6 py-12 text-center">
            <FileText className="h-10 w-10 text-slate-400" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-slate-700">
              Konten pratinjau tidak tersedia di penyimpanan lokal
            </p>
            <p className="mt-1 max-w-md text-xs text-slate-500">
              File melebihi batas ukuran pratinjau browser, sehingga hanya metadata yang disimpan.
            </p>
          </div>
        ) : file.category === 'image' ? (
          <div className="flex max-h-[60vh] items-center justify-center overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3">
            <img
              src={file.dataUrl}
              alt={file.name}
              referrerPolicy="no-referrer"
              className="max-h-[54vh] max-w-full rounded object-contain"
            />
          </div>
        ) : file.category === 'pdf' ? (
          <div className="h-[60vh] overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
            <iframe
              title={`Pratinjau ${file.name}`}
              src={file.dataUrl}
              className="h-full w-full"
            />
          </div>
        ) : isTextPreviewable && decodedText !== null ? (
          <pre className="max-h-[55vh] overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono-tabular text-xs leading-relaxed text-slate-800 whitespace-pre-wrap">
            {decodedText}
          </pre>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-[#F9FBFD] px-6 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EBF4FF] text-[#2B6CB0]">
              <FileText className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-bold text-[#16325C]">{file.name}</p>
            <p className="mt-1 max-w-md text-xs text-slate-500">
              Dokumen format <span className="uppercase">{file.extension || 'biner'}</span>{' '}
              tersimpan aman di LocalStorage. Klik tombol <strong>Unduh File</strong> di atas untuk
              membukanya di aplikasi desktop Anda.
            </p>
          </div>
        )}
      </div>
    </ModalBackdrop>
  );
};
