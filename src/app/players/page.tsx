import Link from 'next/link'
import { runQuery, toPlain } from '@/lib/neo4j'
import type { Player } from '@/types/nba'

export const dynamic = 'force-dynamic'

async function fetchPlayers(): Promise<Player[]> {
  const records = await runQuery<{ p: unknown }>(
    'MATCH (p:PLAYER) RETURN p ORDER BY p.name'
  )
  return records.map(r => toPlain<Player>(r.p))
}

export default async function PlayersPage() {
  let players: Player[] = []
  let error: string | null = null
  try {
    players = await fetchPlayers()
  } catch (e) {
    error = e instanceof Error ? e.message : 'Failed to load players'
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Link href="/" className="text-sm opacity-60 hover:opacity-100">← Volver</Link>
          <h1 className="mt-1 text-3xl font-bold">Jugadores</h1>
        </div>
        <Link
          href="/players/new"
          className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90"
        >
          + Nuevo jugador
        </Link>
      </div>

      {error ? (
        <div className="rounded-md border border-red-500/30 bg-red-500/10 p-4 text-red-700 dark:text-red-300">
          {error}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
          <table className="w-full text-sm">
            <thead className="bg-black/5 dark:bg-white/5 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Nombre</th>
                <th className="px-4 py-3 font-medium">Edad</th>
                <th className="px-4 py-3 font-medium">#</th>
                <th className="px-4 py-3 font-medium">Altura (cm)</th>
                <th className="px-4 py-3 font-medium">Peso (kg)</th>
              </tr>
            </thead>
            <tbody>
              {players.map(p => (
                <tr
                  key={p.name}
                  className="border-t border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/players/${encodeURIComponent(p.name)}`}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{p.age}</td>
                  <td className="px-4 py-3">{p.number}</td>
                  <td className="px-4 py-3">{p.height}</td>
                  <td className="px-4 py-3">{p.weight}</td>
                </tr>
              ))}
              {!players.length ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center opacity-60">
                    No hay jugadores. Carga el archivo <code>seed/seed.cypher</code>.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
