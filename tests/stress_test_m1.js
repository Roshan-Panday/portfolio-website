import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const resolveAssetUrlPath = path.resolve(__dirname, '../src/utils/resolveAssetUrl.js');
const sourceCode = fs.readFileSync(resolveAssetUrlPath, 'utf8');

function createResolveAssetUrl(importMetaEnv) {
  let code = sourceCode.replace(/import\.meta\.env/g, 'env');
  code = code.replace(/export function/g, 'function').replace(/export default.*;/g, '');
  const factory = new Function('env', `${code}; return resolveAssetUrl;`);
  return factory(importMetaEnv);
}

console.log("=================================================");
console.log("CHALLENGER STRESS TEST SUITE - MILESTONE M1");
console.log("=================================================");

let totalPassed = 0;
let totalFailed = 0;

function assertEqual(testName, actual, expected) {
  const actualStr = JSON.stringify(actual);
  const expectedStr = JSON.stringify(expected);
  if (actualStr === expectedStr) {
    console.log(`[PASS] ${testName}`);
    totalPassed++;
  } else {
    console.log(`[FAIL] ${testName}`);
    console.log(`       Actual:   ${actualStr}`);
    console.log(`       Expected: ${expectedStr}`);
    totalFailed++;
  }
}

// Category 1: Non-string inputs & falsy values
console.log("\n--- Category 1: Non-string and Falsy Inputs ---");
const resolveDefault = createResolveAssetUrl({ BASE_URL: '/' });
assertEqual("1.1 null", resolveDefault(null), null);
assertEqual("1.2 undefined", resolveDefault(undefined), undefined);
assertEqual("1.3 false", resolveDefault(false), false);
assertEqual("1.4 0", resolveDefault(0), 0);
assertEqual("1.5 Empty string", resolveDefault(""), "");
assertEqual("1.6 Object", resolveDefault({ key: 'val' }), { key: 'val' });
assertEqual("1.7 Array", resolveDefault([1, 2, 3]), [1, 2, 3]);

// Category 2: Absolute and Special Protocol URLs
console.log("\n--- Category 2: Absolute & Special Protocols ---");
assertEqual("2.1 http://", resolveDefault("http://example.com/a.jpg"), "http://example.com/a.jpg");
assertEqual("2.2 https://", resolveDefault("https://example.com/a.jpg"), "https://example.com/a.jpg");
assertEqual("2.3 Protocol-relative //", resolveDefault("//cdn.example.com/a.jpg"), "//cdn.example.com/a.jpg");
assertEqual("2.4 Data URI", resolveDefault("data:image/svg+xml;utf8,<xml>"), "data:image/svg+xml;utf8,<xml>");
assertEqual("2.5 Blob URI", resolveDefault("blob:http://localhost/uuid"), "blob:http://localhost/uuid");

// Category 3: Path Normalization & Slash Handlings
console.log("\n--- Category 3: Path Normalization ---");
assertEqual("3.1 Simple relative", resolveDefault("images/logo.png"), "/images/logo.png");
assertEqual("3.2 Single leading slash", resolveDefault("/images/logo.png"), "/images/logo.png");
assertEqual("3.3 Multiple leading slashes ///", resolveDefault("///images/logo.png"), "/images/logo.png");
assertEqual("3.4 Leading ./", resolveDefault("./images/logo.png"), "/images/logo.png");
assertEqual("3.5 Repeated ././", resolveDefault("././images/logo.png"), "/images/logo.png");
assertEqual("3.6 Mixed /././", resolveDefault("/././images/logo.png"), "/images/logo.png");
assertEqual("3.7 Path with query string", resolveDefault("img/pic.jpg?v=2"), "/img/pic.jpg?v=2");
assertEqual("3.8 Path with hash fragment", resolveDefault("img/pic.jpg#hero"), "/img/pic.jpg#hero");
assertEqual("3.9 Path with query and hash", resolveDefault("img/pic.jpg?v=2#hero"), "/img/pic.jpg?v=2#hero");

// Category 4: Hardcoded Base 'portfolio-website/' deduplication
console.log("\n--- Category 4: Deduplication of portfolio-website/ ---");
assertEqual("4.1 Single portfolio-website/ prefix", resolveDefault("portfolio-website/img/logo.png"), "/img/logo.png");
assertEqual("4.2 Double portfolio-website/ prefix", resolveDefault("portfolio-website/portfolio-website/img/logo.png"), "/img/logo.png");
assertEqual("4.3 Leading slash portfolio-website/", resolveDefault("/portfolio-website/img/logo.png"), "/img/logo.png");

