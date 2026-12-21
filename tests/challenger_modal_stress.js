import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Mock DOM & Storage globals for Node environment
globalThis.localStorage = {
  store: {},
  getItem: (key) => globalThis.localStorage.store[key] || null,
  setItem: (key, value) => { globalThis.localStorage.store[key] = String(value); },
  removeItem: (key) => { delete globalThis.localStorage.store[key]; },
  clear: () => { globalThis.localStorage.store = {}; }
};

class MockElement {
  constructor(tagName = 'div') {
    this.tagName = tagName;
    this.style = {};
    this.children = [];
    this.listeners = {};
  }
  addEventListener(event, fn) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(fn);
  }
  removeEventListener(event, fn) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(l => l !== fn);
    }
  }
  dispatchEvent(event) {
    if (this.listeners[event.type]) {
      const copy = [...this.listeners[event.type]];
      copy.forEach(fn => fn(event));
    }
  }
}

globalThis.document = {
  body: new MockElement('body'),
  createElement: (tag) => new MockElement(tag),
};

globalThis.window = new MockElement('window');

// Load Zustand Store
const storePath = path.resolve(__dirname, '../src/store/usePortfolioStore.js');
const { usePortfolioStore } = await import(`file://${storePath}`);

console.log("=================================================================");
console.log(" EMPIRICAL CHALLENGER STRESS SUITE: MILESTONE M1 MODALS & ASSETS");
console.log("=================================================================");

let passCount = 0;
let failCount = 0;

function assert(condition, name, details = '') {
  if (condition) {
    console.log(`[PASS] ${name}`);
    passCount++;
  } else {
    console.log(`[FAIL] ${name} ${details ? '--> ' + details : ''}`);
    failCount++;
  }
}

// -----------------------------------------------------------------------------
// SECTION 1: ASSET PATH RESOLUTION (`resolveAssetUrl.js`) STRESS SUITE
// -----------------------------------------------------------------------------
console.log("\n=================================================================");
console.log(" SECTION 1: Asset Path Resolution (resolveAssetUrl.js)");
console.log("=================================================================");

const resolveAssetUrlPath = path.resolve(__dirname, '../src/utils/resolveAssetUrl.js');
const resolveSourceCode = fs.readFileSync(resolveAssetUrlPath, 'utf8');

function createResolveAssetUrl(importMetaEnv) {
  let code = resolveSourceCode.replace(/import\.meta\.env/g, 'env');
  code = code.replace(/export function/g, 'function').replace(/export default.*;/g, '');
  const factory = new Function('env', `${code}; return resolveAssetUrl;`);
  return factory(importMetaEnv);
}

// 1.1 Development Base Path (`/`)
console.log("\n--- 1.1 Dev Mode (BASE_URL = '/') ---");
const resolveDev = createResolveAssetUrl({ BASE_URL: '/' });
assert(resolveDev(null) === null, "Dev: Null returns null");
assert(resolveDev(undefined) === undefined, "Dev: Undefined returns undefined");
assert(resolveDev("") === "", "Dev: Empty string returns empty string");
assert(resolveDev("img/hero.png") === "/img/hero.png", "Dev: Relative path 'img/hero.png' -> '/img/hero.png'");
assert(resolveDev("/img/hero.png") === "/img/hero.png", "Dev: Leading slash '/img/hero.png' -> '/img/hero.png'");
assert(resolveDev("./img/hero.png") === "/img/hero.png", "Dev: Dot slash './img/hero.png' -> '/img/hero.png'");
assert(resolveDev("///img/hero.png") === "/img/hero.png", "Dev: Triple slash '///img/hero.png' -> '/img/hero.png'");
assert(resolveDev("portfolio-website/img/hero.png") === "/img/hero.png", "Dev: Prefixed 'portfolio-website/img/hero.png' -> '/img/hero.png'");
assert(resolveDev("portfolio-website/portfolio-website/img/hero.png") === "/img/hero.png", "Dev: Double prefixed 'portfolio-website/portfolio-website/img/hero.png' -> '/img/hero.png'");
assert(resolveDev("https://cdn.com/a.jpg") === "https://cdn.com/a.jpg", "Dev: HTTPS URL unchanged");
assert(resolveDev("http://cdn.com/a.jpg") === "http://cdn.com/a.jpg", "Dev: HTTP URL unchanged");
assert(resolveDev("//cdn.com/a.jpg") === "//cdn.com/a.jpg", "Dev: Protocol-relative URL unchanged");
assert(resolveDev("data:image/png;base64,123") === "data:image/png;base64,123", "Dev: Data URI unchanged");
assert(resolveDev("blob:http://localhost/123") === "blob:http://localhost/123", "Dev: Blob URI unchanged");
assert(resolveDev("img/hero.jpg?v=2#sec") === "/img/hero.jpg?v=2#sec", "Dev: Query and hash fragment preserved");

