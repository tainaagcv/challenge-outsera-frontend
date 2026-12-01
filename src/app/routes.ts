import type { ComponentType } from 'react'
import type { RouteObject } from 'react-router'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { MoviesPage } from '../features/movies/MoviesPage'
import { AppLayout } from './AppLayout'
import { NotFoundPage } from './NotFoundPage'
import { AppErrorBoundary, PageErrorBoundary } from './RouteErrorBoundary'

/** Páginas exibidas dentro do layout. */
export const pageRoutes: RouteObject[] = [
  { index: true, Component: DashboardPage },
  { path: 'movies', Component: MoviesPage },
  { path: '*', Component: NotFoundPage },
]

/**
 * Árvore de rotas com os error boundaries do React Router (D-18):
 * - rota sem caminho em volta das páginas: um erro numa página troca só o
 *   conteúdo, e o layout (menu e barra superior) continua;
 * - rota raiz: se o próprio layout quebrar, uma tela simples substitui tudo.
 *
 * `Layout` é injetável para os testes verificarem o boundary da rota raiz.
 */
export function createRoutes(
  pages: RouteObject[],
  Layout: ComponentType = AppLayout,
): RouteObject[] {
  return [
    {
      Component: Layout,
      ErrorBoundary: AppErrorBoundary,
      children: [{ ErrorBoundary: PageErrorBoundary, children: pages }],
    },
  ]
}

export const routes = createRoutes(pageRoutes)
