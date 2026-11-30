import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { App } from '../app/App'
import { routes } from '../app/routes'

/** Renderiza a aplicação inteira numa rota, com QueryClient e router novos. */
export function renderApp(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const user = userEvent.setup()
  return { router, user, ...render(<App router={router} />) }
}
