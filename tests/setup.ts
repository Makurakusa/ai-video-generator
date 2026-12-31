import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/vue';
import { afterEach, beforeEach, vi } from 'vitest';

beforeEach(() => {
  // Reka UI のプルダウンが使う、jsdom にないメソッド
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.releasePointerCapture = () => {};
  Element.prototype.scrollIntoView = () => {};

  // jsdom には Object URL の実装がない
  let urlCount = 0;
  URL.createObjectURL = vi.fn(() => `blob:test-${++urlCount}`);
  URL.revokeObjectURL = vi.fn();

  // jsdom には ResizeObserver もない（Reka UI のスライダーが使う）
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
