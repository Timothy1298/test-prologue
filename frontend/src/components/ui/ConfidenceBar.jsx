import { useState } from 'react'

const colorMap = {
  indigo: '#4f46e5',
  emerald: '#059669',
  sky: '#0ea5e9',
}

export function ConfidenceBar({ score, label, color = 'indigo' }) {
  const [showTooltip, setShowTooltip] = useState(false)
  const barColor = colorMap[color] || colorMap.indigo

  const tooltip = {
    70: 'Strong confidence in this match',
    50: 'Moderate confidence in this match',
    30: 'Possible match worth exploring',
    0: 'Less likely match',
  }

  const getTooltipText = () => {
    if (score >= 70) return tooltip[70]
    if (score >= 50) return tooltip[50]
    if (score >= 30) return tooltip[30]
    return tooltip[0]
  }

  return (
    <div
      className="relative"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-medium text-slate-700">{label}</label>
        <span className="text-sm font-semibold text-slate-900">{score}%</span>
      </div>
      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
        <div
          className="h-full transition-all duration-800 ease-out"
          style={{
            width: `${score}%`,
            backgroundColor: barColor,
          }}
        />
      </div>
      {showTooltip && (
        <div className="absolute bottom-full mb-2 left-0 bg-slate-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
          {getTooltipText()}
          <div
            className="absolute top-full left-2 w-0 h-0 border-l-4 border-r-4 border-t-4"
            style={{ borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: '#0f172a' }}
          />
        </div>
      )}
    </div>
  )
}
