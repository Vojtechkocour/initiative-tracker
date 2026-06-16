// src/types/index.ts
export type Player = {
  id: string
  name: string
}

export type Participant = {
  id: string
  name: string
  type: 'player' | 'monster'
  initiative: number
  maxHp?: number
  currentHp?: number
  ac?: number
  isDead?: boolean
  buff?: string
  debuff?: string
}

export type Fight = {
  id: string
  campaignId: string
  name: string
  status: 'setup' | 'running' | 'finished'
  participants: Participant[]
  currentTurn: number
  round: number
}

export type Campaign = {
  id: string
  name: string
  players: Player[]
}
