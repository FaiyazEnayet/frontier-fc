import { test, expect } from 'deepspace/testing'
import { players, frontier } from '../src/lib/engine'
test.setTimeout(120_000)

test('two distinct managers see live picks, exact XI, lock and unlock', async ({ users }) => {
  const [alice,bob]=await users(2)
  expect(alice.email).not.toBe(bob.email)
  let rejectNextPick = false
  await alice.page.routeWebSocket(/\/ws\//, socket => {
    const server = socket.connectToServer()
    socket.onMessage(message => {
      if (rejectNextPick && typeof message === 'string') {
        const frame = JSON.parse(message)
        if (frame.type === 'core.put' && frame.payload.collection === 'squads') {
          rejectNextPick = false
          const ids = frame.payload.data.playerIds
          // Exercise a real server rejection while the UI submits a legal next pick.
          frame.payload.data.playerIds = [ids[0], ids[0]]
          server.send(JSON.stringify(frame))
          return
        }
      }
      server.send(message)
    })
  })
  await Promise.all([alice.page.goto('/'),bob.page.goto('/')])
  await expect(alice.page.getByText('Live sync',{exact:true})).toBeVisible()
  await expect(bob.page.getByText('Live sync',{exact:true})).toBeVisible()
  const page=alice.page
  // Reused test accounts may already have an XI. Unlock, then clear only A's own squad.
  const lock=page.getByTestId('lock-squad')
  if((await lock.innerText()).includes('Unlock')) await lock.click()
  const clear=page.getByRole('button',{name:'Clear XI',exact:true})
  if(await clear.isEnabled()) {await clear.click();await expect(page.getByTestId('total-vaep')).toHaveText('0.000')}
  const ids=frontier[0].playerIds
  try {
    for (let i=0;i<ids.length;i++) {
      const p=players.find(p=>p.id===ids[i])!
      await page.getByRole('textbox',{name:'Search players'}).fill(p.name)
      await page.getByRole('button',{name:`Pick ${p.name}`,exact:true}).click()
      await expect(page.getByRole('status')).toContainText('Pick saved')
      if(i===0) {
        const rival=bob.page.locator('.leaderboard li').filter({hasText:alice.name})
        await expect(rival).toContainText(p.vaep.toFixed(3))
        await expect(rival).toContainText('1/11')
        await bob.page.getByRole('button', { name: `Inspect ${alice.name} squad` }).click()
        await expect(bob.page.getByRole('dialog')).toContainText(p.name)
        await bob.page.keyboard.press('Escape')
        await expect(bob.page.getByRole('dialog')).not.toBeVisible()
        const next = players.find(player => player.id === ids[1])!
        await page.getByRole('textbox', { name: 'Search players' }).fill(next.name)
        rejectNextPick = true
        await page.getByRole('button', { name: `Pick ${next.name}`, exact: true }).click()
        await expect(page.getByRole('status')).toContainText('Not saved')
        await expect(page.getByTestId('squad-point')).toHaveAttribute('data-wage', String(p.weeklyWage))
        await expect(rival).toContainText('1/11')
      }
    }
    await expect(page.getByTestId('squad-point')).toHaveAttribute('data-wage',String(frontier[0].wage))
    await lock.click()
    await expect(lock).toContainText('Unlock to edit')
    await expect(bob.page.locator('.leaderboard li').filter({hasText:alice.name})).toContainText('Locked')
    await lock.click()
    await expect(lock).toContainText('Lock my XI')
    await page.reload()
    await expect(page.getByTestId('total-vaep')).toHaveText(frontier[0].vaep.toFixed(3))
  } finally {
    if((await lock.innerText()).includes('Unlock')) await lock.click()
    if(await clear.isEnabled()) await clear.click()
  }
})

test('formation and incomplete-lock feedback are plain messages',async({users})=>{
  const [manager]=await users(1), page=manager.page
  await page.goto('/')
  await expect(page.getByText('Live sync',{exact:true})).toBeVisible()
  const lock=page.getByTestId('lock-squad'), clear=page.getByRole('button',{name:'Clear XI',exact:true})
  if((await lock.innerText()).includes('Unlock')) await lock.click()
  if(await clear.isEnabled()) {await clear.click();await expect(page.getByTestId('total-vaep')).toHaveText('0.000')}
  await lock.click()
  await expect(page.getByRole('status')).toContainText('Complete your XI')
  const overBudget=players.find(p=>p.weeklyWage>300000)!
  await page.getByRole('textbox',{name:'Search players'}).fill(overBudget.name)
  await page.getByRole('button',{name:`Pick ${overBudget.name}`,exact:true}).click()
  await expect(page.getByRole('status')).toContainText('Over budget')
  await expect(page.getByTestId('total-vaep')).toHaveText('0.000')
  const keepers=players.filter(p=>p.position==='GK').sort((a,b)=>a.weeklyWage-b.weeklyWage).slice(0,2)
  try {
    for(const [i,p] of keepers.entries()) {
      await page.getByRole('textbox',{name:'Search players'}).fill(p.name)
      await page.getByRole('button',{name:`Pick ${p.name}`,exact:true}).click()
      await expect(page.getByRole('status')).toContainText(i?'GK is full':'Pick saved')
    }
  } finally {if(await clear.isEnabled())await clear.click()}
})
