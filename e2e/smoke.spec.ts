import { expect, test } from '@playwright/test'

test('a página inicial abre sem rolagem horizontal', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1, name: 'Comparador de jogadores' })).toBeVisible()

  const hasHorizontalScroll = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )
  expect(hasHorizontalScroll).toBe(false)
})

test('link direto com hash abre a rota (GitHub Pages)', async ({ page }) => {
  await page.goto('./#/rota-inexistente')
  await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible()
})
