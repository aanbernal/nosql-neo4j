import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getPlayerGames } from '@/lib/queries/players'

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<'/api/players/[name]/games'>
) {
  try {
    const { name } = await ctx.params
    return NextResponse.json(await getPlayerGames(name))
  } catch (err) {
    console.error('GET /api/players/[name]/games failed', err)
    return NextResponse.json({ error: 'Failed to fetch player games' }, { status: 500 })
  }
}
