
import { expect, test } from '@playwright/test'
import { BUDGET, frontier, money, players } from '../src/lib/engine'

test('wage benchmarks reveal attainable XIs and keep market selections in sync', async ({ page }) => {
  await page.goto('/research.html')
  await expect(page.getByRole('heading', { name: 'Frontier Lab' })).toBeVisible()
  const chart = page.locator('#frontier')
  const results = page.locator('#xi-rows tr')
  await expect(chart).toHaveAccessibleName(/Exact wage frontier/)
  await expect(results).toHaveCount(11)
  await expect(page.locator('#cap-value')).toHaveText(money(BUDGET))
  const atCap = await results.allTextContents()
  await page.getByRole('button', { name: 'Cheapest XI' }).click()
  await expect(page.locator('#cap-value')).toHaveText(money(frontier[0].wage))
  await expect(results).toHaveCount(11)
  expect(await results.allTextContents()).not.toEqual(atCap)
  const next = page.getByRole('button', { name: 'Go to next step' })
  await next.click()
  await expect(page.locator('#cap-value')).toHaveText(money(frontier[1].wage))
  await page.getByRole('button', { name: 'GK', exact: true }).click()
  const goalkeepers = players.filter(player => player.position === 'GK')
  await expect(page.locator('#market-summary')).toHaveText(`${goalkeepers.length} players shown · 1 selected in the optimal XI`)
  await expect(page.locator('#scatter circle')).toHaveCount(goalkeepers.length)
  await page.getByText('Read player market data').click()
  await expect(page.locator('#market-rows tr')).toHaveCount(goalkeepers.length)
  await expect(page.locator('#market-rows tr').filter({ hasText: 'Selected' })).toHaveCount(1)
  const slider = page.getByRole('slider', { name: /weekly wage cap/i })
  await slider.focus()
  await slider.press('End')
  await expect(page.locator('#cap-value')).toHaveText(money(BUDGET))
  expect(await results.allTextContents()).toEqual(atCap)
  await expect(next).toBeDisabled()
})

test('dashboard charts fit on a small screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/research.html')
  await expect(page.locator('#scatter')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('each attainable cap and one euro below resolve to the exported player IDs', async ({ page }) => {
  await page.goto('/research.html')
  await expect(page.locator('#xi-rows tr')).toHaveCount(11)
  const cases = frontier.flatMap((point, i) => [
    { cap: point.wage, ids: point.playerIds },
    ...(i ? [{ cap: point.wage - 1, ids: frontier[i - 1].playerIds }] : []),
  ])
  const mismatches = await page.evaluate((cases) => {
    const slider = document.querySelector<HTMLInputElement>('#cap')!
    return cases.filter(({ cap, ids }) => {
      slider.value = String(cap)
      slider.dispatchEvent(new Event('input'))
      const actual = [...document.querySelectorAll<HTMLElement>('#xi-rows tr')].map(row => row.dataset.playerId)
      return actual.length !== ids.length || actual.some(id => !id || !ids.includes(id))
    })
  }, cases)
  expect(mismatches).toEqual([])
})
