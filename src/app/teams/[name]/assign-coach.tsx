'use client'

import { useActionState, useState } from 'react'
import { linkTeamCoach } from '@/app/actions'

interface FormState {
  ok: boolean
  error: string | null
}

const initial: FormState = { ok: false, error: null }

export default function AssignCoach({ team, coaches }: { team: string; coaches: string[] }) {
  const [open, setOpen] = useState(false)

  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    async (_prev, formData) => {
      try {
        const coach = String(formData.get('coach') ?? '')
        if (!coach) return { ok: false, error: 'Selecciona un entrenador' }
        await linkTeamCoach(team, coach)
        return { ok: true, error: null }
      } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : 'Error al asignar entrenador' }
      }
    },
    initial
  )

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
        <form action={formAction} className="mt-3 space-y-2">
          <select
            name="coach"
            required
            defaultValue=""
            className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-2 py-1.5 text-sm"
          >
            <option value="">— Selecciona un entrenador —</option>
            {coaches.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button
            type="submit"
            disabled={isPending}
            className="rounded-md bg-foreground px-3 py-1.5 text-xs font-medium text-background hover:opacity-90 disabled:opacity-50"
          >
            {isPending ? 'Guardando…' : 'Guardar COACHES_FOR'}
          </button>
          {state.error ? <div className="text-xs text-red-600 dark:text-red-400">{state.error}</div> : null}
          {state.ok ? <div className="text-xs text-green-600 dark:text-green-400">Entrenador asignado.</div> : null}
        </form>
      ) : null}
    </div>
  )
}
