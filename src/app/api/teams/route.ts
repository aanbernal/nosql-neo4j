import { NextResponse } from 'next/server'
import { runQuery, toPlain } from '@/lib/neo4j'

export async function GET() {
  try {
    const records = await runQuery<{ t: unknown }>(
      'MATCH (t:TEAM) RETURN t ORDER BY t.name'
    )
    return NextResponse.json(records.map(r => toPlain(r.t)))
  } catch (err) {
    console.error('GET /api/teams failed', err)
    return NextResponse.json({ error: 'Failed to fetch teams' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { name } = await request.json() as { name: string }
    if (!name?.trim()) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }
    const records = await runQuery<{ t: unknown }>(
      'MERGE (t:TEAM {name:$name}) RETURN t',
      { name: name.trim() }
    )
    return NextResponse.json(toPlain(records[0].t), { status: 201 })
  } catch (err) {
    console.error('POST /api/teams failed', err)
    return NextResponse.json({ error: 'Failed to create team' }, { status: 500 })
  }
}
