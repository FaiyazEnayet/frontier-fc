import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { players, frontier, meta, BUDGET, QUOTA, POSITIONS, totals, validate, pickError, cheapestCompletion, frontierAt, frontierGap } from '../src/lib/engine.ts'

test('every player rating and wage exactly matches the pinned historical export', () => {
  const evidence = JSON.parse(readFileSync(new URL('../data/budget-evidence.json', import.meta.url)))
  assert.equal(BUDGET,Math.min(...evidence.budgets_eur))
  const source = readFileSync(new URL('../data/source-premier-league.json', import.meta.url))
  const raw = JSON.parse(source)
  assert.match(raw.data_snapshot, /Premier League 2015\/2016/)
  assert.equal(createHash('sha256').update(source).digest('hex'), meta.sourceSha256)
  assert.equal(players.length, raw.ratings.length)
  assert.equal(new Set(players.map(p=>p.id)).size, players.length)
  for (const p of players) {
    const original = raw.ratings.find(r=>r.player_id===p.id)
    assert.equal(p.name, original.player); assert.equal(p.club, original.team)
    assert.equal(p.position, original.pos_group); assert.equal(p.vaep, original.vaep_per90)
    assert.equal(p.weeklyWage, original.wage_eur)
    assert.ok(Number.isFinite(p.vaep)); assert.ok(p.weeklyWage>=0)
  }
})
test('all frontier points are attainable, correctly scored and strictly Pareto-improving', () => {
  let cost=-Infinity, value=-Infinity
  for (const p of frontier) {
    assert.equal(validate(p.playerIds,true),null)
    const t=totals(p.playerIds)
    assert.equal(t.wage,p.wage);assert.ok(Math.abs(t.vaep-p.vaep)<1e-10)
    assert.deepEqual(t.counts,QUOTA);assert.ok(p.wage<=BUDGET)
    assert.ok(p.wage>cost);assert.ok(p.vaep>value)
    cost=p.wage;value=p.vaep
  }
})
test('valid full XI meets exact formation and can lock',()=>{
  const ids=frontier.at(-1).playerIds
  assert.equal(ids.length,11);assert.equal(validate(ids,true),null)
  assert.equal(frontierGap(ids),0)
})
test('duplicate player is blocked',()=>assert.match(validate([players[0].id,players[0].id]),/only appear once/))
test('unknown IDs and malformed payloads are blocked',()=>{
  for (const value of [null,{},'bad',['unknown'],[42]]) assert.match(validate(value),/published 2015\/16 pool/)
})
test('every position cap is enforced',()=>{
  for(const pos of POSITIONS) {
    const ids=players.filter(p=>p.position===pos).sort((a,b)=>a.weeklyWage-b.weeklyWage).slice(0,QUOTA[pos]+1).map(p=>p.id)
    assert.match(validate(ids),new RegExp(`${pos} is full`))
  }
})
test('over-budget XI is blocked even with correct formation',()=>{
  const ids=POSITIONS.flatMap(pos=>players.filter(p=>p.position===pos).sort((a,b)=>b.weeklyWage-a.weeklyWage).slice(0,QUOTA[pos]).map(p=>p.id))
  assert.ok(totals(ids).wage>BUDGET);assert.match(validate(ids),/Over budget/)
})
test('a twelfth player is blocked',()=>assert.match(validate(players.slice(0,12).map(p=>p.id)),/only 11/))
test('incomplete squads cannot lock',()=>assert.match(validate([],true),/Complete your XI/))
test('locked squads cannot be edited',()=>assert.match(pickError([],players[0].id,true),/Unlock/))
test('a selected player cannot be picked again',()=>assert.match(pickError([players[0].id],players[0].id,false),/already in/))
test('the Bamford and Courtois pair cannot both be picked',()=>{
  const courtois=players.find(p=>p.name==='Thibaut Courtois').id
  const bamford=players.find(p=>p.name==='Patrick Bamford').id
  assert.equal(cheapestCompletion([courtois,bamford]),300700)
  assert.match(validate([courtois,bamford]),/cheapest completion costs €300,700\/week/)
  for (const [first,second] of [[courtois,bamford],[bamford,courtois]]) {
    const error=pickError([first],second,false)
    assert.match(error,/No legal XI can keep that pick/)
    assert.match(error,/cheapest completion costs €300,700\/week/)
    assert.match(error,/€700 over the €300,000 cap/)
  }
})
test('every affordable first pick leaves a legal completion',()=>{
  const cheap=players.filter(p=>p.position==='GK').sort((a,b)=>a.weeklyWage-b.weeklyWage)[0]
  assert.equal(pickError([],cheap.id,false),null)
  for (const p of players.filter(p=>p.weeklyWage<=BUDGET)) assert.equal(pickError([],p.id,false),null)
})
test('cheapest completion of an empty squad is the minimum feasible XI',()=>{
  assert.equal(cheapestCompletion([]),meta.minimumXiWage)
})
test('totals and remaining wage update exactly after picks and removals',()=>{
  const [a,b]=players;const t=totals([a.id,b.id])
  assert.equal(t.wage,a.weeklyWage+b.weeklyWage);assert.equal(t.vaep,a.vaep+b.vaep)
  assert.equal(t.remaining,BUDGET-t.wage);assert.equal(totals([a.id]).wage,a.weeklyWage)
})
test('frontier gap is unavailable for partial XIs and costs below minimum feasible XI',()=>{
  assert.equal(frontierAt(0),null);assert.equal(frontierGap([]),null)
  assert.equal(frontierGap(frontier[0].playerIds.slice(0,5)),null)
})
test('frontier lookup uses the last attainable step, never interpolation',()=>{
  for(let i=0;i<frontier.length-1;i++) assert.equal(frontierAt((frontier[i].wage+frontier[i+1].wage)/2),frontier[i])
  assert.equal(frontierAt(BUDGET),frontier.at(-1))
})
test('sampled feasible squads cannot exceed the exact exported frontier',()=>{
  let seed=2026
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32}
  for(let n=0;n<1000;n++) {
    const ids=POSITIONS.flatMap(pos=>players.filter(p=>p.position===pos).map(p=>({p,key:random()})).sort((a,b)=>a.key-b.key).slice(0,QUOTA[pos]).map(x=>x.p.id))
    if(validate(ids,true)) continue
    const t=totals(ids);assert.ok(t.vaep<=frontierAt(t.wage).vaep+1e-10)
  }
})
