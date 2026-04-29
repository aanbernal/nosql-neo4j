import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { runQuery, toPlain } from '@/lib/neo4j'

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<'/api/players/[name]/team'>
) {
  try {
    const { name } = await ctx.params
    const records = await runQuery<{ t: unknown; salary: unknown }>(
      `MATCH (p:PLAYER {name:$name})-[r:PLAYS_FOR]->(t:TEAM)
       RETURN t, r.salary AS salary`,
      { name }
    )
    if (!records.length) {
      return NextResponse.json({ error: 'Team not found for player' }, { status: 404 })
    }
    return NextResponse.json({
      team: toPlain(records[0].t),
      salary: toPlain<number>(records[0].salary),
    })
  } catch (err) {
    console.error('GET /api/players/[name]/team failed', err)
    return NextResponse.json({ error: 'Failed to fetch player team' }, { status: 500 })
  }
}

export async function POST(
  req: NextRequest,
  ctx: RouteContext<'/api/players/[name]/team'>
) {
  try {
    const { name } = await ctx.params
    const { team, salary } = await req.json() as { team: string; salary: number }
    if (!team?.trim() || typeof salary !== 'number') {
      return NextResponse.json({ error: 'team and numeric salary are required' }, { status: 400 })
    }
    const records = await runQuery<{ t: unknown; salary: unknown }>(
      `MATCH (p:PLAYER {name:$name})
       OPTIONAL MATCH (p)-[old:PLAYS_FOR]->(:TEAM)
       DELETE old
       WITH p
       MATCH (t:TEAM {name:$team})
       CREATE (p)-[r:PLAYS_FOR {salary:$salary}]->(t)
       RETURN t, r.salary AS salary`,
      { name, team, salary }
    )
    if (!records.length) {
      return NextResponse.json({ error: 'Player or team not found' }, { status: 404 })
    }
    return NextResponse.json({
      team: toPlain(records[0].t),
      salary: toPlain<number>(records[0].salary),
    }, { status: 201 })
  } catch (err) {
    console.error('POST /api/players/[name]/team failed', err)
    return NextResponse.json({ error: 'Failed to link player to team' }, { status: 500 })
  }
}

export async function DELETE(
  _req: NextRequest,
  ctx: RouteContext<'/api/players/[name]/team'>
) {
  try {
    const { name } = await ctx.params
    const records = await runQuery<{ existed: boolean }>(
      `OPTIONAL MATCH (:PLAYER {name:$name})-[r:PLAYS_FOR]->(:TEAM)
       WITH r, r IS NOT NULL AS existed
       DELETE r
       RETURN existed`,
      { name }
    )
    if (!records.length || !records[0].existed) {
      return NextResponse.json({ error: 'Player has no team' }, { status: 404 })
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('DELETE /api/players/[name]/team failed', err)
    return NextResponse.json({ error: 'Failed to unlink player from team' }, { status: 500 })
  }
}
