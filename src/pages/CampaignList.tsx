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
