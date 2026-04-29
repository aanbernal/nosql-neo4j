import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { runQuery, toPlain } from '@/lib/neo4j'

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<'/api/players/[name]/games'>
) {
  try {
    const { name } = await ctx.params
    const records = await runQuery(
      `MATCH (p:PLAYER {name:$name})-[g:PLAYED_AGAINST]->(opp:TEAM)
       RETURN opp.name AS opponent, g.points AS pts, g.assists AS ast,
              g.rebounds AS reb, g.minutes AS min, g.turnovers AS to
       ORDER BY g.points DESC`,
      { name }
    )
    return NextResponse.json(records.map(r => toPlain(r)))
  } catch (err) {
    console.error('GET /api/players/[name]/games failed', err)
    return NextResponse.json({ error: 'Failed to fetch player games' }, { status: 500 })
  }
}

export async function POST(
  req: NextRequest,
  ctx: RouteContext<'/api/players/[name]/games'>
) {
  try {
    const { name } = await ctx.params
    const body = await req.json() as {
      opponent: string
      minutes: number
      points: number
      assists: number
      rebounds: number
      turnovers: number
    }
    if (!body.opponent?.trim()) {
      return NextResponse.json({ error: 'opponent is required' }, { status: 400 })
    }
    const records = await runQuery(
      `MATCH (p:PLAYER {name:$name}), (t:TEAM {name:$opponent})
       CREATE (p)-[g:PLAYED_AGAINST {minutes:$minutes, points:$points,
                                     assists:$assists, rebounds:$rebounds,
                                     turnovers:$turnovers}]->(t)
       RETURN t.name AS opponent, g.points AS pts, g.assists AS ast,
              g.rebounds AS reb, g.minutes AS min, g.turnovers AS to`,
      { name, ...body }
    )
    if (!records.length) {
      return NextResponse.json({ error: 'Player or opponent team not found' }, { status: 404 })
    }
    return NextResponse.json(toPlain(records[0]), { status: 201 })
  } catch (err) {
    console.error('POST /api/players/[name]/games failed', err)
    return NextResponse.json({ error: 'Failed to add game' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  ctx: RouteContext<'/api/players/[name]/games'>
) {
  try {
    const { name } = await ctx.params
    const opponent = new URL(req.url).searchParams.get('opponent')
    if (opponent) {
      const records = await runQuery<{ deleted: number }>(
        `OPTIONAL MATCH (:PLAYER {name:$name})-[g:PLAYED_AGAINST]->(:TEAM {name:$opponent})
         WITH collect(g) AS gs
         FOREACH (x IN gs | DELETE x)
         RETURN size(gs) AS deleted`,
        { name, opponent }
      )
      const deleted = Number(records[0]?.deleted ?? 0)
      if (!deleted) {
        return NextResponse.json({ error: 'No games found against opponent' }, { status: 404 })
      }
      return NextResponse.json({ ok: true, deleted })
    }
    const records = await runQuery<{ deleted: number }>(
      `OPTIONAL MATCH (:PLAYER {name:$name})-[g:PLAYED_AGAINST]->(:TEAM)
       WITH collect(g) AS gs
       FOREACH (x IN gs | DELETE x)
       RETURN size(gs) AS deleted`,
      { name }
    )
    const deleted = Number(records[0]?.deleted ?? 0)
    if (!deleted) {
      return NextResponse.json({ error: 'No games found for player' }, { status: 404 })
    }
    return NextResponse.json({ ok: true, deleted })
  } catch (err) {
    console.error('DELETE /api/players/[name]/games failed', err)
    return NextResponse.json({ error: 'Failed to delete games' }, { status: 500 })
  }
}
