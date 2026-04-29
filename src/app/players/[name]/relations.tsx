'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  linkTeammate,
  linkPlayerTeam,
  linkPlayerCoach,
  addPlayerGame,
} from '@/lib/api'

interface Props {
  player: string
  otherPlayers: string[]
  teams: string[]
  coaches: string[]
}

type Section = 'teammate' | 'team' | 'coach' | 'game' | null

export default function PlayerRelations({ player, otherPlayers, teams, coaches }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState<Section>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  function reset() {
    setError(null)
    setSuccess(null)
  }

  async function run(label: string, fn: () => Promise<unknown>) {
    reset()
    setBusy(true)
    try {
      await fn()
      setSuccess(`${label} guardado correctamente.`)
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Operación fallida')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mt-8 rounded-xl border border-black/10 dark:border-white/10 p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Gestionar relaciones</h2>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Btn active={open === 'teammate'} onClick={() => { reset(); setOpen(open === 'teammate' ? null : 'teammate') }}>
          + Compañero
        </Btn>
        <Btn active={open === 'team'} onClick={() => { reset(); setOpen(open === 'team' ? null : 'team') }}>
          Asignar equipo
        </Btn>
        <Btn active={open === 'coach'} onClick={() => { reset(); setOpen(open === 'coach' ? null : 'coach') }}>
          Asignar coach
        </Btn>
        <Btn active={open === 'game'} onClick={() => { reset(); setOpen(open === 'game' ? null : 'game') }}>
          + Partido
        </Btn>
      </div>

      {error ? (
        <div className="mt-4 rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">{error}</div>
      ) : null}
      {success ? (
        <div className="mt-4 rounded-md border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-700 dark:text-green-300">{success}</div>
      ) : null}

      {open === 'teammate' ? (
        <TeammateForm
          options={otherPlayers}
          busy={busy}
          onSubmit={(other) => run('Compañero', () => linkTeammate(player, other))}
        />
      ) : null}

      {open === 'team' ? (
        <TeamForm
          options={teams}
          busy={busy}
          onSubmit={(team, salary) => run('Equipo', () => linkPlayerTeam(player, team, salary))}
        />
      ) : null}

      {open === 'coach' ? (
        <CoachForm
          options={coaches}
          busy={busy}
          onSubmit={(coach) => run('Coach', () => linkPlayerCoach(player, coach))}
        />
      ) : null}

      {open === 'game' ? (
        <GameForm
          teams={teams}
          busy={busy}
          onSubmit={(g) => run('Partido', () => addPlayerGame(player, g))}
        />
      ) : null}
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

function Select({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string
  onChange: (v: string) => void
  options: string[]
  placeholder: string
}) {
  return (
    <select
      required
      value={value}
      onChange={e => onChange(e.target.value)}
      className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
    >
      <option value="">— {placeholder} —</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  )
}

function FormShell({ children, busy }: { children: React.ReactNode; busy: boolean }) {
  return (
    <div className="mt-4 rounded-lg border border-black/10 dark:border-white/10 p-4">
      <fieldset disabled={busy} className="space-y-3">{children}</fieldset>
    </div>
  )
}

function Submit({ busy, label }: { busy: boolean; label: string }) {
  return (
    <button
      type="submit"
      className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 disabled:opacity-50"
    >
      {busy ? 'Guardando…' : label}
    </button>
  )
}

function TeammateForm({ options, busy, onSubmit }: { options: string[]; busy: boolean; onSubmit: (v: string) => void }) {
  const [v, setV] = useState('')
  return (
    <FormShell busy={busy}>
      <form onSubmit={e => { e.preventDefault(); if (v) onSubmit(v) }} className="space-y-3">
        <Select value={v} onChange={setV} options={options} placeholder="Selecciona un jugador" />
        <Submit busy={busy} label="Vincular como compañero" />
      </form>
    </FormShell>
  )
}

function TeamForm({ options, busy, onSubmit }: { options: string[]; busy: boolean; onSubmit: (team: string, salary: number) => void }) {
  const [team, setTeam] = useState('')
  const [salary, setSalary] = useState('')
  return (
    <FormShell busy={busy}>
      <form
        onSubmit={e => { e.preventDefault(); if (team && salary) onSubmit(team, Number(salary)) }}
        className="space-y-3"
      >
        <Select value={team} onChange={setTeam} options={options} placeholder="Selecciona un equipo" />
        <input
          type="number"
          required
          min={0}
          step={1000}
          placeholder="Salario (USD)"
          value={salary}
          onChange={e => setSalary(e.target.value)}
          className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
        />
        <p className="text-xs opacity-60">Reemplaza el equipo actual si ya existía.</p>
        <Submit busy={busy} label="Guardar PLAYS_FOR" />
      </form>
    </FormShell>
  )
}

function CoachForm({ options, busy, onSubmit }: { options: string[]; busy: boolean; onSubmit: (v: string) => void }) {
  const [v, setV] = useState('')
  return (
    <FormShell busy={busy}>
      <form onSubmit={e => { e.preventDefault(); if (v) onSubmit(v) }} className="space-y-3">
        <Select value={v} onChange={setV} options={options} placeholder="Selecciona un entrenador" />
        <p className="text-xs opacity-60">Reemplaza el entrenador actual si ya existía.</p>
        <Submit busy={busy} label="Guardar COACHES" />
      </form>
    </FormShell>
  )
}

function GameForm({ teams, busy, onSubmit }: {
  teams: string[]
  busy: boolean
  onSubmit: (g: { opponent: string; minutes: number; points: number; assists: number; rebounds: number; turnovers: number }) => void
}) {
  const [opponent, setOpponent] = useState('')
  const [minutes, setMinutes] = useState('')
  const [points, setPoints] = useState('')
  const [assists, setAssists] = useState('')
  const [rebounds, setRebounds] = useState('')
  const [turnovers, setTurnovers] = useState('')

  return (
    <FormShell busy={busy}>
      <form
        onSubmit={e => {
          e.preventDefault()
          if (!opponent) return
          onSubmit({
            opponent,
            minutes: Number(minutes),
            points: Number(points),
            assists: Number(assists),
            rebounds: Number(rebounds),
            turnovers: Number(turnovers),
          })
        }}
        className="space-y-3"
      >
        <Select value={opponent} onChange={setOpponent} options={teams} placeholder="Selecciona el equipo rival" />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          <NumInput label="Min" v={minutes} setV={setMinutes} />
          <NumInput label="Pts" v={points} setV={setPoints} />
          <NumInput label="Ast" v={assists} setV={setAssists} />
          <NumInput label="Reb" v={rebounds} setV={setRebounds} />
          <NumInput label="TO" v={turnovers} setV={setTurnovers} />
        </div>
        <Submit busy={busy} label="Registrar partido" />
      </form>
    </FormShell>
  )
}

function NumInput({ label, v, setV }: { label: string; v: string; setV: (s: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs uppercase opacity-60">{label}</span>
      <input
        type="number"
        required
        min={0}
        value={v}
        onChange={e => setV(e.target.value)}
        className="w-full rounded-md border border-black/15 dark:border-white/15 bg-transparent px-2 py-1.5 text-sm"
      />
    </label>
  )
}
