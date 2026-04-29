import { NextResponse } from 'next/server'
import { getAllPlayers } from '@/lib/queries/players'

export async function GET() {
  try {
    return NextResponse.json(await getAllPlayers())
  } catch (err) {
    console.error('GET /api/players failed', err)
    return NextResponse.json({ error: 'Failed to fetch players' }, { status: 500 })
  }
}
