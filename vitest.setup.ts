import { beforeEach, vi } from 'vitest'
import '@testing-library/jest-dom/vitest'

// Node 22 and later define their own `localStorage`, which is unusable without
// a file to back it and shadows the DOM environment's. Tests get a working one
// either way.
if (typeof globalThis.localStorage?.clear !== 'function') {
  const items = new Map<string, string>()
  const storage: Storage = {
    get length() {
      return items.size
    },
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (index) => [...items.keys()][index] ?? null,
    removeItem: (key) => {
      items.delete(key)
    },
    setItem: (key, value) => {
      items.set(key, String(value))
    },
  }
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true })
}

// No need to mock react-native - vitest.config.ts aliases it to react-native-web
// which provides all the components we need (View, Text, Pressable, etc.)

// Re-apply matchMedia mock before each test because the global setup's
// vi.resetAllMocks() in afterEach clears it between tests.
beforeEach(() => {
  // What one test saves (the theme, a collapsed sidebar) must not reach the next.
  globalThis.localStorage?.clear?.()
  global.window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
})
