import axe from 'axe-core'

// WCAG 2.2 conformance level AA includes every level A and AA success criterion.
const WCAG_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

/**
 * Runs axe-core against a rendered container and returns readable violations.
 * jsdom has no layout engine, so rules that need rendering (color-contrast,
 * target-size) cannot be evaluated here; contrast is covered by contrast.test.ts.
 */
export async function findA11yViolations(container: Element): Promise<string[]> {
  const results = await axe.run(container, {
    runOnly: { type: 'tag', values: WCAG_AA_TAGS },
    resultTypes: ['violations'],
  })
  return results.violations.flatMap((violation) =>
    violation.nodes.map(
      (node) => `[${violation.id}] ${violation.help} (${violation.tags.filter((t) => t.startsWith('wcag')).join(', ')}): ${node.html}`,
    ),
  )
}
