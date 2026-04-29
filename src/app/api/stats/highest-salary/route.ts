import { NextResponse } from 'next/server'
import { runQuery, toPlain } from '@/lib/neo4j'

export async function GET() {
  try {
    const records = await runQuery(
      `MATCH (p:PLAYER)-[r:PLAYS_FOR]->(t:TEAM)
       RETURN p.name AS player, t.name AS team, r.salary AS salary
       ORDER BY salary DESC LIMIT 10`
    )
    return NextResponse.json(records.map(r => toPlain(r)))
  } catch (err) {
    console.error('GET /api/stats/highest-salary failed', err)
    return NextResponse.json({ error: 'Failed to fetch highest salaries' }, { status: 500 })
  }
}
