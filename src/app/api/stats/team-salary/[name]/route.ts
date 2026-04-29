import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { runQuery, toPlain } from '@/lib/neo4j'

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<'/api/stats/team-salary/[name]'>
) {
  try {
    const { name } = await ctx.params
    const records = await runQuery(
      `MATCH (p:PLAYER)-[r:PLAYS_FOR]->(t:TEAM {name:$name})
       RETURN t.name AS team, sum(r.salary) AS totalSalary, count(p) AS playerCount`,
      { name }
    )
    if (!records.length) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 })
    }
    return NextResponse.json(toPlain(records[0]))
  } catch (err) {
    console.error('GET /api/stats/team-salary/[name] failed', err)
    return NextResponse.json({ error: 'Failed to fetch team salary' }, { status: 500 })
  }
}
