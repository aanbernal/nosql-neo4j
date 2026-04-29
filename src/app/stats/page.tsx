'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  getTopScorers,
  getHighestSalaries,
  getPlayers,
  getPlayerGames,
} from '@/lib/api'
import type { TopScorer, SalaryStat, Player, GameLog } from '@/types/nba'

const fmtMoney = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
    .format(n)

export default function StatsPage() {
  const [topScorers, setTopScorers] = useState<TopScorer[]>([])
  const [salaries, setSalaries] = useState<SalaryStat[]>([])
  const [players, setPlayers] = useState<Player[]>([])
  const [selected, setSelected] = useState<string>('')
  const [games, setGames] = useState<GameLog[]>([])
  const [loadingGames, setLoadingGames] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([getTopScorers(), getHighestSalaries(), getPlayers()])
      .then(([ts, sal, pl]) => {
        setTopScorers(ts)
        setSalaries(sal)
        setPlayers(pl)
      })
      .catch(e => setError(e instanceof Error ? e.message : 'Failed to load stats'))
  }, [])

  useEffect(() => {
    if (!selected) {
      setGames([])
      return
    }
    setLoadingGames(true)
    getPlayerGames(selected)
      .then(setGames)
      .catch(e => setError(e instanceof Error ? e.message : 'Failed to load games'))
      .finally(() => setLoadingGames(false))
  }, [selected])

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <Link href="/" className="text-sm opacity-60 hover:opacity-100">← Volver</Link>
      <h1 className="mt-1 text-3xl font-bold">Estadísticas</h1>

      {error ? (
        <div className="mt-4 rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      ) : null}

      <section className="mt-8">
        <h2 className="mb-3 text-xl font-semibold">Top Scorers</h2>
        <div className="overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
          <table className="w-full text-sm">
            <thead className="bg-black/5 dark:bg-white/5 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Jugador</th>
                <th className="px-4 py-3 font-medium text-right">Pts</th>
                <th className="px-4 py-3 font-medium text-right">Ast</th>
                <th className="px-4 py-3 font-medium text-right">Reb</th>
              </tr>
            </thead>
            <tbody>
              {topScorers.map(t => (
                <tr key={t.player} className="border-t border-black/10 dark:border-white/10">
                  <td className="px-4 py-3">
                    <Link
                      href={`/players/${encodeURIComponent(t.player)}`}
                      className="font-medium hover:underline"
                    >
                      {t.player}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums font-semibold">
                    {t.avgPoints.toFixed(1)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{t.avgAssists.toFixed(1)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{t.avgRebounds.toFixed(1)}</td>
                </tr>
              ))}
              {!topScorers.length ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center opacity-60">Cargando…</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-xl font-semibold">Salary Leaders</h2>
        <div className="overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
          <table className="w-full text-sm">
            <thead className="bg-black/5 dark:bg-white/5 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Jugador</th>
                <th className="px-4 py-3 font-medium">Equipo</th>
                <th className="px-4 py-3 font-medium text-right">Salario</th>
              </tr>
            </thead>
            <tbody>
              {salaries.map(s => (
                <tr key={`${s.player}-${s.team}`} className="border-t border-black/10 dark:border-white/10">
                  <td className="px-4 py-3">
                    <Link
                      href={`/players/${encodeURIComponent(s.player)}`}
                      className="font-medium hover:underline"
                    >
                      {s.player}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/teams/${encodeURIComponent(s.team)}`}
                      className="hover:underline"
                    >
                      {s.team}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{fmtMoney(s.salary)}</td>
                </tr>
              ))}
              {!salaries.length ? (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-center opacity-60">Cargando…</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-xl font-semibold">Game Log por jugador</h2>
        <select
          value={selected}
          onChange={e => setSelected(e.target.value)}
          className="rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
        >
          <option value="">— Selecciona un jugador —</option>
          {players.map(p => (
            <option key={p.name} value={p.name}>{p.name}</option>
          ))}
        </select>

        {selected ? (
          <div className="mt-4 overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
            <table className="w-full text-sm">
              <thead className="bg-black/5 dark:bg-white/5 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Rival</th>
                  <th className="px-4 py-3 font-medium">Min</th>
                  <th className="px-4 py-3 font-medium">Pts</th>
                  <th className="px-4 py-3 font-medium">Ast</th>
                  <th className="px-4 py-3 font-medium">Reb</th>
                  <th className="px-4 py-3 font-medium">TO</th>
                </tr>
              </thead>
              <tbody>
                {loadingGames ? (
                  <tr><td colSpan={6} className="px-4 py-6 text-center opacity-60">Cargando…</td></tr>
                ) : games.length ? (
                  games.map((g, i) => (
                    <tr key={i} className="border-t border-black/10 dark:border-white/10">
                      <td className="px-4 py-3">{g.opponent}</td>
                      <td className="px-4 py-3">{g.min}</td>
                      <td className="px-4 py-3 font-semibold">{g.pts}</td>
                      <td className="px-4 py-3">{g.ast}</td>
                      <td className="px-4 py-3">{g.reb}</td>
                      <td className="px-4 py-3">{g.to}</td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={6} className="px-4 py-6 text-center opacity-60">Sin partidos.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </main>
  )
}
