import fs from 'node:fs/promises'
import path from 'node:path'
import { runQuery } from '@/lib/neo4j'

export async function autoSeed() {
  try {
    const [{ c }] = await runQuery<{ c: number }>(
      'MATCH (n) RETURN count(n) AS c'
    )
    const count = Number(c)
    if (count > 0) {
      console.log(`[seed] Saltar — Neo4j ya tiene ${count} nodos.`)
      return
    }

    const seedPath = path.join(process.cwd(), 'seed', 'seed.cypher')
    const cypher = await fs.readFile(seedPath, 'utf8')
    await runQuery(cypher)
    console.log('[seed] Database seeded from seed/seed.cypher')
  } catch (err) {
    console.warn(
      '[seed] Auto-seed skipped:',
      err instanceof Error ? err.message : err
    )
  }
}
