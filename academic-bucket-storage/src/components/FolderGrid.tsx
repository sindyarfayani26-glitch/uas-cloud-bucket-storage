import React, { useEffect, useRef, useState } from 'react';
import { Folder, FolderPlus, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import type { FolderItem, StorageData } from '../types/storage';
import { formatBytes, getFolderStats } from '../utils/storageLogic';

interface FolderGridProps {
  bucketName: string;
  folders: FolderItem[];
  data: StorageData;
  onOpenFolder: (folderId: string) => void;
  onOpenCreateFolder: () => void;
  onRequestRenameFolder: (folder: FolderItem) => void;
  onRequestDeleteFolder: (folder: FolderItem) => void;
}

export const FolderGrid: React.FC<FolderGridProps> = ({
  bucketName,
  folders,
  data,
  onOpenFolder,
  onOpenCreateFolder,
  onRequestRenameFolder,
  onRequestDeleteFolder,
}) => {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (gridRef.current && !gridRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <section aria-labelledby="folder-section-heading" ref={gridRef}>
      <div className="mb-3.5 flex items-center justify-between">
        <h2
          id="folder-section-heading"
          className="text-base font-bold text-[#16325C] sm:text-lg"
        >
          Folder di {bucketName} ({folders.length})
        </h2>
      </div>

      {folders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center">
          <p className="text-sm font-medium text-slate-600">
            Belum ada folder di dalam bucket <span className="font-semibold">{bucketName}</span>.
          </p>
          <button
            type="button"
            onClick={onOpenCreateFolder}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#16325C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1A365D]"
          >
            <FolderPlus className="h-4 w-4" aria-hidden="true" />
            <span>Buat Folder Pertama</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {folders.map((folder) => {
            const stats = getFolderStats(data, folder.id);
            const isMenuOpen = openMenuId === folder.id;

            return (
              <div
                key={folder.id}
                className="group relative rounded-xl border border-[#E2E8F0] bg-white transition-all duration-150 hover:border-[#2B6CB0] hover:shadow-xs"
              >
                {/* Three-dot Menu Button (Top-Right) */}
                <div className="absolute top-3 right-3 z-10">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMenuId((prev) => (prev === folder.id ? null : folder.id))
                    }
                    aria-expanded={isMenuOpen}
                    aria-label={`Opsi folder ${folder.name}`}
                    className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-[#2B6CB0]"
                  >
                    <MoreVertical className="h-4 w-4" aria-hidden="true" />
                  </button>

                  {isMenuOpen && (
                    <div
                      role="menu"
                      aria-label={`Menu folder ${folder.name}`}
                      className="absolute right-0 z-20 mt-1 w-40 rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setOpenMenuId(null);
                          onRequestRenameFolder(folder);
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-[#EBF4FF] hover:text-[#16325C]"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ubah Nama</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setOpenMenuId(null);
                          onRequestDeleteFolder(folder);
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-[#E53E3E] hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hapus Folder</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Clickable Main Card Button */}
                <button
                  type="button"
                  onClick={() => onOpenFolder(folder.id)}
                  className="flex w-full flex-col items-start rounded-xl p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B6CB0]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EBF4FF] text-[#2B6CB0] transition-colors group-hover:bg-[#DBEAFE]">
                    <Folder className="h-5 w-5 fill-[#2B6CB0]/20" aria-hidden="true" />
                  </div>

                  <div className="mt-3.5 w-full pr-6">
                    <div className="truncate text-sm font-bold text-[#0F172A] group-hover:text-[#16325C]">
                      {folder.name}
                    </div>
                  </div>

                  <div className="mt-2 inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 tabular-nums">
                    {stats.fileCount} file · {formatBytes(stats.totalBytes)}
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
