# D&D Initiative Tracker — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Standalone React webová appka pro DM — správa kampaní, fightů a initiative trackeru s HP trackerem pro monstra.

**Architecture:** Zustand store s localStorage persistencí drží kampaně a fighty. React Router obstarává navigaci mezi čtyřmi pohledy (přehled kampaní → detail kampaně → setup fightu → aktivní fight). Veškerá data zůstávají v prohlížeči, žádný backend.

**Tech Stack:** React 18, TypeScript, Tailwind CSS v3, Zustand, react-router-dom, Vite, Vitest

---

## Soubory

```
initiative-tracker/
├── index.html
├── vite.config.ts
├── tsconfig.json
├── tsconfig.node.json
├── tailwind.config.js
├── postcss.config.js
├── package.json
└── src/
    ├── main.tsx
    ├── index.css
    ├── App.tsx
    ├── types/
    │   └── index.ts
    ├── store/
    │   └── useStore.ts
    ├── utils/
    │   ├── sorting.ts
    │   └── sorting.test.ts
    ├── components/
    │   └── HpTracker.tsx
    └── pages/
        ├── CampaignList.tsx
        ├── CampaignDetail.tsx
        ├── FightSetup.tsx
        └── FightRun.tsx
```

---

### Task 1: Scaffold projektu

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`, `tailwind.config.js`, `postcss.config.js`, `index.html`, `src/main.tsx`, `src/index.css`

- [ ] **Step 1: Spustit Vite scaffold**

```bash
cd /Users/vojtakocour
npm create vite@latest initiative-tracker -- --template react-ts
```

Pokud Vite hlásí, že složka není prázdná, zvol **"Ignore files and continue"** — existující soubory (`docs/`, `.superpowers/`) zůstanou zachovány.

- [ ] **Step 2: Nainstalovat závislosti**

```bash
cd /Users/vojtakocour/initiative-tracker
npm install
npm install zustand react-router-dom
npm install -D tailwindcss@3 postcss autoprefixer
npx tailwindcss init -p
npm install -D vitest jsdom @testing-library/jest-dom
```

- [ ] **Step 3: Nakonfigurovat Tailwind**

Přepsat `tailwind.config.js`:

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {} },
  plugins: [],
}
```

Přepsat `src/index.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 4: Nakonfigurovat Vitest v `vite.config.ts`**

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test-setup.ts',
  },
})
```

Vytvořit `src/test-setup.ts`:

```ts
import '@testing-library/jest-dom'
```

- [ ] **Step 5: Ověřit, že dev server běží**

```bash
npm run dev
```

Otevři `http://localhost:5173` — měl by se zobrazit výchozí Vite/React screen.

- [ ] **Step 6: Commit**

```bash
git init
git add package.json vite.config.ts tsconfig.json tailwind.config.js postcss.config.js index.html src/
git commit -m "feat: scaffold React + TypeScript + Tailwind + Zustand projekt"
```

---

### Task 2: TypeScript typy

**Files:**
- Create: `src/types/index.ts`

- [ ] **Step 1: Vytvořit typy**

```ts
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
```

- [ ] **Step 2: Commit**

```bash
git add src/types/index.ts
git commit -m "feat: přidat TypeScript typy"
```

---

### Task 3: Sorting utility + testy

**Files:**
- Create: `src/utils/sorting.ts`
- Create: `src/utils/sorting.test.ts`

- [ ] **Step 1: Napsat test (failing)**

```ts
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
```

- [ ] **Step 2: Spustit test — musí selhat**

```bash
npx vitest run src/utils/sorting.test.ts
```

Očekáváno: FAIL s "Cannot find module './sorting'"

- [ ] **Step 3: Implementovat utilitu**

```ts
// src/utils/sorting.ts
import type { Participant } from '../types'

export function sortByInitiative(participants: Participant[]): Participant[] {
  return [...participants].sort((a, b) => b.initiative - a.initiative)
}
```

- [ ] **Step 4: Spustit test — musí projít**

```bash
npx vitest run src/utils/sorting.test.ts
```

Očekáváno: 3 passed

- [ ] **Step 5: Commit**

```bash
git add src/utils/
git commit -m "feat: přidat sortByInitiative utilitu s testy"
```

---

### Task 4: Zustand store

