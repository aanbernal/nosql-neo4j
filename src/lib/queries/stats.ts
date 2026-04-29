import { runQuery, toPlain } from '@/lib/neo4j'
import type { TopScorer, SalaryStat } from '@/types/nba'

export async function getTopScorers(): Promise<TopScorer[]> {
  const records = await runQuery(
    `MATCH (p:PLAYER)-[g:PLAYED_AGAINST]->()
     RETURN p.name AS player, avg(g.points) AS avgPoints,
            avg(g.assists) AS avgAssists, avg(g.rebounds) AS avgRebounds
     ORDER BY avgPoints DESC LIMIT 5`
  )
  return records.map(r => toPlain<TopScorer>(r))
}

export async function getHighestSalaries(): Promise<SalaryStat[]> {
  const records = await runQuery(
    `MATCH (p:PLAYER)-[r:PLAYS_FOR]->(t:TEAM)
     RETURN p.name AS player, t.name AS team, r.salary AS salary
     ORDER BY salary DESC LIMIT 10`
  )
  return records.map(r => toPlain<SalaryStat>(r))
}

export async function getOverallTopScorer(): Promise<{
  player: string
  avgPoints: number
} | null> {
  const records = await runQuery(
    `MATCH (p:PLAYER)-[g:PLAYED_AGAINST]->()
     RETURN p.name AS player, avg(g.points) AS avgPoints
     ORDER BY avgPoints DESC LIMIT 1`
  )
  return records.length
    ? toPlain<{ player: string; avgPoints: number }>(records[0])
    : null
}
