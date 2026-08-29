import assert from 'node:assert/strict';
import test, { after } from 'node:test';

class FakeClassList {
  #values = new Set();

  add(value) {
    this.#values.add(value);
  }

  remove(value) {
    this.#values.delete(value);
  }

  contains(value) {
    return this.#values.has(value);
  }
}

class FakeElement {
  constructor() {
    this.dataset = { cg: 'fade' };
    this.style = {};
    this.classList = new FakeClassList();
    this.events = [];
  }

  querySelectorAll() {
    return [];
  }

  dispatchEvent(event) {
    this.events.push(event.type);
    return true;
  }

  removeAttribute(name) {
    if (name === 'data-cg') {
      delete this.dataset.cg;
    }
  }

  matches(selector) {
    return selector === '[data-cg]';
  }
}

class FakeIntersectionObserver {
  static instances = [];

  constructor(callback, options) {
    this.callback = callback;
    this.options = options;
    this.observed = [];
    this.unobserved = [];
    this.disconnected = false;
    FakeIntersectionObserver.instances.push(this);
  }

  observe(element) {
    this.observed.push(element);
  }

  unobserve(element) {
    this.unobserved.push(element);
  }

  disconnect() {
    this.disconnected = true;
  }

  trigger(element, isIntersecting) {
    this.callback([{ target: element, isIntersecting }]);
  }
}

class FakeMutationObserver {
  observe() {}
  disconnect() {}
}

class FakeCustomEvent {
  constructor(type, options = {}) {
    this.type = type;
    this.bubbles = options.bubbles ?? false;
  }
}

const element = new FakeElement();
const previousGlobals = {
  window: globalThis.window,
  document: globalThis.document,
  HTMLElement: globalThis.HTMLElement,
  IntersectionObserver: globalThis.IntersectionObserver,
  MutationObserver: globalThis.MutationObserver,
  CustomEvent: globalThis.CustomEvent,
  requestAnimationFrame: globalThis.requestAnimationFrame,
};

globalThis.window = {
  matchMedia: () => ({ matches: false }),
};
globalThis.document = {
  documentElement: new FakeElement(),
  querySelectorAll: () => [element],
};
globalThis.HTMLElement = FakeElement;
globalThis.IntersectionObserver = FakeIntersectionObserver;
globalThis.MutationObserver = FakeMutationObserver;
globalThis.CustomEvent = FakeCustomEvent;
globalThis.requestAnimationFrame = callback => callback();

const { cgAOS } = await import(`../index.js?test=${Date.now()}`);

after(() => {
  for (const [name, value] of Object.entries(previousGlobals)) {
    if (value === undefined) {
      delete globalThis[name];
    } else {
      globalThis[name] = value;
    }
  }
});

test('each instance keeps its own once and repeat state', () => {
  const onceInstance = cgAOS.init({ once: true, autoObserve: false });
  const repeatInstance = cgAOS.init({ once: false, autoObserve: false });
  const onceObserver = FakeIntersectionObserver.instances[0];
  const repeatObserver = FakeIntersectionObserver.instances[1];

  assert.equal(onceObserver.observed[0], element);
  assert.equal(repeatObserver.observed[0], element);

  onceObserver.trigger(element, true);
  repeatObserver.trigger(element, true);

  assert.deepEqual(onceObserver.unobserved, [element]);
  assert.deepEqual(repeatObserver.unobserved, []);
  assert.equal(Object.hasOwn(element, '__cgObserved__'), false);
  assert.equal(Object.hasOwn(element, '__cgOnce__'), false);
  assert.equal(Object.hasOwn(element, '__cgRepeat__'), false);

  repeatObserver.trigger(element, false);
  assert.equal(element.classList.contains('cg-in'), false);
  assert.ok(element.events.includes('cg:exit'));

  onceInstance.destroy();
  repeatInstance.destroy();
  assert.equal(onceObserver.disconnected, true);
  assert.equal(repeatObserver.disconnected, true);
});
