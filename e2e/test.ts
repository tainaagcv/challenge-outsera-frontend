import { expect, test as base } from '@playwright/test'

/**
 * Bloqueia qualquer requisição fora do servidor de preview local.
 * Testes que precisam da API registram `page.route` com fixtures; como rotas
 * registradas depois têm precedência, este bloqueio só pega o que ficou sem mock.
 */
export const test = base.extend<{ blockExternalRequests: undefined }>({
  blockExternalRequests: [
    async ({ page, baseURL }, use) => {
      const localOrigin = new URL(baseURL ?? 'http://localhost').origin
      const unmocked: string[] = []

      await page.route(
        (url) => url.origin !== localOrigin,
        async (route) => {
          unmocked.push(route.request().url())
          await route.abort('blockedbyclient')
        },
      )

      await use(undefined)

      expect(unmocked, 'Requisições externas sem mock').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
