import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from './routes'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
}

describe('rotas', () => {
  it('mostra a página inicial na raiz', () => {
    renderAt('/')
    expect(screen.getByRole('heading', { level: 1, name: 'Comparador de jogadores' })).toBeInTheDocument()
  })

  it('mostra "Página não encontrada" para caminho desconhecido', () => {
    renderAt('/nao-existe')
    expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar ao início' })).toHaveAttribute('href', '/')
  })
})
