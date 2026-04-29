import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { runQuery, toPlain } from '@/lib/neo4j'

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<'/api/players/[name]/coach'>
) {
  try {
    const { name } = await ctx.params
    const records = await runQuery<{ c: unknown }>(
      'MATCH (c:COACH)-[:COACHES]->(p:PLAYER {name:$name}) RETURN c',
      { name }
    )
    if (!records.length) {
      return NextResponse.json({ error: 'Coach not found for player' }, { status: 404 })
    }
    return NextResponse.json(toPlain(records[0].c))
  } catch (err) {
    console.error('GET /api/players/[name]/coach failed', err)
    return NextResponse.json({ error: 'Failed to fetch player coach' }, { status: 500 })
  }
}

export async function POST(
  req: NextRequest,
  ctx: RouteContext<'/api/players/[name]/coach'>
) {
  try {
    const { name } = await ctx.params
    const { coach } = await req.json() as { coach: string }
    if (!coach?.trim()) {
      return NextResponse.json({ error: 'coach is required' }, { status: 400 })
    }
    const records = await runQuery<{ c: unknown }>(
      `MATCH (p:PLAYER {name:$name})
       OPTIONAL MATCH (:COACH)-[old:COACHES]->(p)
       DELETE old
       WITH p
       MATCH (c:COACH {name:$coach})
       MERGE (c)-[:COACHES]->(p)
       RETURN c`,
      { name, coach }
    )
    if (!records.length) {
      return NextResponse.json({ error: 'Player or coach not found' }, { status: 404 })
    }
    return NextResponse.json(toPlain(records[0].c), { status: 201 })
  } catch (err) {
    console.error('POST /api/players/[name]/coach failed', err)
    return NextResponse.json({ error: 'Failed to link coach to player' }, { status: 500 })
  }
}

export async function DELETE(
  _req: NextRequest,
  ctx: RouteContext<'/api/players/[name]/coach'>
) {
  try {
    const { name } = await ctx.params
    const records = await runQuery<{ existed: boolean }>(
      `OPTIONAL MATCH (:COACH)-[r:COACHES]->(:PLAYER {name:$name})
       WITH r, r IS NOT NULL AS existed
       DELETE r
       RETURN existed`,
      { name }
    )
    if (!records.length || !records[0].existed) {
      return NextResponse.json({ error: 'Player has no coach' }, { status: 404 })
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('DELETE /api/players/[name]/coach failed', err)
    return NextResponse.json({ error: 'Failed to unlink coach from player' }, { status: 500 })
  }
}
