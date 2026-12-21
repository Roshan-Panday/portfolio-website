export const FALLBACK_IMAGES = {
  'PHP / MySQL / JS':       '/assets/img/project-thumbnails/16 by 9/1.webp',
  'PHP / JS / CMS':         '/assets/img/project-thumbnails/16 by 9/2.webp',
  'Algorithms / Data Structures': '/assets/img/project-thumbnails/16 by 9/3.webp',
  'Python / PyTorch / LLM': '/assets/img/project-thumbnails/16 by 9/4.webp',
  'C++ / ADB / FFmpeg':     '/assets/img/project-thumbnails/16 by 9/5.webp',
  'Data Science / Excel':   '/assets/img/project-thumbnails/16 by 9/6.webp',
  'Java / Physics / OOP':   '/assets/img/project-thumbnails/16 by 9/7.webp',
  'C++ / Crypto / Pointers':'/assets/img/project-thumbnails/16 by 9/8.webp',
  'PHP / MySQL / UPI':      '/assets/img/project-thumbnails/16 by 9/9.webp',
  'PHP / Leaflet.js / CMS': '/assets/img/project-thumbnails/16 by 9/10.webp',
  'PHP / JWT / QR':         '/assets/img/project-thumbnails/16 by 9/11.webp',
  'Three.js / GSAP / PHP':  '/assets/img/project-thumbnails/4 by 1/t12.webp',
  default:                  '/assets/img/project-thumbnails/16 by 9/1.webp',
};

import { resolveAssetUrl } from './resolveAssetUrl';

export function getProjectImage(project) {
  if (!project) return resolveAssetUrl(FALLBACK_IMAGES.default);
  const src = project.img;
  if (src && (src.startsWith('http://') || src.startsWith('https://'))) return src;
  if (src) return resolveAssetUrl(src);
  const fallback = FALLBACK_IMAGES[project.tag] || FALLBACK_IMAGES.default;
  return resolveAssetUrl(fallback);
}

