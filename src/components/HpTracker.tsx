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
  const hpColor =
    hpPercent <= 0.25 ? 'text-red-600 font-bold' :
    hpPercent <= 0.5 ? 'text-yellow-600' :
    'text-green-700'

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
          disabled={parsed <= 0}
          className="bg-red-100 text-red-700 px-2 py-1 rounded text-sm hover:bg-red-200 disabled:opacity-40"
        >
          Odečíst
        </button>
        <button
          onClick={handleAdd}
          disabled={parsed <= 0}
          className="bg-green-100 text-green-700 px-2 py-1 rounded text-sm hover:bg-green-200 disabled:opacity-40"
        >
          Přičíst
        </button>
      </div>
    </div>
  )
}
