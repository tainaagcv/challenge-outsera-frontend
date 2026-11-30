import type { RouteObject } from 'react-router'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { MoviesPage } from '../features/movies/MoviesPage'
import { AppLayout } from './AppLayout'
import { NotFoundPage } from './NotFoundPage'

export const routes: RouteObject[] = [
  {
    Component: AppLayout,
    children: [
      { index: true, Component: DashboardPage },
      { path: 'movies', Component: MoviesPage },
      { path: '*', Component: NotFoundPage },
    ],
  },
]