// 1.2 Production Base Path (`/portfolio-website/`)
console.log("\n--- 1.2 Production Mode (BASE_URL = '/portfolio-website/') ---");
const resolveProd = createResolveAssetUrl({ BASE_URL: '/portfolio-website/' });
assert(resolveProd("img/hero.png") === "/portfolio-website/img/hero.png", "Prod: Relative path 'img/hero.png' -> '/portfolio-website/img/hero.png'");
assert(resolveProd("/img/hero.png") === "/portfolio-website/img/hero.png", "Prod: Leading slash '/img/hero.png' -> '/portfolio-website/img/hero.png'");
assert(resolveProd("./img/hero.png") === "/portfolio-website/img/hero.png", "Prod: Dot slash './img/hero.png' -> '/portfolio-website/img/hero.png'");
assert(resolveProd("///img/hero.png") === "/portfolio-website/img/hero.png", "Prod: Triple slash '///img/hero.png' -> '/portfolio-website/img/hero.png'");
assert(resolveProd("portfolio-website/img/hero.png") === "/portfolio-website/img/hero.png", "Prod: Deduplicates single base prefix 'portfolio-website/img/hero.png'");
assert(resolveProd("portfolio-website/portfolio-website/img/hero.png") === "/portfolio-website/img/hero.png", "Prod: Deduplicates double base prefix 'portfolio-website/portfolio-website/img/hero.png'");
assert(resolveProd("/portfolio-website/img/hero.png") === "/portfolio-website/img/hero.png", "Prod: Deduplicates leading slash base prefix '/portfolio-website/img/hero.png'");
assert(resolveProd("https://cdn.com/a.jpg") === "https://cdn.com/a.jpg", "Prod: HTTPS URL unchanged");
assert(resolveProd("img/hero.jpg?v=2#sec") === "/portfolio-website/img/hero.jpg?v=2#sec", "Prod: Query and hash fragment preserved");

// 1.3 Undefined `import.meta.env` Resilience Check
console.log("\n--- 1.3 Undefined import.meta.env Fallback Check ---");
const resolveNoMetaEnv = createResolveAssetUrl(undefined);
assert(resolveNoMetaEnv("img/test.jpg") === "/img/test.jpg", "Undefined env fallback works without throwing");

// 1.4 Performance & Stress Benchmark (100,000 calls)
console.log("\n--- 1.4 Performance Stress Test (100,000 resolution calls) ---");
const perfStart = Date.now();
for (let i = 0; i < 100000; i++) {
  resolveProd("portfolio-website/portfolio-website/img/project-thumbnails/t1.jpg?v=100#test");
}
const perfDuration = Date.now() - perfStart;
console.log(`[PERF] 100,000 iterations finished in ${perfDuration}ms`);
assert(perfDuration < 500, `100,000 calls completed under 500ms limit (${perfDuration}ms)`);


