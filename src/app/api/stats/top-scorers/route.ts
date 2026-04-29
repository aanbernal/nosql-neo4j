import { NextResponse } from 'next/server'
import { runQuery, toPlain } from '@/lib/neo4j'

export async function GET() {
  try {
    const records = await runQuery(
      `MATCH (p:PLAYER)-[g:PLAYED_AGAINST]->()
       RETURN p.name AS player, avg(g.points) AS avgPoints,
              avg(g.assists) AS avgAssists, avg(g.rebounds) AS avgRebounds
       ORDER BY avgPoints DESC LIMIT 5`
    )
    return NextResponse.json(records.map(r => toPlain(r)))
  } catch (err) {
    console.error('GET /api/stats/top-scorers failed', err)
    return NextResponse.json({ error: 'Failed to fetch top scorers' }, { status: 500 })
  }
}
