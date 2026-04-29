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
