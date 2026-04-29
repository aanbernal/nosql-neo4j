import type { Player, GameLog, TopScorer, SalaryStat } from '@/types/nba'

async function jsonFetch<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' } })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Request failed (${res.status}): ${text || res.statusText}`)
  }
  return res.json() as Promise<T>
}

export const getPlayers = () => jsonFetch<Player[]>('/api/players')
export const getPlayerGames = (name: string) =>
  jsonFetch<GameLog[]>(`/api/players/${encodeURIComponent(name)}/games`)
export const getTopScorers = () => jsonFetch<TopScorer[]>('/api/stats/top-scorers')
export const getHighestSalaries = () => jsonFetch<SalaryStat[]>('/api/stats/highest-salary')
