import { NextResponse } from 'next/server'
import { runQuery, toPlain } from '@/lib/neo4j'

export async function GET() {
  try {
    const records = await runQuery<{ p: unknown }>(
      'MATCH (p:PLAYER) RETURN p ORDER BY p.name'
    )
    const players = records.map(r => toPlain(r.p))
    return NextResponse.json(players)
  } catch (err) {
    console.error('GET /api/players failed', err)
    return NextResponse.json({ error: 'Failed to fetch players' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as {
      name: string
      age: number
      number: number
      height: number
      weight: number
    }
    const records = await runQuery<{ p: unknown }>(
      `CREATE (p:PLAYER {name:$name, age:$age, number:$number, height:$height, weight:$weight})
       RETURN p`,
      body
    )
    const player = records.length ? toPlain(records[0].p) : null
    return NextResponse.json(player, { status: 201 })
  } catch (err) {
    console.error('POST /api/players failed', err)
    return NextResponse.json({ error: 'Failed to create player' }, { status: 500 })
  }
}
