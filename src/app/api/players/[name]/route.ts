import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { runQuery, toPlain } from '@/lib/neo4j'

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<'/api/players/[name]'>
) {
  try {
    const { name } = await ctx.params
    const records = await runQuery<{ p: unknown }>(
      'MATCH (p:PLAYER {name:$name}) RETURN p',
      { name }
    )
    if (!records.length) {
      return NextResponse.json({ error: 'Player not found' }, { status: 404 })
    }
    return NextResponse.json(toPlain(records[0].p))
  } catch (err) {
    console.error('GET /api/players/[name] failed', err)
    return NextResponse.json({ error: 'Failed to fetch player' }, { status: 500 })
  }
}

export async function PUT(
  req: NextRequest,
  ctx: RouteContext<'/api/players/[name]'>
) {
  try {
    const { name } = await ctx.params
    const updates = await req.json() as Record<string, unknown>
    const records = await runQuery<{ p: unknown }>(
      'MATCH (p:PLAYER {name:$name}) SET p += $updates RETURN p',
      { name, updates }
    )
    if (!records.length) {
      return NextResponse.json({ error: 'Player not found' }, { status: 404 })
    }
    return NextResponse.json(toPlain(records[0].p))
  } catch (err) {
    console.error('PUT /api/players/[name] failed', err)
    return NextResponse.json({ error: 'Failed to update player' }, { status: 500 })
  }
}

export async function DELETE(
  _req: NextRequest,
  ctx: RouteContext<'/api/players/[name]'>
) {
  try {
    const { name } = await ctx.params
    const records = await runQuery<{ existed: boolean }>(
      `OPTIONAL MATCH (p:PLAYER {name:$name})
       WITH p, p IS NOT NULL AS existed
       DETACH DELETE p
       RETURN existed`,
      { name }
    )
    if (!records.length || !records[0].existed) {
      return NextResponse.json({ error: 'Player not found' }, { status: 404 })
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('DELETE /api/players/[name] failed', err)
    return NextResponse.json({ error: 'Failed to delete player' }, { status: 500 })
  }
}