// Category 5: Custom BASE_URL handling
console.log("\n--- Category 5: Custom BASE_URL ---");
const resolveSubdir = createResolveAssetUrl({ BASE_URL: '/portfolio-website/' });
assertEqual("5.1 Standard asset with custom BASE_URL", resolveSubdir("img/logo.png"), "/portfolio-website/img/logo.png");
assertEqual("5.2 Leading slash asset with custom BASE_URL", resolveSubdir("/img/logo.png"), "/portfolio-website/img/logo.png");
assertEqual("5.3 Prefixed asset with custom BASE_URL", resolveSubdir("portfolio-website/img/logo.png"), "/portfolio-website/img/logo.png");
assertEqual("5.4 Redundant BASE_URL prefix", resolveSubdir("/portfolio-website/portfolio-website/img/logo.png"), "/portfolio-website/img/logo.png");

const resolveNoSlashBase = createResolveAssetUrl({ BASE_URL: '/my-portfolio' });
assertEqual("5.5 BASE_URL without trailing slash", resolveNoSlashBase("img/logo.png"), "/my-portfolio/img/logo.png");

// Category 6: Performance Benchmark (Stress Harness)
console.log("\n--- Category 6: Performance & Execution Stress ---");
const iterations = 100000;
const startTime = Date.now();
for (let i = 0; i < iterations; i++) {
  resolveDefault("portfolio-website/portfolio-website/img/hero-banner.png?v=10#section");
}
const elapsedTime = Date.now() - startTime;
console.log(`[PERF] 100,000 resolveAssetUrl calls took ${elapsedTime}ms (${(elapsedTime / iterations).toFixed(4)}ms/call)`);
if (elapsedTime < 500) {
  console.log(`[PASS] Performance benchmark passed (<500ms target).`);
  totalPassed++;
} else {
  console.log(`[WARN] Performance slower than expected (${elapsedTime}ms).`);
}

// Category 7: ProjectModal.jsx Static & Structural Auditing
console.log("\n--- Category 7: ProjectModal.jsx Code Integrity Check ---");
const modalPath = path.resolve(__dirname, '../src/components/ProjectModal.jsx');
const modalSource = fs.readFileSync(modalPath, 'utf8');

const checks = [
  { name: "Uses resolveAssetUrl for image src", check: modalSource.includes('resolveAssetUrl(selectedProject.img)') },
  { name: "Prevents background scroll on mount", check: modalSource.includes("document.body.style.overflow = 'hidden'") },
  { name: "Restores background scroll on unmount", check: modalSource.includes("document.body.style.overflow = originalOverflow") },
  { name: "Tracks mouseDownTargetRef to prevent drag-release accidental close", check: modalSource.includes("mouseDownTargetRef.current = e.target") },
  { name: "Validates click target against mouseDown target", check: modalSource.includes("mouseDownTargetRef.current === e.currentTarget && e.target === e.currentTarget") },
  { name: "Stops event propagation on modal container click/mousedown", check: modalSource.includes("onMouseDown={(e) => e.stopPropagation()}") && modalSource.includes("onClick={(e) => e.stopPropagation()}") },
  { name: "Safely accesses optional fields (tech stack optional chaining)", check: modalSource.includes("selectedProject.tech?.map") },
  { name: "Guards key highlights rendering", check: modalSource.includes("selectedProject.features &&") },
  { name: "Provides fallback for challenge & solution text", check: modalSource.includes("selectedProject.challenge ||") && modalSource.includes("selectedProject.solution ||") },
  { name: "Handles Escape key to close modal", check: modalSource.includes("e.key === 'Escape'") }
];

for (const c of checks) {
  if (c.check) {
    console.log(`[PASS] ProjectModal: ${c.name}`);
    totalPassed++;
  } else {
    console.log(`[FAIL] ProjectModal: ${c.name}`);
    totalFailed++;
  }
}

console.log("\n=================================================");
console.log(`STRESS TEST SUMMARY: ${totalPassed} Passed, ${totalFailed} Failed.`);
console.log("=================================================");

if (totalFailed > 0) {
  process.exit(1);
}
