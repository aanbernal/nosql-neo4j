import Link from 'next/link'
import { runQuery, toPlain } from '@/lib/neo4j'

export const dynamic = 'force-dynamic'

interface CoachRow {
  name: string
  team: string | null
  players: string[]
}

async function fetchCoaches(): Promise<CoachRow[]> {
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

export default async function CoachesPage() {
  let coaches: CoachRow[] = []
  let error: string | null = null
  try {
    coaches = await fetchCoaches()
  } catch (e) {
    error = e instanceof Error ? e.message : 'Failed to load coaches'
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <Link href="/" className="text-sm opacity-60 hover:opacity-100">← Volver</Link>
      <div className="mt-1 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Entrenadores</h1>
        <Link
          href="/coaches/new"
          className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90"
        >
          + Nuevo entrenador
        </Link>
      </div>

      {error ? (
        <div className="mt-6 rounded-md border border-red-500/30 bg-red-500/10 p-4 text-red-700 dark:text-red-300">
          {error}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {coaches.map(c => (
            <div key={c.name} className="rounded-xl border border-black/10 dark:border-white/10 p-5">
              <div className="text-xl font-semibold">{c.name}</div>
              <div className="mt-1 text-sm opacity-70">
                Equipo:{' '}
                {c.team ? (
                  <Link
                    href={`/teams/${encodeURIComponent(c.team)}`}
                    className="font-medium hover:underline"
                  >
                    {c.team}
                  </Link>
                ) : (
                  '—'
                )}
              </div>
              <div className="mt-3 text-xs uppercase opacity-60">
                Jugadores que dirige ({c.players.length})
              </div>
              {c.players.length ? (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {c.players.map(p => (
                    <li key={p}>
                      <Link
                        href={`/players/${encodeURIComponent(p)}`}
                        className="rounded-full border border-black/10 dark:border-white/10 px-3 py-1 text-xs hover:bg-black/5 dark:hover:bg-white/5"
                      >
                        {p}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mt-2 text-sm opacity-60">—</div>
              )}
            </div>
          ))}
          {!coaches.length ? (
            <div className="col-span-full rounded-md border border-black/10 dark:border-white/10 p-6 text-center opacity-60">
              No hay entrenadores cargados.
            </div>
          ) : null}
        </div>
      )}
    </main>
  )
}
