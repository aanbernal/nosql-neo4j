import Link from 'next/link'
import { runQuery, toPlain } from '@/lib/neo4j'
import type { Team } from '@/types/nba'

export const dynamic = 'force-dynamic'

async function fetchTeams(): Promise<Team[]> {
  const records = await runQuery<{ t: unknown }>(
    'MATCH (t:TEAM) RETURN t ORDER BY t.name'
  )
  return records.map(r => toPlain<Team>(r.t))
}

export default async function TeamsPage() {
  let teams: Team[] = []
  let error: string | null = null
  try {
    teams = await fetchTeams()
  } catch (e) {
    error = e instanceof Error ? e.message : 'Failed to load teams'
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <Link href="/" className="text-sm opacity-60 hover:opacity-100">← Volver</Link>
      <div className="mt-1 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Equipos</h1>
        <Link
          href="/teams/new"
          className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90"
        >
          + Nuevo equipo
        </Link>
      </div>

      {error ? (
        <div className="mt-6 rounded-md border border-red-500/30 bg-red-500/10 p-4 text-red-700 dark:text-red-300">
          {error}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map(t => (
            <Link
              key={t.name}
              href={`/teams/${encodeURIComponent(t.name)}`}
              className="rounded-xl border border-black/10 dark:border-white/10 p-5 hover:bg-black/5 dark:hover:bg-white/5"
            >
              <div className="text-xs uppercase opacity-60">Equipo</div>
              <div className="mt-1 text-xl font-semibold">{t.name}</div>
            </Link>
          ))}
          {!teams.length ? (
            <div className="col-span-full rounded-md border border-black/10 dark:border-white/10 p-6 text-center opacity-60">
              No hay equipos cargados.
            </div>
          ) : null}
        </div>
      )}
    </main>
  )
}
