import { NextResponse } from 'next/server'
import { getTopScorers } from '@/lib/queries/stats'

export async function GET() {
  try {
    return NextResponse.json(await getTopScorers())
  } catch (err) {
    console.error('GET /api/stats/top-scorers failed', err)
    return NextResponse.json({ error: 'Failed to fetch top scorers' }, { status: 500 })
  }
}
