// src/store/useStore.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { sortByInitiative } from '../utils/sorting'
import type { Campaign, Fight, Participant } from '../types'

type State = {
  campaigns: Campaign[]
  fights: Fight[]
}

type Actions = {
  createCampaign: (name: string) => void
  deleteCampaign: (id: string) => void
  addPlayer: (campaignId: string, name: string) => void
  removePlayer: (campaignId: string, playerId: string) => void
  createFight: (campaignId: string, name: string) => void
  assignPlayers: (fightId: string, playerIds: string[]) => void
  addMonster: (fightId: string, data: { name: string; maxHp: number; ac: number; initiative?: number }) => void
  removeParticipant: (fightId: string, participantId: string) => void
  updateParticipant: (fightId: string, participantId: string, updates: Partial<Pick<Participant, 'name' | 'ac' | 'maxHp' | 'initiative' | 'buff' | 'debuff'>>) => void
  setInitiative: (fightId: string, participantId: string, initiative: number) => void
  startFight: (fightId: string) => void
  adjustHp: (fightId: string, participantId: string, delta: number) => void
  nextTurn: (fightId: string) => void
  previousTurn: (fightId: string) => void
  endFight: (fightId: string) => void
}

export const useStore = create<State & Actions>()(
  persist(
    (set) => ({
      campaigns: [],
      fights: [],

      createCampaign: (name) =>
        set((s) => ({
          campaigns: [...s.campaigns, { id: crypto.randomUUID(), name, players: [] }],
        })),

      deleteCampaign: (id) =>
        set((s) => ({
          campaigns: s.campaigns.filter((c) => c.id !== id),
          fights: s.fights.filter((f) => f.campaignId !== id),
        })),

      addPlayer: (campaignId, name) =>
        set((s) => ({
          campaigns: s.campaigns.map((c) =>
            c.id === campaignId
              ? { ...c, players: [...c.players, { id: crypto.randomUUID(), name }] }
              : c
          ),
        })),

      removePlayer: (campaignId, playerId) =>
        set((s) => ({
          campaigns: s.campaigns.map((c) =>
            c.id === campaignId
              ? { ...c, players: c.players.filter((p) => p.id !== playerId) }
              : c
          ),
        })),

      createFight: (campaignId, name) =>
        set((s) => ({
          fights: [
            ...s.fights,
            {
              id: crypto.randomUUID(),
              campaignId,
              name,
              status: 'setup',
              participants: [],
              currentTurn: 0,
              round: 1,
            },
          ],
        })),

      assignPlayers: (fightId, playerIds) =>
        set((s) => {
          const fight = s.fights.find((f) => f.id === fightId)
          if (!fight) return s
          const campaign = s.campaigns.find((c) => c.id === fight.campaignId)
          if (!campaign) return s
          const playerParticipants: Participant[] = campaign.players
            .filter((p) => playerIds.includes(p.id))
            .map((p) => ({ id: p.id, name: p.name, type: 'player', initiative: 0 }))
          const monsters = fight.participants.filter((p) => p.type === 'monster')
          return {
            fights: s.fights.map((f) =>
              f.id === fightId ? { ...f, participants: [...playerParticipants, ...monsters] } : f
            ),
          }
        }),

      addMonster: (fightId, data) =>
        set((s) => {
          const fight = s.fights.find((f) => f.id === fightId)
          if (!fight) return s
          const newMonster: Participant = {
            id: crypto.randomUUID(),
            name: data.name,
            type: 'monster',
            initiative: data.initiative ?? 0,
            maxHp: data.maxHp,
            currentHp: data.maxHp,
            ac: data.ac,
            isDead: false,
          }
          if (fight.status === 'running') {
            const currentParticipant = fight.participants.filter((p) => !p.isDead)[fight.currentTurn]
            const alive = sortByInitiative([...fight.participants.filter((p) => !p.isDead), newMonster])
            const dead = fight.participants.filter((p) => p.isDead)
            const newCurrentTurn = currentParticipant
              ? Math.max(0, alive.findIndex((p) => p.id === currentParticipant.id))
              : 0
            return {
              fights: s.fights.map((f) =>
                f.id === fightId ? { ...f, participants: [...alive, ...dead], currentTurn: newCurrentTurn } : f
              ),
            }
          }
          return {
            fights: s.fights.map((f) =>
              f.id === fightId ? { ...f, participants: [...f.participants, newMonster] } : f
            ),
          }
        }),

      updateParticipant: (fightId, participantId, updates) =>
        set((s) => ({
          fights: s.fights.map((f) =>
            f.id !== fightId ? f : {
              ...f,
              participants: f.participants.map((p) => {
                if (p.id !== participantId) return p
                const updated = { ...p, ...updates }
                if (updates.maxHp !== undefined && updated.currentHp !== undefined && updated.maxHp !== undefined) {
                  updated.currentHp = Math.min(updated.currentHp, updated.maxHp)
                }
                return updated
              }),
            }
          ),
        })),

      removeParticipant: (fightId, participantId) =>
        set((s) => ({
          fights: s.fights.map((f) =>
            f.id === fightId
              ? { ...f, participants: f.participants.filter((p) => p.id !== participantId) }
              : f
          ),
        })),

      setInitiative: (fightId, participantId, initiative) =>
        set((s) => ({
          fights: s.fights.map((f) =>
            f.id === fightId
              ? {
                  ...f,
                  participants: f.participants.map((p) =>
                    p.id === participantId ? { ...p, initiative } : p
                  ),
                }
              : f
          ),
        })),

      startFight: (fightId) =>
        set((s) => ({
          fights: s.fights.map((f) =>
            f.id === fightId
              ? {
                  ...f,
                  status: 'running',
                  currentTurn: 0,
                  round: 1,
                  participants: sortByInitiative(f.participants),
                }
              : f
          ),
        })),

      adjustHp: (fightId, participantId, delta) =>
        set((s) => ({
          fights: s.fights.map((f) => {
            if (f.id !== fightId) return f
            const participants = f.participants.map((p) => {
              if (p.id !== participantId || p.maxHp == null) return p
              const newHp = Math.max(0, Math.min(p.maxHp!, (p.currentHp ?? 0) + delta))
              return { ...p, currentHp: newHp, isDead: newHp === 0 }
            })
            const aliveCount = participants.filter((p) => !p.isDead).length
            const currentTurn =
              aliveCount > 0 ? Math.min(f.currentTurn, aliveCount - 1) : 0
            return { ...f, participants, currentTurn }
          }),
        })),

      nextTurn: (fightId) =>
        set((s) => {
          const fight = s.fights.find((f) => f.id === fightId)
          if (!fight) return s
          const aliveCount = fight.participants.filter((p) => !p.isDead).length
          if (aliveCount === 0) return s
          const next = fight.currentTurn + 1
          const isNewRound = next >= aliveCount
          return {
            fights: s.fights.map((f) =>
              f.id === fightId
                ? {
                    ...f,
                    currentTurn: isNewRound ? 0 : next,
                    round: isNewRound ? f.round + 1 : f.round,
                  }
                : f
            ),
          }
        }),

      previousTurn: (fightId) =>
        set((s) => {
          const fight = s.fights.find((f) => f.id === fightId)
          if (!fight) return s
          const aliveCount = fight.participants.filter((p) => !p.isDead).length
          if (aliveCount === 0 || (fight.currentTurn === 0 && fight.round === 1)) return s
          const prev = fight.currentTurn - 1
          const isNewRound = prev < 0
          return {
            fights: s.fights.map((f) =>
              f.id === fightId
                ? {
                    ...f,
                    currentTurn: isNewRound ? aliveCount - 1 : prev,
                    round: isNewRound ? f.round - 1 : f.round,
                  }
                : f
            ),
          }
        }),

      endFight: (fightId) =>
        set((s) => ({
          fights: s.fights.map((f) =>
            f.id === fightId ? { ...f, status: 'finished' } : f
          ),
        })),
    }),
    { name: 'dnd-initiative-tracker' }
  )
)
