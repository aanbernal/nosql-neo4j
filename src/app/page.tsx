import Link from 'next/link'
import { countPlayers } from '@/lib/queries/players'
import { countTeams } from '@/lib/queries/teams'
import { countCoaches } from '@/lib/queries/coaches'
import { getOverallTopScorer } from '@/lib/queries/stats'

export const dynamic = 'force-dynamic'

async function getDashboardStats() {
  const [players, teams, coaches, topScorer] = await Promise.all([
    countPlayers(),
    countTeams(),
    countCoaches(),
    getOverallTopScorer(),
  ])
  return {
    players,
    teams,
    coaches,
    topScorerName: topScorer?.player ?? '—',
    topScorerAvg: topScorer?.avgPoints ?? 0,
  }
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string
  value: string | number
  hint?: string
}) {
  return (
    <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white/50 dark:bg-white/5 p-6 shadow-sm">
      <div className="text-sm uppercase tracking-wide opacity-60">{label}</div>
      <div className="mt-2 text-3xl font-semibold">{value}</div>
      {hint ? <div className="mt-1 text-xs opacity-60">{hint}</div> : null}
    </div>
  )
}

export default async function DashboardPage() {
  let stats: Awaited<ReturnType<typeof getDashboardStats>> | null = null
  let error: string | null = null
  try {
    stats = await getDashboardStats()
  } catch (e) {
    error = e instanceof Error ? e.message : 'Failed to load stats'
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <header className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight">NBA Stats</h1>
        <p className="mt-2 opacity-70">
          Estadísticas de jugadores, equipos y entrenadores almacenadas en Neo4j.
        </p>
      </header>

      {error ? (
        <div className="rounded-md border border-red-500/30 bg-red-500/10 p-4 text-red-700 dark:text-red-300">
          No se pudo conectar con Neo4j: {error}
        </div>
      ) : stats ? (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Jugadores" value={stats.players} />
          <StatCard label="Equipos" value={stats.teams} />
          <StatCard label="Entrenadores" value={stats.coaches} />
          <StatCard
            label="Top Scorer"
            value={stats.topScorerName}
            hint={`${stats.topScorerAvg.toFixed(1)} pts/juego`}
          />
        </section>
      ) : null}

      <nav className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Link
          href="/players"
          className="rounded-lg border border-black/10 dark:border-white/10 px-4 py-3 text-center font-medium hover:bg-black/5 dark:hover:bg-white/5"
        >
          Jugadores
        </Link>
        <Link
          href="/teams"
          className="rounded-lg border border-black/10 dark:border-white/10 px-4 py-3 text-center font-medium hover:bg-black/5 dark:hover:bg-white/5"
        >
          Equipos
        </Link>
        <Link
          href="/coaches"
          className="rounded-lg border border-black/10 dark:border-white/10 px-4 py-3 text-center font-medium hover:bg-black/5 dark:hover:bg-white/5"
        >
          Entrenadores
        </Link>
        <Link
          href="/stats"
          className="rounded-lg border border-black/10 dark:border-white/10 px-4 py-3 text-center font-medium hover:bg-black/5 dark:hover:bg-white/5"
        >
          Estadísticas
        </Link>
      </nav>
    </main>
  )
}
