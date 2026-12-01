import { render } from '@testing-library/react'
import userEvent, {
  type Options as UserEventOptions,
} from '@testing-library/user-event'
import { createMemoryRouter, type RouteObject } from 'react-router'
import { App } from '../app/App'
import { rootErrorOptions } from '../app/errorReporting'
import { routes } from '../app/routes'

/**
 * Renderiza a aplicação inteira numa rota, com QueryClient e router novos.
 * `userEventOptions` permite, por exemplo, `advanceTimers` com fake timers;
 * `appRoutes` permite acrescentar rotas de teste (ex.: uma página que quebra).
 */
export function renderApp(
  path = '/',
  userEventOptions?: UserEventOptions,
  appRoutes: RouteObject[] = routes,
) {
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] })
  const user = userEvent.setup(userEventOptions)
  // Mesmas opções de erro do createRoot da aplicação (main.tsx).
  return { router, user, ...render(<App router={router} />, rootErrorOptions) }
}
