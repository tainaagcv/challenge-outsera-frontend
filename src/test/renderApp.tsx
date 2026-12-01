import { render } from '@testing-library/react'
import userEvent, {
  type Options as UserEventOptions,
} from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { App } from '../app/App'
import { routes } from '../app/routes'

/**
 * Renderiza a aplicação inteira numa rota, com QueryClient e router novos.
 * `userEventOptions` permite, por exemplo, `advanceTimers` com fake timers.
 */
export function renderApp(path = '/', userEventOptions?: UserEventOptions) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const user = userEvent.setup(userEventOptions)
  return { router, user, ...render(<App router={router} />) }
}
