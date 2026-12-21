import { useState, useEffect } from 'react';
import { resolveAssetUrl } from '../utils/resolveAssetUrl';

export function getBentoClass(ratio) {
  if (typeof ratio !== 'number' || isNaN(ratio)) return 'aspect-video';
  if (ratio >= 3.5)                              return 'md:col-span-3 aspect-[55/9]';
  if (ratio >= 1.4 && ratio < 3.5)              return 'md:col-span-2 aspect-video';
  if (ratio >= 0.85 && ratio <= 1.15)           return 'aspect-square';
  if (ratio <= 0.75)                             return 'row-span-2 aspect-[9/16]';
  return 'aspect-video';
}

export function detectAspectRatio(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth && img.naturalHeight > 0) {
        resolve(img.naturalWidth / img.naturalHeight);
      } else {
        resolve(1.78);
      }
    };
    img.onerror = () => resolve(1.78);
    img.src = url;
  });
}

/**
 * Tries to load manifest.json from the upload folder.
 * Returns an array of filename strings like ["photo1.jpg", "banner.png"]
 */
async function loadManifest(baseUrl) {
  try {
    const r = await fetch(`${baseUrl}manifest.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) return [];
    const data = await r.json();
    if (Array.isArray(data.images)) return data.images;
    if (Array.isArray(data)) return data;
    return [];
  } catch {
    return [];
  }
}

/**
 * Also uses Vite's import.meta.glob to pick up files present at build time.
 * This catches any files that were already in the folder when npm run dev started.
 */
function getGlobFiles() {
  try {
    // Vite glob — only works for files present when the dev server started / at build time
    const glob = import.meta.glob(
      '/public/assets/img/upload/*.{jpg,jpeg,png,webp,gif,JPG,JPEG,PNG,WEBP,GIF,avif}',
      { eager: true }
    );
    return Object.keys(glob).map((k) => k.split('/').pop()).filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * Main hook — reads from manifest.json (runtime-safe) + Vite glob (build-time).
 * 
 * HOW TO ADD IMAGES:
 * 1. Drop your images into:  public/assets/img/upload/
 * 2. Open:                   public/assets/img/upload/manifest.json
 * 3. Add the filename:       { "images": ["photo.jpg", "banner.png"] }
 * 4. Save and refresh — images appear automatically.
 *
 * During development (npm run dev), also restart the server once after adding
 * new files to pick them up via the Vite glob.
 */
export function useUploadGallery() {
  const [uploadItems, setUploadItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function init() {
      const baseUrl = resolveAssetUrl('assets/img/upload/');
      const basePath = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

      // 1. Collect filenames from manifest.json (works for files added anytime)
      const manifestFiles = await loadManifest(basePath);

      // 2. Collect filenames from Vite glob (works for files present at build/dev start)
      const globFiles = getGlobFiles();

      // 3. Deduplicate
      const allFilenames = [...new Set([...manifestFiles, ...globFiles])].filter(
        (f) => f && !f.startsWith('.') && /\.(jpe?g|png|webp|gif|avif)$/i.test(f)
      );

      if (allFilenames.length === 0) {
        if (isMounted) {
          setUploadItems([]);
          setLoading(false);
        }
        return;
      }

      // 4. Resolve URLs and detect aspect ratios
      const items = await Promise.all(
        allFilenames.map(async (filename, idx) => {
          const url = `${basePath}${filename}`;
          const ratio = await detectAspectRatio(url);
          const aspectClass = getBentoClass(ratio);
          const title = filename.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
          return {
            id: `upload-${idx}-${filename}`,
            filename,
            title,
            category: 'Uploads',
            src: url,
            imgUrl: url,
            ratio,
            aspectClass,
            fit: 'cover',
          };
        })
      );

      if (isMounted) {
        setUploadItems(items);
        setLoading(false);
      }
    }

    init();
    return () => { isMounted = false; };
  }, []);

  return { uploadItems, loading };
}
