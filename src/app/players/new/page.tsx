'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createPlayer } from '@/lib/api'

export default function NewPlayerPage() {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({
    name: '',
    age: '',
    number: '',
    height: '',
    weight: '',
  })

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(f => ({ ...f, [key]: e.target.value }))
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await createPlayer({
        name: form.name.trim(),
        age: Number(form.age),
        number: Number(form.number),
        height: Number(form.height),
        weight: Number(form.weight),
      })
      router.push(`/players/${encodeURIComponent(form.name.trim())}`)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear jugador')
      setSubmitting(false)
    }
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-12">
      <Link href="/players" className="text-sm opacity-60 hover:opacity-100">← Jugadores</Link>
      <h1 className="mt-1 text-3xl font-bold">Nuevo jugador</h1>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <Field label="Nombre" required>
          <input
            type="text"
            required
            value={form.name}
            onChange={update('name')}
            className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Edad" required>
            <input
              type="number"
              required
              min={15}
              max={60}
              value={form.age}
              onChange={update('age')}
              className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2"
            />
          </Field>
          <Field label="Número" required>
            <input
              type="number"
              required
              min={0}
              max={99}
              value={form.number}
              onChange={update('number')}
              className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2"
            />
          </Field>
          <Field label="Altura (cm)" required>
            <input
              type="number"
              required
              min={150}
              max={250}
              value={form.height}
              onChange={update('height')}
              className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2"
            />
          </Field>
          <Field label="Peso (kg)" required>
            <input
              type="number"
              required
              min={50}
              max={200}
              value={form.weight}
              onChange={update('weight')}
              className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2"
            />
          </Field>
        </div>

        {error ? (
          <div className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        ) : null}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? 'Guardando…' : 'Crear jugador'}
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
