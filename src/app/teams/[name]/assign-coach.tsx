'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { linkTeamCoach } from '@/lib/api'

export default function AssignCoach({ team, coaches }: { team: string; coaches: string[] }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [coach, setCoach] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!coach) return
    setError(null)
    setSuccess(null)
    setBusy(true)
    try {
      await linkTeamCoach(team, coach)
      setSuccess('Entrenador asignado.')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al asignar entrenador')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="text-xs font-medium underline-offset-4 hover:underline"
      >
        {open ? 'Cancelar' : 'Asignar entrenador'}
      </button>
      {open ? (
        <form onSubmit={onSubmit} className="mt-3 space-y-2">
          <select
            required
            value={coach}
            onChange={e => setCoach(e.target.value)}
            className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-2 py-1.5 text-sm"
          >
            <option value="">— Selecciona un entrenador —</option>
            {coaches.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button
            type="submit"
            disabled={busy}
            className="rounded-md bg-foreground px-3 py-1.5 text-xs font-medium text-background hover:opacity-90 disabled:opacity-50"
          >
            {busy ? 'Guardando…' : 'Guardar COACHES_FOR'}
          </button>
          {error ? <div className="text-xs text-red-600 dark:text-red-400">{error}</div> : null}
          {success ? <div className="text-xs text-green-600 dark:text-green-400">{success}</div> : null}
        </form>
      ) : null}
    </div>
  )
}
