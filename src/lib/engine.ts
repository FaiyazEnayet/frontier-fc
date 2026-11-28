import playerData from '../../public/data/players.json' with { type: 'json' }
import frontierData from '../../public/data/frontier.json' with { type: 'json' }
import metadata from '../../public/data/metadata.json' with { type: 'json' }
export type Position = 'GK' | 'DEF' | 'MID' | 'FWD'
export type Player = { id: string; name: string; club: string; position: Position; vaep: number; weeklyWage: number }
export type Squad = { userId: string; roomId: string; playerIds: string[]; locked: boolean | number; label: string }
export const players = playerData as Player[]
export const frontier = frontierData
export const meta = metadata
export const BUDGET = metadata.budget
export const QUOTA: Record<Position, number> = metadata.quota
export const POSITIONS = Object.keys(QUOTA) as Position[]
export const ROOM_ID = 'premier-league-2015-16'
const byId = new Map(players.map(p => [p.id, p]))
export const playerById = (id: string) => byId.get(id)
const byPosition = new Map<Position, Player[]>(POSITIONS.map(pos => [pos, players.filter(p => p.position === pos).sort((a, b) => a.weeklyWage - b.weeklyWage)]))
export function cheapestCompletion(ids: readonly string[]): number {
  const picked = new Set(ids)
  const t = totals(ids)
  let cost = t.wage
  for (const pos of POSITIONS) {
    const need = QUOTA[pos] - t.counts[pos]
    if (need <= 0) continue
    const fill = byPosition.get(pos)!.filter(p => !picked.has(p.id)).slice(0, need)
    if (fill.length < need) return Infinity
    cost += fill.reduce((sum, p) => sum + p.weeklyWage, 0)
  }
  return cost
}
export function totals(ids: readonly string[]) {
  const counts: Record<Position, number> = { GK: 0, DEF: 0, MID: 0, FWD: 0 }
  let wage = 0, vaep = 0
  for (const id of ids) { const p = byId.get(id); if (p) { wage += p.weeklyWage; vaep += p.vaep; counts[p.position]++ } }
  return { wage, vaep, remaining: BUDGET - wage, counts, size: ids.length }
}
export function validate(ids: unknown, locked = false): string | null {
  if (!Array.isArray(ids) || ids.some(id => typeof id !== 'string' || !byId.has(id))) return 'Choose players from the published 2015/16 pool.'
  if (new Set(ids).size !== ids.length) return 'A player can only appear once in your XI.'
  if (ids.length > 11) return 'Your starting XI can contain only 11 players.'
  const t = totals(ids)
  for (const pos of POSITIONS) if (t.counts[pos] > QUOTA[pos]) return `${pos} is full: 4–4–2 allows ${QUOTA[pos]} ${pos}. Remove a player in that position first.`
  if (t.wage > BUDGET) return `Over budget by €${(t.wage - BUDGET).toLocaleString('en-US')}/week. Remove a player first.`
  if (ids.length < 11) {
    const cheapest = cheapestCompletion(ids)
    if (cheapest > BUDGET) return `No legal XI can keep that pick: the cheapest completion costs €${cheapest.toLocaleString('en-US')}/week, €${(cheapest - BUDGET).toLocaleString('en-US')} over the €${BUDGET.toLocaleString('en-US')} cap.`
  }
  if (locked && ids.length !== 11) return 'Complete your XI (1 GK, 4 DEF, 4 MID, 2 FWD) before locking.'
  return null
}
export function pickError(ids: readonly string[], playerId: string, locked: boolean): string | null {
  if (locked) return 'Your squad is locked. Unlock it before editing.'
  if (ids.includes(playerId)) return 'That player is already in your XI.'
  return validate([...ids, playerId])
}
export function frontierAt(wage: number) {
  let point: typeof frontier[number] | null = null
  for (const p of frontier) { if (p.wage > wage) break; point = p }
  return point
}
export function frontierGap(ids: readonly string[]) {
  const t = totals(ids), p = frontierAt(t.wage)
  return t.size === 11 && p ? Math.max(0, p.vaep - t.vaep) : null
}
export const money = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)
