'use client'

import { useActionState, useState } from 'react'
import {
  linkTeammate,
  linkPlayerTeam,
  linkPlayerCoach,
  addPlayerGame,
} from '@/app/actions'

interface Props {
  player: string
  otherPlayers: string[]
  teams: string[]
  coaches: string[]
}

type Section = 'teammate' | 'team' | 'coach' | 'game' | null
type FormState = { ok: boolean; error: string | null }
const initial: FormState = { ok: false, error: null }

export default function PlayerRelations({ player, otherPlayers, teams, coaches }: Props) {
  const [open, setOpen] = useState<Section>(null)

  return (
    <section className="mt-8 rounded-xl border border-black/10 dark:border-white/10 p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Gestionar relaciones</h2>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Btn active={open === 'teammate'} onClick={() => setOpen(open === 'teammate' ? null : 'teammate')}>
          + Compañero
        </Btn>
        <Btn active={open === 'team'} onClick={() => setOpen(open === 'team' ? null : 'team')}>
          Asignar equipo
        </Btn>
        <Btn active={open === 'coach'} onClick={() => setOpen(open === 'coach' ? null : 'coach')}>
          Asignar coach
        </Btn>
        <Btn active={open === 'game'} onClick={() => setOpen(open === 'game' ? null : 'game')}>
          + Partido
        </Btn>
      </div>

      {open === 'teammate' ? <TeammateForm player={player} options={otherPlayers} /> : null}
      {open === 'team' ? <TeamForm player={player} options={teams} /> : null}
      {open === 'coach' ? <CoachForm player={player} options={coaches} /> : null}
      {open === 'game' ? <GameForm player={player} teams={teams} /> : null}
    </section>
  )
}

function Btn({ children, active, onClick }: { children: React.ReactNode; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md border px-3 py-2 text-sm font-medium transition ${
        active
          ? 'border-foreground bg-foreground text-background'
          : 'border-black/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/5'
      }`}
    >
      {children}
    </button>
  )
}

function FormShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-4 rounded-lg border border-black/10 dark:border-white/10 p-4 space-y-3">
      {children}
    </div>
  )
}

function FormFeedback({ state }: { state: FormState }) {
  if (state.error) {
    return (
      <div className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">
        {state.error}
      </div>
    )
  }
  if (state.ok) {
    return (
      <div className="rounded-md border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-700 dark:text-green-300">
        Guardado correctamente.
      </div>
    )
  }
  return null
}

function Submit({ isPending, label }: { isPending: boolean; label: string }) {
  return (
    <button
      type="submit"
      disabled={isPending}
      className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 disabled:opacity-50"
    >
      {isPending ? 'Guardando…' : label}
    </button>
  )
}

function TeammateForm({ player, options }: { player: string; options: string[] }) {
  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    async (_prev, formData) => {
      try {
        const teammate = String(formData.get('teammate') ?? '')
        if (!teammate) return { ok: false, error: 'Selecciona un jugador' }
        await linkTeammate(player, teammate)
        return { ok: true, error: null }
      } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : 'Error' }
      }
    },
    initial
  )

  return (
    <FormShell>
      <form action={formAction} className="space-y-3">
        <select
          name="teammate"
          required
          defaultValue=""
          className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
        >
          <option value="">— Selecciona un jugador —</option>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
        <Submit isPending={isPending} label="Vincular como compañero" />
        <FormFeedback state={state} />
      </form>
    </FormShell>
  )
}

function TeamForm({ player, options }: { player: string; options: string[] }) {
  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    async (_prev, formData) => {
      try {
        const team = String(formData.get('team') ?? '')
        const salary = Number(formData.get('salary'))
        if (!team) return { ok: false, error: 'Selecciona un equipo' }
        await linkPlayerTeam(player, team, salary)
        return { ok: true, error: null }
      } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : 'Error' }
      }
    },
    initial
  )

  return (
    <FormShell>
      <form action={formAction} className="space-y-3">
        <select
          name="team"
          required
          defaultValue=""
          className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
        >
          <option value="">— Selecciona un equipo —</option>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
        <input
          name="salary"
          type="number"
          required
          min={0}
          step={1000}
          placeholder="Salario (USD)"
          className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
        />
        <p className="text-xs opacity-60">Reemplaza el equipo actual si ya existía.</p>
        <Submit isPending={isPending} label="Guardar PLAYS_FOR" />
        <FormFeedback state={state} />
      </form>
    </FormShell>
  )
}

function CoachForm({ player, options }: { player: string; options: string[] }) {
  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    async (_prev, formData) => {
      try {
        const coach = String(formData.get('coach') ?? '')
        if (!coach) return { ok: false, error: 'Selecciona un entrenador' }
        await linkPlayerCoach(player, coach)
        return { ok: true, error: null }
      } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : 'Error' }
      }
    },
    initial
  )

  return (
    <FormShell>
      <form action={formAction} className="space-y-3">
        <select
          name="coach"
          required
          defaultValue=""
          className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
        >
          <option value="">— Selecciona un entrenador —</option>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
        <p className="text-xs opacity-60">Reemplaza el entrenador actual si ya existía.</p>
        <Submit isPending={isPending} label="Guardar COACHES" />
        <FormFeedback state={state} />
      </form>
    </FormShell>
  )
}

function GameForm({ player, teams }: { player: string; teams: string[] }) {
  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    async (_prev, formData) => {
      try {
        const opponent = String(formData.get('opponent') ?? '')
        if (!opponent) return { ok: false, error: 'Selecciona un equipo rival' }
        await addPlayerGame(player, {
          opponent,
          minutes: Number(formData.get('minutes')),
          points: Number(formData.get('points')),
          assists: Number(formData.get('assists')),
          rebounds: Number(formData.get('rebounds')),
          turnovers: Number(formData.get('turnovers')),
        })
        return { ok: true, error: null }
      } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : 'Error' }
      }
    },
    initial
  )

  return (
    <FormShell>
      <form action={formAction} className="space-y-3">
        <select
          name="opponent"
          required
          defaultValue=""
          className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
        >
          <option value="">— Selecciona el equipo rival —</option>
          {teams.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          <NumInput label="Min" name="minutes" />
          <NumInput label="Pts" name="points" />
          <NumInput label="Ast" name="assists" />
          <NumInput label="Reb" name="rebounds" />
          <NumInput label="TO" name="turnovers" />
        </div>
        <Submit isPending={isPending} label="Registrar partido" />
        <FormFeedback state={state} />
      </form>
    </FormShell>
  )
}

function NumInput({ label, name }: { label: string; name: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs uppercase opacity-60">{label}</span>
      <input
        name={name}
        type="number"
        required
        min={0}
        className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-2 py-1.5 text-sm"
      />
    </label>
  )
}
