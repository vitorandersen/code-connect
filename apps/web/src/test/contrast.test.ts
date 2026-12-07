/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Vitest stubs .css imports (even ?raw), so the theme is read from disk.
const css = readFileSync(resolve(import.meta.dirname, '../index.css'), 'utf-8')

// jsdom cannot compute rendered colors, so axe skips color-contrast. These tests apply the
// WCAG 2.x contrast formula to the theme tokens (src/index.css) for every pairing the
// components actually use.

const tokens = Object.fromEntries([...css.matchAll(/--color-([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]))

// Tailwind's default palette value used for error messages and the invalid-field outline.
const TAILWIND_RED_400 = '#ff6467'

function hex(token: string): string {
  if (token.startsWith('#')) return token
  const value = tokens[token]
  if (!value) throw new Error(`Unknown color token: ${token}`)
  const ref = value.match(/^var\(--color-([\w-]+)\)$/)
  return ref ? hex(ref[1]) : value
}

function rgb(color: string): [number, number, number] {
  const h = color.replace('#', '')
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number]
}

/** Composites `fg` at `alpha` over `bg` (used for opacity modifiers like bg-primary/85). */
function blend(fg: string, bg: string, alpha: number): string {
  const [f, b] = [rgb(fg), rgb(bg)]
  return `#${f.map((c, i) => Math.round(c * alpha + b[i] * (1 - alpha)).toString(16).padStart(2, '0')).join('')}`
}

function luminance(color: string): number {
  const [r, g, b] = rgb(color).map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

const surface = hex('surface')

// 1.4.3 Contrast (Minimum): 4.5:1 for normal text, 3:1 for large text (≥ 24px, or ≥ 18.66px bold).
const textPairs = [
  { use: 'body text on page background', fg: hex('foreground'), bg: hex('page'), min: 4.5 },
  { use: 'body text / labels on the card', fg: hex('foreground'), bg: surface, min: 4.5 },
  { use: 'checkbox label ("Lembrar-me")', fg: hex('muted'), bg: surface, min: 4.5 },
  { use: 'primary links on the card', fg: hex('primary'), bg: surface, min: 4.5 },
  { use: 'button text', fg: hex('on-primary'), bg: hex('primary'), min: 4.5 },
  { use: 'button text on hover (bg-primary/85)', fg: hex('on-primary'), bg: blend(hex('primary'), surface, 0.85), min: 4.5 },
  { use: 'typed text in inputs', fg: hex('on-field'), bg: hex('field'), min: 4.5 },
  { use: 'input placeholder', fg: hex('field-placeholder'), bg: hex('field'), min: 4.5 },
  { use: 'error messages (text-red-400)', fg: TAILWIND_RED_400, bg: surface, min: 4.5 },
  { use: 'error messages on the page (text-red-400)', fg: TAILWIND_RED_400, bg: hex('page'), min: 4.5 },
  // Feed and post pages
  { use: 'post card text and search box (text-subtle)', fg: hex('subtle'), bg: surface, min: 4.5 },
  { use: 'post stats and author handle (text-muted)', fg: hex('muted'), bg: surface, min: 4.5 },
  { use: '"Limpar tudo", inactive tab, "Código:" (text-muted)', fg: hex('muted'), bg: hex('page'), min: 4.5 },
  { use: 'active tab, "Carregar mais", share status (text-primary)', fg: hex('primary'), bg: hex('page'), min: 4.5 },
  { use: 'search-term chips (text-on-chip)', fg: hex('on-chip'), bg: hex('chip'), min: 4.5 },
  { use: 'comments panel text (text-on-frame)', fg: hex('on-frame'), bg: hex('frame'), min: 4.5 },
  { use: 'comment box text (text-on-chip)', fg: hex('on-chip'), bg: hex('chip'), min: 4.5 },
  { use: '"Comentar" button (text-foreground on bg-surface)', fg: hex('foreground'), bg: surface, min: 4.5 },
  { use: 'menu items and sidebar text (text-foreground)', fg: hex('foreground'), bg: surface, min: 4.5 },
  { use: 'thumbnail placeholder caption (text-subtle)', fg: hex('subtle'), bg: surface, min: 4.5 },
]

// 1.4.11 Non-text Contrast: 3:1 for UI component boundaries, states and focus indicators.
const nonTextPairs = [
  { use: 'input field against the card', fg: hex('field'), bg: surface, min: 3 },
  { use: 'checkbox border', fg: hex('muted'), bg: surface, min: 3 },
  { use: 'checkbox check mark', fg: hex('primary'), bg: surface, min: 3 },
  // Outlines are drawn outside the element, so they sit on the card surface.
  { use: 'focus outline (outline-primary)', fg: hex('primary'), bg: surface, min: 3 },
  { use: 'invalid-field outline (outline-red-400)', fg: TAILWIND_RED_400, bg: surface, min: 3 },
  { use: 'focus outline on the page (outline-primary)', fg: hex('primary'), bg: hex('page'), min: 3 },
  { use: '"Publicar" border (border-primary)', fg: hex('primary'), bg: surface, min: 3 },
  { use: 'focus outline in the comments panel (outline-on-frame)', fg: hex('on-frame'), bg: hex('frame'), min: 3 },
  { use: 'comment box border (border-on-frame)', fg: hex('on-frame'), bg: hex('frame'), min: 3 },
]

describe.each([
  ['1.4.3 text contrast', textPairs],
  ['1.4.11 non-text contrast', nonTextPairs],
])('WCAG %s', (_, pairs) => {
  it.each(pairs)('$use meets $min:1', ({ fg, bg, min }) => {
    const ratio = contrast(fg, bg)
    expect(ratio, `${fg} on ${bg} = ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(min)
  })
})
