import { uploadImageFile } from './api.js';

function readFile(file, onProgress) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 40));
    };
    reader.onerror = () => reject(new Error('Gagal membaca gambar.'));
    reader.onload = () => resolve(reader.result);
    reader.readAsArrayBuffer(file);
  });
}

export async function fileToWebp(file, onProgress = () => {}) {
  if (!file || !String(file.type || '').startsWith('image/')) {
    throw new Error('File harus berupa gambar.');
  }
  const buffer = await readFile(file, onProgress);
  onProgress(45);
  const bitmap = await createImageBitmap(new Blob([buffer], { type: file.type || 'image/*' }));
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext('2d').drawImage(bitmap, 0, 0);
  bitmap.close();
  onProgress(70);
  const webp = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.86));
  if (!webp) throw new Error('Browser ini tidak bisa membuat WebP.');
  const name = `${String(file.name || 'gambar').replace(/\.[^.]+$/, '')}.webp`;
  onProgress(80);
  return new File([webp], name, { type: 'image/webp' });
}

export async function storeWebpImage(file, onProgress = () => {}) {
  const webp = await fileToWebp(file, onProgress);
  onProgress(90);
  const row = await uploadImageFile(webp);
  onProgress(100);
  return row;
}
