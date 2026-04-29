import neo4j from 'neo4j-driver'

const driver = neo4j.driver(
  process.env.NEO4J_URI!,
  neo4j.auth.basic(process.env.NEO4J_USER!, process.env.NEO4J_PASSWORD!)
)

export async function runQuery<T = Record<string, unknown>>(
  cypher: string,
  params: Record<string, unknown> = {}
): Promise<T[]> {
  const session = driver.session()
  try {
    const result = await session.run(cypher, params)
    return result.records.map(r => r.toObject() as T)
  } finally {
    await session.close()
  }
}

export function toPlain<T = unknown>(value: unknown): T {
  if (value === null || value === undefined) return value as T
  if (neo4j.isInt(value)) return (value as { toNumber: () => number }).toNumber() as T
  if (Array.isArray(value)) return value.map(v => toPlain(v)) as T
  if (typeof value === 'object') {
    const v = value as Record<string, unknown>
    if ('properties' in v && 'identity' in v) {
      return toPlain(v.properties) as T
    }
    const out: Record<string, unknown> = {}
    for (const k of Object.keys(v)) out[k] = toPlain(v[k])
    return out as T
  }
  return value as T
}

export default driver
