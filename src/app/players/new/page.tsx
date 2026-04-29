'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useActionState } from 'react'
import { createPlayer } from '@/app/actions'

interface FormState {
  error: string | null
}

const initial: FormState = { error: null }

export default function NewPlayerPage() {
  const router = useRouter()

  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    async (_prev, formData) => {
      try {
        const name = String(formData.get('name') ?? '').trim()
        await createPlayer({
          name,
          age: Number(formData.get('age')),
          number: Number(formData.get('number')),
          height: Number(formData.get('height')),
          weight: Number(formData.get('weight')),
        })
        router.push(`/players/${encodeURIComponent(name)}`)
        return { error: null }
      } catch (e) {
        return { error: e instanceof Error ? e.message : 'Error al crear jugador' }
      }
    },
    initial
  )

  return (
    <main className="mx-auto max-w-xl px-6 py-12">
      <Link href="/players" className="text-sm opacity-60 hover:opacity-100">← Jugadores</Link>
      <h1 className="mt-1 text-3xl font-bold">Nuevo jugador</h1>

      <form action={formAction} className="mt-8 space-y-4">
        <Field label="Nombre" required>
          <input
            name="name"
            type="text"
            required
            className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Edad" required>
            <input
              name="age"
              type="number"
              required
              min={15}
              max={60}
              className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2"
            />
          </Field>
          <Field label="Número" required>
            <input
              name="number"
              type="number"
              required
              min={0}
              max={99}
              className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2"
            />
          </Field>
          <Field label="Altura (cm)" required>
            <input
              name="height"
              type="number"
              required
              min={150}
              max={250}
              className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2"
            />
          </Field>
          <Field label="Peso (kg)" required>
            <input
              name="weight"
              type="number"
              required
              min={50}
              max={200}
              className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2"
            />
          </Field>
        </div>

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
            {isPending ? 'Guardando…' : 'Crear jugador'}
          </button>
          <Link
            href="/players"
            className="rounded-md border border-black/15 dark:border-white/15 px-4 py-2 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5"
          >
            Cancelar
          </Link>
        </div>
      </form>
    </main>
  )
}

function Field({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">
        {label}
        {required ? <span className="text-red-500"> *</span> : null}
      </span>
      {children}
    </label>
  )
}
