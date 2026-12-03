/** Longest edge, in pixels, of a stored image. Larger photos are rescaled down to it. */
const MAX_EDGE = 2560;
const MIN_EDGE = 640;

function encode(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

function draw(bitmap: ImageBitmap, width: number, height: number, opaque: boolean): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Canvas is not available.');
  }
  if (opaque) {
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
  }
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, 0, 0, width, height);
  return canvas;
}

/**
 * Returns `file` untouched when it already fits in `maxBytes`; otherwise rescales it (longest edge capped, then
 * stepped down) and re-encodes it as WebP (JPEG where the browser cannot write WebP) until it fits. Throws when no
 * size above MIN_EDGE fits, or when the image cannot be decoded, so the caller can show its own message.
 */
export async function shrinkImage(file: File, maxBytes: number): Promise<File> {
  if (file.size <= maxBytes) {
    return file;
  }

  const bitmap = await createImageBitmap(file);
  try {
    let scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    let type = 'image/webp';
    let extension = 'webp';

    for (;;) {
      const width = Math.max(1, Math.round(bitmap.width * scale));
      const height = Math.max(1, Math.round(bitmap.height * scale));

      for (const quality of [0.9, 0.8, 0.7, 0.6]) {
        let blob = await encode(draw(bitmap, width, height, type !== 'image/webp'), type, quality);
        if (blob && blob.type !== type && type === 'image/webp') {
          // The browser cannot write WebP (it answered PNG); fall back to JPEG on a white background.
          type = 'image/jpeg';
          extension = 'jpg';
          blob = await encode(draw(bitmap, width, height, true), type, quality);
        }
        if (blob && blob.size <= maxBytes) {
          const name = file.name.replace(/\.[^.]+$/, '') + '.' + extension;
          return new File([blob], name, { type, lastModified: Date.now() });
        }
      }

      if (Math.max(width, height) <= MIN_EDGE) {
        throw new Error('Image cannot be reduced below the size limit.');
      }
      scale *= 0.8;
    }
  } finally {
    bitmap.close();
  }
}
