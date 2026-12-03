import '@testing-library/jest-dom/vitest'

// Node ≥ 25 defines its own Web Storage globals, which shadow jsdom's and are unusable without
// --localstorage-file. Expose jsdom's localStorage/sessionStorage instead.
const jsdomWindow = (globalThis as unknown as { jsdom: { window: Pick<Window, 'localStorage' | 'sessionStorage'> } })
  .jsdom.window
for (const key of ['localStorage', 'sessionStorage'] as const) {
  if (!globalThis[key]) Object.defineProperty(globalThis, key, { value: jsdomWindow[key], configurable: true })
}
