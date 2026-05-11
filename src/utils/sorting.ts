// src/utils/sorting.ts
import type { Participant } from '../types'

export function sortByInitiative(participants: Participant[]): Participant[] {
  return [...participants].sort((a, b) => b.initiative - a.initiative)
}
