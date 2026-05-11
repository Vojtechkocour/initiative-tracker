// src/pages/FightSetup.tsx
import { useEffect, useState } from 'react'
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

  useEffect(() => {
    if (fight && fight.status !== 'setup') {
      navigate(`/campaign/${campaignId}/fight/${fightId}/run`, { replace: true })
    }
  }, [fight, campaignId, fightId, navigate])

  if (fight.status !== 'setup') return null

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
