// src/pages/FightRun.tsx
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { HpTracker } from '../components/HpTracker'

export function FightRun() {
  const { id: campaignId, fightId } = useParams<{ id: string; fightId: string }>()
  const navigate = useNavigate()
  const { fights, nextTurn, previousTurn, endFight, adjustHp } = useStore()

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
