import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { runQuery, toPlain } from '@/lib/neo4j'

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<'/api/players/[name]/teammates'>
) {
  try {
    const { name } = await ctx.params
    const records = await runQuery<{ t: unknown }>(
      'MATCH (p:PLAYER {name:$name})-[:TEAMMATES]->(t:PLAYER) RETURN t',
      { name }
    )
    return NextResponse.json(records.map(r => toPlain(r.t)))
  } catch (err) {
    console.error('GET /api/players/[name]/teammates failed', err)
    return NextResponse.json({ error: 'Failed to fetch teammates' }, { status: 500 })
  }
}

export async function POST(
  req: NextRequest,
  ctx: RouteContext<'/api/players/[name]/teammates'>
) {
  try {
    const { name } = await ctx.params
    const { teammate } = await req.json() as { teammate: string }
    if (!teammate?.trim()) {
      return NextResponse.json({ error: 'teammate is required' }, { status: 400 })
    }
    if (teammate === name) {
      return NextResponse.json({ error: 'Cannot teammate with self' }, { status: 400 })
    }
    const records = await runQuery<{ t: unknown }>(
      `MATCH (a:PLAYER {name:$name}), (b:PLAYER {name:$teammate})
       MERGE (a)-[:TEAMMATES]->(b)
       MERGE (b)-[:TEAMMATES]->(a)
       RETURN b AS t`,
      { name, teammate }
    )
    if (!records.length) {
      return NextResponse.json({ error: 'Player or teammate not found' }, { status: 404 })
    }
    return NextResponse.json(toPlain(records[0].t), { status: 201 })
  } catch (err) {
    console.error('POST /api/players/[name]/teammates failed', err)
    return NextResponse.json({ error: 'Failed to link teammates' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  ctx: RouteContext<'/api/players/[name]/teammates'>
) {
  try {
    const { name } = await ctx.params
    const { teammate } = await req.json() as { teammate: string }
    if (!teammate?.trim()) {
      return NextResponse.json({ error: 'teammate is required' }, { status: 400 })
    }
    const records = await runQuery<{ existed: boolean }>(
      `OPTIONAL MATCH (a:PLAYER {name:$name})-[r1:TEAMMATES]->(b:PLAYER {name:$teammate})
       OPTIONAL MATCH (b)-[r2:TEAMMATES]->(a)
       WITH r1, r2, (r1 IS NOT NULL OR r2 IS NOT NULL) AS existed
       DELETE r1, r2
       RETURN existed`,
      { name, teammate }
    )
    if (!records.length || !records[0].existed) {
      return NextResponse.json({ error: 'Teammate relationship not found' }, { status: 404 })
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('DELETE /api/players/[name]/teammates failed', err)
    return NextResponse.json({ error: 'Failed to unlink teammates' }, { status: 500 })
  }
}