**Files:**
- Create: `src/store/useStore.ts`

- [ ] **Step 1: Vytvořit store**

```ts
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
  addMonster: (fightId: string, data: { name: string; maxHp: number; ac: number }) => void
  removeParticipant: (fightId: string, participantId: string) => void
  setInitiative: (fightId: string, participantId: string, initiative: number) => void
  startFight: (fightId: string) => void
  adjustHp: (fightId: string, participantId: string, delta: number) => void
  nextTurn: (fightId: string) => void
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
        set((s) => ({
          fights: s.fights.map((f) =>
            f.id === fightId
              ? {
                  ...f,
                  participants: [
                    ...f.participants,
                    {
                      id: crypto.randomUUID(),
                      name: data.name,
                      type: 'monster',
                      initiative: 0,
                      maxHp: data.maxHp,
                      currentHp: data.maxHp,
                      ac: data.ac,
                      isDead: false,
                    },
                  ],
                }
              : f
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
              if (p.id !== participantId || p.type !== 'monster') return p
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
```

- [ ] **Step 2: Commit**

```bash
git add src/store/useStore.ts
git commit -m "feat: přidat Zustand store s persistencí do localStorage"
```

---

### Task 5: App routing

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/main.tsx`

- [ ] **Step 1: Přepsat `src/App.tsx`**

```tsx
// src/App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { CampaignList } from './pages/CampaignList'
import { CampaignDetail } from './pages/CampaignDetail'
import { FightSetup } from './pages/FightSetup'
import { FightRun } from './pages/FightRun'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CampaignList />} />
        <Route path="/campaign/:id" element={<CampaignDetail />} />
        <Route path="/campaign/:id/fight/:fightId/setup" element={<FightSetup />} />
        <Route path="/campaign/:id/fight/:fightId/run" element={<FightRun />} />
      </Routes>
    </BrowserRouter>
  )
}
```

- [ ] **Step 2: Přepsat `src/main.tsx`**

```tsx
// src/main.tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
```

- [ ] **Step 3: Vytvořit prázdné stránky jako placeholdery (aby TypeScript nehlásil chyby)**

Vytvořit `src/pages/CampaignList.tsx`:
```tsx
export function CampaignList() { return <div>CampaignList</div> }
```

Vytvořit `src/pages/CampaignDetail.tsx`:
```tsx
export function CampaignDetail() { return <div>CampaignDetail</div> }
```

Vytvořit `src/pages/FightSetup.tsx`:
```tsx
export function FightSetup() { return <div>FightSetup</div> }
```

Vytvořit `src/pages/FightRun.tsx`:
```tsx
export function FightRun() { return <div>FightRun</div> }
```

- [ ] **Step 4: Ověřit, že app kompiluje**

```bash
npm run dev
```

Očekáváno: dev server běží, navigace na `/` zobrazí "CampaignList".

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/main.tsx src/pages/
git commit -m "feat: nastavit React Router s prázdnými stránkami"
```

---

### Task 6: CampaignList stránka

**Files:**
- Modify: `src/pages/CampaignList.tsx`

- [ ] **Step 1: Implementovat stránku**

```tsx
// src/pages/CampaignList.tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'

export function CampaignList() {
  const { campaigns, fights, createCampaign, deleteCampaign } = useStore()
  const [newName, setNewName] = useState('')
  const [showForm, setShowForm] = useState(false)
  const navigate = useNavigate()

  const handleCreate = () => {
    if (!newName.trim()) return
    createCampaign(newName.trim())
    setNewName('')
    setShowForm(false)
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">D&D Initiative Tracker</h1>

      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Kampaně</h2>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          + Nová kampaň
        </button>
      </div>

      {showForm && (
        <div className="mb-4 flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            placeholder="Název kampaně"
            className="border rounded px-3 py-2 flex-1"
            autoFocus
          />
          <button onClick={handleCreate} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
            Vytvořit
          </button>
          <button onClick={() => setShowForm(false)} className="border px-4 py-2 rounded hover:bg-gray-50">
            Zrušit
          </button>
        </div>
      )}

      {campaigns.length === 0 && (
        <p className="text-gray-500 text-center py-12">Žádné kampaně. Vytvořte první!</p>
      )}

      <div className="space-y-3">
        {campaigns.map((campaign) => {
          const fightCount = fights.filter((f) => f.campaignId === campaign.id).length
          return (
            <div
              key={campaign.id}
              onClick={() => navigate(`/campaign/${campaign.id}`)}
              className="border rounded-lg p-4 flex justify-between items-center hover:bg-gray-50 cursor-pointer"
            >
              <div>
                <h3 className="font-semibold">{campaign.name}</h3>
                <p className="text-sm text-gray-500">{fightCount} {fightCount === 1 ? 'fight' : 'fightů'}</p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  if (confirm(`Smazat kampaň "${campaign.name}" i se všemi fighty?`)) {
                    deleteCampaign(campaign.id)
                  }
                }}
                className="text-red-500 hover:text-red-700 text-sm px-2"
              >
                Smazat
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Ručně otestovat**

Spusť `npm run dev`, otevři `http://localhost:5173`:
- Vytvoř kampaň → zobrazí se v seznamu
- Klikni na kampaň → naviguje na `/campaign/:id` (zatím prázdná stránka)
- Smaž kampaň → zmizí ze seznamu

