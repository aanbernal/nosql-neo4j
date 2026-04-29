import { runQuery, toPlain } from '@/lib/neo4j'
import type { Player, Team, Coach, GameLog } from '@/types/nba'

export async function getAllPlayers(): Promise<Player[]> {
  const records = await runQuery<{ p: unknown }>(
    'MATCH (p:PLAYER) RETURN p ORDER BY p.name'
  )
  return records.map(r => toPlain<Player>(r.p))
}

export async function getAllPlayerNames(): Promise<string[]> {
  const records = await runQuery<{ name: unknown }>(
    'MATCH (p:PLAYER) RETURN p.name AS name ORDER BY p.name'
  )
  return records.map(r => toPlain<string>(r.name))
}

export async function getPlayer(name: string): Promise<Player | null> {
  const records = await runQuery<{ p: unknown }>(
    'MATCH (p:PLAYER {name:$name}) RETURN p',
    { name }
  )
  return records.length ? toPlain<Player>(records[0].p) : null
}

export async function getPlayerTeam(
  name: string
): Promise<{ team: Team; salary: number } | null> {
  const records = await runQuery<{ t: unknown; salary: unknown }>(
    `MATCH (p:PLAYER {name:$name})-[r:PLAYS_FOR]->(t:TEAM)
     RETURN t, r.salary AS salary`,
    { name }
  )
  if (!records.length) return null
  return {
    team: toPlain<Team>(records[0].t),
    salary: toPlain<number>(records[0].salary),
  }
}

export async function getPlayerCoach(name: string): Promise<Coach | null> {
  const records = await runQuery<{ c: unknown }>(
    'MATCH (c:COACH)-[:COACHES]->(p:PLAYER {name:$name}) RETURN c',
    { name }
  )
  return records.length ? toPlain<Coach>(records[0].c) : null
}

export async function getPlayerTeammates(name: string): Promise<Player[]> {
  const records = await runQuery<{ t: unknown }>(
    'MATCH (p:PLAYER {name:$name})-[:TEAMMATES]->(t:PLAYER) RETURN t',
    { name }
  )
  return records.map(r => toPlain<Player>(r.t))
}

export async function getPlayerGames(name: string): Promise<GameLog[]> {
  const records = await runQuery(
    `MATCH (p:PLAYER {name:$name})-[g:PLAYED_AGAINST]->(opp:TEAM)
     RETURN opp.name AS opponent, g.points AS pts, g.assists AS ast,
            g.rebounds AS reb, g.minutes AS min, g.turnovers AS to
     ORDER BY g.points DESC`,
    { name }
  )
  return records.map(r => toPlain<GameLog>(r))
}

export async function countPlayers(): Promise<number> {
  const records = await runQuery<{ c: unknown }>(
    'MATCH (p:PLAYER) RETURN count(p) AS c'
  )
  return toPlain<number>(records[0]?.c) ?? 0
}

export interface CreatePlayerInput {
  name: string
  age: number
  number: number
  height: number
  weight: number
}

export async function createPlayer(input: CreatePlayerInput): Promise<Player> {
  const records = await runQuery<{ p: unknown }>(
    `CREATE (p:PLAYER {name:$name, age:$age, number:$number,
                       height:$height, weight:$weight})
     RETURN p`,
    { ...input }
  )
  return toPlain<Player>(records[0].p)
}

export async function linkTeammate(player: string, teammate: string): Promise<void> {
  if (player === teammate) {
    throw new Error('Un jugador no puede ser compañero de sí mismo')
  }
  const records = await runQuery(
    `MATCH (a:PLAYER {name:$player}), (b:PLAYER {name:$teammate})
     MERGE (a)-[:TEAMMATES]->(b)
     MERGE (b)-[:TEAMMATES]->(a)
     RETURN a`,
    { player, teammate }
  )
  if (!records.length) throw new Error('Jugador o compañero no encontrado')
}

export async function linkPlayerTeam(
  player: string,
  team: string,
  salary: number
): Promise<void> {
  if (typeof salary !== 'number' || Number.isNaN(salary)) {
    throw new Error('Salario inválido')
  }
  const records = await runQuery(
    `MATCH (p:PLAYER {name:$player})
     OPTIONAL MATCH (p)-[old:PLAYS_FOR]->(:TEAM)
     DELETE old
     WITH p
     MATCH (t:TEAM {name:$team})
     CREATE (p)-[:PLAYS_FOR {salary:$salary}]->(t)
     RETURN t`,
    { player, team, salary }
  )
  if (!records.length) throw new Error('Jugador o equipo no encontrado')
}

export async function linkPlayerCoach(player: string, coach: string): Promise<void> {
  const records = await runQuery(
    `MATCH (p:PLAYER {name:$player})
     OPTIONAL MATCH (:COACH)-[old:COACHES]->(p)
     DELETE old
     WITH p
     MATCH (c:COACH {name:$coach})
     MERGE (c)-[:COACHES]->(p)
     RETURN c`,
    { player, coach }
  )
  if (!records.length) throw new Error('Jugador o entrenador no encontrado')
}

export interface AddGameInput {
  opponent: string
  minutes: number
  points: number
  assists: number
  rebounds: number
  turnovers: number
}

export async function addPlayerGame(
  player: string,
  game: AddGameInput
): Promise<void> {
  const records = await runQuery(
    `MATCH (p:PLAYER {name:$player}), (t:TEAM {name:$opponent})
     CREATE (p)-[:PLAYED_AGAINST {minutes:$minutes, points:$points,
                                  assists:$assists, rebounds:$rebounds,
                                  turnovers:$turnovers}]->(t)
     RETURN p`,
    { player, ...game }
  )
  if (!records.length) throw new Error('Jugador o equipo rival no encontrado')
}
