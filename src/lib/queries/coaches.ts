import { runQuery, toPlain } from '@/lib/neo4j'
import type { Coach } from '@/types/nba'

export async function getAllCoaches(): Promise<Coach[]> {
  const records = await runQuery<{ c: unknown }>(
    'MATCH (c:COACH) RETURN c ORDER BY c.name'
  )
  return records.map(r => toPlain<Coach>(r.c))
}

export async function getAllCoachNames(): Promise<string[]> {
  const records = await runQuery<{ name: unknown }>(
    'MATCH (c:COACH) RETURN c.name AS name ORDER BY c.name'
  )
  return records.map(r => toPlain<string>(r.name))
}

export interface CoachSummary {
  name: string
  team: string | null
  players: string[]
}

export async function getCoachesWithSummary(): Promise<CoachSummary[]> {
  const records = await runQuery<{
    name: unknown
    team: unknown
    players: unknown
  }>(
    `MATCH (c:COACH)
     OPTIONAL MATCH (c)-[:COACHES_FOR]->(t:TEAM)
     OPTIONAL MATCH (c)-[:COACHES]->(p:PLAYER)
     RETURN c.name AS name, t.name AS team, collect(DISTINCT p.name) AS players
     ORDER BY c.name`
  )
  return records.map(r => ({
    name: toPlain<string>(r.name),
    team: r.team ? toPlain<string>(r.team) : null,
    players: toPlain<string[]>(r.players),
  }))
}

export async function countCoaches(): Promise<number> {
  const records = await runQuery<{ c: unknown }>(
    'MATCH (c:COACH) RETURN count(c) AS c'
  )
  return toPlain<number>(records[0]?.c) ?? 0
}

export async function createCoach(name: string): Promise<Coach> {
  const trimmed = name.trim()
  if (!trimmed) throw new Error('Nombre requerido')
  const records = await runQuery<{ c: unknown }>(
    'MERGE (c:COACH {name:$name}) RETURN c',
    { name: trimmed }
  )
  return toPlain<Coach>(records[0].c)
}
