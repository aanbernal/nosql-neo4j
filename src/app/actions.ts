'use server'

import { revalidatePath } from 'next/cache'
import * as playersDB from '@/lib/queries/players'
import * as teamsDB from '@/lib/queries/teams'
import * as coachesDB from '@/lib/queries/coaches'
import type { Player, Team, Coach } from '@/types/nba'

export type CreatePlayerInput = playersDB.CreatePlayerInput
export type AddGameInput = playersDB.AddGameInput

export async function createPlayer(input: CreatePlayerInput): Promise<Player> {
  const result = await playersDB.createPlayer(input)
  revalidatePath('/')
  revalidatePath('/players')
  return result
}

export async function createTeam(name: string): Promise<Team> {
  const result = await teamsDB.createTeam(name)
  revalidatePath('/')
  revalidatePath('/teams')
  return result
}

export async function createCoach(name: string): Promise<Coach> {
  const result = await coachesDB.createCoach(name)
  revalidatePath('/')
  revalidatePath('/coaches')
  return result
}

export async function linkTeammate(player: string, teammate: string): Promise<void> {
  await playersDB.linkTeammate(player, teammate)
  revalidatePath(`/players/${player}`)
  revalidatePath(`/players/${teammate}`)
}

export async function linkPlayerTeam(
  player: string,
  team: string,
  salary: number
): Promise<void> {
  await playersDB.linkPlayerTeam(player, team, salary)
  revalidatePath(`/players/${player}`)
  revalidatePath(`/teams/${team}`)
  revalidatePath('/stats')
  revalidatePath('/')
}

export async function linkPlayerCoach(player: string, coach: string): Promise<void> {
  await playersDB.linkPlayerCoach(player, coach)
  revalidatePath(`/players/${player}`)
  revalidatePath('/coaches')
}

export async function linkTeamCoach(team: string, coach: string): Promise<void> {
  await teamsDB.linkTeamCoach(team, coach)
  revalidatePath(`/teams/${team}`)
  revalidatePath('/coaches')
}

export async function addPlayerGame(
  player: string,
  game: AddGameInput
): Promise<void> {
  await playersDB.addPlayerGame(player, game)
  revalidatePath(`/players/${player}`)
  revalidatePath('/stats')
}
