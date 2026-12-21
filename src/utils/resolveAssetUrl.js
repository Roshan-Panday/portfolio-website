export function resolveAssetUrl(path) {
  if (!path || typeof path !== 'string') return path;
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    (path.startsWith('//') && !path.startsWith('///')) ||
    path.startsWith('data:') ||
    path.startsWith('blob:')
  ) {
    return path;
  }
  let cleanPath = path.replace(/^(?:\.\/|\/)+/, '');
  const metaEnv = typeof import.meta.env !== 'undefined' ? import.meta.env : undefined;
  const baseUrl = (metaEnv && metaEnv.BASE_URL) || '/';

  while (cleanPath.startsWith('portfolio-website/')) {
    cleanPath = cleanPath.slice('portfolio-website/'.length);
  }

  const baseSegment = baseUrl.replace(/^\/+|\/+$/g, '');
  if (baseSegment) {
    while (cleanPath.startsWith(baseSegment + '/')) {
      cleanPath = cleanPath.slice(baseSegment.length + 1);
    }
  }

  return baseUrl.endsWith('/') ? `${baseUrl}${cleanPath}` : `${baseUrl}/${cleanPath}`;
}

export function resolveLogoAsset(path) {
  if (!path || typeof path !== 'string') {
    return resolveAssetUrl('assets/img/project-logos/logo1.webp');
  }
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('data:') ||
    path.startsWith('blob:')
  ) {
    return path;
  }

  let cleanPath = path.replace(/^(?:\.\/|\/)+/, '');
  if (!cleanPath.includes('project-logos/')) {
    cleanPath = `assets/img/project-logos/${cleanPath}`;
  }

  return resolveAssetUrl(cleanPath);
}

function formatAspectRatioSubfolder(aspectRatio) {
  if (!aspectRatio || typeof aspectRatio !== 'string') return null;
  let trimmed = aspectRatio.trim().toLowerCase();
  if (trimmed.includes('by')) {
    return trimmed.replace(/\s+/g, ' ');
  }
  if (/^\d+\s*[:x\-_]\s*\d+$/.test(trimmed)) {
    return trimmed.replace(/\s*[:x\-_]\s*/, ' by ');
  }
  if (trimmed === 'ar169' || trimmed === '169') return '16 by 9';
  if (trimmed === 'ar11' || trimmed === '11') return '1 by 1';
  if (trimmed === 'ar43' || trimmed === '43') return '4 by 3';
  if (trimmed === 'ar916' || trimmed === '916') return '9 by 16';
  if (trimmed === 'ar559' || trimmed === '559') return '55 by 9';

  return trimmed;
}

export function resolveThumbnailAsset(path, aspectRatio) {
  if (!path || typeof path !== 'string') {
    path = 'assets/img/project-thumbnails/16 by 9/1.webp';
  }
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('data:') ||
    path.startsWith('blob:')
  ) {
    return path;
  }

  let cleanPath = path.replace(/^(?:\.\/|\/)+/, '');
  const arSubfolder = formatAspectRatioSubfolder(aspectRatio);

  if (!cleanPath.includes('project-thumbnails/')) {
    cleanPath = `assets/img/project-thumbnails/${cleanPath}`;
  }

  if (arSubfolder) {
    const parts = cleanPath.split('project-thumbnails/');
    const prefix = parts[0] + 'project-thumbnails/';
    const filename = parts[1];
    if (filename && !filename.includes('by')) {
      cleanPath = `${prefix}${arSubfolder}/${filename}`;
    }
  }

  return resolveAssetUrl(cleanPath);
}

export default resolveAssetUrl;

