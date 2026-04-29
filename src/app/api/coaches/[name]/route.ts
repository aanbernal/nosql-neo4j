import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { runQuery } from '@/lib/neo4j'

export async function DELETE(
  _req: NextRequest,
  ctx: RouteContext<'/api/coaches/[name]'>
) {
  try {
    const { name } = await ctx.params
    const records = await runQuery<{ existed: boolean }>(
      `OPTIONAL MATCH (c:COACH {name:$name})
       WITH c, c IS NOT NULL AS existed
       DETACH DELETE c
       RETURN existed`,
      { name }
    )
    if (!records.length || !records[0].existed) {
      return NextResponse.json({ error: 'Coach not found' }, { status: 404 })
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('DELETE /api/coaches/[name] failed', err)
    return NextResponse.json({ error: 'Failed to delete coach' }, { status: 500 })
  }
}
