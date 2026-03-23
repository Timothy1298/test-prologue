import { CheckCircle2, Sparkles } from 'lucide-react'
import { FadeIn } from '../ui/FadeIn'
import { ConfidenceBar } from '../ui/ConfidenceBar'

export function RecommendationsScreen({
  recommendations,
  onRestart,
}) {
  if (!recommendations) return null

  if (recommendations.insufficientEvidence || !recommendations.primary) {
    return (
      <FadeIn>
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="card p-6">
            <h1 className="text-2xl font-bold text-slate-900 mb-3">
              Not enough evidence yet
            </h1>
            <p className="text-slate-600">
              The Prolog engine does not yet have enough reliable evidence to recommend a career path responsibly.
            </p>
          </div>

          <div className="flex justify-center">
            <button onClick={onRestart} className="btn-primary">
              Start Over
            </button>
          </div>
        </div>
      </FadeIn>
    )
  }

  const alternatives = [recommendations.secondary, recommendations.tertiary].filter(Boolean)

  const handlePrint = () => {
    window.print()
  }

  return (
    <FadeIn>
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <Sparkles size={40} className="text-indigo-600" />
          </div>
          <h1 className="text-4xl font-bold text-slate-900">
            Your career profile is ready
          </h1>
          <p className="text-slate-600 mt-2">
            Based on the evidence collected in the interview, these are the strongest directions right now.
          </p>
        </div>

        <div className="card border-2 border-indigo-200 bg-indigo-50 p-6">
          <div className="flex items-start justify-between mb-4 gap-4">
            <div>
              <div className="inline-block px-3 py-1 text-xs font-semibold text-emerald-700 bg-emerald-100 rounded-full mb-3">
                ✓ Best match
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-1">
                {recommendations.primary.specialization}
              </h3>
              <p className="text-sm text-slate-600">
                {recommendations.primary.family}
              </p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold text-indigo-600">
                {recommendations.primary.score}%
              </div>
              <div className="text-xs text-slate-600">
                {recommendations.primary.confidence}
              </div>
            </div>
          </div>

          <p className="text-sm text-slate-700 mb-4">
            {recommendations.primary.overview}
          </p>

          <div className="mb-5">
            <ConfidenceBar
              score={recommendations.primary.score}
              label="Match confidence"
              color="indigo"
            />
          </div>

          <div className="space-y-2 mb-5">
            <p className="text-sm font-medium text-slate-700">Why this fits you:</p>
            {recommendations.primary.reasoning.map((reason) => (
              <div key={reason} className="flex gap-2 text-sm text-slate-700">
                <CheckCircle2 size={16} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>{reason}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2 mb-5">
            <p className="text-sm font-medium text-slate-700">Possible concerns to validate:</p>
            {recommendations.primary.concerns.map((concern) => (
              <div key={concern} className="flex gap-2 text-sm text-slate-700">
                <span className="text-amber-600">•</span>
                <span>{concern}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-700">Validation steps:</p>
            {recommendations.primary.validationSteps.map((step, idx) => (
              <div key={step} className="flex gap-3 text-sm text-slate-700">
                <span className="inline-flex w-5 h-5 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </div>
            ))}
          </div>
        </div>

        {alternatives.length > 0 && (
          <div className="grid md:grid-cols-2 gap-4">
            {alternatives.map((rec) => (
              <div key={rec.specialization} className="card p-5">
                <h4 className="text-lg font-bold text-slate-900 mb-1">
                  {rec.specialization}
                </h4>
                <p className="text-sm text-slate-600 mb-3">
                  {rec.family}
                </p>
                <p className="text-sm text-slate-700 mb-4">
                  {rec.overview}
                </p>

                <div className="mb-4">
                  <ConfidenceBar
                    score={rec.score}
                    label="Match"
                    color="sky"
                  />
                </div>

                <div className="space-y-1">
                  {rec.reasoning.map((reason) => (
                    <div key={reason} className="flex gap-2 text-xs text-slate-700">
                      <span className="text-indigo-600">•</span>
                      <span>{reason}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-3 justify-center">
          <button
            onClick={handlePrint}
            className="btn-secondary"
          >
            Print / Save PDF
          </button>
          <button
            onClick={onRestart}
            className="btn-primary"
          >
            Start Over
          </button>
        </div>

        <p className="text-center text-xs text-slate-500">
          These recommendations reflect the current evidence, not a permanent verdict. Re-run the interview if your interests or constraints change.
        </p>
      </div>
    </FadeIn>
  )
}
