import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { runQuery, toPlain } from '@/lib/neo4j'

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<'/api/teams/[name]/top-scorer'>
) {
  try {
    const { name } = await ctx.params
    const records = await runQuery(
      `MATCH (p:PLAYER)-[:PLAYS_FOR]->(t:TEAM {name:$name})
       MATCH (p)-[g:PLAYED_AGAINST]->()
       RETURN p.name AS player, avg(g.points) AS avgPoints
       ORDER BY avgPoints DESC LIMIT 1`,
      { name }
    )
    if (!records.length) {
      return NextResponse.json({ error: 'No top scorer found' }, { status: 404 })
    }
    return NextResponse.json(toPlain(records[0]))
  } catch (err) {
    console.error('GET /api/teams/[name]/top-scorer failed', err)
    return NextResponse.json({ error: 'Failed to fetch top scorer' }, { status: 500 })
  }
}
