import { QueryClientProvider } from '@tanstack/react-query'
import { useState, type ComponentProps } from 'react'
import { RouterProvider } from 'react-router'
import { createQueryClient } from './queryClient'

type Router = ComponentProps<typeof RouterProvider>['router']

/** Recebe o router de fora: browser router em produção, memory router nos testes. */
export function App({ router }: { router: Router }) {
  const [queryClient] = useState(createQueryClient)

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
