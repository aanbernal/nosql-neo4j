export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  const { autoSeed } = await import('./instrumentation-node')
  await autoSeed()
}
