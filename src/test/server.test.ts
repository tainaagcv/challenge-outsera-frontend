import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from './server'

const url = 'https://challenge.outsera.tech/api/movies/yearsWithMultipleWinners'

describe('MSW test server', () => {
  it('serves responses declared by the test', async () => {
    server.use(http.get(url, () => HttpResponse.json({ years: [] })))

    const response = await fetch(url)

    await expect(response.json()).resolves.toEqual({ years: [] })
  })

  it('rejects requests without a matching handler', async () => {
    await expect(fetch(url)).rejects.toThrow()
  })

  it('resets handlers between tests', async () => {
    await expect(fetch(url)).rejects.toThrow()
  })
})
