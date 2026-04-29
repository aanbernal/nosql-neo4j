import Link from 'next/link'
import { notFound } from 'next/navigation'
import { runQuery, toPlain } from '@/lib/neo4j'
import type { Player, Coach } from '@/types/nba'
import AssignCoach from './assign-coach'

export const dynamic = 'force-dynamic'

async function fetchTeamDetail(name: string) {
  const [teamRows, coachRows, playerRows, topScorerRows, salaryRows, allCoachRows] = await Promise.all([
    runQuery<{ t: unknown }>('MATCH (t:TEAM {name:$name}) RETURN t', { name }),
    runQuery<{ c: unknown }>(
      'MATCH (c:COACH)-[:COACHES_FOR]->(t:TEAM {name:$name}) RETURN c',
      { name }
    ),
    runQuery<{ p: unknown; salary: unknown }>(
      `MATCH (p:PLAYER)-[r:PLAYS_FOR]->(t:TEAM {name:$name})
       RETURN p, r.salary AS salary
       ORDER BY r.salary DESC`,
      { name }
    ),
    runQuery(
      `MATCH (p:PLAYER)-[:PLAYS_FOR]->(t:TEAM {name:$name})
       MATCH (p)-[g:PLAYED_AGAINST]->()
       RETURN p.name AS player, avg(g.points) AS avgPoints
       ORDER BY avgPoints DESC LIMIT 1`,
      { name }
    ),
    runQuery(
      `MATCH (p:PLAYER)-[r:PLAYS_FOR]->(t:TEAM {name:$name})
       RETURN sum(r.salary) AS totalSalary, count(p) AS playerCount`,
      { name }
    ),
    runQuery<{ name: unknown }>('MATCH (c:COACH) RETURN c.name AS name ORDER BY c.name'),
  ])

  if (!teamRows.length) return null

  return {
    coach: coachRows[0] ? toPlain<Coach>(coachRows[0].c) : null,
    players: playerRows.map(r => ({
      player: toPlain<Player>(r.p),
      salary: toPlain<number>(r.salary),
    })),
    topScorer: topScorerRows[0]
      ? toPlain<{ player: string; avgPoints: number }>(topScorerRows[0])
      : null,
    totalSalary: toPlain<number>(salaryRows[0]?.totalSalary) ?? 0,
    playerCount: toPlain<number>(salaryRows[0]?.playerCount) ?? 0,
    allCoaches: allCoachRows.map(r => toPlain<string>(r.name)),
  }
}

const fmtMoney = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
    .format(n)

export default async function TeamDetailPage({
  params,
}: {
  params: Promise<{ name: string }>
}) {
  const { name: rawName } = await params
  const name = decodeURIComponent(rawName)
  const data = await fetchTeamDetail(name)
  if (!data) notFound()

  const { coach, players, topScorer, totalSalary, playerCount, allCoaches } = data

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <Link href="/teams" className="text-sm opacity-60 hover:opacity-100">← Equipos</Link>
      <h1 className="mt-1 text-3xl font-bold">{name}</h1>

      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card title="Entrenador">
          {coach ? <span className="text-lg font-semibold">{coach.name}</span> : <span className="opacity-60">—</span>}
          <AssignCoach team={name} coaches={allCoaches} />
        </Card>
        <Card title="Top scorer">
          {topScorer ? (
            <div>
              <div className="text-lg font-semibold">{topScorer.player}</div>
              <div className="text-xs opacity-60">{topScorer.avgPoints.toFixed(1)} pts/juego</div>
            </div>
          ) : (
            <span className="opacity-60">—</span>
          )}
        </Card>
        <Card title="Roster">
          <div className="text-lg font-semibold">{playerCount} jugadores</div>
          <div className="text-xs opacity-60">Total nómina: {fmtMoney(totalSalary)}</div>
        </Card>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-xl font-semibold">Plantilla</h2>
        <div className="overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
          <table className="w-full text-sm">
            <thead className="bg-black/5 dark:bg-white/5 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Jugador</th>
                <th className="px-4 py-3 font-medium">#</th>
                <th className="px-4 py-3 font-medium">Edad</th>
                <th className="px-4 py-3 font-medium text-right">Salario</th>
              </tr>
            </thead>
            <tbody>
              {players.map(({ player, salary }) => (
                <tr
                  key={player.name}
                  className="border-t border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/players/${encodeURIComponent(player.name)}`}
                      className="font-medium hover:underline"
                    >
                      {player.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">#{player.number}</td>
                  <td className="px-4 py-3">{player.age}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{fmtMoney(salary)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-black/10 dark:border-white/10 p-4">
      <div className="mb-2 text-xs uppercase opacity-60">{title}</div>
      {children}
    </div>
  )
}
