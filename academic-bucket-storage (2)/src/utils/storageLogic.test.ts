import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addBucketToState,
  addFilesToState,
  addFolderToState,
  createInitialStorageData,
  deleteBucketFromState,
  deleteFileFromState,
  deleteFolderFromState,
  formatBytes,
  getBucketStats,
  getFileCategory,
  getFilesInCurrentLocation,
  getFolderStats,
  getTotalStorageStats,
  renameFolderInState,
  searchStorageItems,
  validateBucketInput,
  validateFolderName,
} from './storageLogic';

test('formatBytes formats zero and positive byte sizes accurately', () => {
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(1024), '1 KB');
  assert.equal(formatBytes(120 * 1024), '120 KB');
  assert.equal(formatBytes(1.5 * 1024 * 1024), '1.5 MB');
});

test('getFileCategory classifies academic and archive document formats', () => {
  assert.equal(getFileCategory('skripsi.pdf', 'application/pdf'), 'pdf');
  assert.equal(getFileCategory('krs.docx', ''), 'docx');
  assert.equal(getFileCategory('nilai.xlsx', ''), 'xlsx');
  assert.equal(getFileCategory('ijazah.jpg', 'image/jpeg'), 'image');
  assert.equal(getFileCategory('catatan.txt', 'text/plain'), 'text');
  assert.equal(getFileCategory('arsip.zip', 'application/zip'), 'archive');
  assert.equal(getFileCategory('model.bin', 'application/octet-stream'), 'other');
});

test('initial seed data starts with bucket-akademik having purpose, 4 folders, and 0 files', () => {
  const data = createInitialStorageData('2026-12-15T06:00:00.000Z');
  assert.equal(data.buckets.length, 2);
  const mainBucket = data.buckets[0];
  assert.equal(mainBucket.name, 'bucket-akademik');
  assert.ok(mainBucket.purpose.length > 0);

  const stats = getBucketStats(data, mainBucket.id);
  assert.equal(stats.folderCount, 4);
  assert.equal(stats.fileCount, 0);
  assert.equal(stats.totalBytes, 0);
});

test('uploading duplicate or re-uploaded files creates distinct IDs without collision', () => {
  let data = createInitialStorageData('2026-12-15T06:00:00.000Z');
  const mainBucket = data.buckets[0];
  const targetFolder = data.folders.find(
    (f) => f.bucketId === mainBucket.id && f.name === 'Data_Mahasiswa'
  )!;

  const firstUpload = addFilesToState(data, mainBucket.id, targetFolder.id, [
    {
      name: 'daftar_nim_2026.xlsx',
      size: 120 * 1024,
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    },
  ]);
  data = firstUpload.data;

  // Re-upload exact same file again into the same folder
  const secondUpload = addFilesToState(data, mainBucket.id, targetFolder.id, [
    {
      name: 'daftar_nim_2026.xlsx',
      size: 120 * 1024,
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    },
  ]);
  data = secondUpload.data;

  assert.notEqual(firstUpload.createdFiles[0].id, secondUpload.createdFiles[0].id);
  assert.equal(getFilesInCurrentLocation(data, mainBucket.id, targetFolder.id).length, 2);

  const folderStats = getFolderStats(data, targetFolder.id);
  assert.equal(folderStats.fileCount, 2);
  assert.equal(folderStats.totalBytes, 240 * 1024);

  const bucketStats = getBucketStats(data, mainBucket.id);
  assert.equal(bucketStats.fileCount, 2);

  const totalStats = getTotalStorageStats(data);
  assert.equal(totalStats.totalBytes, 240 * 1024);
  assert.equal(totalStats.bucketCount, 2);
});

