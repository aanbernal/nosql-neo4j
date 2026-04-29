import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { runQuery, toPlain } from '@/lib/neo4j'

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<'/api/coaches/[name]/team'>
) {
  try {
    const { name } = await ctx.params
    const records = await runQuery<{ t: unknown }>(
      'MATCH (c:COACH {name:$name})-[:COACHES_FOR]->(t:TEAM) RETURN t',
      { name }
    )
    if (!records.length) {
      return NextResponse.json({ error: 'Team not found for coach' }, { status: 404 })
    }
    return NextResponse.json(toPlain(records[0].t))
  } catch (err) {
    console.error('GET /api/coaches/[name]/team failed', err)
    return NextResponse.json({ error: 'Failed to fetch coach team' }, { status: 500 })
  }
}