- [ ] **Step 3: Commit**

```bash
git add src/pages/CampaignList.tsx
git commit -m "feat: implementovat CampaignList stránku"
```

---

### Task 7: CampaignDetail stránka

**Files:**
- Modify: `src/pages/CampaignDetail.tsx`

- [ ] **Step 1: Implementovat stránku**

```tsx
// src/pages/CampaignDetail.tsx
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store/useStore'

const FIGHT_STATUS_LABELS: Record<string, string> = {
  setup: 'Příprava',
  running: 'Probíhá',
  finished: 'Dokončen',
}

const FIGHT_STATUS_COLORS: Record<string, string> = {
  setup: 'text-blue-600',
  running: 'text-green-600',
  finished: 'text-gray-400',
}

export function CampaignDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { campaigns, fights, addPlayer, removePlayer, createFight } = useStore()

  const campaign = campaigns.find((c) => c.id === id)
  const campaignFights = fights.filter((f) => f.campaignId === id)

  const [newPlayerName, setNewPlayerName] = useState('')
  const [showPlayerForm, setShowPlayerForm] = useState(false)
  const [newFightName, setNewFightName] = useState('')
  const [showFightForm, setShowFightForm] = useState(false)

  if (!campaign) {
    return (
      <div className="p-6">
        <p>Kampaň nenalezena.</p>
        <button onClick={() => navigate('/')} className="text-blue-600 underline mt-2 block">← Zpět</button>
      </div>
    )
  }

  const handleAddPlayer = () => {
    if (!newPlayerName.trim()) return
    addPlayer(campaign.id, newPlayerName.trim())
    setNewPlayerName('')
    setShowPlayerForm(false)
  }

  const handleCreateFight = () => {
    if (!newFightName.trim()) return
    createFight(campaign.id, newFightName.trim())
    setNewFightName('')
    setShowFightForm(false)
  }

  const getFightPath = (fight: { id: string; status: string }) =>
    `/campaign/${campaign.id}/fight/${fight.id}/${fight.status === 'running' ? 'run' : 'setup'}`

  return (
    <div className="max-w-2xl mx-auto p-6">
      <button onClick={() => navigate('/')} className="text-blue-600 underline text-sm mb-4 block">
        ← Zpět na kampaně
      </button>

      <h1 className="text-3xl font-bold mb-8">{campaign.name}</h1>

      {/* Hráči */}
      <section className="mb-8">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-xl font-semibold">Hráči kampaně</h2>
          <button
            onClick={() => setShowPlayerForm(true)}
            className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
          >
            + Přidat hráče
          </button>
        </div>

        {showPlayerForm && (
          <div className="mb-3 flex gap-2">
            <input
              type="text"
              value={newPlayerName}
              onChange={(e) => setNewPlayerName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddPlayer()}
              placeholder="Jméno hráče"
              className="border rounded px-3 py-2 flex-1"
              autoFocus
            />
            <button onClick={handleAddPlayer} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
              Přidat
            </button>
            <button onClick={() => setShowPlayerForm(false)} className="border px-4 py-2 rounded hover:bg-gray-50">
              Zrušit
            </button>
          </div>
        )}

        {campaign.players.length === 0 ? (
          <p className="text-gray-500 text-sm">Žádní hráči v kampani.</p>
        ) : (
          <ul className="space-y-2">
            {campaign.players.map((player) => (
              <li key={player.id} className="flex justify-between items-center border rounded p-3">
                <span>{player.name}</span>
                <button
                  onClick={() => removePlayer(campaign.id, player.id)}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  Odebrat
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Fighty */}
      <section>
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-xl font-semibold">Fighty</h2>
          <button
            onClick={() => setShowFightForm(true)}
            className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
          >
            + Nový fight
          </button>
        </div>

        {showFightForm && (
          <div className="mb-3 flex gap-2">
            <input
              type="text"
              value={newFightName}
              onChange={(e) => setNewFightName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateFight()}
              placeholder="Název fightu"
              className="border rounded px-3 py-2 flex-1"
              autoFocus
            />
            <button onClick={handleCreateFight} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
              Vytvořit
            </button>
            <button onClick={() => setShowFightForm(false)} className="border px-4 py-2 rounded hover:bg-gray-50">
              Zrušit
            </button>
          </div>
        )}

        {campaignFights.length === 0 ? (
          <p className="text-gray-500 text-sm">Žádné fighty v kampani.</p>
        ) : (
          <div className="space-y-2">
            {campaignFights.map((fight) => (
              <div
                key={fight.id}
                onClick={() => navigate(getFightPath(fight))}
                className="border rounded-lg p-4 flex justify-between items-center hover:bg-gray-50 cursor-pointer"
              >
                <div>
                  <h3 className="font-semibold">{fight.name}</h3>
                  <span className={`text-sm ${FIGHT_STATUS_COLORS[fight.status] ?? ''}`}>
                    {FIGHT_STATUS_LABELS[fight.status] ?? fight.status}
                  </span>
                </div>
                <span className="text-gray-400">→</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
```

