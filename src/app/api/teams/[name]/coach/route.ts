import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { runQuery, toPlain } from '@/lib/neo4j'

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<'/api/teams/[name]/coach'>
) {
  try {
    const { name } = await ctx.params
    const records = await runQuery<{ c: unknown }>(
      'MATCH (c:COACH)-[:COACHES_FOR]->(t:TEAM {name:$name}) RETURN c',
      { name }
    )
    if (!records.length) {
      return NextResponse.json({ error: 'Coach not found for team' }, { status: 404 })
    }
    return NextResponse.json(toPlain(records[0].c))
  } catch (err) {
    console.error('GET /api/teams/[name]/coach failed', err)
    return NextResponse.json({ error: 'Failed to fetch team coach' }, { status: 500 })
  }
}

export async function POST(
  req: NextRequest,
  ctx: RouteContext<'/api/teams/[name]/coach'>
) {
  try {
    const { name } = await ctx.params
    const { coach } = await req.json() as { coach: string }
    if (!coach?.trim()) {
      return NextResponse.json({ error: 'coach is required' }, { status: 400 })
    }
    const records = await runQuery<{ c: unknown }>(
      `MATCH (t:TEAM {name:$name}), (c:COACH {name:$coach})
       MERGE (c)-[:COACHES_FOR]->(t)
       RETURN c`,
      { name, coach }
    )
    if (!records.length) {
      return NextResponse.json({ error: 'Team or coach not found' }, { status: 404 })
    }
    return NextResponse.json(toPlain(records[0].c), { status: 201 })
  } catch (err) {
    console.error('POST /api/teams/[name]/coach failed', err)
    return NextResponse.json({ error: 'Failed to link coach to team' }, { status: 500 })
  }
}

export async function DELETE(
  _req: NextRequest,
  ctx: RouteContext<'/api/teams/[name]/coach'>
) {
  try {
    const { name } = await ctx.params
    const records = await runQuery<{ existed: boolean }>(
      `OPTIONAL MATCH (:COACH)-[r:COACHES_FOR]->(:TEAM {name:$name})
       WITH r, r IS NOT NULL AS existed
       DELETE r
       RETURN existed`,
      { name }
    )
    if (!records.length || !records[0].existed) {
      return NextResponse.json({ error: 'Team has no coach' }, { status: 404 })
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('DELETE /api/teams/[name]/coach failed', err)
    return NextResponse.json({ error: 'Failed to unlink coach from team' }, { status: 500 })
  }
}
