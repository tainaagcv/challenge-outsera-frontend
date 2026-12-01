import { QueryClientProvider } from '@tanstack/react-query'
import { useState, type ComponentProps } from 'react'
import { RouterProvider } from 'react-router'
import { ignoreRouterError } from './errorReporting'
import { createQueryClient } from './queryClient'

type Router = ComponentProps<typeof RouterProvider>['router']

/** Recebe o router de fora: browser router em produção, memory router nos testes. */
export function App({ router }: { router: Router }) {
  const [queryClient] = useState(createQueryClient)

  return (
    <QueryClientProvider client={queryClient}>
      {/* O registro do erro fica no onCaughtError do createRoot (D-18). */}
      <RouterProvider router={router} onError={ignoreRouterError} />
    </QueryClientProvider>
  )
}
