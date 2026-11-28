// =============================================================================
// src/services/profileImageUpload.js
// Shared client-side image compression + upload helper for profile photos.
// Used by both the profile page avatar widget and the Edit Profile modal so
// the two stay in sync instead of maintaining duplicate logic.
// =============================================================================

import api from './api';

const MAX_DIMENSION = 800;
const COMPRESS_ABOVE_BYTES = 300 * 1024;
const JPEG_QUALITY = 0.8;

/** Downscales/re-encodes large images client-side before upload to keep payloads small. */
export function compressImage(file) {
  return new Promise((resolve) => {
    if (file.size < COMPRESS_ABOVE_BYTES) {
      return resolve(file);
    }
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;

        if (width > height) {
          if (width > MAX_DIMENSION) {
            height *= MAX_DIMENSION / width;
            width = MAX_DIMENSION;
          }
        } else if (height > MAX_DIMENSION) {
          width *= MAX_DIMENSION / height;
          height = MAX_DIMENSION;
        }

        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);

        canvas.toBlob((blob) => {
          if (blob) {
            resolve(new File([blob], file.name.replace(/\.\w+$/, '.jpg'), {
              type: 'image/jpeg',
              lastModified: Date.now()
            }));
          } else {
            resolve(file);
          }
        }, 'image/jpeg', JPEG_QUALITY);
      };
      img.onerror = () => resolve(file);
    };
    reader.onerror = () => resolve(file);
  });
}

/** Compresses then uploads a profile photo file, returning the saved image URL. */
export async function uploadProfileImage(file) {
  const processedFile = await compressImage(file);

  const formData = new FormData();
  formData.append('file', processedFile);

  const response = await api.post('/profile/upload-image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });

  return response.data.url;
}
