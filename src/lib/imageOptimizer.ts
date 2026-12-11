/**
 * Resizes and compresses raster images client-side before uploading so portfolio
 * photos stay fast, crisp, and well under server body-size limits.
 */
export async function optimizeImageFile(
  file: File,
  options: { maxDimension?: number; quality?: number } = {}
): Promise<File> {
  const { maxDimension = 1200, quality = 0.85 } = options;

  // Skip non-raster formats (SVG, GIF, PDFs, docs)
  const skipTypes = ["image/svg+xml", "image/gif"];
  if (!file.type.startsWith("image/") || skipTypes.includes(file.type)) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      const needsResize = width > maxDimension || height > maxDimension;

      if (!needsResize && file.size <= 350 * 1024) {
        resolve(file);
        return;
      }

      if (needsResize) {
        if (width >= height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      // Preserve transparency for PNGs by exporting WebP, otherwise JPEG/WebP
      const outputType = file.type === "image/png" ? "image/webp" : "image/jpeg";
      const ext = outputType === "image/webp" ? "webp" : "jpg";
      const baseName = file.name.replace(/\.[^.]+$/, "");

      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          resolve(new File([blob], `${baseName}.${ext}`, { type: outputType }));
        },
        outputType,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}
