import { NextResponse } from 'next/server'
import { getHighestSalaries } from '@/lib/queries/stats'

export async function GET() {
  try {
    return NextResponse.json(await getHighestSalaries())
  } catch (err) {
    console.error('GET /api/stats/highest-salary failed', err)
    return NextResponse.json({ error: 'Failed to fetch highest salaries' }, { status: 500 })
  }
}
