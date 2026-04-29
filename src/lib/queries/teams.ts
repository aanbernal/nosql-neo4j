import { runQuery, toPlain } from '@/lib/neo4j'
import type { Team, Coach, TeamPlayer, Player } from '@/types/nba'

export async function getAllTeams(): Promise<Team[]> {
  const records = await runQuery<{ t: unknown }>(
    'MATCH (t:TEAM) RETURN t ORDER BY t.name'
  )
  return records.map(r => toPlain<Team>(r.t))
}

export async function getAllTeamNames(): Promise<string[]> {
  const records = await runQuery<{ name: unknown }>(
    'MATCH (t:TEAM) RETURN t.name AS name ORDER BY t.name'
  )
  return records.map(r => toPlain<string>(r.name))
}

export async function getTeamCoach(name: string): Promise<Coach | null> {
  const records = await runQuery<{ c: unknown }>(
    'MATCH (c:COACH)-[:COACHES_FOR]->(t:TEAM {name:$name}) RETURN c',
    { name }
  )
  return records.length ? toPlain<Coach>(records[0].c) : null
}

export async function getTeamPlayers(name: string): Promise<TeamPlayer[]> {
  const records = await runQuery<{ p: unknown; salary: unknown }>(
    `MATCH (p:PLAYER)-[r:PLAYS_FOR]->(t:TEAM {name:$name})
     RETURN p, r.salary AS salary
     ORDER BY r.salary DESC`,
    { name }
  )
  return records.map(r => ({
    player: toPlain<Player>(r.p),
    salary: toPlain<number>(r.salary),
  }))
}

export async function getTeamTopScorer(
  name: string
): Promise<{ player: string; avgPoints: number } | null> {
  const records = await runQuery(
    `MATCH (p:PLAYER)-[:PLAYS_FOR]->(t:TEAM {name:$name})
     MATCH (p)-[g:PLAYED_AGAINST]->()
     RETURN p.name AS player, avg(g.points) AS avgPoints
     ORDER BY avgPoints DESC LIMIT 1`,
    { name }
  )
  return records.length
    ? toPlain<{ player: string; avgPoints: number }>(records[0])
    : null
}

export async function getTeamSalaryAggregate(
  name: string
): Promise<{ totalSalary: number; playerCount: number }> {
  const records = await runQuery(
    `MATCH (p:PLAYER)-[r:PLAYS_FOR]->(t:TEAM {name:$name})
     RETURN sum(r.salary) AS totalSalary, count(p) AS playerCount`,
    { name }
  )
  return {
    totalSalary: toPlain<number>(records[0]?.totalSalary) ?? 0,
    playerCount: toPlain<number>(records[0]?.playerCount) ?? 0,
  }
}

export async function teamExists(name: string): Promise<boolean> {
  const records = await runQuery(
    'MATCH (t:TEAM {name:$name}) RETURN t LIMIT 1',
    { name }
  )
  return records.length > 0
}

export async function countTeams(): Promise<number> {
  const records = await runQuery<{ c: unknown }>(
    'MATCH (t:TEAM) RETURN count(t) AS c'
  )
  return toPlain<number>(records[0]?.c) ?? 0
}

export async function createTeam(name: string): Promise<Team> {
  const trimmed = name.trim()
  if (!trimmed) throw new Error('Nombre requerido')
  const records = await runQuery<{ t: unknown }>(
    'MERGE (t:TEAM {name:$name}) RETURN t',
    { name: trimmed }
  )
  return toPlain<Team>(records[0].t)
}

export async function linkTeamCoach(team: string, coach: string): Promise<void> {
  const records = await runQuery(
    `MATCH (t:TEAM {name:$team}), (c:COACH {name:$coach})
     MERGE (c)-[:COACHES_FOR]->(t)
     RETURN c`,
    { team, coach }
  )
  if (!records.length) throw new Error('Equipo o entrenador no encontrado')
}
