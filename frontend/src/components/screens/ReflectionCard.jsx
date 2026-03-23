import { useEffect, useState } from 'react'
import { CheckCircle2, HelpCircle, Sparkles } from 'lucide-react'
import { FadeIn } from '../ui/FadeIn'
import { SkeletonCard } from '../ui/SkeletonCard'

export function ReflectionCard({
  data,
  isLoading,
  onConfirm,
}) {
  const [correction, setCorrection] = useState('')

  useEffect(() => {
    setCorrection('')
  }, [data])

  if (isLoading) {
    return (
      <FadeIn>
        <SkeletonCard />
      </FadeIn>
    )
  }

  if (!data) return null

  return (
    <FadeIn>
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Title */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">
            Here&apos;s what I heard
          </h2>
          <p className="text-slate-600">
            Before we continue, let me check my understanding.
          </p>
        </div>

        {/* Understood items */}
        {data.understood && data.understood.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-700">✓ What I understood</h3>
            {data.understood.map((item, idx) => (
              <div
                key={idx}
                className="flex gap-3 items-start pl-4 py-2 border-l-4 border-emerald-600 bg-emerald-50 rounded"
              >
                <CheckCircle2 size={18} className="text-emerald-600 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-slate-900">{item}</span>
              </div>
            ))}
          </div>
        )}

        {/* Needs clarifying */}
        {data.unclear && data.unclear.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-700">❓ Needs clarifying</h3>
            {data.unclear.map((item, idx) => (
              <div
                key={idx}
                className="flex gap-3 items-start pl-4 py-2 border-l-4 border-amber-500 bg-amber-50 rounded"
              >
                <HelpCircle size={18} className="text-amber-500 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-slate-900">{item}</span>
              </div>
            ))}
          </div>
        )}

        {/* Current direction */}
        <div className="card bg-indigo-50 border-indigo-200 p-4 flex gap-3">
          <Sparkles size={20} className="text-indigo-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-indigo-900">
            <p className="font-medium mb-1">Current direction</p>
            <p>{data.direction || 'Current strongest direction is still unclear.'}</p>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700">
            What did I misunderstand or miss?
          </label>
          <textarea
            value={correction}
            onChange={(e) => setCorrection(e.target.value)}
            rows={4}
            placeholder="Type a correction, or leave this blank if the summary looks right."
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-center pt-4">
          <button onClick={() => onConfirm(correction)} className="btn-primary">
            Continue
          </button>
        </div>
      </div>
    </FadeIn>
  )
}
