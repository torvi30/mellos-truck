/**
 * ============================================================================
 * MELLOS TRUCK S.A.S. - CLOUDINARY SERVICE
 * ============================================================================
 * Servicio de carga directa, segura y optimizada a Cloudinary (Unsigned Upload).
 * Permite subir imágenes de productos, catálogo, POS y mulas sin exponer credenciales
 * secretas en el cliente web.
 */

// Variables de entorno desde Vite (.env)
const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "";
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || "";

/**
 * Sube una imagen directamente a Cloudinary vía API REST segura.
 * 
 * @param {File|Blob} file - Archivo de imagen seleccionado por el usuario.
 * @param {Object} options - Opciones adicionales (folder, tags, onProgress).
 * @returns {Promise<{ success: boolean, url: string, secure_url: string, public_id: string, format: string, width: number, height: number }>}
 */
export async function uploadToCloudinary(file, options = {}) {
  const {
    folder = "mellos-truck/products",
    tags = "mellos_truck,producto",
    onProgress = null,
  } = options;

  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    console.warn(
      "[Cloudinary] Faltan las variables VITE_CLOUDINARY_CLOUD_NAME o VITE_CLOUDINARY_UPLOAD_PRESET en el archivo .env"
    );
    throw new Error(
      "Cloudinary no está configurado. Por favor define VITE_CLOUDINARY_CLOUD_NAME y VITE_CLOUDINARY_UPLOAD_PRESET en tu .env"
    );
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);
  if (folder) formData.append("folder", folder);
  if (tags) formData.append("tags", tags);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint, true);

    // Monitoreo de progreso en tiempo real
    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 100);
          onProgress(percent);
        }
      };
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = JSON.parse(xhr.responseText);
          resolve({
            success: true,
            url: response.secure_url || response.url,
            secure_url: response.secure_url,
            public_id: response.public_id,
            format: response.format,
            width: response.width,
            height: response.height,
            bytes: response.bytes,
            original_filename: response.original_filename,
          });
        } catch (parseError) {
          reject(new Error("Error al procesar la respuesta de Cloudinary"));
        }
      } else {
        try {
          const errData = JSON.parse(xhr.responseText);
          reject(new Error(errData?.error?.message || `Error HTTP ${xhr.status} de Cloudinary`));
        } catch {
          reject(new Error(`Error ${xhr.status} al subir a Cloudinary`));
        }
      }
    };

    xhr.onerror = () => {
      reject(new Error("Error de red al conectar con los servidores de Cloudinary"));
    };

    xhr.send(formData);
  });
}

/**
 * Genera una URL de Cloudinary optimizada automáticamente (WebP/AVIF, calidad automática y redimensionamiento).
 * 
 * @param {string} secureUrl - URL original de Cloudinary.
 * @param {Object} transformations - Opciones de transformación (width, height, crop, quality).
 * @returns {string} URL transformada y optimizada.
 */
export function getOptimizedImageUrl(secureUrl, transformations = {}) {
  if (!secureUrl || !secureUrl.includes("res.cloudinary.com")) {
    return secureUrl;
  }

  const {
    width = "auto",
    height = "auto",
    crop = "limit",
    quality = "auto",
    format = "auto",
  } = transformations;

  const parts = [];
  if (format) parts.push(`f_${format}`);
  if (quality) parts.push(`q_${quality}`);
  if (width !== "auto") parts.push(`w_${width}`);
  if (height !== "auto") parts.push(`h_${height}`);
  if (crop && (width !== "auto" || height !== "auto")) parts.push(`c_${crop}`);

  const transformString = parts.join(",");

  // Insertar transformaciones después de '/upload/'
  return secureUrl.replace("/upload/", `/upload/${transformString}/`);
}