- [ ] **Step 2: Ručně otestovat**

- Přidej hráče → zobrazí se v seznamu
- Odeber hráče → zmizí
- Vytvoř fight → zobrazí se s statusem "Příprava"
- Klikni na fight → naviguje na `/campaign/:id/fight/:fightId/setup`

- [ ] **Step 3: Commit**

```bash
git add src/pages/CampaignDetail.tsx
git commit -m "feat: implementovat CampaignDetail stránku"
```

---

### Task 8: FightSetup stránka

**Files:**
- Modify: `src/pages/FightSetup.tsx`

- [ ] **Step 1: Implementovat stránku**

```tsx
// src/pages/FightSetup.tsx
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store/useStore'

export function FightSetup() {
  const { id: campaignId, fightId } = useParams<{ id: string; fightId: string }>()
  const navigate = useNavigate()
  const { campaigns, fights, assignPlayers, addMonster, removeParticipant, setInitiative, startFight } = useStore()

  const campaign = campaigns.find((c) => c.id === campaignId)
  const fight = fights.find((f) => f.id === fightId)

  const [monsterName, setMonsterName] = useState('')
  const [monsterHp, setMonsterHp] = useState('')
  const [monsterAc, setMonsterAc] = useState('')

  if (!campaign || !fight) {
    return (
      <div className="p-6">
        <p>Fight nenalezen.</p>
        <button onClick={() => navigate('/')} className="text-blue-600 underline mt-2 block">← Zpět</button>
      </div>
    )
  }

  if (fight.status !== 'setup') {
    navigate(`/campaign/${campaignId}/fight/${fightId}/run`)
    return null
  }

  const selectedPlayerIds = fight.participants
    .filter((p) => p.type === 'player')
    .map((p) => p.id)

  const handleTogglePlayer = (playerId: string) => {
    const updated = selectedPlayerIds.includes(playerId)
      ? selectedPlayerIds.filter((id) => id !== playerId)
      : [...selectedPlayerIds, playerId]
    assignPlayers(fight.id, updated)
  }

  const handleAddMonster = () => {
    const hp = parseInt(monsterHp)
    const ac = parseInt(monsterAc)
    if (!monsterName.trim() || isNaN(hp) || isNaN(ac) || hp <= 0 || ac <= 0) return
    addMonster(fight.id, { name: monsterName.trim(), maxHp: hp, ac })
    setMonsterName('')
    setMonsterHp('')
    setMonsterAc('')
  }

  const handleStart = () => {
    startFight(fight.id)
    navigate(`/campaign/${campaignId}/fight/${fightId}/run`)
  }

  const monsters = fight.participants.filter((p) => p.type === 'monster')

  return (
    <div className="max-w-2xl mx-auto p-6">
      <button onClick={() => navigate(`/campaign/${campaignId}`)} className="text-blue-600 underline text-sm mb-4 block">
        ← Zpět na kampaň
      </button>

      <h1 className="text-3xl font-bold mb-1">{fight.name}</h1>
      <p className="text-gray-500 mb-8">Příprava fightu</p>

      {/* Krok 1: Hráči */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-3">1. Hráči</h2>
        {campaign.players.length === 0 ? (
          <p className="text-gray-500 text-sm">Kampaň nemá žádné hráče. Přidej je v detailu kampaně.</p>
        ) : (
          <div className="space-y-2">
            {campaign.players.map((player) => (
              <label
                key={player.id}
                className="flex items-center gap-3 cursor-pointer border rounded p-3 hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={selectedPlayerIds.includes(player.id)}
                  onChange={() => handleTogglePlayer(player.id)}
                  className="w-4 h-4"
                />
                <span>{player.name}</span>
              </label>
            ))}
          </div>
        )}
      </section>

      {/* Krok 2: Monstra */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-3">2. Monstra</h2>
        <div className="flex gap-2 mb-3 flex-wrap">
          <input
            type="text"
            value={monsterName}
            onChange={(e) => setMonsterName(e.target.value)}
            placeholder="Jméno monstra"
            className="border rounded px-3 py-2 flex-1 min-w-32"
          />
          <input
            type="number"
            value={monsterHp}
            onChange={(e) => setMonsterHp(e.target.value)}
            placeholder="Max HP"
            className="border rounded px-3 py-2 w-24"
            min={1}
          />
          <input
            type="number"
            value={monsterAc}
            onChange={(e) => setMonsterAc(e.target.value)}
            placeholder="AC"
            className="border rounded px-3 py-2 w-20"
            min={1}
          />
          <button
            onClick={handleAddMonster}
            disabled={!monsterName.trim() || !monsterHp || !monsterAc}
            className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50 hover:bg-blue-700"
          >
            Přidat
          </button>
        </div>

        {monsters.length === 0 ? (
          <p className="text-gray-500 text-sm">Žádná monstra.</p>
        ) : (
          <ul className="space-y-2">
            {monsters.map((m) => (
              <li key={m.id} className="flex justify-between items-center border rounded p-3">
                <span>
                  {m.name}{' '}
                  <span className="text-sm text-gray-500">(HP: {m.maxHp}, AC: {m.ac})</span>
                </span>
                <button
                  onClick={() => removeParticipant(fight.id, m.id)}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  Odebrat
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Krok 3: Iniciativy */}
      {fight.participants.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-semibold mb-3">3. Iniciativy</h2>
          <div className="space-y-2">
            {fight.participants.map((p) => (
              <div key={p.id} className="flex justify-between items-center border rounded p-3">
                <span>
                  {p.name}
                  <span className="ml-2 text-xs text-gray-400">{p.type === 'player' ? 'Hráč' : 'Monstrum'}</span>
                </span>
                <input
                  type="number"
                  value={p.initiative === 0 ? '' : p.initiative}
                  onChange={(e) => setInitiative(fight.id, p.id, parseInt(e.target.value) || 0)}
                  placeholder="0"
                  className="border rounded px-2 py-1 w-20 text-right"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      <button
        onClick={handleStart}
        disabled={fight.participants.length === 0}
        className="w-full bg-green-600 text-white px-6 py-3 rounded-lg text-lg font-semibold disabled:opacity-50 hover:bg-green-700"
      >
        ▶ Spustit fight
      </button>
    </div>
  )
}
```

