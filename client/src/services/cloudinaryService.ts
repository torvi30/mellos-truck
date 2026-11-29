/**
 * Cloudinary Media Storage Service
 * Handles client-side asset uploads using unsigned upload presets.
 * ADR 010: Product Catalog and Cloudinary Media Integration.
 */

export const DEFAULT_PRODUCT_IMAGE =
  'https://www.agileworks.com.uy/content/images/thumbs/default-image_450.png';

const CLOUDINARY_CLOUD_NAME =
  import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'bchdrvef';
const CLOUDINARY_UPLOAD_PRESET =
  import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'tienda_ropa';

/**
 * Upload an image file directly to Cloudinary using an unsigned upload preset.
 * Returns the secure HTTPS URL of the uploaded media asset.
 */
export async function uploadToCloudinary(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

  const endpoint = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message =
      errorData?.error?.message ||
      `Cloudinary upload failed with status ${response.status}`;
    throw new Error(message);
  }

  const result = await response.json();
  return result.secure_url as string;
}
