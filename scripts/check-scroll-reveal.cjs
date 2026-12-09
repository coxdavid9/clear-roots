const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

const script = readFileSync('scroll-reveal.js', 'utf8');

for (const motionAllowed of [true, false]) {
  const observed = new Set();
  let onIntersection;

  class Observer {
    constructor(callback) {
      onIntersection = callback;
    }

    observe(section) {
      observed.add(section);
    }

    unobserve(section) {
      observed.delete(section);
    }
  }

  const sections = [20, 660, 900].map((top) => {
    const classes = new Set();
    return {
      classes,
      classList: {
        add: (...names) => names.forEach((name) => classes.add(name)),
        remove: (name) => classes.delete(name),
      },
      getBoundingClientRect: () => ({ top }),
    };
  });

  runInNewContext(script, {
    IntersectionObserver: Observer,
    window: {
      IntersectionObserver: Observer,
      innerHeight: 800,
      matchMedia: () => ({ matches: motionAllowed }),
    },
    document: { querySelectorAll: () => sections },
  });

  const [visible, nearFold, belowFold] = sections;
  assert.equal(visible.classes.size, 0);
  assert.equal(observed.size, motionAllowed ? 2 : 0);
  assert.equal(nearFold.classes.has('is-pending'), motionAllowed);
  assert.equal(belowFold.classes.has('is-pending'), motionAllowed);

  if (motionAllowed) {
    onIntersection([{ target: belowFold, isIntersecting: false }]);
    assert(belowFold.classes.has('is-pending'));
    onIntersection([{ target: belowFold, isIntersecting: true }]);
    assert(!belowFold.classes.has('is-pending'));
    onIntersection([{ target: nearFold, isIntersecting: true }]);
    assert(!nearFold.classes.has('is-pending'));
    assert.equal(observed.size, 0);
  }
}

console.log('Scroll reveal and reduced-motion checks passed.');
