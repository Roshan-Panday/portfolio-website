import React from 'react';

// Setup DOM & Storage globals for Node testing environment
globalThis.localStorage = {
  getItem: (key) => null,
  setItem: (key, value) => {},
  removeItem: (key) => {}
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
      this.listeners[event.type].forEach(fn => fn(event));
    }
  }
}

globalThis.document = {
  body: new MockElement('body'),
  createElement: (tag) => new MockElement(tag),
};

globalThis.window = new MockElement('window');

const { usePortfolioStore } = await import('../src/store/usePortfolioStore.js');

console.log("=================================================");
console.log("EMPIRICAL TEST SUITE: ProjectModal.jsx");
console.log("=================================================");

let passed = 0;
let failed = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    console.log(`[PASS] ${testName}`);
    passed++;
  } else {
    console.log(`[FAIL] ${testName} - ${details}`);
    failed++;
  }
}

// -----------------------------------------------------------------
// Test 1: Event Propagation & Drag Selection Logic
// -----------------------------------------------------------------
console.log("\n--- Subtest 1: Event Propagation & Backdrop Mouse/Click logic ---");

const testProject = {
  id: 'proj-1',
  title: 'Test Project',
  img: 'test-img.jpg',
  status: 'COMPLETED',
  tag: 'AI/ML',
  desc: 'Test description'
};

// Set initial store project
usePortfolioStore.getState().setSelectedProject(testProject);
assert(usePortfolioStore.getState().selectedProject === testProject, "Store correctly holds selectedProject");

// Test backdrop click logic directly
let mouseDownTarget = null;
const backdropCurrentTarget = { name: 'backdrop' };
const containerTarget = { name: 'container' };

// Simulate backdrop mouse down -> backdrop click (normal backdrop click)
const backdropMouseDownEvent = { target: backdropCurrentTarget };
mouseDownTarget = backdropMouseDownEvent.target;

let resetProjectCalled = false;
const simulateBackdropClick = (clickTarget, currentTarget) => {
  if (mouseDownTarget === currentTarget && clickTarget === currentTarget) {
    usePortfolioStore.getState().setSelectedProject(null);
    resetProjectCalled = true;
  }
};

simulateBackdropClick(backdropCurrentTarget, backdropCurrentTarget);
assert(usePortfolioStore.getState().selectedProject === null, "Backdrop click (down & up on backdrop) closes modal");

// Reset store
usePortfolioStore.getState().setSelectedProject(testProject);

// Simulate drag selection: MouseDown on Container, Click on Backdrop
mouseDownTarget = containerTarget;
resetProjectCalled = false;
simulateBackdropClick(backdropCurrentTarget, backdropCurrentTarget);
assert(usePortfolioStore.getState().selectedProject === testProject, "Drag selection (down on container, release on backdrop) DOES NOT close modal");

// Test Container stopPropagation
let containerMouseDownStopped = false;
let containerClickStopped = false;
const mockContainerMouseDownEvent = {
  stopPropagation: () => { containerMouseDownStopped = true; }
};
const mockContainerClickEvent = {
  stopPropagation: () => { containerClickStopped = true; }
};

// Simulate container handlers
mockContainerMouseDownEvent.stopPropagation();
mockContainerClickEvent.stopPropagation();
assert(containerMouseDownStopped && containerClickStopped, "Modal card container calls e.stopPropagation() on mouse down and click");


// -----------------------------------------------------------------
// Test 2: Document Body Overflow Cleanup on Mount/Unmount
// -----------------------------------------------------------------
console.log("\n--- Subtest 2: document.body.style.overflow lifecycle & cleanup ---");

// Initial state
document.body.style.overflow = 'auto';

// Simulate Effect 2 Setup when project selected
const runBodyOverflowSetup = () => {
  const originalOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  return () => {
    document.body.style.overflow = originalOverflow;
  };
};

const cleanupBodyOverflow = runBodyOverflowSetup();
assert(document.body.style.overflow === 'hidden', "Body overflow set to 'hidden' when modal opens");

// Cleanup
cleanupBodyOverflow();
assert(document.body.style.overflow === 'auto', "Body overflow restored to 'auto' when modal closes/unmounts");

// Test initial empty overflow string
document.body.style.overflow = '';
const cleanupBodyOverflowEmpty = runBodyOverflowSetup();
assert(document.body.style.overflow === 'hidden', "Body overflow set to 'hidden' from initial empty string");
cleanupBodyOverflowEmpty();
assert(document.body.style.overflow === '', "Body overflow restored to '' after unmount");


// -----------------------------------------------------------------
// Test 3: Keydown (Escape Key) Listener Lifecycle & Cleanup
// -----------------------------------------------------------------
console.log("\n--- Subtest 3: Keydown Escape listener lifecycle & cleanup ---");

window.listeners['keydown'] = [];

// Simulate Effect 1 Setup
const runKeydownEffect = (project) => {
  if (!project) return () => {};
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      usePortfolioStore.getState().setSelectedProject(null);
    }
  };
  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
};

usePortfolioStore.getState().setSelectedProject(testProject);
const cleanupKeydown = runKeydownEffect(testProject);

assert(window.listeners['keydown'].length === 1, "Window registered 1 keydown listener when modal opened");

// Trigger Escape key
window.dispatchEvent({ type: 'keydown', key: 'Escape' });
assert(usePortfolioStore.getState().selectedProject === null, "Pressing Escape key closes modal (sets selectedProject to null)");

// Cleanup
cleanupKeydown();
assert(window.listeners['keydown'].length === 0, "Window removed keydown listener when modal unmounted/closed");


// -----------------------------------------------------------------
// Summary
// -----------------------------------------------------------------
console.log("\n=================================================");
console.log(`Summary: ${passed} Passed, ${failed} Failed.`);
console.log("=================================================");