test('bucket and folder CRUD operations cascade deletes and report removed file IDs', () => {
  let data = createInitialStorageData();
  const { data: afterBucket, bucket } = addBucketToState(
    data,
    'arsip-wisuda',
    'Penyimpanan berkas kelulusan mahasiswa'
  );
  data = afterBucket;
  assert.equal(data.buckets.length, 3);
  assert.equal(bucket.purpose, 'Penyimpanan berkas kelulusan mahasiswa');

  const { data: afterFolder, folder } = addFolderToState(data, bucket.id, 'Foto_Wisuda');
  data = afterFolder;
  const upload1 = addFilesToState(data, bucket.id, folder.id, [
    { name: 'wisuda.jpg', size: 2048, mimeType: 'image/jpeg' },
  ]);
  data = upload1.data;

  data = renameFolderInState(data, folder.id, 'Dokumentasi_Wisuda');
  assert.equal(
    data.folders.find((f) => f.id === folder.id)?.name,
    'Dokumentasi_Wisuda'
  );

  // Deleting folder removes its files and returns removedFileIds
  const folderDelete = deleteFolderFromState(data, folder.id);
  data = folderDelete.data;
  assert.equal(folderDelete.removedFileIds.length, 1);
  assert.equal(data.folders.filter((f) => f.bucketId === bucket.id).length, 0);

  // Deleting bucket removes bucket, folders, and files and returns removedFileIds
  data = addFilesToState(data, bucket.id, null, [
    { name: 'panduan.pdf', size: 4096, mimeType: 'application/pdf' },
  ]).data;
  const bucketDelete = deleteBucketFromState(data, bucket.id);
  data = bucketDelete.data;
  assert.equal(bucketDelete.removedFileIds.length, 1);
  assert.equal(data.buckets.length, 2);
});

test('deleteFileFromState removes only the targeted file', () => {
  let data = createInitialStorageData();
  const bucketId = data.buckets[0].id;
  data = addFilesToState(data, bucketId, null, [
    { name: 'file-a.pdf', size: 1000, mimeType: 'application/pdf' },
    { name: 'file-b.pdf', size: 2000, mimeType: 'application/pdf' },
  ]).data;
  assert.equal(data.files.length, 2);
  const fileA = data.files.find((f) => f.name === 'file-a.pdf')!;
  data = deleteFileFromState(data, fileA.id);
  assert.equal(data.files.length, 1);
  assert.equal(data.files[0].name, 'file-b.pdf');
});

test('searchStorageItems matches folders and files across buckets with location info', () => {
  let data = createInitialStorageData();
  const mainBucket = data.buckets[0];
  const facultyBucket = data.buckets[1];
  const folder = data.folders.find((f) => f.name === 'Data_Mahasiswa')!;

  data = addFilesToState(data, mainBucket.id, folder.id, [
    { name: 'transkrip_mahasiswa.pdf', size: 5000, mimeType: 'application/pdf' },
  ]).data;
  data = addFilesToState(data, facultyBucket.id, null, [
    { name: 'laporan_mahasiswa_baru.docx', size: 8000, mimeType: 'application/msword' },
  ]).data;

  const matches = searchStorageItems(data, 'mahasiswa', mainBucket.id);
  assert.equal(matches.length, 3);
  assert.equal(matches[0].type, 'folder');
  assert.equal(matches[0].name, 'Data_Mahasiswa');
  assert.equal(matches[1].bucketName, 'bucket-akademik');
  assert.equal(matches[2].bucketName, 'arsip-fakultas');
});

test('validation rejects empty purpose, short/duplicate bucket names, and invalid folder names', () => {
  const data = createInitialStorageData();
  assert.equal(validateBucketInput('ab', 'Fungsi valid', data.buckets).valid, false);
  assert.equal(validateBucketInput('bucket-akademik', 'Fungsi valid', data.buckets).valid, false);
  assert.equal(validateBucketInput('arsip-baru', '  ', data.buckets).valid, false);
  const okBucket = validateBucketInput('Arsip Baru 2026', 'Penyimpanan data prodi', data.buckets);
  assert.equal(okBucket.valid, true);
  assert.equal(okBucket.sanitizedName, 'arsip-baru-2026');

  const academicFolders = data.folders.filter((f) => f.bucketId === data.buckets[0].id);
  assert.equal(validateFolderName('   ', academicFolders).valid, false);
  assert.equal(validateFolderName('data_mahasiswa', academicFolders).valid, false);
  assert.equal(validateFolderName('Modul_Praktikum', academicFolders).valid, true);
});
