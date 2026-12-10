// Browser-side helpers for photos: shrink to a small JPEG first, then upload it to our own route (/api/photo).
const MAX_EDGE = 1280; // longest side in pixels
const TARGET_BYTES = 450 * 1024; // the server accepts up to 600 KB

function toJpeg(canvas, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

// Returns a JPEG Blob (EXIF rotation applied, metadata such as GPS dropped), or throws if the file is not a readable image.
export async function compressPhoto(file) {
  if (!file.type.startsWith("image/")) throw new Error("not_image");
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    let scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    for (let round = 0; round < 3; round++) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff"; // transparent PNGs get a white background instead of black
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.82, 0.7, 0.58]) {
        const blob = await toJpeg(canvas, quality);
        if (blob && blob.size <= TARGET_BYTES) return blob;
      }
      scale *= 0.75; // still too big: try a smaller picture
    }
    throw new Error("too_large");
  } finally {
    bitmap.close?.();
  }
}

// onProgress(0..1) reports how many bytes have been sent (XMLHttpRequest, because fetch cannot report upload progress).
export function uploadPhoto(blob, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/photo");
    xhr.setRequestHeader("Content-Type", "image/jpeg");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total);
    };
    xhr.onload = () => {
      if (xhr.status < 200 || xhr.status >= 300) return reject(new Error(xhr.status === 429 ? "too_many" : "upload_failed"));
      try {
        const { url } = JSON.parse(xhr.responseText);
        if (!url) throw new Error("upload_failed");
        onProgress?.(1);
        resolve(url);
      } catch {
        reject(new Error("upload_failed"));
      }
    };
    xhr.onerror = () => reject(new Error("upload_failed"));
    xhr.onabort = () => reject(new Error("upload_failed"));
    xhr.send(blob);
  });
}
