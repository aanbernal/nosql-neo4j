import { NextResponse } from 'next/server'
import { runQuery, toPlain } from '@/lib/neo4j'

export async function GET() {
  try {
    const records = await runQuery<{ c: unknown }>(
      'MATCH (c:COACH) RETURN c ORDER BY c.name'
    )
    return NextResponse.json(records.map(r => toPlain(r.c)))
  } catch (err) {
    console.error('GET /api/coaches failed', err)
    return NextResponse.json({ error: 'Failed to fetch coaches' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { name } = await request.json() as { name: string }
    if (!name?.trim()) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }
    const records = await runQuery<{ c: unknown }>(
      'MERGE (c:COACH {name:$name}) RETURN c',
      { name: name.trim() }
    )
    return NextResponse.json(toPlain(records[0].c), { status: 201 })
  } catch (err) {
    console.error('POST /api/coaches failed', err)
    return NextResponse.json({ error: 'Failed to create coach' }, { status: 500 })
  }
}
