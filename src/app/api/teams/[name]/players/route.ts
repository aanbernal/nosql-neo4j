import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { runQuery, toPlain } from '@/lib/neo4j'

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<'/api/teams/[name]/players'>
) {
  try {
    const { name } = await ctx.params
    const records = await runQuery<{ p: unknown; salary: unknown }>(
      `MATCH (p:PLAYER)-[r:PLAYS_FOR]->(t:TEAM {name:$name})
       RETURN p, r.salary AS salary
       ORDER BY r.salary DESC`,
      { name }
    )
    const out = records.map(r => ({
      player: toPlain(r.p),
      salary: toPlain<number>(r.salary),
    }))
    return NextResponse.json(out)
  } catch (err) {
    console.error('GET /api/teams/[name]/players failed', err)
    return NextResponse.json({ error: 'Failed to fetch team players' }, { status: 500 })
  }
}
