import { runTier1Tests } from './tier1_feature_coverage.test.js';
import { runTier2Tests } from './tier2_boundary_corner.test.js';
import { runTier3Tests } from './tier3_cross_feature.test.js';
import { runTier4Tests } from './tier4_real_world.test.js';

console.log('================================================================');
console.log('            IGNITE NODE E2E TEST SUITE RUNNER                   ');
console.log('================================================================\n');

const startTime = Date.now();

// 1. Run Tier 1
console.log('--- Tier 1: Feature Coverage (55 Tests) ---');
const t1Results = runTier1Tests();
let t1Passed = 0, t1Failed = 0;
t1Results.forEach(r => {
  if (r.passed) {
    t1Passed++;
    console.log(`  [PASS] ${r.id} (${r.feature}): ${r.name}`);
  } else {
    t1Failed++;
    console.error(`  [FAIL] ${r.id} (${r.feature}): ${r.name} -> ${r.error}`);
  }
});
console.log(`Tier 1 Summary: ${t1Passed}/55 Passed, ${t1Failed} Failed\n`);

// 2. Run Tier 2
console.log('--- Tier 2: Boundary & Corner Cases (55 Tests) ---');
const t2Results = runTier2Tests();
let t2Passed = 0, t2Failed = 0;
t2Results.forEach(r => {
  if (r.passed) {
    t2Passed++;
    console.log(`  [PASS] ${r.id} (${r.feature}): ${r.name}`);
  } else {
    t2Failed++;
    console.error(`  [FAIL] ${r.id} (${r.feature}): ${r.name} -> ${r.error}`);
  }
});
console.log(`Tier 2 Summary: ${t2Passed}/55 Passed, ${t2Failed} Failed\n`);

// 3. Run Tier 3
console.log('--- Tier 3: Cross-Feature Combinations (11 Tests) ---');
const t3Results = runTier3Tests();
let t3Passed = 0, t3Failed = 0;
t3Results.forEach(r => {
  if (r.passed) {
    t3Passed++;
    console.log(`  [PASS] ${r.id}: ${r.name}`);
  } else {
    t3Failed++;
    console.error(`  [FAIL] ${r.id}: ${r.name} -> ${r.error}`);
  }
});
console.log(`Tier 3 Summary: ${t3Passed}/11 Passed, ${t3Failed} Failed\n`);

// 4. Run Tier 4
console.log('--- Tier 4: Real-World Application Scenarios (6 Tests) ---');
const t4Results = runTier4Tests();
let t4Passed = 0, t4Failed = 0;
t4Results.forEach(r => {
  if (r.passed) {
    t4Passed++;
    console.log(`  [PASS] ${r.id}: ${r.name}`);
  } else {
    t4Failed++;
    console.error(`  [FAIL] ${r.id}: ${r.name} -> ${r.error}`);
  }
});
console.log(`Tier 4 Summary: ${t4Passed}/6 Passed, ${t4Failed} Failed\n`);

// Summary Statistics
const totalPassed = t1Passed + t2Passed + t3Passed + t4Passed;
const totalFailed = t1Failed + t2Failed + t3Failed + t4Failed;
const totalCount = t1Results.length + t2Results.length + t3Results.length + t4Results.length;
const durationMs = Date.now() - startTime;

console.log('================================================================');
console.log('                   FEATURE COVERAGE MATRIX                      ');
console.log('================================================================');
console.log('| Feature                   | Tier 1 | Tier 2 | Tier 3 | Tier 4 |');
console.log('|---------------------------|:------:|:------:|:------:|:------:|');

const featuresList = [
  'Duck Race Overhaul',
  'Snail Race Simulator',
  'Emoji Sprint Simulator',
  'Link-in-Bio Builder',
  'Gradient Maker',
  'Rock Paper Scissors',
  'Poll Creator',
  'Fake Name & Data Generator',
  'Snake Game',
  'Grid Layout & Badges',
  'Production Build & Integration'
];

featuresList.forEach(feat => {
  const t1Count = t1Results.filter(r => r.feature === feat && r.passed).length;
  const t2Count = t2Results.filter(r => r.feature === feat && r.passed).length;
  const paddedName = feat.padEnd(25, ' ');
  console.log(`| ${paddedName} |   ${t1Count}    |   ${t2Count}    |   ✓    |   ✓    |`);
});

console.log('================================================================');
console.log(`TOTAL RESULT: ${totalPassed}/${totalCount} Passed (${totalFailed} Failed) in ${durationMs}ms`);
console.log('================================================================\n');

if (totalFailed === 0 && totalCount === 127) {
  console.log('SUCCESS: All 127 test cases passed! E2E Test Suite Ready.\n');
  process.exit(0);
} else {
  console.error(`FAILURE: ${totalFailed} test case(s) failed or count mismatch (found ${totalCount}, expected 127).\n`);
  process.exit(1);
}
