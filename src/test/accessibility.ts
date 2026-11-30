import axe from 'axe-core'
import { expect } from 'vitest'

export async function expectNoAccessibilityViolations(container: Element) {
  const { violations } = await axe.run(container, {
    rules: {
      // jsdom não calcula layout nem renderiza (sem canvas): o contraste não é
      // verificável aqui. NF-46 é verificado no navegador real.
      'color-contrast': { enabled: false },
    },
  })

  expect(
    violations.map(({ id, help, nodes }) => ({
      id,
      help,
      targets: nodes.map((node) => node.target.join(' ')),
    })),
  ).toEqual([])
}
