import Link from 'next/link'
import { notFound } from 'next/navigation'
import { runQuery, toPlain } from '@/lib/neo4j'
import type { Player, Team, Coach, GameLog } from '@/types/nba'
import PlayerRelations from './relations'

export const dynamic = 'force-dynamic'

async function fetchPlayerDetail(name: string) {
  const [
    playerRows,
    teamRows,
    coachRows,
    teammateRows,
    gameRows,
    allPlayerRows,
    allTeamRows,
    allCoachRows,
  ] = await Promise.all([
    runQuery<{ p: unknown }>('MATCH (p:PLAYER {name:$name}) RETURN p', { name }),
    runQuery<{ t: unknown; salary: unknown }>(
      `MATCH (p:PLAYER {name:$name})-[r:PLAYS_FOR]->(t:TEAM)
       RETURN t, r.salary AS salary`,
      { name }
    ),
    runQuery<{ c: unknown }>(
      'MATCH (c:COACH)-[:COACHES]->(p:PLAYER {name:$name}) RETURN c',
      { name }
    ),
    runQuery<{ t: unknown }>(
      'MATCH (p:PLAYER {name:$name})-[:TEAMMATES]->(t:PLAYER) RETURN t',
      { name }
    ),
    runQuery(
      `MATCH (p:PLAYER {name:$name})-[g:PLAYED_AGAINST]->(opp:TEAM)
       RETURN opp.name AS opponent, g.points AS pts, g.assists AS ast,
              g.rebounds AS reb, g.minutes AS min, g.turnovers AS to
       ORDER BY g.points DESC`,
      { name }
    ),
    runQuery<{ name: unknown }>('MATCH (p:PLAYER) RETURN p.name AS name ORDER BY p.name'),
    runQuery<{ name: unknown }>('MATCH (t:TEAM) RETURN t.name AS name ORDER BY t.name'),
    runQuery<{ name: unknown }>('MATCH (c:COACH) RETURN c.name AS name ORDER BY c.name'),
  ])

  if (!playerRows.length) return null

  return {
    player: toPlain<Player>(playerRows[0].p),
    team: teamRows[0] ? toPlain<Team>(teamRows[0].t) : null,
    salary: teamRows[0] ? toPlain<number>(teamRows[0].salary) : null,
    coach: coachRows[0] ? toPlain<Coach>(coachRows[0].c) : null,
    teammates: teammateRows.map(r => toPlain<Player>(r.t)),
    games: gameRows.map(r => toPlain<GameLog>(r)),
    allPlayers: allPlayerRows.map(r => toPlain<string>(r.name)),
    allTeams: allTeamRows.map(r => toPlain<string>(r.name)),
    allCoaches: allCoachRows.map(r => toPlain<string>(r.name)),
  }
}

const fmtMoney = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
    .format(n)

export default async function PlayerDetailPage({
  params,
}: {
  params: Promise<{ name: string }>
}) {
  const { name: rawName } = await params
  const name = decodeURIComponent(rawName)
  const data = await fetchPlayerDetail(name)
  if (!data) notFound()

  const { player, team, salary, coach, teammates, games, allPlayers, allTeams, allCoaches } = data
  const otherPlayers = allPlayers.filter(p => p !== player.name)

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <Link href="/players" className="text-sm opacity-60 hover:opacity-100">← Jugadores</Link>
      <h1 className="mt-1 text-3xl font-bold">{player.name}</h1>

      <section className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
        <Stat label="Edad" value={player.age} />
        <Stat label="Número" value={`#${player.number}`} />
        <Stat label="Altura" value={`${player.height} cm`} />
        <Stat label="Peso" value={`${player.weight} kg`} />
        <Stat label="Salario" value={salary != null ? fmtMoney(salary) : '—'} />
      </section>

      <section className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card title="Equipo">
          {team ? (
            <Link
              href={`/teams/${encodeURIComponent(team.name)}`}
              className="font-medium underline-offset-4 hover:underline"
            >
              {team.name}
            </Link>
          ) : (
            <span className="opacity-60">Sin equipo</span>
          )}
        </Card>
        <Card title="Entrenador">
          {coach ? <span className="font-medium">{coach.name}</span> : <span className="opacity-60">—</span>}
        </Card>
        <Card title="Compañeros">
          {teammates.length ? (
            <ul className="space-y-1 text-sm">
              {teammates.map(t => (
                <li key={t.name}>
                  <Link
                    href={`/players/${encodeURIComponent(t.name)}`}
                    className="hover:underline"
                  >
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <span className="opacity-60">—</span>
          )}
        </Card>
      </section>

      <PlayerRelations
        player={player.name}
        otherPlayers={otherPlayers}
        teams={allTeams}
        coaches={allCoaches}
      />

      <section className="mt-8">
        <h2 className="mb-3 text-xl font-semibold">Game Log</h2>
        <div className="overflow-hidden rounded-xl border border-black/10 dark:border-white/10">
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
              {games.map((g, i) => (
                <tr key={i} className="border-t border-black/10 dark:border-white/10">
                  <td className="px-4 py-3">{g.opponent}</td>
                  <td className="px-4 py-3">{g.min}</td>
                  <td className="px-4 py-3 font-semibold">{g.pts}</td>
                  <td className="px-4 py-3">{g.ast}</td>
                  <td className="px-4 py-3">{g.reb}</td>
                  <td className="px-4 py-3">{g.to}</td>
                </tr>
              ))}
              {!games.length ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center opacity-60">
                    Sin partidos registrados.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-black/10 dark:border-white/10 p-3">
      <div className="text-xs uppercase opacity-60">{label}</div>
      <div className="mt-1 text-lg font-semibold">{value}</div>
    </div>
  )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-black/10 dark:border-white/10 p-4">
      <div className="mb-2 text-sm uppercase tracking-wide opacity-60">{title}</div>
      {children}
    </div>
  )
}
