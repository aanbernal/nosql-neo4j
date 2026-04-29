import type {
  Player,
  Team,
  Coach,
  GameLog,
  TopScorer,
  SalaryStat,
  TeamPlayer,
  TeamSalary,
} from '@/types/nba'

async function jsonFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Request failed (${res.status}): ${text || res.statusText}`)
  }
  return res.json() as Promise<T>
}

export const getPlayers = () => jsonFetch<Player[]>('/api/players')
export const getPlayer = (name: string) =>
  jsonFetch<Player>(`/api/players/${encodeURIComponent(name)}`)
export const createPlayer = (data: Player) =>
  jsonFetch<Player>('/api/players', { method: 'POST', body: JSON.stringify(data) })
export const updatePlayer = (name: string, data: Partial<Player>) =>
  jsonFetch<Player>(`/api/players/${encodeURIComponent(name)}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
export const deletePlayer = (name: string) =>
  jsonFetch<{ ok: true }>(`/api/players/${encodeURIComponent(name)}`, { method: 'DELETE' })

export const getPlayerTeammates = (name: string) =>
  jsonFetch<Player[]>(`/api/players/${encodeURIComponent(name)}/teammates`)
export const getPlayerTeam = (name: string) =>
  jsonFetch<{ team: Team; salary: number }>(`/api/players/${encodeURIComponent(name)}/team`)
export const getPlayerCoach = (name: string) =>
  jsonFetch<Coach>(`/api/players/${encodeURIComponent(name)}/coach`)
export const getPlayerGames = (name: string) =>
  jsonFetch<GameLog[]>(`/api/players/${encodeURIComponent(name)}/games`)

export const linkTeammate = (name: string, teammate: string) =>
  jsonFetch<Player>(`/api/players/${encodeURIComponent(name)}/teammates`, {
    method: 'POST',
    body: JSON.stringify({ teammate }),
  })
export const linkPlayerTeam = (name: string, team: string, salary: number) =>
  jsonFetch<{ team: Team; salary: number }>(`/api/players/${encodeURIComponent(name)}/team`, {
    method: 'POST',
    body: JSON.stringify({ team, salary }),
  })
export const linkPlayerCoach = (name: string, coach: string) =>
  jsonFetch<Coach>(`/api/players/${encodeURIComponent(name)}/coach`, {
    method: 'POST',
    body: JSON.stringify({ coach }),
  })
export const addPlayerGame = (
  name: string,
  game: { opponent: string; minutes: number; points: number; assists: number; rebounds: number; turnovers: number }
) =>
  jsonFetch<GameLog>(`/api/players/${encodeURIComponent(name)}/games`, {
    method: 'POST',
    body: JSON.stringify(game),
  })

export const getTeams = () => jsonFetch<Team[]>('/api/teams')
export const createTeam = (name: string) =>
  jsonFetch<Team>('/api/teams', { method: 'POST', body: JSON.stringify({ name }) })
export const getTeamPlayers = (name: string) =>
  jsonFetch<TeamPlayer[]>(`/api/teams/${encodeURIComponent(name)}/players`)
export const getTeamCoach = (name: string) =>
  jsonFetch<Coach>(`/api/teams/${encodeURIComponent(name)}/coach`)
export const getTeamTopScorer = (name: string) =>
  jsonFetch<{ player: string; avgPoints: number }>(
    `/api/teams/${encodeURIComponent(name)}/top-scorer`
  )
export const linkTeamCoach = (name: string, coach: string) =>
  jsonFetch<Coach>(`/api/teams/${encodeURIComponent(name)}/coach`, {
    method: 'POST',
    body: JSON.stringify({ coach }),
  })

export const getCoaches = () => jsonFetch<Coach[]>('/api/coaches')
export const createCoach = (name: string) =>
  jsonFetch<Coach>('/api/coaches', { method: 'POST', body: JSON.stringify({ name }) })
export const getCoachPlayers = (name: string) =>
  jsonFetch<Player[]>(`/api/coaches/${encodeURIComponent(name)}/players`)
export const getCoachTeam = (name: string) =>
  jsonFetch<Team>(`/api/coaches/${encodeURIComponent(name)}/team`)

export const getTopScorers = () => jsonFetch<TopScorer[]>('/api/stats/top-scorers')
export const getHighestSalaries = () => jsonFetch<SalaryStat[]>('/api/stats/highest-salary')
export const getTeamSalary = (name: string) =>
  jsonFetch<TeamSalary>(`/api/stats/team-salary/${encodeURIComponent(name)}`)
