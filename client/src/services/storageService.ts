import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { storage } from '@/lib/firebase';

const DEFAULT_ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
];

const DEFAULT_MAX_SIZE_BYTES = 3 * 1024 * 1024; // 3MB limit

/**
 * Uploads a file to Firebase Cloud Storage under the given path.
 * Validates file size and MIME type.
 * Returns the public download URL.
 */
export async function uploadFile(
  storagePath: string,
  file: File,
  allowedMimeTypes: string[] = DEFAULT_ALLOWED_TYPES,
  maxSizeBytes: number = DEFAULT_MAX_SIZE_BYTES
): Promise<string> {
  if (allowedMimeTypes.length > 0 && !allowedMimeTypes.includes(file.type)) {
    throw new Error(
      `Invalid file type "${file.type}". Allowed types: ${allowedMimeTypes.join(', ')}`
    );
  }

  if (file.size > maxSizeBytes) {
    const maxMb = (maxSizeBytes / (1024 * 1024)).toFixed(1);
    throw new Error(`File size exceeds maximum allowed size of ${maxMb}MB.`);
  }

  const storageRef = ref(storage, storagePath);
  const metadata = {
    contentType: file.type,
  };

  await uploadBytes(storageRef, file, metadata);
  const downloadUrl = await getDownloadURL(storageRef);
  return downloadUrl;
}

/**
 * Uploads a user avatar to Firebase Cloud Storage.
 * Path convention: avatars/{uid}/{timestamp}_{sanitizedName}
 */
export async function uploadUserAvatar(uid: string, file: File): Promise<string> {
  const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const path = `avatars/${uid}/${Date.now()}_${sanitizedName}`;
  return uploadFile(path, file);
}

/**
 * Uploads a company logo to Firebase Cloud Storage.
 * Path convention: tenants/{companyId}/{timestamp}_{sanitizedName}
 */
export async function uploadCompanyLogo(companyId: string, file: File): Promise<string> {
  const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const path = `tenants/${companyId}/${Date.now()}_${sanitizedName}`;
  return uploadFile(path, file);
}

/**
 * Deletes a file from Firebase Cloud Storage by path or ref.
 */
export async function deleteStorageFile(storagePath: string): Promise<void> {
  try {
    const storageRef = ref(storage, storagePath);
    await deleteObject(storageRef);
  } catch (err) {
    console.warn(`Failed to delete storage file at ${storagePath}:`, err);
  }
}