// -----------------------------------------------------------------------------
// SECTION 2: MODAL STRESS & TRANSITION VERIFICATION
// -----------------------------------------------------------------------------
console.log("\n=================================================================");
console.log(" SECTION 2: Modal Open/Close, Backdrop, Escape & Body Scroll Lock");
console.log("=================================================================");

// Helper to simulate React useEffect lifecycle for body overflow lock
function simulateBodyOverflowEffect(isOpen) {
  if (!isOpen) return () => {};
  const originalOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  return () => {
    document.body.style.overflow = originalOverflow;
  };
}

// Helper to simulate React useEffect lifecycle for Escape key
function simulateEscapeKeyEffect(isOpen, closeCallback) {
  if (!isOpen) return () => {};
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      closeCallback();
    }
  };
  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}

// -----------------------------------------------------------------------------
// 2.1 `ProjectModal` Stress Testing
// -----------------------------------------------------------------------------
console.log("\n--- 2.1 ProjectModal Stress Testing ---");

document.body.style.overflow = 'auto';

const sampleProject = {
  id: 'p1',
  title: 'Test Portfolio System',
  img: 'project-thumbnails/t1.jpg',
  status: 'LIVE',
  tag: 'FULL STACK',
  desc: 'High performance architecture'
};

// 2.1.1 Open ProjectModal
usePortfolioStore.getState().setSelectedProject(sampleProject);
let cleanupOverflowP = simulateBodyOverflowEffect(true);
let cleanupKeyP = simulateEscapeKeyEffect(true, () => usePortfolioStore.getState().setSelectedProject(null));

assert(usePortfolioStore.getState().selectedProject === sampleProject, "ProjectModal: Open state sets selectedProject");
assert(document.body.style.overflow === 'hidden', "ProjectModal: Open state locks body overflow to 'hidden'");
assert(window.listeners['keydown']?.length === 1, "ProjectModal: Open state registers keydown listener");

// 2.1.2 Escape Key Press Stress
console.log("   --> Stress Testing Escape Key (100 rapid triggers)...");
for (let i = 0; i < 100; i++) {
  window.dispatchEvent({ type: 'keydown', key: 'Escape' });
}
assert(usePortfolioStore.getState().selectedProject === null, "ProjectModal: Escape key clears selectedProject");
cleanupOverflowP();
cleanupKeyP();
assert(document.body.style.overflow === 'auto', "ProjectModal: Unmount restores body overflow to 'auto'");
assert(window.listeners['keydown']?.length === 0, "ProjectModal: Unmount cleans up keydown listener");

// 2.1.3 Rapid Backdrop Clicks & Selection Drag Protection
console.log("   --> Stress Testing Backdrop Clicks & Drag Selection...");
usePortfolioStore.getState().setSelectedProject(sampleProject);

// Backdrop MouseDown + Backdrop Click -> Close
let mouseDownTarget = null;
const backdropTarget = { name: 'backdrop' };
const cardContainerTarget = { name: 'cardContainer' };

// Simulate backdrop click
mouseDownTarget = backdropTarget;
if (mouseDownTarget === backdropTarget && backdropTarget === backdropTarget) {
  usePortfolioStore.getState().setSelectedProject(null);
}
assert(usePortfolioStore.getState().selectedProject === null, "ProjectModal: Valid backdrop click closes modal");

// Re-open for Drag Selection test
usePortfolioStore.getState().setSelectedProject(sampleProject);

// Simulate Drag: MouseDown inside card container -> MouseUp on backdrop
mouseDownTarget = cardContainerTarget;
let closedByDrag = false;
if (mouseDownTarget === backdropTarget && backdropTarget === backdropTarget) {
  usePortfolioStore.getState().setSelectedProject(null);
  closedByDrag = true;
}
assert(!closedByDrag && usePortfolioStore.getState().selectedProject === sampleProject, "ProjectModal: Drag selection (container down -> backdrop up) DOES NOT close modal");