- [ ] **Step 2: Ručně otestovat**

- Přiřaď hráče checkboxem → zobrazí se v sekci iniciativ
- Přidej monstrum → zobrazí se v seznamu
- Odeber monstrum → zmizí
- Zadej iniciativy → "Spustit fight" se aktivuje
- Klikni "Spustit fight" → naviguje na `/run`

- [ ] **Step 3: Commit**

```bash
git add src/pages/FightSetup.tsx
git commit -m "feat: implementovat FightSetup stránku"
```

---

### Task 9: HpTracker komponenta

**Files:**
- Create: `src/components/HpTracker.tsx`

- [ ] **Step 1: Implementovat komponentu**

```tsx
// src/components/HpTracker.tsx
import { useState } from 'react'

type Props = {
  currentHp: number
  maxHp: number
  onAdjust: (delta: number) => void
}

export function HpTracker({ currentHp, maxHp, onAdjust }: Props) {
  const [inputValue, setInputValue] = useState('')
  const parsed = parseInt(inputValue) || 0

  const handleSubtract = () => {
    if (parsed > 0) {
      onAdjust(-parsed)
      setInputValue('')
    }
  }

  const handleAdd = () => {
    if (parsed > 0) {
      onAdjust(parsed)
      setInputValue('')
    }
  }

  const hpPercent = maxHp > 0 ? currentHp / maxHp : 0
  const hpColor = hpPercent <= 0.25 ? 'text-red-600 font-bold' : hpPercent <= 0.5 ? 'text-yellow-600' : 'text-green-700'

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="font-mono text-sm">
        HP: <span className={hpColor}>{currentHp}</span> / {maxHp}
      </span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onAdjust(-1)}
          className="w-7 h-7 border rounded flex items-center justify-center hover:bg-red-50 text-red-700 font-bold text-lg leading-none"
        >
          −
        </button>
        <button
          onClick={() => onAdjust(1)}
          className="w-7 h-7 border rounded flex items-center justify-center hover:bg-green-50 text-green-700 font-bold text-lg leading-none"
        >
          +
        </button>
        <input
          type="number"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubtract()}
          placeholder="0"
          className="border rounded px-2 py-1 w-16 text-center text-sm"
          min={0}
        />
        <button
          onClick={handleSubtract}
          className="bg-red-100 text-red-700 px-2 py-1 rounded text-sm hover:bg-red-200"
        >
          Odečíst
        </button>
        <button
          onClick={handleAdd}
          className="bg-green-100 text-green-700 px-2 py-1 rounded text-sm hover:bg-green-200"
        >
          Přičíst
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/HpTracker.tsx
git commit -m "feat: přidat HpTracker komponentu"
```

