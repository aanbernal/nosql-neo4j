import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { runQuery } from '@/lib/neo4j'

export async function DELETE(
  _req: NextRequest,
  ctx: RouteContext<'/api/teams/[name]'>
) {
  try {
    const { name } = await ctx.params
    const records = await runQuery<{ existed: boolean }>(
      `OPTIONAL MATCH (t:TEAM {name:$name})
       WITH t, t IS NOT NULL AS existed
       DETACH DELETE t
       RETURN existed`,
      { name }
    )
    if (!records.length || !records[0].existed) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 })
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('DELETE /api/teams/[name] failed', err)
    return NextResponse.json({ error: 'Failed to delete team' }, { status: 500 })
  }
}