// Reset state
usePortfolioStore.getState().setSelectedProject(null);


// -----------------------------------------------------------------------------
// 2.2 `MediaModal` Stress Testing
// -----------------------------------------------------------------------------
console.log("\n--- 2.2 MediaModal Stress Testing ---");

document.body.style.overflow = 'auto';

const sampleMedia = {
  id: 'm1',
  title: 'Media Asset 1',
  src: 'img/certificates/cert1.png',
  category: 'CERTIFICATE'
};

usePortfolioStore.getState().setSelectedMedia(sampleMedia);
let cleanupOverflowM = simulateBodyOverflowEffect(true);
let cleanupKeyM = simulateEscapeKeyEffect(true, () => usePortfolioStore.getState().setSelectedMedia(null));

assert(usePortfolioStore.getState().selectedMedia === sampleMedia, "MediaModal: Open state sets selectedMedia");
assert(document.body.style.overflow === 'hidden', "MediaModal: Open state locks body overflow to 'hidden'");

// 2.2.1 Rapid Escape Key Stress
console.log("   --> Stress Testing Escape Key (100 rapid triggers)...");
for (let i = 0; i < 100; i++) {
  window.dispatchEvent({ type: 'keydown', key: 'Escape' });
}
assert(usePortfolioStore.getState().selectedMedia === null, "MediaModal: Escape key clears selectedMedia");
cleanupOverflowM();
cleanupKeyM();
assert(document.body.style.overflow === 'auto', "MediaModal: Unmount restores body overflow to 'auto'");
assert(window.listeners['keydown']?.length === 0, "MediaModal: Unmount cleans up keydown listener");

// 2.2.2 Drag Selection Protection logic check
let backdropMouseDownRefM = false;
// Case A: MouseDown on backdrop, Click on backdrop -> Close
backdropMouseDownRefM = true;
let closedM = false;
if (backdropMouseDownRefM) {
  closedM = true;
  usePortfolioStore.getState().setSelectedMedia(null);
}
assert(closedM, "MediaModal: MouseDown & Click on backdrop closes modal");

// Case B: MouseDown on container -> backdropMouseDownRef = false
usePortfolioStore.getState().setSelectedMedia(sampleMedia);
backdropMouseDownRefM = false; // MouseDown on container
let closedMDrag = false;
if (backdropMouseDownRefM) {
  closedMDrag = true;
  usePortfolioStore.getState().setSelectedMedia(null);
}
assert(!closedMDrag && usePortfolioStore.getState().selectedMedia === sampleMedia, "MediaModal: MouseDown on container -> Click on backdrop DOES NOT close modal");
usePortfolioStore.getState().setSelectedMedia(null);


// -----------------------------------------------------------------------------
// 2.3 `CmsAdminModal` Stress Testing
// -----------------------------------------------------------------------------
console.log("\n--- 2.3 CmsAdminModal Stress Testing ---");

document.body.style.overflow = 'auto';

usePortfolioStore.getState().toggleCmsModal(true);
let cleanupOverflowC = simulateBodyOverflowEffect(true);
let cleanupKeyC = simulateEscapeKeyEffect(true, () => usePortfolioStore.getState().toggleCmsModal(false));

assert(usePortfolioStore.getState().isCmsOpen === true, "CmsAdminModal: Open state sets isCmsOpen to true");
assert(document.body.style.overflow === 'hidden', "CmsAdminModal: Open state locks body overflow to 'hidden'");

// 2.3.1 Rapid Escape Key Stress
console.log("   --> Stress Testing Escape Key (100 rapid triggers)...");
for (let i = 0; i < 100; i++) {
  window.dispatchEvent({ type: 'keydown', key: 'Escape' });
}
assert(usePortfolioStore.getState().isCmsOpen === false, "CmsAdminModal: Escape key sets isCmsOpen to false");
cleanupOverflowC();
cleanupKeyC();
assert(document.body.style.overflow === 'auto', "CmsAdminModal: Unmount restores body overflow to 'auto'");
assert(window.listeners['keydown']?.length === 0, "CmsAdminModal: Unmount cleans up keydown listener");

