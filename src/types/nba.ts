export interface Player {
  name: string
  age: number
  number: number
  height: number
  weight: number
}

export interface Team {
  name: string
}

export interface Coach {
  name: string
}

export interface GameLog {
  opponent: string
  pts: number
  ast: number
  reb: number
  min: number
  to: number
}

export interface TopScorer {
  player: string
  avgPoints: number
  avgAssists: number
  avgRebounds: number
}

export interface SalaryStat {
  player: string
  team: string
  salary: number
}

export interface TeamPlayer {
  player: Player
  salary: number
}

export interface TeamSalary {
  team: string
  totalSalary: number
  playerCount: number
}
