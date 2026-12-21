import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const CANONICAL_BASE = 'https://roshan-panday.github.io/portfolio-website';

const REQUIRED_FILES = [
  'index.html',
  '404.html',
  'robots.txt',
  'sitemap.xml',
  'site.webmanifest',
  'humans.txt',
  '.well-known/security.txt',
  'llms.txt',
  'favicon.svg',
  'favicon.png',
  'portfolioData.json',
  'assets/img/profile.webp',
];

const TEXT_CHECK_FILES = [
  'index.html',
  '404.html',
  'robots.txt',
  'sitemap.xml',
  'site.webmanifest',
  'humans.txt',
  '.well-known/security.txt',
  'llms.txt',
  'portfolioData.json',
];

async function walkDist(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkDist(full)));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

async function main() {
  try {
    const stat = await fs.stat(DIST_DIR);
    if (!stat.isDirectory()) {
      throw new Error('dist exists but is not a directory');
    }
  } catch {
    console.error('ERROR: dist/ directory not found. Run `npm run build` first.');
    process.exit(1);
  }

  const allFiles = await walkDist(DIST_DIR);
  let totalBytes = 0;
  for (const file of allFiles) {
    const s = await fs.stat(file);
    totalBytes += s.size;
  }

  const missing = [];
  for (const rel of REQUIRED_FILES) {
    const abs = path.join(DIST_DIR, ...rel.split('/'));
    try {
      const s = await fs.stat(abs);
      if (!s.isFile() || s.size === 0) missing.push(rel);
    } catch {
      missing.push(rel);
    }
  }

  // Check built JS/CSS bundles exist
  const assetsDir = path.join(DIST_DIR, 'assets');
  let jsCount = 0;
  let cssCount = 0;
  try {
    const assetEntries = await fs.readdir(assetsDir);
    jsCount = assetEntries.filter((f) => f.endsWith('.js')).length;
    cssCount = assetEntries.filter((f) => f.endsWith('.css')).length;
  } catch {
    // handled below
  }

  const failures = [];
  if (jsCount === 0) failures.push('No built .js bundles found in dist/assets/');
  if (cssCount === 0) failures.push('No built .css bundles found in dist/assets/');

  // Check index.html structure
  const indexHtml = await fs.readFile(path.join(DIST_DIR, 'index.html'), 'utf8');
  if (!indexHtml.includes('application/ld+json') || !indexHtml.includes('@graph')) {
    failures.push('dist/index.html missing JSON-LD @graph');
  }
  if (!indexHtml.includes(`${CANONICAL_BASE}/`)) {
    failures.push(`dist/index.html missing canonical base ${CANONICAL_BASE}/`);
  }
  if (!indexHtml.includes('/portfolio-website/assets/')) {
    failures.push('dist/index.html missing /portfolio-website/assets/ bundle paths');
  }

  // Check sitemap.xml rules (HashRouter root-only, no priority/changefreq, 2026-12-21)
  const sitemapXml = await fs.readFile(path.join(DIST_DIR, 'sitemap.xml'), 'utf8');
  if (sitemapXml.includes('<priority>') || sitemapXml.includes('<changefreq>')) {
    failures.push('dist/sitemap.xml must omit <priority> and <changefreq>');
  }
  if (!sitemapXml.includes('<lastmod>2026-12-21</lastmod>')) {
    failures.push('dist/sitemap.xml missing <lastmod>2026-12-21</lastmod>');
  }

  // Check security.txt RFC 9116 expiry
  const securityTxt = await fs.readFile(
    path.join(DIST_DIR, '.well-known', 'security.txt'),
    'utf8'
  );
  if (!securityTxt.includes('Expires: 2027-12-31T00:00:00.000Z')) {
    failures.push('dist/.well-known/security.txt missing required Expires header');
  }

  // Scan key text outputs for forbidden old email or localhost: leaks
  for (const rel of TEXT_CHECK_FILES) {
    const abs = path.join(DIST_DIR, ...rel.split('/'));
    try {
      const content = await fs.readFile(abs, 'utf8');
      if (/roshan\.panday@gmail\.com/i.test(content)) {
        failures.push(`Old email found in dist/${rel}`);
      }
      if (/localhost:/i.test(content)) {
        failures.push(`localhost: reference found in dist/${rel}`);
      }
    } catch {
      // missing already tracked
    }
  }

  const sizeMB = (totalBytes / (1024 * 1024)).toFixed(2);
  console.log(`dist/ files: ${allFiles.length} (${jsCount} JS, ${cssCount} CSS)`);
  console.log(`dist/ total size: ${sizeMB} MB (${totalBytes} bytes)`);
  console.log(`missing count: ${missing.length}`);
  if (missing.length > 0) {
    console.error('Missing required files:', missing);
  }
  if (failures.length > 0) {
    console.error('Verification failures:', failures);
  }

  if (missing.length > 0 || failures.length > 0) {
    process.exit(1);
  }

  console.log('verify-dist: ALL CHECKS PASSED');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