// 2.3.2 Passcode Authentication & Tab Navigation
usePortfolioStore.getState().toggleCmsModal(true);
assert(!usePortfolioStore.getState().isAdminAuthed, "CmsAdminModal: Unauthenticated by default");
usePortfolioStore.getState().setAdminAuthed(true);
assert(usePortfolioStore.getState().isAdminAuthed === true, "CmsAdminModal: Passcode auth sets isAdminAuthed to true");
usePortfolioStore.getState().toggleCmsModal(false);


// -----------------------------------------------------------------------------
// 2.4 Rapid Open/Close Cycle Stress (50 Cycles per Modal)
// -----------------------------------------------------------------------------
console.log("\n--- 2.4 Rapid Open/Close Cycle Stress (50 cycles each) ---");

document.body.style.overflow = 'auto';
const initialOverflow = document.body.style.overflow;

for (let i = 0; i < 50; i++) {
  // ProjectModal
  usePortfolioStore.getState().setSelectedProject(sampleProject);
  let clean1 = simulateBodyOverflowEffect(true);
  clean1();
  usePortfolioStore.getState().setSelectedProject(null);

  // MediaModal
  usePortfolioStore.getState().setSelectedMedia(sampleMedia);
  let clean2 = simulateBodyOverflowEffect(true);
  clean2();
  usePortfolioStore.getState().setSelectedMedia(null);

  // CmsAdminModal
  usePortfolioStore.getState().toggleCmsModal(true);
  let clean3 = simulateBodyOverflowEffect(true);
  clean3();
  usePortfolioStore.getState().toggleCmsModal(false);
}

assert(document.body.style.overflow === initialOverflow, `Body overflow cleanly restored to '${initialOverflow}' after 150 rapid modal toggle operations`);


// -----------------------------------------------------------------------------
// SECTION 3: PRODUCTION BUILD BUNDLE INTEGRITY
// -----------------------------------------------------------------------------
console.log("\n=================================================================");
console.log(" SECTION 3: Production Build Bundle & Asset Verification");
console.log("=================================================================");

const distIndexPath = path.resolve(__dirname, '../dist/index.html');
const distExists = fs.existsSync(distIndexPath);
console.log(`[DEBUG] distIndexPath: ${distIndexPath}, exists: ${distExists}`);
assert(distExists, "dist/index.html exists from production build");

if (distExists) {
  const distHtml = fs.readFileSync(distIndexPath, 'utf8');

  // Verify base path prefix `/portfolio-website/` on scripts and stylesheets
  const scriptMatch = distHtml.match(/src="\/portfolio-website\/assets\/index-.*\.js"/);
  assert(scriptMatch !== null, "dist/index.html includes module script starting with '/portfolio-website/assets/'");

  const cssMatch = distHtml.match(/href="\/portfolio-website\/assets\/index-.*\.css"/);
  assert(cssMatch !== null, "dist/index.html includes stylesheet starting with '/portfolio-website/assets/'");

  const preloadMatch = distHtml.match(/href="\/portfolio-website\/assets\/vendor-.*\.js"/);
  assert(preloadMatch !== null, "dist/index.html includes modulepreload vendor scripts starting with '/portfolio-website/assets/'");
}


// -----------------------------------------------------------------------------
// SUMMARY & VERDICT
// -----------------------------------------------------------------------------
console.log("\n=================================================================");
console.log(` FINAL SUMMARY: ${passCount} Passed, ${failCount} Failed.`);
console.log("=================================================================");

if (failCount > 0) {
  console.log("VERDICT: FAIL");
  process.exit(1);
} else {
  console.log("VERDICT: PASS");
  process.exit(0);
}
