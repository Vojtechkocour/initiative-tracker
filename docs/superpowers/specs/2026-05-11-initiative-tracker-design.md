# D&D Initiative Tracker — Design Spec

**Datum:** 2026-05-11  
**Stack:** React 18 + TypeScript + Tailwind + Zustand + Vite  
**Persistence:** localStorage přes Zustand

---

## Přehled

Standalone webová appka pro Dungeon Mastera. Umožňuje spravovat více kampaní, v každé kampani přednastavit hráče a vytvářet fighty dopředu. Během fightu tracker seřadí účastníky podle iniciativy a umožní sledovat HP monster.

---

## Obrazovky a routing

| Cesta | Popis |
|---|---|
| `/` | Seznam kampaní |
| `/campaign/:id` | Detail kampaně — hráči + fighty |
| `/campaign/:id/fight/:fightId/setup` | Nastavení fightu |
| `/campaign/:id/fight/:fightId/run` | Aktivní fight |

---

## Datový model

### Campaign
```ts
type Campaign = {
  id: string
  name: string
  players: Player[]
}
```

### Player
Hráčská postava přednastavená v kampani. HP a AC si hráči sledují sami.
```ts
type Player = {
  id: string
  name: string
}
```

### Fight
```ts
type Fight = {
  id: string
  campaignId: string
  name: string
  status: 'setup' | 'running' | 'finished'
  participants: Participant[]
  currentTurn: number  // index aktuálního tahu
  round: number
}
```

### Participant
Hráč nebo monstrum ve fightu. Hráč nemá HP ani AC — jen jméno a iniciativu.
```ts
type Participant = {
  id: string
  name: string
  type: 'player' | 'monster'
  initiative: number
  // pouze pro monstra:
  maxHp?: number
  currentHp?: number
  ac?: number
  isDead?: boolean
}
```

---

## Obrazovky — detail

### `/` — Přehled kampaní
- Karty kampaní (jméno, počet fightů)
- Tlačítko "Nová kampaň" — inline formulář (jen název)
- Klik na kampaň → `/campaign/:id`

### `/campaign/:id` — Detail kampaně
Dvě sekce:

**Hráči kampaně**
- Seznam hráčů s možností přidat (jméno) nebo odebrat

**Fighty**
- Karty fightů se jménem a stavem (`setup` / `running` / `finished`)
- Tlačítko "Nový fight" — inline formulář (jen název)
- Klik na fight → `/campaign/:id/fight/:fightId/setup` nebo `/run` podle stavu

### `/campaign/:id/fight/:fightId/setup` — Nastavení fightu
Tři kroky na jedné stránce:

1. **Přiřadit hráče** — checkboxy ze seznamu hráčů kampaně
2. **Přidat monstra** — formulář: jméno, max HP, AC; seznam přidaných monster s možností odebrat
3. **Iniciativy** — číselný input pro každého účastníka (hráče i monstra)

Tlačítko "Spustit fight" (aktivní až když mají všichni iniciativu) → seřadí účastníky, přepne stav na `running`, přesměruje na `/run`.

### `/campaign/:id/fight/:fightId/run` — Aktivní fight
- Seřazený seznam účastníků od nejvyšší iniciativy po nejnižší
- Aktuální tah zvýrazněn (barevně / šipkou)
- Čítač kola (Kolo: N)
- U každého monstra:
  - Jméno + AC
  - HP tracker: `[−] [+]  [ vstup ] [Odečíst] [Přičíst]`
  - Monstrum s HP = 0 označeno jako mrtvé (přeškrtnuté, přesunuto na konec)
- U hráče: jen jméno a iniciativa
- Tlačítko "Další tah" — posune `currentTurn`, na konci zvýší `round` a začne od prvního
- Tlačítko "Ukončit fight" → stav `finished`, fight zůstane v historii kampaně

---

## Stav fightu

```
setup → running → finished
```

- `setup`: DM připravuje účastníky a iniciativy
- `running`: fight probíhá, HP se mění, tahy se posouvají
- `finished`: fight skončil, read-only, viditelný v historii kampaně

---

## Technická architektura

- **Routing:** `react-router-dom`
- **State:** Zustand store s persistencí do `localStorage`
- **Styling:** Tailwind CSS
- **Build:** Vite

Struktura projektu (stejná jako `dnd-full-character-sheet`):
```
src/
  components/   # sdílené komponenty (HpTracker, ParticipantCard...)
  pages/        # CampaignList, CampaignDetail, FightSetup, FightRun
  store/        # Zustand store
  types/        # TypeScript typy
  utils/        # pomocné funkce (řazení, výpočty HP...)
```

---

## Co appka neřeší

- Žádný přednastavený seznam monster — DM zadává vždy ručně
- Žádné podmínky (conditions) — pouze HP, AC, iniciativa
- Žádný backend — vše v localStorage
- Fight `finished` nelze znovu spustit
