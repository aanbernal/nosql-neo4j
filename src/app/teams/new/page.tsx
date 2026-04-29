'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useActionState } from 'react'
import { createTeam } from '@/app/actions'

interface FormState {
  error: string | null
}

const initial: FormState = { error: null }

export default function NewTeamPage() {
  const router = useRouter()

  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    async (_prev, formData) => {
      try {
        const name = String(formData.get('name') ?? '').trim()
        await createTeam(name)
        router.push(`/teams/${encodeURIComponent(name)}`)
        return { error: null }
      } catch (e) {
        return { error: e instanceof Error ? e.message : 'Error al crear equipo' }
      }
    },
    initial
  )

  return (
    <main className="mx-auto max-w-xl px-6 py-12">
      <Link href="/teams" className="text-sm opacity-60 hover:opacity-100">← Equipos</Link>
      <h1 className="mt-1 text-3xl font-bold">Nuevo equipo</h1>

      <form action={formAction} className="mt-8 space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium">
            Nombre <span className="text-red-500">*</span>
          </span>
          <input
            name="name"
            type="text"
            required
            className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2"
          />
        </label>

        {state.error ? (
          <div className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">
            {state.error}
          </div>
        ) : null}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 disabled:opacity-50"
          >
            {isPending ? 'Guardando…' : 'Crear equipo'}
          </button>
          <Link
            href="/teams"
            className="rounded-md border border-black/15 dark:border-white/15 px-4 py-2 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5"
          >
            Cancelar
          </Link>
        </div>
      </form>
    </main>
  )
}
