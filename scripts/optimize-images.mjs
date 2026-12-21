import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const IMG_ROOT = path.join(ROOT, 'public', 'assets', 'img');
const THUMBNAILS_ROOT = path.join(IMG_ROOT, 'project-thumbnails');
const UPLOAD_ROOT = path.join(IMG_ROOT, 'upload');
const MANIFEST_PATH = path.join(ROOT, 'src', 'redesign', 'data', 'mediaManifest.json');
const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.jfif']);

const STATIC_TARGETS = [
  'src/data.js',
  'public/portfolioData.json',
  'src/data/showcaseData.js',
  'src/components/showcase/showcaseData.js',
  'index.html',
];

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function slugifyBaseName(rawName) {
  const cleaned = rawName
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'image';
}

function getMaxWidth(relFromImgRoot) {
  const lower = relFromImgRoot.toLowerCase();
  if (
    lower.startsWith('project-thumbnails/') ||
    lower.startsWith('project-logos/')
  ) {
    return 960;
  }
  if (
    lower.startsWith('upload/') ||
    lower === 'profile.jpg' ||
    lower === 'profile.jpeg' ||
    lower === 'profile.png' ||
    lower === 'profile.webp' ||
    lower === 'camp.jpg' ||
    lower === 'camp.jpeg' ||
    lower === 'camp.png' ||
    lower === 'camp.webp' ||
    lower.startsWith('certificates/')
  ) {
    return 1200;
  }
  return 1200;
}

async function walkFiles(dir) {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch (err) {
    if (err && err.code === 'ENOENT') return [];
    throw err;
  }
  const results = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walkFiles(full)));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function getThumbnailFolder(relPath) {
  if (relPath.startsWith('assets/img/project-thumbnails/')) {
    const inner = relPath.slice('assets/img/project-thumbnails/'.length);
    const dir = path.posix.dirname(inner);
    return dir === '.' ? 'project-thumbnails' : dir;
  }
  if (relPath.startsWith('assets/img/upload/')) {
    const inner = relPath.slice('assets/img/upload/'.length);
    const dir = path.posix.dirname(inner);
    return dir === '.' ? 'upload' : `upload/${dir}`;
  }
  return path.posix.dirname(relPath);
}

function titleFromRelPath(relPath) {
  const stem = path.posix.basename(relPath, path.posix.extname(relPath));
  if (/^[0-9a-f]{8}-[0-9a-f-]{10,}$/i.test(stem)) {
    return 'Discord Banner Artwork';
  }
  return (
    stem
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/\b\w/g, (ch) => ch.toUpperCase()) || 'Thumbnail'
  );
}

function classifyRatioGroup(width, height, folder) {
  if (width > 0 && height > 0) {
    const ratio = width / height;
    if (ratio >= 0.92 && ratio <= 1.08) return 'Square';
    if (ratio >= 3.0) return 'Ultra-Wide';
    if (ratio >= 1.25 && ratio <= 2.15) return 'Landscape';
    if (ratio >= 0.45 && ratio <= 0.85) return 'Portrait';
    return 'Custom';
  }
  const lowerFolder = String(folder || '').toLowerCase();
  if (lowerFolder.includes('1 by 1')) return 'Square';
  if (lowerFolder.includes('4 by 1') || lowerFolder.includes('55 by 9')) return 'Ultra-Wide';
  if (lowerFolder.includes('9 by 16')) return 'Portrait';
  if (lowerFolder.includes('16 by 9')) return 'Landscape';
  return 'Custom';
}

async function collectTargetFiles() {
  const files = [];
  for (const rel of STATIC_TARGETS) {
    const abs = path.join(ROOT, rel);
    try {
      const stat = await fs.stat(abs);
      if (stat.isFile()) files.push(abs);
    } catch {
      // Skip missing optional targets
    }
  }
  const redesignDir = path.join(ROOT, 'src', 'redesign');
  try {
    const redesignFiles = await walkFiles(redesignDir);
    for (const f of redesignFiles) {
      if (/\.(js|jsx|ts|tsx|css|html|json)$/i.test(f)) {
        files.push(f);
      }
    }
  } catch {
    // Skip if missing
  }
  return [...new Set(files)];
}

