import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const resolveAssetUrlPath = path.resolve(__dirname, '../src/utils/resolveAssetUrl.js');
const sourceCode = fs.readFileSync(resolveAssetUrlPath, 'utf8');

// Function generator to test resolveAssetUrl under different import.meta.env values
function createResolveAssetUrl(importMetaEnv) {
  // Replace import.meta.env with a safe reference
  let code = sourceCode.replace(/import\.meta\.env/g, 'env');
  // Remove export keywords
  code = code.replace(/export function/g, 'function').replace(/export default.*;/g, '');
  
  const factory = new Function('env', `${code}; return resolveAssetUrl;`);
  return factory(importMetaEnv);
}

console.log("=================================================");
console.log("EMPIRICAL TEST 1: Direct Execution in Node (env undefined)");
console.log("=================================================");
try {
  const resolveNoEnv = createResolveAssetUrl(undefined);
  const res = resolveNoEnv("img/test.jpg");
  console.log("Result without env:", res);
} catch (err) {
  console.log("CONFIRMED BUG: Throws error when import.meta.env is undefined!");
  console.log("Error details:", err.message);
}

console.log("\n=================================================");
console.log("EMPIRICAL TEST 2: Testing edge cases (env.BASE_URL = '/')");
console.log("=================================================");
const resolveWithRootBase = createResolveAssetUrl({ BASE_URL: '/' });

const testCasesRoot = [
  { name: "1. Empty string", input: "", expected: "" },
  { name: "2. Undefined input", input: undefined, expected: undefined },
  { name: "3. Null input", input: null, expected: null },
  { name: "4. Number input", input: 123, expected: 123 },
  { name: "5. Object input", input: { a: 1 }, expected: { a: 1 } },
  { name: "6. Standard relative path", input: "img/pic.jpg", expected: "/img/pic.jpg" },
  { name: "7. Leading ./ path", input: "./img/pic.jpg", expected: "/img/pic.jpg" },
  { name: "8. Double leading ./", input: "././img/pic.jpg", expected: "/img/pic.jpg" },
  { name: "9. Leading slash", input: "/img/pic.jpg", expected: "/img/pic.jpg" },
  { name: "10. Triple slash", input: "///img/pic.jpg", expected: "/img/pic.jpg" },
  { name: "11. HTTP URL", input: "http://example.com/pic.jpg", expected: "http://example.com/pic.jpg" },
  { name: "12. HTTPS URL", input: "https://example.com/pic.jpg", expected: "https://example.com/pic.jpg" },
  { name: "13. Protocol-relative URL //", input: "//cdn.com/pic.jpg", expected: "//cdn.com/pic.jpg" },
  { name: "14. Data URL", input: "data:image/png;base64,123", expected: "data:image/png;base64,123" },
  { name: "15. Hardcoded base path 'portfolio-website/'", input: "portfolio-website/img/pic.jpg", expected: "/img/pic.jpg" },
  { name: "16. Duplicate base path 'portfolio-website/portfolio-website/'", input: "portfolio-website/portfolio-website/img/pic.jpg", expected: "/img/pic.jpg" },
  { name: "17. Blob URL", input: "blob:http://localhost/123", expected: "blob:http://localhost/123" }
];

let passCount = 0;
let failCount = 0;

for (const tc of testCasesRoot) {
  try {
    const actual = resolveWithRootBase(tc.input);
    const actualStr = JSON.stringify(actual);
    const expectedStr = JSON.stringify(tc.expected);
    if (actualStr === expectedStr) {
      console.log(`[PASS] ${tc.name}`);
      passCount++;
    } else {
      console.log(`[FAIL] ${tc.name}`);
      console.log(`       Input:    ${JSON.stringify(tc.input)}`);
      console.log(`       Expected: ${expectedStr}`);
      console.log(`       Actual:   ${actualStr}`);
      failCount++;
    }
  } catch (err) {
    console.log(`[ERROR] ${tc.name}: ${err.message}`);
    failCount++;
  }
}

console.log("\n=================================================");
console.log("EMPIRICAL TEST 3: Custom BASE_URL = '/ignite-node/'");
console.log("=================================================");
const resolveWithCustomBase = createResolveAssetUrl({ BASE_URL: '/ignite-node/' });

const testCasesCustom = [
  { name: "A. Relative path with BASE_URL", input: "img/pic.jpg", expected: "/ignite-node/img/pic.jpg" },
  { name: "B. Leading slash with BASE_URL", input: "/img/pic.jpg", expected: "/ignite-node/img/pic.jpg" },
  { name: "C. Path starting with base 'ignite-node/img/pic.jpg'", input: "ignite-node/img/pic.jpg", expected: "/ignite-node/img/pic.jpg" },
  { name: "D. Duplicate base path '/ignite-node/ignite-node/img/pic.jpg'", input: "/ignite-node/ignite-node/img/pic.jpg", expected: "/ignite-node/img/pic.jpg" },
];

for (const tc of testCasesCustom) {
  try {
    const actual = resolveWithCustomBase(tc.input);
    const actualStr = JSON.stringify(actual);
    const expectedStr = JSON.stringify(tc.expected);
    if (actualStr === expectedStr) {
      console.log(`[PASS] ${tc.name}`);
      passCount++;
    } else {
      console.log(`[FAIL] ${tc.name}`);
      console.log(`       Input:    ${JSON.stringify(tc.input)}`);
      console.log(`       Expected: ${expectedStr}`);
      console.log(`       Actual:   ${actualStr}`);
      failCount++;
    }
  } catch (err) {
    console.log(`[ERROR] ${tc.name}: ${err.message}`);
    failCount++;
  }
}

console.log(`\nFinal Test Results: ${passCount} Passed, ${failCount} Failed.`);
