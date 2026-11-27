import { test, expect } from '@playwright/test'
import { players, frontier, meta } from '../src/lib/engine'
test('public exports are exactly the bundled research data', async ({ request }) => {
  for (const [name,expected] of Object.entries({players,frontier,metadata:meta})) {
    const response=await request.get(`/data/${name}.json`)
    expect(response.ok()).toBe(true)
    expect(await response.json()).toEqual(expected)
  }
})
test('unrecognized mutation API is not exposed', async ({ request }) => {
  const response=await request.post('/api/squads', { data:{playerIds:['forged'],vaep:9999} })
  expect(response.status()).toBe(404)
  expect(await response.json()).toEqual({error:'not_found'})
})
test('arbitrary record scopes and unauthenticated presence are refused', async ({ request }) => {
  expect((await request.get('/ws/wrong-room')).status()).toBe(404)
  expect((await request.get('/ws/presence/wrong-room')).status()).toBe(404)
})
