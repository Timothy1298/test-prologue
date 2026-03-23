import { CheckCircle2 } from 'lucide-react'

const steps = ['Welcome', 'Interview', 'Reflection', 'Clarify', 'Results']

export function StepStepper({ currentStep, completedSteps = [] }) {
  const currentIndex = steps.indexOf(currentStep)

  const isDesktop = typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches

  if (!isDesktop) {
    return (
      <div className="text-center py-2 text-sm text-slate-600">
        Step {currentIndex + 1} of {steps.length} · {currentStep}
      </div>
    )
  }

  return (
    <div className="flex items-center justify-center gap-4 px-4">
      {steps.map((step, idx) => {
        const isCompleted = completedSteps.includes(step)
        const isCurrent = step === currentStep

        return (
          <div key={step} className="flex items-center">
            {/* Step circle */}
            <div className="relative flex items-center justify-center">
              {isCompleted ? (
                <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                  <CheckCircle2 size={20} className="text-emerald-600" />
                </div>
              ) : isCurrent ? (
                <div className="w-8 h-8 rounded-full bg-white border-2 border-indigo-600 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-indigo-600" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-slate-200" />
              )}
              <span className="absolute -bottom-6 text-xs font-medium text-slate-600 whitespace-nowrap">
                {step}
              </span>
            </div>

            {/* Connecting line */}
            {idx < steps.length - 1 && (
              <div className={`w-12 h-0.5 mx-2 ${
                isCompleted && completedSteps.includes(steps[idx + 1])
                  ? 'bg-emerald-600'
                  : 'bg-slate-200'
              }`} />
            )}
          </div>
        )
      })}
    </div>
  )
}
