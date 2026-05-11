// src/utils/sorting.test.ts
import { describe, it, expect } from 'vitest'
import { sortByInitiative } from './sorting'
import type { Participant } from '../types'

const p = (name: string, initiative: number): Participant => ({
  id: name,
  name,
  type: 'player',
  initiative,
})

describe('sortByInitiative', () => {
  it('seřadí od nejvyšší iniciativy po nejnižší', () => {
    const result = sortByInitiative([p('C', 10), p('A', 20), p('B', 15)])
    expect(result.map((x) => x.name)).toEqual(['A', 'B', 'C'])
  })

  it('nemutuje původní pole', () => {
    const original = [p('A', 5), p('B', 10)]
    sortByInitiative(original)
    expect(original[0].name).toBe('A')
  })

  it('vrátí prázdné pole pro prázdný vstup', () => {
    expect(sortByInitiative([])).toEqual([])
  })
})
