import type { RouteObject } from 'react-router'
import { AppLayout } from './AppLayout'
import { HomePage } from './HomePage'
import { NotFoundPage } from './NotFoundPage'

/**
 * Rotas da aplicação. O roteador em produção é de hash (`createHashRouter`)
 * para links diretos funcionarem no GitHub Pages (design › Estado da seleção).
 */
export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