async function main() {
  const allFiles = (await walkFiles(IMG_ROOT)).sort((a, b) =>
    toPosix(a).localeCompare(toPosix(b))
  );

  const imageFiles = allFiles.filter((filePath) => {
    const base = path.basename(filePath).toLowerCase();
    if (base === '.gitkeep' || base.endsWith('.json')) return false;
    return IMAGE_EXTS.has(path.extname(filePath).toLowerCase());
  });

  // Plan collision-free normalized output paths per directory
  const usedByDir = new Map();
  const plan = [];

  for (const absSrc of imageFiles) {
    const relFromImg = toPosix(path.relative(IMG_ROOT, absSrc));
    const dirPosix = path.posix.dirname(relFromImg);
    const ext = path.extname(relFromImg);
    const rawBase = path.basename(relFromImg, ext);
    const slugBase = slugifyBaseName(rawBase);

    if (!usedByDir.has(dirPosix)) {
      usedByDir.set(dirPosix, new Set());
    }
    const used = usedByDir.get(dirPosix);

    let candidateBase = slugBase;
    let counter = 2;
    while (used.has(`${candidateBase}.webp`)) {
      candidateBase = `${slugBase}-${counter}`;
      counter += 1;
    }
    used.add(`${candidateBase}.webp`);

    const targetFileName = `${candidateBase}.webp`;
    const newRelFromImg =
      dirPosix === '.' ? targetFileName : `${dirPosix}/${targetFileName}`;
    const absDest = path.join(IMG_ROOT, ...newRelFromImg.split('/'));

    plan.push({
      absSrc,
      absDest,
      oldRel: `assets/img/${relFromImg}`,
      newRel: `assets/img/${newRelFromImg}`,
      relFromImg,
      newRelFromImg,
      oldBase: path.basename(relFromImg),
      newBase: targetFileName,
      maxWidth: getMaxWidth(relFromImg),
    });
  }

  let totalBytesBefore = 0;
  let totalBytesAfter = 0;
  let convertedCount = 0;
  let skippedWebpCount = 0;
  const oldToNew = [];
  const staged = [];

  // Phase 1: convert non-.webp images to temporary .webp files (skip re-compressing already-optimized .webp files).
  for (let i = 0; i < plan.length; i += 1) {
    const item = plan[i];
    const srcStat = await fs.stat(item.absSrc);
    totalBytesBefore += srcStat.size;

    const isAlreadyWebp = path.extname(item.absSrc).toLowerCase() === '.webp';

    if (isAlreadyWebp) {
      skippedWebpCount += 1;
      totalBytesAfter += srcStat.size;

      if (item.absSrc !== item.absDest) {
        const tempPath = path.join(
          path.dirname(item.absDest),
          `.tmp-ren-${process.pid}-${i}.webp`
        );
        await fs.mkdir(path.dirname(item.absDest), { recursive: true });
        await fs.rename(item.absSrc, tempPath);
        staged.push({ ...item, writePath: tempPath, skipRemoveSrc: true });
        oldToNew.push(item);
      }
      continue;
    }

    const writePath = path.join(
      path.dirname(item.absDest),
      `.tmp-opt-${process.pid}-${i}.webp`
    );

    await fs.mkdir(path.dirname(item.absDest), { recursive: true });

    await sharp(item.absSrc)
      .rotate()
      .resize({ width: item.maxWidth, withoutEnlargement: true })
      .webp({ quality: 80, effort: 5 })
      .toFile(writePath);

    const outStat = await fs.stat(writePath);
    if (!outStat.size || outStat.size <= 0) {
      await fs.rm(writePath, { force: true });
      throw new Error(`Output .webp is empty for ${item.oldRel}`);
    }

    totalBytesAfter += outStat.size;
    convertedCount += 1;
    staged.push({ ...item, writePath, skipRemoveSrc: false });

    if (item.oldRel !== item.newRel) {
      oldToNew.push(item);
    }
  }

  // Phase 2: remove converted source files, then move temp .webp files to final paths.
  for (const item of staged) {
    if (!item.skipRemoveSrc) {
      await fs.rm(item.absSrc, { force: true });
    }
  }
  for (const item of staged) {
    await fs.rename(item.writePath, item.absDest);
  }

  // Build manifest from all .webp files now in public/assets/img/
  const finalFiles = (await walkFiles(IMG_ROOT))
    .filter((f) => path.extname(f).toLowerCase() === '.webp')
    .map((f) => `assets/img/${toPosix(path.relative(IMG_ROOT, f))}`)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  // Recursively collect all thumbnails in project-thumbnails/ (root + all subfolders) + upload/
  const thumbnailAbsFiles = [
    ...(await walkFiles(THUMBNAILS_ROOT)),
    ...(await walkFiles(UPLOAD_ROOT)),
  ]
    .filter((f) => path.extname(f).toLowerCase() === '.webp')
    .sort((a, b) =>
      toPosix(a).localeCompare(toPosix(b), undefined, { numeric: true })
    );

  const allThumbnails = [];
  for (const absFile of thumbnailAbsFiles) {
    const relPath = `assets/img/${toPosix(path.relative(IMG_ROOT, absFile))}`;
    const meta = await sharp(absFile).metadata();
    const width = meta.width || 0;
    const height = meta.height || 0;
    const folder = getThumbnailFolder(relPath);
    const title = titleFromRelPath(relPath);
    const ratioGroup = classifyRatioGroup(width, height, folder);

    allThumbnails.push({
      path: relPath,
      title,
      width,
      height,
      ratioGroup,
      folder,
    });
  }

  const manifest = {
    profile: finalFiles.find((p) => p === 'assets/img/profile.webp') || null,
    camp: finalFiles.find((p) => p === 'assets/img/camp.webp') || null,
    widescreen16x9: finalFiles.filter((p) =>
      p.startsWith('assets/img/project-thumbnails/16 by 9/')
    ),
    vertical9x16: finalFiles.filter((p) =>
      p.startsWith('assets/img/project-thumbnails/9 by 16/')
    ),
    square1x1: finalFiles.filter((p) =>
      p.startsWith('assets/img/project-thumbnails/1 by 1/')
    ),
    banner4x1: finalFiles.filter((p) =>
      p.startsWith('assets/img/project-thumbnails/4 by 1/')
    ),
    wide55x9: finalFiles.filter((p) =>
      p.startsWith('assets/img/project-thumbnails/55 by 9/')
    ),
    certificates: finalFiles.filter((p) =>
      p.startsWith('assets/img/certificates/')
    ),
    logos: finalFiles.filter((p) =>
      p.startsWith('assets/img/project-logos/')
    ),
    allThumbnails,
  };

  await fs.mkdir(path.dirname(MANIFEST_PATH), { recursive: true });
  await fs.writeFile(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  // Update references across target files (longest path first)
  const sortedReplacements = [...oldToNew].sort(
    (a, b) => b.oldRel.length - a.oldRel.length
  );

  // Also map bare filenames inside 16 by 9 for HeroEditorial.jsx THUMBNAIL_FILES
  const hero16x9Renames = oldToNew
    .filter((item) => item.oldRel.startsWith('assets/img/project-thumbnails/16 by 9/'))
    .sort((a, b) => b.oldBase.length - a.oldBase.length);

  const targetFiles = await collectTargetFiles();
  let filesUpdated = 0;

  for (const filePath of targetFiles) {
    if (path.resolve(filePath) === path.resolve(MANIFEST_PATH)) continue;
    let content = await fs.readFile(filePath, 'utf8');
    const original = content;

    for (const item of sortedReplacements) {
      if (content.includes(item.oldRel)) {
        content = content.split(item.oldRel).join(item.newRel);
      }
      const encOld = item.oldRel
        .split('/')
        .map((seg) => encodeURIComponent(seg))
        .join('/');
      const encNew = item.newRel
        .split('/')
        .map((seg) => encodeURIComponent(seg))
        .join('/');
      if (encOld !== item.oldRel && content.includes(encOld)) {
        content = content.split(encOld).join(encNew);
      }
    }

    if (toPosix(filePath).endsWith('src/redesign/sections/HeroEditorial.jsx')) {
      for (const item of hero16x9Renames) {
        for (const q of ["'", '"']) {
          const from = `${q}${item.oldBase}${q}`;
          const to = `${q}${item.newBase}${q}`;
          if (content.includes(from)) {
            content = content.split(from).join(to);
          }
        }
      }
    }

    if (content !== original) {
      await fs.writeFile(filePath, content, 'utf8');
      filesUpdated += 1;
    }
  }

  const mbBefore = (totalBytesBefore / (1024 * 1024)).toFixed(2);
  const mbAfter = (totalBytesAfter / (1024 * 1024)).toFixed(2);

  console.log(`Converted images: ${convertedCount}`);
  console.log(`Skipped already-optimized .webp: ${skippedWebpCount}`);
  console.log(`Renamed/updated paths: ${oldToNew.length}`);
  console.log(`Files updated: ${filesUpdated}`);
  console.log(`Total size: ${mbBefore} MB -> ${mbAfter} MB`);
  console.log(`Total thumbnails found: ${allThumbnails.length}`);
  console.log('Manifest counts:', {
    profile: manifest.profile ? 1 : 0,
    camp: manifest.camp ? 1 : 0,
    widescreen16x9: manifest.widescreen16x9.length,
    vertical9x16: manifest.vertical9x16.length,
    square1x1: manifest.square1x1.length,
    banner4x1: manifest.banner4x1.length,
    wide55x9: manifest.wide55x9.length,
    certificates: manifest.certificates.length,
    logos: manifest.logos.length,
    allThumbnails: manifest.allThumbnails.length,
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
