import { test, expect } from '@playwright/test'
test('signed-out draft exposes historical data and chart', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /Build a team/ })).toBeVisible()
  await expect(page.getByText('2015/16 Premier League, StatsBomb VAEP + EA FC 24 wages', { exact: true })).toBeVisible()
  await expect(page.getByTestId('frontier-chart')).toBeVisible()
  await expect(page.getByRole('link', { name: /Sign in with GitHub/ })).toBeVisible()
  await expect(page.getByRole('table')).toContainText('VAEP/90')
  await page.getByRole('button', { name: /^Pick / }).first().click()
  await expect(page.getByRole('status')).toContainText('Sign in with GitHub to draft')
})
test('small screen preserves player market and chart without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByTestId('frontier-chart')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})
