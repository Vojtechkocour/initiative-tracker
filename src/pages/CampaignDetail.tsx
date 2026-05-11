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
