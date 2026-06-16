// src/pages/FightRun.tsx
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { HpTracker } from '../components/HpTracker'
import type { Participant } from '../types'

type EditState = {
  name: string
  ac: string
  maxHp: string
  initiative: string
}

export function FightRun() {
  const { id: campaignId, fightId } = useParams<{ id: string; fightId: string }>()
  const navigate = useNavigate()
  const { fights, nextTurn, previousTurn, endFight, adjustHp, updateParticipant, removeParticipant, addMonster } = useStore()

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<EditState>({ name: '', ac: '', maxHp: '', initiative: '' })
  const [showAddMonster, setShowAddMonster] = useState(false)
  const [newMonster, setNewMonster] = useState({ name: '', hp: '', ac: '', initiative: '' })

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
    return <Navigate to={`/campaign/${campaignId}/fight/${fightId}/setup`} replace />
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

  const startEdit = (p: Participant) => {
    setEditingId(p.id)
    setEditForm({
      name: p.name,
      ac: p.ac?.toString() ?? '',
      maxHp: p.maxHp?.toString() ?? '',
      initiative: p.initiative.toString(),
    })
  }

  const saveEdit = (p: Participant) => {
    const updates: Parameters<typeof updateParticipant>[2] = { name: editForm.name.trim() || p.name }
    if (p.type === 'monster') {
      const ac = parseInt(editForm.ac)
      const maxHp = parseInt(editForm.maxHp)
      if (!isNaN(ac) && ac > 0) updates.ac = ac
      if (!isNaN(maxHp) && maxHp > 0) updates.maxHp = maxHp
    }
    const initiative = parseInt(editForm.initiative)
    if (!isNaN(initiative)) updates.initiative = initiative
    updateParticipant(fight.id, p.id, updates)
    setEditingId(null)
  }

  const handleAddMonster = () => {
    const hp = parseInt(newMonster.hp)
    const ac = parseInt(newMonster.ac)
    const initiative = parseInt(newMonster.initiative)
    if (!newMonster.name.trim() || isNaN(hp) || hp <= 0 || isNaN(ac) || ac <= 0 || isNaN(initiative)) return
    addMonster(fight.id, { name: newMonster.name.trim(), maxHp: hp, ac, initiative })
    setNewMonster({ name: '', hp: '', ac: '', initiative: '' })
    setShowAddMonster(false)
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
          const isCurrent = isAlive && aliveIndex === fight.currentTurn && fight.status === 'running'
          const isEditing = editingId === participant.id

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
              {isEditing ? (
                /* Inline editační formulář */
                <div className="space-y-2">
                  <div className="flex gap-2 flex-wrap">
                    <input
                      type="text"
                      value={editForm.name}
                      onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Jméno"
                      className="border rounded px-2 py-1 flex-1 min-w-32 text-sm"
                      autoFocus
                    />
                    <div className="flex items-center gap-1">
                      <label className="text-xs text-gray-500">Init</label>
                      <input
                        type="number"
                        value={editForm.initiative}
                        onChange={(e) => setEditForm((f) => ({ ...f, initiative: e.target.value }))}
                        className="border rounded px-2 py-1 w-16 text-sm text-right"
                      />
                    </div>
                    {participant.type === 'monster' && (
                      <>
                        <div className="flex items-center gap-1">
                          <label className="text-xs text-gray-500">Max HP</label>
                          <input
                            type="number"
                            value={editForm.maxHp}
                            onChange={(e) => setEditForm((f) => ({ ...f, maxHp: e.target.value }))}
                            className="border rounded px-2 py-1 w-20 text-sm text-right"
                            min={1}
                          />
                        </div>
                        <div className="flex items-center gap-1">
                          <label className="text-xs text-gray-500">AC</label>
                          <input
                            type="number"
                            value={editForm.ac}
                            onChange={(e) => setEditForm((f) => ({ ...f, ac: e.target.value }))}
                            className="border rounded px-2 py-1 w-16 text-sm text-right"
                            min={1}
                          />
                        </div>
                      </>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => saveEdit(participant)}
                      className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                    >
                      Uložit
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="border px-3 py-1 rounded text-sm hover:bg-gray-50"
                    >
                      Zrušit
                    </button>
                  </div>
                </div>
              ) : (
                /* Normální zobrazení */
                <>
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
                    <div className="flex items-center gap-2">
                      {participant.type === 'monster' && (
                        <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                          AC {participant.ac}
                        </span>
                      )}
                      {fight.status === 'running' && (
                        <button
                          onClick={() => startEdit(participant)}
                          className="text-gray-400 hover:text-gray-700 text-sm px-1"
                          title="Upravit"
                        >
                          ✎
                        </button>
                      )}
                      {fight.status === 'running' && (
                        <button
                          onClick={() => {
                            if (confirm(`Odebrat ${participant.name} z fightu?`)) {
                              removeParticipant(fight.id, participant.id)
                            }
                          }}
                          className="text-red-400 hover:text-red-600 text-sm px-1"
                          title="Odebrat"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>

                  {fight.status === 'running' && !participant.isDead && (
                    <div className="mt-2 flex gap-3 flex-wrap">
                      <div className="flex items-center gap-1 flex-1 min-w-32">
                        <span className="text-xs text-green-600 font-medium w-12 shrink-0">Buff:</span>
                        <input
                          type="text"
                          value={participant.buff ?? ''}
                          onChange={(e) => updateParticipant(fight.id, participant.id, { buff: e.target.value })}
                          placeholder="—"
                          className="border rounded px-2 py-0.5 text-xs flex-1 min-w-0 text-green-700 bg-green-50 border-green-200 placeholder-gray-300"
                        />
                      </div>
                      <div className="flex items-center gap-1 flex-1 min-w-32">
                        <span className="text-xs text-red-600 font-medium w-12 shrink-0">Debuff:</span>
                        <input
                          type="text"
                          value={participant.debuff ?? ''}
                          onChange={(e) => updateParticipant(fight.id, participant.id, { debuff: e.target.value })}
                          placeholder="—"
                          className="border rounded px-2 py-0.5 text-xs flex-1 min-w-0 text-red-700 bg-red-50 border-red-200 placeholder-gray-300"
                        />
                      </div>
                    </div>
                  )}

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
                </>
              )}
            </div>
          )
        })}
      </div>

      {/* Přidat monstrum za běhu */}
      {fight.status === 'running' && (
        <div className="mb-6">
          {showAddMonster ? (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
              <h3 className="font-semibold mb-3 text-sm">Přidat monstrum do fightu</h3>
              <div className="flex gap-2 flex-wrap mb-3">
                <input
                  type="text"
                  value={newMonster.name}
                  onChange={(e) => setNewMonster((m) => ({ ...m, name: e.target.value }))}
                  placeholder="Jméno"
                  className="border rounded px-3 py-2 flex-1 min-w-32 text-sm"
                  autoFocus
                />
                <input
                  type="number"
                  value={newMonster.hp}
                  onChange={(e) => setNewMonster((m) => ({ ...m, hp: e.target.value }))}
                  placeholder="Max HP"
                  className="border rounded px-2 py-2 w-22 text-sm"
                  min={1}
                />
                <input
                  type="number"
                  value={newMonster.ac}
                  onChange={(e) => setNewMonster((m) => ({ ...m, ac: e.target.value }))}
                  placeholder="AC"
                  className="border rounded px-2 py-2 w-16 text-sm"
                  min={1}
                />
                <input
                  type="number"
                  value={newMonster.initiative}
                  onChange={(e) => setNewMonster((m) => ({ ...m, initiative: e.target.value }))}
                  placeholder="Init"
                  className="border rounded px-2 py-2 w-16 text-sm"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleAddMonster}
                  disabled={!newMonster.name.trim() || !newMonster.hp || !newMonster.ac || !newMonster.initiative}
                  className="bg-blue-600 text-white px-4 py-2 rounded text-sm disabled:opacity-50 hover:bg-blue-700"
                >
                  Přidat
                </button>
                <button
                  onClick={() => setShowAddMonster(false)}
                  className="border px-4 py-2 rounded text-sm hover:bg-gray-50"
                >
                  Zrušit
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowAddMonster(true)}
              className="w-full border-2 border-dashed border-gray-300 text-gray-500 py-2 rounded-lg text-sm hover:border-gray-400 hover:text-gray-700"
            >
              + Přidat monstrum do fightu
            </button>
          )}
        </div>
      )}

      {fight.status === 'running' && (
        <div className="flex gap-3">
          <button
            onClick={() => previousTurn(fight.id)}
            disabled={fight.currentTurn === 0 && fight.round === 1}
            className="flex-1 border-2 border-gray-300 text-gray-600 px-6 py-3 rounded-lg text-lg font-semibold hover:bg-gray-50 disabled:opacity-30"
          >
            ← Zpět
          </button>
          <button
            onClick={() => nextTurn(fight.id)}
            className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700"
          >
            Další tah →
          </button>
        </div>
      )}
    </div>
  )
}