---

### Task 10: FightRun stránka

**Files:**
- Modify: `src/pages/FightRun.tsx`

- [ ] **Step 1: Implementovat stránku**

```tsx
// src/pages/FightRun.tsx
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { HpTracker } from '../components/HpTracker'

export function FightRun() {
  const { id: campaignId, fightId } = useParams<{ id: string; fightId: string }>()
  const navigate = useNavigate()
  const { fights, nextTurn, endFight, adjustHp } = useStore()

  const fight = fights.find((f) => f.id === fightId)

  if (!fight) {
    return (
      <div className="p-6">
        <p>Fight nenalezen.</p>
        <button onClick={() => navigate('/')} className="text-blue-600 underline mt-2 block">← Zpět</button>
      </div>
    )
  }

  if (fight.status === 'setup') {
    navigate(`/campaign/${campaignId}/fight/${fightId}/setup`)
    return null
  }

  const alive = fight.participants.filter((p) => !p.isDead)
  const dead = fight.participants.filter((p) => p.isDead)
  const ordered = [...alive, ...dead]

  const handleEnd = () => {
    if (confirm('Opravdu ukončit fight? Tato akce je nevratná.')) {
      endFight(fight.id)
      navigate(`/campaign/${campaignId}`)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex justify-between items-start mb-6">
        <div>
          <button onClick={() => navigate(`/campaign/${campaignId}`)} className="text-blue-600 underline text-sm mb-2 block">
            ← Zpět na kampaň
          </button>
          <h1 className="text-2xl font-bold">{fight.name}</h1>
          <p className="text-gray-500 mt-1">Kolo {fight.round}</p>
        </div>
        {fight.status === 'running' && (
          <button
            onClick={handleEnd}
            className="border border-red-400 text-red-500 px-4 py-2 rounded hover:bg-red-50 text-sm"
          >
            Ukončit fight
          </button>
        )}
      </div>

      {fight.status === 'finished' && (
        <div className="bg-gray-100 rounded-lg p-4 mb-6 text-center">
          <p className="text-gray-600 font-semibold">Fight byl ukončen.</p>
        </div>
      )}

      <div className="space-y-3 mb-6">
        {ordered.map((participant) => {
          const isAlive = !participant.isDead
          const aliveIndex = alive.indexOf(participant)
          const isCurrent =
            isAlive && aliveIndex === fight.currentTurn && fight.status === 'running'

          return (
            <div
              key={participant.id}
              className={`border-2 rounded-lg p-4 transition-colors ${
                isCurrent
                  ? 'border-yellow-400 bg-yellow-50'
                  : participant.isDead
                  ? 'border-gray-200 bg-gray-50 opacity-50'
                  : 'border-gray-200'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  {isCurrent && <span className="text-yellow-500 text-xl font-bold">→</span>}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`font-semibold ${participant.isDead ? 'line-through text-gray-400' : ''}`}>
                        {participant.name}
                      </span>
                      {participant.isDead && (
                        <span className="text-xs text-red-500 font-normal">Mrtvý</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">
                      Iniciativa: {participant.initiative}
                      {participant.type === 'player' && ' · Hráč'}
                    </p>
                  </div>
                </div>
                {participant.type === 'monster' && (
                  <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                    AC {participant.ac}
                  </span>
                )}
              </div>

              {participant.type === 'monster' && !participant.isDead && fight.status === 'running' && (
                <div className="mt-3 pt-3 border-t">
                  <HpTracker
                    currentHp={participant.currentHp ?? 0}
                    maxHp={participant.maxHp ?? 0}
                    onAdjust={(delta) => adjustHp(fight.id, participant.id, delta)}
                  />
                </div>
              )}

              {participant.type === 'monster' && participant.isDead && (
                <p className="mt-2 text-sm text-gray-400 font-mono">HP: 0 / {participant.maxHp}</p>
              )}
            </div>
          )
        })}
      </div>

      {fight.status === 'running' && (
        <button
          onClick={() => nextTurn(fight.id)}
          className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700"
        >
          Další tah →
        </button>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Ručně otestovat celý flow**

1. Vytvoř kampaň → přidej hráče
2. Vytvoř fight → přiřaď hráče, přidej monstra, zadej iniciativy
3. Spusť fight → ověř pořadí (nejvyšší iniciativa první)
4. Klikej "Další tah" → zvýraznění se přesouvá
5. Odečti HP monstrovi → HP tracker funguje, barevné označení (červená < 25 %)
6. Odečti HP monstrovi na 0 → označí se jako mrtvý, přesune se na konec
7. Ověř, že "Další tah" přeskočí mrtvé
8. Ukončení fightu → fight v historii kampaně označen jako "Dokončen"

- [ ] **Step 3: Spustit testy**

```bash
npx vitest run
```

Očekáváno: 3 passed (sorting utility testy)

- [ ] **Step 4: Finální commit**

```bash
git add src/pages/FightRun.tsx
git commit -m "feat: implementovat FightRun stránku — initiative tracker je hotový"
```

---

## Self-Review

**Spec coverage:**
- ✅ Kampaně — vytvoření, seznam, smazání
- ✅ Hráči v kampani — přednastavení, přidání/odebrání
- ✅ Fighty — vytvoření, stavy (setup/running/finished), history v kampani
- ✅ Fight setup — přiřazení hráčů, přidání monster (jméno, HP, AC), iniciativy
- ✅ Fight run — seřazení od nejvyšší iniciativy, zvýraznění aktuálního tahu, čítač kola
- ✅ HP tracker — tlačítka ±1, vstupní pole + Odečíst/Přičíst
- ✅ Mrtvá monstra — označení, přesun na konec, přeskočení v tahu
- ✅ Hráči bez HP/AC — pouze jméno a iniciativa
- ✅ Persistence — localStorage přes Zustand persist

**Placeholder scan:** Žádné TBD, TODO ani neúplné sekce.

**Type consistency:** `Participant`, `Fight`, `Campaign`, `Player` typy konzistentní napříč store, pages a komponentou. `adjustHp` používá stejný název v store i FightRun.
