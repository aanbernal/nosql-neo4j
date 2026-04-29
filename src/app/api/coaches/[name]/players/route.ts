import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { runQuery, toPlain } from '@/lib/neo4j'

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<'/api/coaches/[name]/players'>
) {
  try {
    const { name } = await ctx.params
    const records = await runQuery<{ p: unknown }>(
      'MATCH (c:COACH {name:$name})-[:COACHES]->(p:PLAYER) RETURN p',
      { name }
    )
    return NextResponse.json(records.map(r => toPlain(r.p)))
  } catch (err) {
    console.error('GET /api/coaches/[name]/players fallo', err)
    return NextResponse.json({ error: 'Error fetch coach y players' }, { status: 500 })
  }
}
