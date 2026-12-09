const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

const bodyClasses = new Set();
const attributes = new Map([['aria-expanded', 'false'], ['aria-label', 'Open navigation']]);
const listeners = new Map();
let focused = false;

const toggle = {
  addEventListener: (name, callback) => listeners.set(`toggle:${name}`, callback),
  setAttribute: (name, value) => attributes.set(name, value),
  focus: () => { focused = true; },
};

runInNewContext(readFileSync('mobile-nav.js', 'utf8'), {
  document: {
    body: {
      classList: {
        add: (name) => bodyClasses.add(name),
        contains: (name) => bodyClasses.has(name),
        remove: (name) => bodyClasses.delete(name),
        toggle: (name) => bodyClasses.has(name) ? (bodyClasses.delete(name), false) : (bodyClasses.add(name), true),
      },
    },
    querySelector: () => toggle,
    addEventListener: (name, callback) => listeners.set(`document:${name}`, callback),
  },
});

assert(bodyClasses.has('nav-ready'));
listeners.get('toggle:click')();
assert(bodyClasses.has('nav-open'));
assert.equal(attributes.get('aria-expanded'), 'true');
assert.equal(attributes.get('aria-label'), 'Close navigation');

listeners.get('document:keydown')({ key: 'Escape' });
assert(!bodyClasses.has('nav-open'));
assert.equal(attributes.get('aria-expanded'), 'false');
assert.equal(attributes.get('aria-label'), 'Open navigation');
assert(focused);

console.log('Mobile navigation checks passed.');
