const RATIO_MAP = {
  ar11: '1:1',
  '11': '1:1',
  '1:1': '1:1',
  ar41: '4:1',
  '41': '4:1',
  '4:1': '4:1',
  ar559: '55:9',
  '559': '55:9',
  '55:9': '55:9',
  ar169: '16:9',
  '169': '16:9',
  '16:9': '16:9',
  ar43: '4:3',
  '43': '4:3',
  '4:3': '4:3',
  ar32: '3:2',
  '32': '3:2',
  '3:2': '3:2',
  ar916: '9:16',
  '916': '9:16',
  '9:16': '9:16',
  ar23: '2:3',
  '23': '2:3',
  '2:3': '2:3',
};

const VALID_GROUPS = new Set([
  'Landscape',
  'Ultra-Wide',
  'Portrait',
  'Square',
  'Document / Cert',
  'Custom',
]);

function formatFilenameLabel(rawPath = '') {
  const filename = rawPath.split('/').pop() || '';
  const stem = filename.replace(/\.[^.]+$/, '');
  if (!stem) return '';
  if (/^[0-9a-f]{8}-[0-9a-f-]{10,}$/i.test(stem)) {
    return 'Discord Banner Artwork';
  }
  return stem
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function normalizeStudioAsset(item) {
  if (!item || typeof item !== 'object') return item;

  const src = item.src || item.imgUrl || '';
  const lowerSrc = src.toLowerCase();
  const rawRatio = String(item.aspectRatio || '').trim();
  const lowerRatio = rawRatio.toLowerCase();

  let aspectRatio = RATIO_MAP[lowerRatio] || rawRatio;
  if (!aspectRatio || /^ar\d+$/i.test(aspectRatio)) {
    if (lowerSrc.includes('1 by 1') || lowerSrc.includes('project-logos')) aspectRatio = '1:1';
    else if (lowerSrc.includes('4 by 1')) aspectRatio = '4:1';
    else if (lowerSrc.includes('55 by 9')) aspectRatio = '55:9';
    else if (lowerSrc.includes('9 by 16')) aspectRatio = '9:16';
    else aspectRatio = '16:9';
  }

  // Derive accurate orientationGroup from aspectRatio & source path
  // (also repairs legacy cached items where orientationGroup was defaulted to 'Landscape')
  let orientationGroup = item.orientationGroup;
  const isLegacyRatio = /^ar\d+$/i.test(lowerRatio) || !item.orientationGroup;
  if (aspectRatio === '4:1' || aspectRatio === '55:9') {
    orientationGroup = 'Ultra-Wide';
  } else if (aspectRatio === '1:1') {
    orientationGroup = 'Square';
  } else if (aspectRatio === '9:16' || aspectRatio === '2:3') {
    orientationGroup = 'Portrait';
  } else if (aspectRatio === 'Auto / A4' || /degree|cert/i.test(item.category || '')) {
    orientationGroup = 'Document / Cert';
  } else if (aspectRatio.toLowerCase().includes('custom') || item.orientationGroup === 'Custom') {
    orientationGroup = 'Custom';
  } else if (isLegacyRatio || !VALID_GROUPS.has(orientationGroup)) {
    orientationGroup = 'Landscape';
  }

  // Derive accurate platformTag when missing or generic 'Gallery'
  const rawPlatform = (item.platformTag || item.platform || '').trim();
  let platformTag = rawPlatform;
  if (!platformTag || /^gallery$/i.test(platformTag)) {
    const lowerCat = String(item.category || '').toLowerCase();
    if (lowerSrc.includes('55 by 9')) {
      if (/(hok|gta|graphics-leauge|shoutcasting)/i.test(lowerSrc)) {
        platformTag = 'Gaming Community';
      } else {
        platformTag = 'Google Form';
      }
    } else if (lowerSrc.includes('4 by 1') || lowerSrc.includes('1 by 1') || lowerCat.includes('discord')) {
      platformTag = 'Discord';
    } else if (lowerSrc.includes('9 by 16')) {
      platformTag = 'Instagram';
    } else if (lowerSrc.includes('project-logos') || lowerCat.includes('brand')) {
      platformTag = 'General';
    } else if (lowerSrc.includes('16 by 9')) {
      if (/(bgmi|pubg|minecraft|gta|sima|hok|gangster|roam|luck-spin|watch-party)/i.test(lowerSrc)) {
        platformTag = 'Gaming Community';
      } else {
        platformTag = 'YouTube';
      }
    } else if (/(bgmi|pubg|minecraft|gta|sima|hok|gangster|roam|luck-spin|watch-party)/i.test(lowerSrc)) {
      platformTag = 'Gaming Community';
    } else {
      platformTag = 'General';
    }
  }

  // Clean up generic placeholder titles like "16 by 9 Artwork" or "Brand Logo - logo1.png"
  let title = item.title || 'Studio Asset';
  if (/^\d+\s+by\s+\d+\s+artwork$/i.test(title)) {
    const label = formatFilenameLabel(src);
    title = label ? `${label} (${aspectRatio})` : `${orientationGroup} Artwork (${aspectRatio})`;
  } else if (/^brand logo\s*-\s*/i.test(title)) {
    const label = formatFilenameLabel(src);
    title = label ? `Brand Mark · ${label}` : title.replace(/\.(png|jpg|jpeg|webp)$/i, '');
  }

  return {
    ...item,
    title,
    src,
    imgUrl: src,
    aspectRatio,
    orientationGroup,
    platformTag,
    fit: item.fit || 'contain',
  };
}

export function normalizeStudioAssets(list = []) {
  if (!Array.isArray(list)) return [];
  return list.map(normalizeStudioAsset);
}

export function normalizeAssetPathKey(rawPath = '') {
  let clean = String(rawPath || '').trim().replace(/\\/g, '/');
  try {
    clean = decodeURIComponent(clean);
  } catch {
    // Keep original string if URI decoding fails
  }
  return clean.replace(/^(?:\.\/|\/)+/, '').toLowerCase();
}

function deriveAspectRatioFromThumb(thumb) {
  const folder = String(thumb?.folder || '').toLowerCase();
  const group = thumb?.ratioGroup || '';
  const w = Number(thumb?.width) || 0;
  const h = Number(thumb?.height) || 0;

  if (folder === '1 by 1' || group === 'Square') return '1:1';
  if (folder === '4 by 1') return '4:1';
  if (folder === '55 by 9') return '55:9';
  if (folder === '9 by 16') return '9:16';
  if (folder === '16 by 9') return '16:9';

  if (w > 0 && h > 0) {
    const r = w / h;
    if (r >= 5.0) return '55:9';
    if (r >= 3.0) return '4:1';
    if (r >= 1.65 && r <= 1.9) return '16:9';
    if (r >= 1.4 && r < 1.65) return '3:2';
    if (r >= 1.25 && r < 1.4) return '4:3';
    if (r >= 0.45 && r <= 0.65) return '9:16';
    if (r > 0.65 && r <= 0.85) return '2:3';
    return `${w}:${h}`;
  }
  return 'Custom';
}

export function mergeStudioAssetsWithManifest(existingAssets = [], manifestThumbnails = []) {
  const normalizedExisting = normalizeStudioAssets(existingAssets);
  const byPath = new Map();

  for (const item of normalizedExisting) {
    const key = normalizeAssetPathKey(item?.src || item?.imgUrl);
    if (!key) {
      byPath.set(`id:${item?.id || byPath.size}`, item);
      continue;
    }
    if (!byPath.has(key)) {
      byPath.set(key, item);
    }
  }

  const thumbs = Array.isArray(manifestThumbnails) ? manifestThumbnails : [];
  for (const thumb of thumbs) {
    if (!thumb?.path) continue;
    const key = normalizeAssetPathKey(thumb.path);
    if (byPath.has(key)) {
      const existing = byPath.get(key);
      byPath.set(key, {
        ...existing,
        width: existing.width || thumb.width,
        height: existing.height || thumb.height,
        folder: existing.folder || thumb.folder,
      });
      continue;
    }

    const aspectRatio = deriveAspectRatioFromThumb(thumb);
    const created = normalizeStudioAsset({
      id: `thumb-${key}`,
      title: thumb.title || formatFilenameLabel(thumb.path) || 'Studio Thumbnail',
      description:
        thumb.width && thumb.height
          ? `${thumb.folder || 'Thumbnail'} • ${thumb.width}×${thumb.height}`
          : `Digital Artwork (${thumb.folder || 'Thumbnail'})`,
      src: `./${thumb.path}`,
      imgUrl: `./${thumb.path}`,
      category: thumb.folder === '1 by 1' || thumb.folder === '4 by 1' || thumb.folder === '55 by 9' ? 'Discord Banners' : 'Thumbnails',
      orientationGroup: thumb.ratioGroup || 'Landscape',
      aspectRatio,
      width: thumb.width,
      height: thumb.height,
      folder: thumb.folder,
      fit: 'contain',
    });

    byPath.set(key, created);
  }

  return Array.from(byPath.values());
}
